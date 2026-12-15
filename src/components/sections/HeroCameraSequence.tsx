import React, { useEffect, useRef, useState } from 'react'
import {
  useImageSequence,
  DecodedFrame,
  getFrameDimensions,
  isFrameDrawable,
} from '../../hooks/useImageSequence'

export interface HeroCameraSequenceProps {
  mode?: 'scroll' | 'autoplay'
  scrollProgress?: number | React.MutableRefObject<number>
  offsetX?: number | React.MutableRefObject<number>
  zoomDesktop?: number
  className?: string
  fit?: 'cover' | 'contain'
}

const CROSSFADE_END = 0.08
const SCRUB_END = 0.94
export const CAMERA_ZOOM = 1.25 // Desktop zoom (mobile always 1.0)

export const HeroCameraSequence: React.FC<HeroCameraSequenceProps> = ({
  mode = 'scroll',
  scrollProgress = 0,
  offsetX = 0,
  zoomDesktop = CAMERA_ZOOM,
  className = '',
  fit = 'cover',
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const {
    frameCount,
    usefulStartIndex,
    usefulEndIndex,
    beautyFrameIndex,
    isMobileSet,
    firstFrameLoaded,
    frameVersionRef,
    setTargetIndex,
    getNearestLoadedImage,
    getExactLoadedImage,
  } = useImageSequence()

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false)
  const [isVisible, setIsVisible] = useState<boolean>(true)

  // Cached stage dimensions to avoid layout reads inside scroll / rAF loops
  const sizeRef = useRef<{ width: number; height: number; dpr: number; isDesktop: boolean }>({
    width: 1,
    height: 1,
    dpr: 1,
    isDesktop: !isMobileSet,
  })

  // Motion preference detection
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches)
    }
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  // Visibility / Tab hidden detection to pause rAF
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(document.visibilityState === 'visible')
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  // IntersectionObserver to pause rAF when hero is scrolled out of viewport
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting && document.visibilityState === 'visible')
      },
      { threshold: 0 }
    )
    observer.observe(container)

    return () => observer.disconnect()
  }, [])

  // Main canvas rendering & rAF loop
  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container || frameCount === 0) return

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const maxDpr = isMobileSet ? 1.5 : 2

    const syncSize = () => {
      const rect = container.getBoundingClientRect()
      const width = Math.max(1, Math.round(rect.width))
      const height = Math.max(1, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
      const isDesktop = !isMobileSet && window.innerWidth >= 1024

      sizeRef.current = { width, height, dpr, isDesktop }

      const canvasWidth = Math.round(width * dpr)
      const canvasHeight = Math.round(height * dpr)
      if (canvas.width !== canvasWidth || canvas.height !== canvasHeight) {
        canvas.width = canvasWidth
        canvas.height = canvasHeight
        canvas.style.width = `${width}px`
        canvas.style.height = `${height}px`
      }
    }

    syncSize()

    let animationFrameId: number | null = null
    let lastRenderedKey = ''
    let lastFrameVersion = -1
    let lastDrawnPrimaryImg: DecodedFrame | null = null
    let lastDrawnSecondaryImg: DecodedFrame | null = null
    let hasLoggedDrawError = false

    const getRawProgress = (): number => {
      if (prefersReducedMotion) return 0
      const raw =
        typeof scrollProgress === 'number'
          ? scrollProgress
          : scrollProgress?.current ?? 0
      return Math.max(0, Math.min(1, raw))
    }

    const getTargetOffsetX = (): number => {
      if (prefersReducedMotion || isMobileSet) return 0
      if (typeof offsetX === 'number') return offsetX
      if (typeof offsetX?.current === 'number') return offsetX.current
      return 0
    }

    let currentProgress = getRawProgress()
    let targetProgress = currentProgress
    let currentOffsetX = getTargetOffsetX()
    let targetOffsetX = currentOffsetX

    // Autoplay tracking (fractional frame index)
    let autoplayStartTime: number | null = null
    const fps = 24
    const totalAutoplayFrames = usefulEndIndex - usefulStartIndex
    let currentAutoplayFrame = usefulStartIndex
    let targetAutoplayFrame = usefulStartIndex

    const updateTargets = (timestamp: number) => {
      if (prefersReducedMotion) {
        targetProgress = 0
        targetOffsetX = 0
        return
      }

      targetOffsetX = getTargetOffsetX()

      if (mode === 'autoplay') {
        if (autoplayStartTime === null) autoplayStartTime = timestamp
        const elapsedSeconds = (timestamp - autoplayStartTime) / 1000
        const frameAdvance = elapsedSeconds * fps
        targetAutoplayFrame = Math.min(
          usefulEndIndex,
          usefulStartIndex + Math.min(totalAutoplayFrames, frameAdvance)
        )
        setTargetIndex(targetAutoplayFrame)
      } else {
        targetProgress = getRawProgress()
        if (targetProgress >= SCRUB_END) {
          setTargetIndex(beautyFrameIndex)
        } else if (targetProgress <= CROSSFADE_END) {
          setTargetIndex(usefulStartIndex)
        } else {
          const scrubT = (targetProgress - CROSSFADE_END) / (SCRUB_END - CROSSFADE_END)
          setTargetIndex(usefulStartIndex + scrubT * (usefulEndIndex - usefulStartIndex))
        }
      }
    }

    const drawImageOnStage = (
      img: DecodedFrame,
      offsetRatio: number,
      alpha: number
    ) => {
      if (!isFrameDrawable(img)) return
      const { width: imgW, height: imgH } = getFrameDimensions(img)
      if (imgW === 0 || imgH === 0) return

      const { width, height, isDesktop } = sizeRef.current
      const zoom = isDesktop ? zoomDesktop : 1.0
      const baseScale =
        fit === 'contain'
          ? Math.min(width / imgW, height / imgH)
          : Math.max(width / imgW, height / imgH)
      const scale = baseScale * zoom

      const renderW = Math.round(imgW * scale)
      const renderH = Math.round(imgH * scale)

      const shiftX = isDesktop ? Math.round(width * offsetRatio) : 0
      const dx = Math.round((width - renderW) / 2 + shiftX)
      const centerY = isDesktop ? height * 0.5 : height * 0.42
      const dy = Math.round(centerY - renderH / 2)

      ctx.globalAlpha = alpha
      ctx.drawImage(img, dx, dy, renderW, renderH)
    }

    const drawFrameBlend = (
      primaryIdx: number,
      secondaryIdx: number | null,
      secondaryAlpha: number,
      offsetRatio: number,
      renderKey: string
    ) => {
      const { width, height, dpr } = sizeRef.current

      const primaryImg = getNearestLoadedImage(primaryIdx)
      if (!isFrameDrawable(primaryImg)) return

      const secondaryImg =
        secondaryIdx !== null && secondaryAlpha >= 0.02
          ? getExactLoadedImage(secondaryIdx)
          : null

      const currentVersion = frameVersionRef.current
      const fullKey = `${renderKey}|off:${Math.round(offsetRatio * 1000)}|${width}x${height}`
      if (
        fullKey === lastRenderedKey &&
        currentVersion === lastFrameVersion &&
        primaryImg === lastDrawnPrimaryImg &&
        secondaryImg === lastDrawnSecondaryImg
      ) {
        return
      }

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'

      ctx.globalAlpha = 1
      ctx.fillStyle = '#050505'
      ctx.fillRect(0, 0, width, height)

      drawImageOnStage(primaryImg, offsetRatio, 1)

      if (secondaryImg) {
        drawImageOnStage(secondaryImg, offsetRatio, secondaryAlpha)
      }

      ctx.restore()

      lastRenderedKey = fullKey
      lastFrameVersion = currentVersion
      lastDrawnPrimaryImg = primaryImg
      lastDrawnSecondaryImg = secondaryImg
    }

    const drawState = () => {
      if (prefersReducedMotion) {
        drawFrameBlend(beautyFrameIndex, null, 0, 0, `reduced-${beautyFrameIndex}`)
        return
      }

      if (mode === 'autoplay') {
        const floorIdx = Math.floor(currentAutoplayFrame)
        const ceilIdx = Math.min(usefulEndIndex, Math.ceil(currentAutoplayFrame))
        const frac = currentAutoplayFrame - floorIdx
        const blendIdx = ceilIdx !== floorIdx && frac >= 0.02 ? ceilIdx : null
        drawFrameBlend(
          floorIdx,
          blendIdx,
          frac,
          currentOffsetX,
          `auto-${floorIdx}-${Math.round(frac * 100)}`
        )
        return
      }

      const p = currentProgress

      if (p >= SCRUB_END) {
        drawFrameBlend(
          beautyFrameIndex,
          null,
          0,
          currentOffsetX,
          `hold-${beautyFrameIndex}`
        )
      } else if (p <= CROSSFADE_END) {
        const blend = Math.max(0, Math.min(1, p / CROSSFADE_END))
        const blendIdx = blend >= 0.02 ? usefulStartIndex : null
        drawFrameBlend(
          beautyFrameIndex,
          blendIdx,
          blend,
          currentOffsetX,
          `xfade-${Math.round(blend * 100)}`
        )
      } else {
        const scrubT = (p - CROSSFADE_END) / (SCRUB_END - CROSSFADE_END)
        const frameFloat =
          usefulStartIndex + scrubT * (usefulEndIndex - usefulStartIndex)
        const floorIdx = Math.floor(frameFloat)
        const ceilIdx = Math.min(usefulEndIndex, Math.ceil(frameFloat))
        const frac = frameFloat - floorIdx
        const blendIdx = ceilIdx !== floorIdx && frac >= 0.02 ? ceilIdx : null

        drawFrameBlend(
          floorIdx,
          blendIdx,
          frac,
          currentOffsetX,
          `scrub-${floorIdx}-${Math.round(frac * 100)}`
        )
      }
    }

    // Main rAF loop wrapped in try/catch for low-memory resilience
    const renderLoop = (timestamp: number) => {
      try {
        if (!isVisible) {
          animationFrameId = requestAnimationFrame(renderLoop)
          return
        }

        updateTargets(timestamp)

        if (prefersReducedMotion) {
          currentProgress = 0
          currentOffsetX = 0
          drawState()
          return
        }

        if (mode === 'autoplay') {
          const diffAuto = targetAutoplayFrame - currentAutoplayFrame
          if (Math.abs(diffAuto) > 0.005) {
            currentAutoplayFrame += diffAuto * 0.12
          } else {
            currentAutoplayFrame = targetAutoplayFrame
          }
        } else {
          const diffP = targetProgress - currentProgress
          if (Math.abs(diffP) > 0.0001) {
            currentProgress += diffP * 0.12
          } else {
            currentProgress = targetProgress
          }
        }

        const diffOff = targetOffsetX - currentOffsetX
        if (Math.abs(diffOff) > 0.0001) {
          currentOffsetX += diffOff * 0.12
        } else {
          currentOffsetX = targetOffsetX
        }

        drawState()
      } catch (err) {
        if (!hasLoggedDrawError) {
          hasLoggedDrawError = true
          console.warn('[HeroCameraSequence] Draw frame skipped safely:', err)
        }
      }

      animationFrameId = requestAnimationFrame(renderLoop)
    }

    try {
      drawState()
    } catch (err) {
      if (!hasLoggedDrawError) {
        hasLoggedDrawError = true
        console.warn('[HeroCameraSequence] Initial draw recovered:', err)
      }
    }

    animationFrameId = requestAnimationFrame(renderLoop)

    const resizeObserver = new ResizeObserver(() => {
      try {
        syncSize()
        lastRenderedKey = ''
        drawState()
      } catch {
        // Ignore resize race
      }
    })
    resizeObserver.observe(container)

    return () => {
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId)
      resizeObserver.disconnect()
    }
  }, [
    frameCount,
    usefulStartIndex,
    usefulEndIndex,
    beautyFrameIndex,
    isMobileSet,
    firstFrameLoaded,
    frameVersionRef,
    scrollProgress,
    offsetX,
    mode,
    isVisible,
    prefersReducedMotion,
    setTargetIndex,
    getNearestLoadedImage,
    getExactLoadedImage,
    fit,
    zoomDesktop,
  ])

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full flex items-center justify-center select-none pointer-events-none overflow-hidden bg-[#050505] ${className}`}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Vintage film camera animation"
        tabIndex={-1}
        className="w-full h-full block focus:outline-none"
      />
    </div>
  )
}
