import { useEffect, useRef, useState, useCallback } from 'react'

/**
 * useLensSequence hook
 *
 * Automatically detects and loads all frames from src/assets/lens-seq/*.webp
 * sorted numerically.
 *
 * Loading & Memory strategy:
 * 1. Preloads frame 1 (index 0) immediately, then warms remaining URLs in batches of 10.
 * 2. Maintains decoded ImageBitmap cache only within +-16 frames on mobile and +-24 on desktop
 *    around the current target index, releasing frames outside the window.
 * 3. Provides nearest-loaded fallback so the canvas never draws blank.
 */

const lensModules = import.meta.glob('../assets/lens-seq/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const sortedLensKeys = Object.keys(lensModules).sort((a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
)

export const LENS_FRAME_URLS: string[] = sortedLensKeys.map((key) => lensModules[key])
export const LENS_TOTAL_FRAMES = LENS_FRAME_URLS.length

export function detectIsMobileLens(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(max-width: 1023px), (pointer: coarse)').matches
}

export const LENS_WINDOW_DESKTOP = 24
export const LENS_WINDOW_MOBILE = 16
const PRELOAD_BATCH_SIZE = 10
const MAX_CONCURRENT_DECODES = 6

export type LensDecodedFrame = ImageBitmap | HTMLImageElement

function isBitmap(frame: LensDecodedFrame): frame is ImageBitmap {
  return typeof ImageBitmap !== 'undefined' && frame instanceof ImageBitmap
}

export function isLensFrameDrawable(frame: LensDecodedFrame | null): frame is LensDecodedFrame {
  if (!frame) return false
  if (isBitmap(frame)) {
    return frame.width > 0 && frame.height > 0
  }
  return frame.complete && frame.naturalWidth > 0
}

export function getLensFrameDimensions(frame: LensDecodedFrame): { width: number; height: number } {
  if (isBitmap(frame)) {
    return { width: frame.width, height: frame.height }
  }
  return {
    width: frame.naturalWidth || frame.width,
    height: frame.naturalHeight || frame.height,
  }
}

export interface UseLensSequenceResult {
  frameCount: number
  isMobile: boolean
  windowRadius: number
  lastFrameUrl: string | undefined
  frameVersionRef: React.MutableRefObject<number>
  setTargetIndex: (index: number) => void
  getNearestLoadedImage: (index: number) => LensDecodedFrame | null
  getExactLoadedImage: (index: number) => LensDecodedFrame | null
}

