import { useEffect, useRef, useState, useCallback } from 'react'

/**
 * useImageSequence hook
 *
 * Automatically detects and loads 16:9 landscape vintage film camera frames from src/assets/hero-seq/
 * and hero story photos from src/assets/story/ using Vite's import.meta.glob with natural numeric sorting.
 *
 * Memory-efficient Sliding Window Cache:
 * - Decodes frames via fetch -> createImageBitmap (fallback to HTMLImageElement).
 * - Keeps at most indices within +-24 of the current target index, plus permanently pinned
 *   BEAUTY_FRAME_INDEX (f_126) and USEFUL_START_INDEX (f_010) — at most 51 frames decoded in memory.
 * - Closes ImageBitmaps and aborts in-flight requests outside the window.
 * - Fetches missing frames lazily ordered by scroll direction, with nearest-loaded fallback.
 */

// Vite glob for camera sequence frames (auto-detects count: 126)
const frameModules = import.meta.glob('../assets/hero-seq/*.{webp,jpg,jpeg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const sortedFrameKeys = Object.keys(frameModules).sort((a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
)

const FRAME_URLS: string[] = sortedFrameKeys.map((key) => frameModules[key])
const TOTAL_FRAMES = FRAME_URLS.length

// Vite glob for hero story polaroid photos (up to 4, gracefully empty if none exist)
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

// Frames 1..9 (indices 0..8) are empty dark gradient. Useful range: index 9 (f_010) to last frame (f_126).
export const USEFUL_START_INDEX = Math.min(9, Math.max(0, TOTAL_FRAMES - 1))
export const USEFUL_END_INDEX = Math.max(USEFUL_START_INDEX, TOTAL_FRAMES - 1)
export const BEAUTY_FRAME_INDEX = USEFUL_END_INDEX

export const SLIDING_WINDOW_RADIUS = 24
const MAX_CONCURRENT_DECODES = 6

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
  isReady: boolean
  firstFrameLoaded: boolean
  frameVersionRef: React.MutableRefObject<number>
  setTargetIndex: (targetIndex: number) => void
  getNearestLoadedImage: (index: number) => DecodedFrame | null
  getExactLoadedImage: (index: number) => DecodedFrame | null
}

