import { useEffect, useRef, useState, useCallback } from 'react'

/**
 * useImageSequence hook
 *
 * Selects a single asset set once on load:
 * - Mobile / touch: src/assets/hero-seq-mobile/ (70 portrait frames, 540x960)
 * - Desktop: src/assets/hero-seq/ (126 landscape frames, 1920x1080)
 *
 * Uses LAZY import.meta.glob (no eager) so phones never download desktop frames
 * and desktops never download mobile frames.
 *
 * Memory-efficient Sliding Window Cache:
 * - Decodes frames via fetch -> createImageBitmap (fallback to HTMLImageElement).
 * - Desktop keeps +-24 frames around target (+ start & beauty = max 51 decoded).
 * - Mobile keeps +-12 frames around target (+ start & beauty = max 27 decoded).
 * - Closes ImageBitmaps and aborts in-flight requests outside the window.
 */

// Lazy Vite globs (no eager: true) — only the active set's asset URLs are ever requested
const desktopFrameModules = import.meta.glob('../assets/hero-seq/*.{webp,jpg,jpeg}', {
  query: '?url',
  import: 'default',
}) as Record<string, () => Promise<string>>

const mobileFrameModules = import.meta.glob('../assets/hero-seq-mobile/*.{webp,jpg,jpeg}', {
  query: '?url',
  import: 'default',
}) as Record<string, () => Promise<string>>