export function useLensSequence(): UseLensSequenceResult {
  const [isMobile] = useState<boolean>(() => detectIsMobileLens())
  const windowRadius = isMobile ? LENS_WINDOW_MOBILE : LENS_WINDOW_DESKTOP

  const framesRef = useRef<(LensDecodedFrame | null)[]>(
    new Array(LENS_TOTAL_FRAMES).fill(null)
  )
  const inFlightRef = useRef<Map<number, AbortController>>(new Map())
  const currentTargetRef = useRef<number>(0)
  const scrollDirRef = useRef<1 | -1>(1)
  const activeDecodesRef = useRef<number>(0)
  const isMountedRef = useRef<boolean>(true)
  const frameVersionRef = useRef<number>(0)

  const supportsBitmap =
    typeof window !== 'undefined' && typeof createImageBitmap === 'function'

  const shouldKeepIndex = useCallback(
    (idx: number, target: number): boolean => {
      return Math.abs(idx - target) <= windowRadius
    },
    [windowRadius]
  )

  const evictOutsideWindow = useCallback(
    (target: number) => {
      for (let i = 0; i < LENS_TOTAL_FRAMES; i++) {
        if (shouldKeepIndex(i, target)) continue

        const ctrl = inFlightRef.current.get(i)
        if (ctrl) {
          ctrl.abort()
          inFlightRef.current.delete(i)
        }

        const existing = framesRef.current[i]
        if (existing) {
          framesRef.current[i] = null
          if (isBitmap(existing)) {
            try {
              existing.close()
            } catch {
              // ignore already closed
            }
          }
        }
      }
    },
    [shouldKeepIndex]
  )

  const decodeFrame = useCallback(
    async (idx: number, signal?: AbortSignal): Promise<LensDecodedFrame | null> => {
      const url = LENS_FRAME_URLS[idx]
      if (!url) return null

      if (supportsBitmap) {
        const res = await fetch(url, { signal })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const blob = await res.blob()
        if (signal?.aborted) return null
        return await createImageBitmap(blob)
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
    [supportsBitmap]
  )

  const pumpWindowQueue = useCallback(() => {
    if (!isMountedRef.current || LENS_TOTAL_FRAMES === 0) return

    const target = currentTargetRef.current
    const dir = scrollDirRef.current
    const minIdx = Math.max(0, target - windowRadius)
    const maxIdx = Math.min(LENS_TOTAL_FRAMES - 1, target + windowRadius)

    const candidates: number[] = []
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
      if (activeDecodesRef.current >= MAX_CONCURRENT_DECODES) break
      if (framesRef.current[idx] || inFlightRef.current.has(idx)) continue

      const ctrl = new AbortController()
      inFlightRef.current.set(idx, ctrl)
      activeDecodesRef.current += 1

      decodeFrame(idx, ctrl.signal)
        .then((decoded) => {
          inFlightRef.current.delete(idx)
          activeDecodesRef.current = Math.max(0, activeDecodesRef.current - 1)

          if (!decoded) return

          if (!isMountedRef.current || !shouldKeepIndex(idx, currentTargetRef.current)) {
            if (isBitmap(decoded)) {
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
  }, [decodeFrame, shouldKeepIndex, windowRadius])

  const setTargetIndex = useCallback(
    (rawIndex: number) => {
      if (LENS_TOTAL_FRAMES === 0) return
      const clamped = Math.max(0, Math.min(LENS_TOTAL_FRAMES - 1, Math.round(rawIndex)))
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

  useEffect(() => {
    isMountedRef.current = true
    if (LENS_TOTAL_FRAMES === 0) return

    let cancelled = false

    const init = async () => {
      // 1. Preload frame 1 (index 0) first
      if (!framesRef.current[0] && !inFlightRef.current.has(0)) {
        const ctrl = new AbortController()
        inFlightRef.current.set(0, ctrl)
        try {
          const decoded = await decodeFrame(0, ctrl.signal)
          inFlightRef.current.delete(0)
          if (!cancelled && decoded) {
            framesRef.current[0] = decoded
            frameVersionRef.current += 1
          } else if (decoded && isBitmap(decoded)) {
            decoded.close()
          }
        } catch {
          inFlightRef.current.delete(0)
        }
      }

      if (cancelled) return

      // 2. Decode initial window around index 0
      currentTargetRef.current = 0
      pumpWindowQueue()

      // 3. Warm remaining URLs into browser HTTP cache in batches of 10 without retaining extra bitmaps
      const warmRemainingInBatches = async () => {
        for (let start = 1; start < LENS_TOTAL_FRAMES; start += PRELOAD_BATCH_SIZE) {
          if (cancelled || !isMountedRef.current) return
          const end = Math.min(start + PRELOAD_BATCH_SIZE, LENS_TOTAL_FRAMES)
          const batchPromises: Promise<void>[] = []

          for (let i = start; i < end; i++) {
            const url = LENS_FRAME_URLS[i]
            if (!url) continue
            batchPromises.push(
              fetch(url)
                .then(() => undefined)
                .catch(() => undefined)
            )
          }

          await Promise.allSettled(batchPromises)
        }
      }

      warmRemainingInBatches()
    }

    init()

    return () => {
      cancelled = true
      isMountedRef.current = false

      inFlightRef.current.forEach((ctrl) => ctrl.abort())
      inFlightRef.current.clear()

      for (let i = 0; i < LENS_TOTAL_FRAMES; i++) {
        const item = framesRef.current[i]
        framesRef.current[i] = null
        if (item && isBitmap(item)) {
          try {
            item.close()
          } catch {
            // ignore
          }
        }
      }
    }
  }, [decodeFrame, pumpWindowQueue])

  const getExactLoadedImage = useCallback((targetIndex: number): LensDecodedFrame | null => {
    if (LENS_TOTAL_FRAMES === 0) return null
    const clamped = Math.max(0, Math.min(LENS_TOTAL_FRAMES - 1, targetIndex))
    const frame = framesRef.current[clamped]
    return isLensFrameDrawable(frame) ? frame : null
  }, [])

  const getNearestLoadedImage = useCallback((targetIndex: number): LensDecodedFrame | null => {
    if (LENS_TOTAL_FRAMES === 0) return null
    const clamped = Math.max(0, Math.min(LENS_TOTAL_FRAMES - 1, targetIndex))

    const exact = framesRef.current[clamped]
    if (isLensFrameDrawable(exact)) return exact

    for (let delta = 1; delta < LENS_TOTAL_FRAMES; delta++) {
      const lower = clamped - delta
      if (lower >= 0) {
        const f = framesRef.current[lower]
        if (isLensFrameDrawable(f)) return f
      }
      const upper = clamped + delta
      if (upper < LENS_TOTAL_FRAMES) {
        const f = framesRef.current[upper]
        if (isLensFrameDrawable(f)) return f
      }
    }

    return null
  }, [])

  return {
    frameCount: LENS_TOTAL_FRAMES,
    isMobile,
    windowRadius,
    lastFrameUrl: LENS_FRAME_URLS[LENS_TOTAL_FRAMES - 1],
    frameVersionRef,
    setTargetIndex,
    getNearestLoadedImage,
    getExactLoadedImage,
  }
}