export function useImageSequence(): UseImageSequenceResult {
  const framesRef = useRef<(DecodedFrame | null)[]>(new Array(TOTAL_FRAMES).fill(null))
  const inFlightRef = useRef<Map<number, AbortController>>(new Map())
  const currentTargetRef = useRef<number>(USEFUL_START_INDEX)
  const scrollDirRef = useRef<1 | -1>(1)
  const activeDecodesRef = useRef<number>(0)
  const isMountedRef = useRef<boolean>(true)
  const frameVersionRef = useRef<number>(0)

  const [loadedCount, setLoadedCount] = useState<number>(0)
  const [isReady, setIsReady] = useState<boolean>(false)
  const [firstFrameLoaded, setFirstFrameLoaded] = useState<boolean>(false)

  const supportsBitmap =
    typeof window !== 'undefined' && typeof createImageBitmap === 'function'

  // Check if an index must stay in memory right now
  const shouldKeepIndex = useCallback((idx: number, target: number): boolean => {
    if (idx === BEAUTY_FRAME_INDEX || idx === USEFUL_START_INDEX) return true
    return Math.abs(idx - target) <= SLIDING_WINDOW_RADIUS
  }, [])

  // Evict & close any decoded ImageBitmap / abort in-flight loads outside +-24 window
  const evictOutsideWindow = useCallback(
    (target: number) => {
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        if (shouldKeepIndex(i, target)) continue

        const abortCtrl = inFlightRef.current.get(i)
        if (abortCtrl) {
          abortCtrl.abort()
          inFlightRef.current.delete(i)
        }

        const existing = framesRef.current[i]
        if (existing) {
          // Null out slot BEFORE closing so draw calls never see a closed bitmap
          framesRef.current[i] = null
          if (isImageBitmapFrame(existing)) {
            try {
              existing.close()
            } catch {
              // Ignore already-closed errors
            }
          }
        }
      }
    },
    [shouldKeepIndex]
  )

  const markFrame1Ready = useCallback(() => {
    setFirstFrameLoaded(true)
    if (typeof window !== 'undefined') {
      ;(window as unknown as { __heroFrame1Loaded?: boolean }).__heroFrame1Loaded = true
      window.dispatchEvent(new CustomEvent('hero-frame-1-loaded'))
    }
  }, [])

  // Fetch & decode a single frame via ImageBitmap (or HTMLImageElement fallback)
  const decodeFrame = useCallback(
    async (idx: number, signal?: AbortSignal): Promise<DecodedFrame | null> => {
      const url = FRAME_URLS[idx]
      if (!url) return null

      if (supportsBitmap) {
        const res = await fetch(url, { signal })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const blob = await res.blob()
        if (signal?.aborted) return null
        return await createImageBitmap(blob)
      }

      // HTMLImageElement fallback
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
    [supportsBitmap]
  )

  // Pump direction-ordered lazy loading inside the current +-24 window
  const pumpWindowQueue = useCallback(() => {
    if (!isMountedRef.current || TOTAL_FRAMES === 0) return

    const target = currentTargetRef.current
    const dir = scrollDirRef.current

    // Build priority list: target first, then directional ahead frames, then trailing frames
    const candidates: number[] = []
    if (!framesRef.current[BEAUTY_FRAME_INDEX]) candidates.push(BEAUTY_FRAME_INDEX)
    if (!framesRef.current[USEFUL_START_INDEX]) candidates.push(USEFUL_START_INDEX)

    const minIdx = Math.max(0, target - SLIDING_WINDOW_RADIUS)
    const maxIdx = Math.min(TOTAL_FRAMES - 1, target + SLIDING_WINDOW_RADIUS)

    // First look ahead in scroll direction, then behind
    for (let step = 0; step <= SLIDING_WINDOW_RADIUS; step++) {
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
      if (activeDecodesRef.current >= MAX_CONCURRENT_DECODES) break
      if (framesRef.current[idx] || inFlightRef.current.has(idx)) continue

      const controller = new AbortController()
      inFlightRef.current.set(idx, controller)
      activeDecodesRef.current += 1

      decodeFrame(idx, controller.signal)
        .then((decoded) => {
          inFlightRef.current.delete(idx)
          activeDecodesRef.current = Math.max(0, activeDecodesRef.current - 1)

          if (!decoded) return

          // Check window again before storing; discard immediately if scrolled away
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

          if (idx === BEAUTY_FRAME_INDEX) {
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
  }, [decodeFrame, markFrame1Ready, shouldKeepIndex])

  // Called smoothly from rAF loop when target frame changes
  const setTargetIndex = useCallback(
    (rawIndex: number) => {
      if (TOTAL_FRAMES === 0) return
      const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(rawIndex)))
      const prev = currentTargetRef.current

      if (clamped !== prev) {
        scrollDirRef.current = clamped > prev ? 1 : -1
        currentTargetRef.current = clamped
        evictOutsideWindow(clamped)
        pumpWindowQueue()
      }
    },
    [evictOutsideWindow, pumpWindowQueue]
  )

  // Initial preload: Beauty frame + initial start window
  useEffect(() => {
    isMountedRef.current = true

    if (TOTAL_FRAMES === 0) {
      setIsReady(true)
      markFrame1Ready()
      return
    }

    let cancelled = false

    const init = async () => {
      // 1. Prioritize beauty frame (progress 0 poster)
      if (!framesRef.current[BEAUTY_FRAME_INDEX] && !inFlightRef.current.has(BEAUTY_FRAME_INDEX)) {
        const ctrl = new AbortController()
        inFlightRef.current.set(BEAUTY_FRAME_INDEX, ctrl)
        try {
          const decoded = await decodeFrame(BEAUTY_FRAME_INDEX, ctrl.signal)
          inFlightRef.current.delete(BEAUTY_FRAME_INDEX)
          if (!cancelled && decoded) {
            framesRef.current[BEAUTY_FRAME_INDEX] = decoded
            frameVersionRef.current += 1
            setLoadedCount((prev) => Math.max(prev, 1))
            markFrame1Ready()
          } else if (decoded && isImageBitmapFrame(decoded)) {
            decoded.close()
          }
        } catch {
          inFlightRef.current.delete(BEAUTY_FRAME_INDEX)
          if (!cancelled) markFrame1Ready()
        }
      } else {
        markFrame1Ready()
      }

      if (!cancelled) {
        setIsReady(true)
        // Warm initial sliding window around USEFUL_START_INDEX
        currentTargetRef.current = USEFUL_START_INDEX
        pumpWindowQueue()
      }
    }

    init()

    return () => {
      cancelled = true
      isMountedRef.current = false

      inFlightRef.current.forEach((ctrl) => ctrl.abort())
      inFlightRef.current.clear()

      for (let i = 0; i < TOTAL_FRAMES; i++) {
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
  }, [decodeFrame, markFrame1Ready, pumpWindowQueue])

  // Get exact loaded image if ready (for fractional ceil blending)
  const getExactLoadedImage = useCallback((targetIndex: number): DecodedFrame | null => {
    if (TOTAL_FRAMES === 0) return null
    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, targetIndex))
    const frame = framesRef.current[clamped]
    return isFrameDrawable(frame) ? frame : null
  }, [])

  // Get nearest loaded frame fallback so the canvas never draws blank
  const getNearestLoadedImage = useCallback((targetIndex: number): DecodedFrame | null => {
    if (TOTAL_FRAMES === 0) return null
    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, targetIndex))

    const exact = framesRef.current[clamped]
    if (isFrameDrawable(exact)) return exact

    for (let delta = 1; delta < TOTAL_FRAMES; delta++) {
      const lower = clamped - delta
      if (lower >= 0) {
        const f = framesRef.current[lower]
        if (isFrameDrawable(f)) return f
      }
      const upper = clamped + delta
      if (upper < TOTAL_FRAMES) {
        const f = framesRef.current[upper]
        if (isFrameDrawable(f)) return f
      }
    }

    return null
  }, [])

  return {
    frames: framesRef.current,
    loadedCount,
    frameCount: TOTAL_FRAMES,
    isReady,
    firstFrameLoaded,
    frameVersionRef,
    setTargetIndex,
    getNearestLoadedImage,
    getExactLoadedImage,
  }
}