const desktopKeys = Object.keys(desktopFrameModules).sort((a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
)
const mobileKeys = Object.keys(mobileFrameModules).sort((a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
)

// Lazy Vite glob for hero story polaroid photos (up to 4, gracefully empty if none exist)
const storyPhotoModules = import.meta.glob('../assets/story/*.{webp,jpg,jpeg,png}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const sortedStoryKeys = Object.keys(storyPhotoModules).sort((a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
)

export const STORY_PHOTO_URLS: string[] = sortedStoryKeys
  .slice(0, 4)
  .map((key) => storyPhotoModules[key])

export function detectIsMobileHero(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(max-width: 1023px), (pointer: coarse)').matches
}

export const SLIDING_WINDOW_RADIUS_DESKTOP = 24
export const SLIDING_WINDOW_RADIUS_MOBILE = 12
const MAX_CONCURRENT_DECODES_DESKTOP = 6
const MAX_CONCURRENT_DECODES_MOBILE = 4

export function getActiveSequenceConfig() {
  const isMobileSet = detectIsMobileHero()
  const useMobile = isMobileSet && mobileKeys.length > 0
  const keys = useMobile ? mobileKeys : desktopKeys
  const loaders = keys.map((k) => (useMobile ? mobileFrameModules[k] : desktopFrameModules[k]))
  const totalFrames = loaders.length

  // Mobile m_001..m_070: camera appears from m_004 (index 3), settled beauty frame is m_070 (last)
  // Desktop f_001..f_126: camera appears from f_010 (index 9), settled beauty frame is f_126 (last)
  const startRaw = useMobile ? 3 : 9
  const usefulStartIndex = Math.min(startRaw, Math.max(0, totalFrames - 1))
  const usefulEndIndex = Math.max(usefulStartIndex, totalFrames - 1)
  const beautyFrameIndex = usefulEndIndex
  const windowRadius = useMobile ? SLIDING_WINDOW_RADIUS_MOBILE : SLIDING_WINDOW_RADIUS_DESKTOP

  return {
    isMobileSet: useMobile,
    loaders,
    totalFrames,
    usefulStartIndex,
    usefulEndIndex,
    beautyFrameIndex,
    windowRadius,
  }
}

export async function loadActiveBeautyFrameUrl(): Promise<string | null> {
  const { loaders, beautyFrameIndex } = getActiveSequenceConfig()
  const loader = loaders[beautyFrameIndex]
  if (!loader) return null
  try {
    return await loader()
  } catch {
    return null
  }
}

export type DecodedFrame = ImageBitmap | HTMLImageElement

function isImageBitmapFrame(frame: DecodedFrame): frame is ImageBitmap {
  return typeof ImageBitmap !== 'undefined' && frame instanceof ImageBitmap
}

export function isFrameDrawable(frame: DecodedFrame | null): frame is DecodedFrame {
  if (!frame) return false
  if (isImageBitmapFrame(frame)) {
    return frame.width > 0 && frame.height > 0
  }
  return frame.complete && frame.naturalWidth > 0
}

export function getFrameDimensions(frame: DecodedFrame): { width: number; height: number } {
  if (isImageBitmapFrame(frame)) {
    return { width: frame.width, height: frame.height }
  }
  return {
    width: frame.naturalWidth || frame.width,
    height: frame.naturalHeight || frame.height,
  }
}

export interface UseImageSequenceResult {
  frames: (DecodedFrame | null)[]
  loadedCount: number
  frameCount: number
  usefulStartIndex: number
  usefulEndIndex: number
  beautyFrameIndex: number
  isMobileSet: boolean
  isReady: boolean
  firstFrameLoaded: boolean
  frameVersionRef: React.MutableRefObject<number>
  setTargetIndex: (targetIndex: number) => void
  getNearestLoadedImage: (index: number) => DecodedFrame | null
  getExactLoadedImage: (index: number) => DecodedFrame | null
}

export function useImageSequence(): UseImageSequenceResult {
  // Decide active set once on initial mount
  const configRef = useRef<ReturnType<typeof getActiveSequenceConfig> | null>(null)
  if (!configRef.current) {
    configRef.current = getActiveSequenceConfig()
  }
  const config = configRef.current
  const {
    isMobileSet,
    loaders,
    totalFrames,
    usefulStartIndex,
    usefulEndIndex,
    beautyFrameIndex,
    windowRadius,
  } = config

  const framesRef = useRef<(DecodedFrame | null)[]>(new Array(totalFrames).fill(null))
  const resolvedUrlsRef = useRef<(string | null)[]>(new Array(totalFrames).fill(null))
  const inFlightRef = useRef<Map<number, AbortController>>(new Map())
  const currentTargetRef = useRef<number>(usefulStartIndex)
  const scrollDirRef = useRef<1 | -1>(1)
  const activeDecodesRef = useRef<number>(0)
  const isMountedRef = useRef<boolean>(true)
  const frameVersionRef = useRef<number>(0)

  const [loadedCount, setLoadedCount] = useState<number>(0)
  const [isReady, setIsReady] = useState<boolean>(false)
  const [firstFrameLoaded, setFirstFrameLoaded] = useState<boolean>(false)

  const supportsBitmap =
    typeof window !== 'undefined' && typeof createImageBitmap === 'function'
  const maxConcurrent = isMobileSet
    ? MAX_CONCURRENT_DECODES_MOBILE
    : MAX_CONCURRENT_DECODES_DESKTOP

  // Keep indices within +-windowRadius plus pinned start and beauty frames
  const shouldKeepIndex = useCallback(
    (idx: number, target: number): boolean => {
      if (idx === beautyFrameIndex || idx === usefulStartIndex) return true
      return Math.abs(idx - target) <= windowRadius
    },
    [beautyFrameIndex, usefulStartIndex, windowRadius]
  )

  const evictOutsideWindow = useCallback(
    (target: number) => {
      for (let i = 0; i < totalFrames; i++) {
        if (shouldKeepIndex(i, target)) continue

        const abortCtrl = inFlightRef.current.get(i)
        if (abortCtrl) {
          abortCtrl.abort()
          inFlightRef.current.delete(i)
        }

        const existing = framesRef.current[i]
        if (existing) {
          framesRef.current[i] = null
          if (isImageBitmapFrame(existing)) {
            try {
              existing.close()
            } catch {
              // ignore already closed
            }
          }
        }
      }
    },
    [shouldKeepIndex, totalFrames]
  )

  const markFrame1Ready = useCallback(() => {
    setFirstFrameLoaded(true)
    if (typeof window !== 'undefined') {
      ;(window as unknown as { __heroFrame1Loaded?: boolean }).__heroFrame1Loaded = true
      window.dispatchEvent(new CustomEvent('hero-frame-1-loaded'))
    }
  }, [])

  // Resolve URL lazily for active set only and decode via createImageBitmap (fallback HTMLImageElement)
  const decodeFrame = useCallback(
    async (idx: number, signal?: AbortSignal): Promise<DecodedFrame | null> => {
      const loader = loaders[idx]
      if (!loader) return null

      let url = resolvedUrlsRef.current[idx]
      if (!url) {
        url = await loader()
        resolvedUrlsRef.current[idx] = url
      }
      if (!url || signal?.aborted) return null

      if (supportsBitmap) {
        try {
          const res = await fetch(url, { signal })
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          const blob = await res.blob()
          if (signal?.aborted) return null
          return await createImageBitmap(blob)
        } catch (err) {
          if (signal?.aborted) return null
          // If memory is tight or ImageBitmap fails, let caller fall back cleanly without crashing
          throw err
        }
      }

      return await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image()
        img.src = url

        const finish = () => resolve(img)
        if (img.complete) {
          finish()
          return
        }
        img.onload = finish
        img.onerror = () => reject(new Error('Image load error'))
        if ('decode' in img) {
          img.decode().then(finish).catch(() => {})
        }
      })
    },
    [loaders, supportsBitmap]
  )

  // Direction-ordered lazy prefetching within active +-windowRadius
  const pumpWindowQueue = useCallback(() => {
    if (!isMountedRef.current || totalFrames === 0) return

    const target = currentTargetRef.current
    const dir = scrollDirRef.current

    const candidates: number[] = []
    if (!framesRef.current[beautyFrameIndex]) candidates.push(beautyFrameIndex)
    if (!framesRef.current[usefulStartIndex]) candidates.push(usefulStartIndex)

    const minIdx = Math.max(0, target - windowRadius)
    const maxIdx = Math.min(totalFrames - 1, target + windowRadius)

    for (let step = 0; step <= windowRadius; step++) {
      const ahead = target + dir * step
      if (ahead >= minIdx && ahead <= maxIdx && !framesRef.current[ahead]) {
        candidates.push(ahead)
      }
      if (step > 0) {
        const behind = target - dir * step
        if (behind >= minIdx && behind <= maxIdx && !framesRef.current[behind]) {
          candidates.push(behind)
        }
      }
    }

    for (const idx of candidates) {
      if (activeDecodesRef.current >= maxConcurrent) break
      if (framesRef.current[idx] || inFlightRef.current.has(idx)) continue

      const controller = new AbortController()
      inFlightRef.current.set(idx, controller)
      activeDecodesRef.current += 1

      decodeFrame(idx, controller.signal)
        .then((decoded) => {
          inFlightRef.current.delete(idx)
          activeDecodesRef.current = Math.max(0, activeDecodesRef.current - 1)

          if (!decoded) return

          if (!isMountedRef.current || !shouldKeepIndex(idx, currentTargetRef.current)) {
            if (isImageBitmapFrame(decoded)) {
              try {
                decoded.close()
              } catch {
                // ignore
              }
            }
            return
          }

          framesRef.current[idx] = decoded
          frameVersionRef.current += 1

          const activeCount = framesRef.current.filter(Boolean).length
          setLoadedCount(activeCount)

          if (idx === beautyFrameIndex) {
            markFrame1Ready()
          }
        })
        .catch(() => {
          inFlightRef.current.delete(idx)
          activeDecodesRef.current = Math.max(0, activeDecodesRef.current - 1)
        })
        .finally(() => {
          if (isMountedRef.current) {
            pumpWindowQueue()
          }
        })
    }
  }, [
    beautyFrameIndex,
    decodeFrame,
    markFrame1Ready,
    maxConcurrent,
    shouldKeepIndex,
    totalFrames,
    usefulStartIndex,
    windowRadius,
  ])

  const setTargetIndex = useCallback(
    (rawIndex: number) => {
      if (totalFrames === 0) return
      const clamped = Math.max(0, Math.min(totalFrames - 1, Math.round(rawIndex)))
      const prev = currentTargetRef.current

      if (clamped !== prev) {
        scrollDirRef.current = clamped > prev ? 1 : -1
        currentTargetRef.current = clamped
        evictOutsideWindow(clamped)
        pumpWindowQueue()
      }
    },
    [evictOutsideWindow, pumpWindowQueue, totalFrames]
  )

  useEffect(() => {
    isMountedRef.current = true

    if (totalFrames === 0) {
      setIsReady(true)
      markFrame1Ready()
      return
    }

    let cancelled = false

    const init = async () => {
      // 1. Prioritize beauty frame of the active set (m_070 on mobile, f_126 on desktop)
      if (!framesRef.current[beautyFrameIndex] && !inFlightRef.current.has(beautyFrameIndex)) {
        const ctrl = new AbortController()
        inFlightRef.current.set(beautyFrameIndex, ctrl)
        try {
          const decoded = await decodeFrame(beautyFrameIndex, ctrl.signal)
          inFlightRef.current.delete(beautyFrameIndex)
          if (!cancelled && decoded) {
            framesRef.current[beautyFrameIndex] = decoded
            frameVersionRef.current += 1
            setLoadedCount((prev) => Math.max(prev, 1))
            markFrame1Ready()
          } else if (decoded && isImageBitmapFrame(decoded)) {
            decoded.close()
          }
        } catch {
          inFlightRef.current.delete(beautyFrameIndex)
          if (!cancelled) markFrame1Ready()
        }
      } else {
        markFrame1Ready()
      }

      if (!cancelled) {
        setIsReady(true)
        currentTargetRef.current = usefulStartIndex
        pumpWindowQueue()
      }
    }

    init()

    return () => {
      cancelled = true
      isMountedRef.current = false

      inFlightRef.current.forEach((ctrl) => ctrl.abort())
      inFlightRef.current.clear()

      for (let i = 0; i < totalFrames; i++) {
        const item = framesRef.current[i]
        framesRef.current[i] = null
        if (item && isImageBitmapFrame(item)) {
          try {
            item.close()
          } catch {
            // ignore
          }
        }
      }
    }
  }, [beautyFrameIndex, decodeFrame, markFrame1Ready, pumpWindowQueue, totalFrames, usefulStartIndex])

  const getExactLoadedImage = useCallback(
    (targetIndex: number): DecodedFrame | null => {
      if (totalFrames === 0) return null
      const clamped = Math.max(0, Math.min(totalFrames - 1, targetIndex))
      const frame = framesRef.current[clamped]
      return isFrameDrawable(frame) ? frame : null
    },
    [totalFrames]
  )

  const getNearestLoadedImage = useCallback(
    (targetIndex: number): DecodedFrame | null => {
      if (totalFrames === 0) return null
      const clamped = Math.max(0, Math.min(totalFrames - 1, targetIndex))

      const exact = framesRef.current[clamped]
      if (isFrameDrawable(exact)) return exact

      for (let delta = 1; delta < totalFrames; delta++) {
        const lower = clamped - delta
        if (lower >= 0) {
          const f = framesRef.current[lower]
          if (isFrameDrawable(f)) return f
        }
        const upper = clamped + delta
        if (upper < totalFrames) {
          const f = framesRef.current[upper]
          if (isFrameDrawable(f)) return f
        }
      }

      return null
    },
    [totalFrames]
  )

  return {
    frames: framesRef.current,
    loadedCount,
    frameCount: totalFrames,
    usefulStartIndex,
    usefulEndIndex,
    beautyFrameIndex,
    isMobileSet,
    isReady,
    firstFrameLoaded,
    frameVersionRef,
    setTargetIndex,
    getNearestLoadedImage,
    getExactLoadedImage,
  }
}
