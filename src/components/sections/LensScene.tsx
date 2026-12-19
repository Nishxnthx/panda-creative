import React, { Component, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { studioInfo } from '../../data/content'
import {
  useLensSequence,
  LensDecodedFrame,
  getLensFrameDimensions,
  isLensFrameDrawable,
} from '../../hooks/useLensSequence'
import { Button } from '../ui/Button'

gsap.registerPlugin(ScrollTrigger)
if (typeof window !== 'undefined') {
  ScrollTrigger.config({ ignoreMobileResize: true })
}

export const PIN_VH_DESKTOP = 300
export const PIN_VH_MOBILE = 240

const DESKTOP_CANVAS_MASK_STYLE: React.CSSProperties = {
  WebkitMaskImage:
    'linear-gradient(to right, transparent, black 22%, black 78%, transparent)',
  maskImage:
    'linear-gradient(to right, transparent, black 22%, black 78%, transparent)',
}

const DESKTOP_STAGE_BG_STYLE: React.CSSProperties = {
  background:
    'radial-gradient(ellipse at 50% 35%, #8fa39f 0%, #3c4c4b 38%, #1b2422 70%, #0e0e0f 100%)',
}

interface LensErrorBoundaryState {
  hasError: boolean
}

class LensErrorBoundary extends Component<{ children: React.ReactNode }, LensErrorBoundaryState> {
  state: LensErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): LensErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(err: Error) {
    console.warn('[LensErrorBoundary] Scene suppressed after error:', err)
  }

  render() {
    if (this.state.hasError) {
      return null
    }
    return this.props.children
  }
}

const LensSceneInner: React.FC = () => {
  const triggerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLElement>(null)
  const canvasWrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const textWrapRef = useRef<HTMLDivElement>(null)

  const scrollProgressRef = useRef<number>(0)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false)
  const [isVisible, setIsVisible] = useState<boolean>(true)

  const {
    frameCount,
    isMobile,
    lastFrameUrl,
    frameVersionRef,
    setTargetIndex,
    getNearestLoadedImage,
    getExactLoadedImage,
  } = useLensSequence()

  const sizeRef = useRef<{ width: number; height: number; dpr: number; isDesktop: boolean }>({
    width: 1,
    height: 1,
    dpr: 1,
    isDesktop: !isMobile,
  })

  // Reduced-motion detection
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches)
    }
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  // Pause rAF when tab is hidden or stage is offscreen
  useEffect(() => {
    const handleVisibility = () => {
      setIsVisible(document.visibilityState === 'visible')
    }
    document.addEventListener('visibilitychange', handleVisibility)

    const stage = stageRef.current
    let observer: IntersectionObserver | null = null
    if (stage) {
      observer = new IntersectionObserver(
        ([entry]) => {
          setIsVisible(entry.isIntersecting && document.visibilityState === 'visible')
        },
        { threshold: 0 }
      )
      observer.observe(stage)
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      observer?.disconnect()
    }
  }, [])

  // GSAP pinned ScrollTrigger & text reveal (0.62 -> 0.92, hidden before 0.55)
  useEffect(() => {
    const trigger = triggerRef.current
    const stage = stageRef.current
    const textWrap = textWrapRef.current
    if (!trigger || !stage || prefersReducedMotion || frameCount === 0) return

    const ctx = gsap.context(() => {
      const isDesktop = !isMobile && window.innerWidth >= 1024
      const scrollDistance = isDesktop ? `+=${PIN_VH_DESKTOP}%` : `+=${PIN_VH_MOBILE}%`

      if (textWrap) {
        gsap.set(textWrap, { opacity: 0, y: 20 })
        textWrap.setAttribute('aria-hidden', 'true')
        textWrap.style.pointerEvents = 'none'
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: trigger,
          pin: stage,
          start: 'top top',
          end: () => scrollDistance,
          scrub: 0.4,
          pinSpacing: true,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            if (textWrap) {
              textWrap.style.willChange = self.isActive ? 'transform, opacity' : 'auto'
            }
          },
          onUpdate: (self) => {
            const p = self.progress
            scrollProgressRef.current = p

            if (textWrap) {
              const isCtaInteractive = p >= 0.65
              textWrap.setAttribute('aria-hidden', isCtaInteractive ? 'false' : 'true')
              textWrap.style.pointerEvents = isCtaInteractive ? 'auto' : 'none'
            }
          },
        },
      })

      // Ensure total timeline duration spans 0..1 cleanly so progress aligns 1:1
      tl.to({}, { duration: 1 }, 0)

      if (textWrap) {
        tl.to(
          textWrap,
          {
            opacity: 1,
            y: 0,
            duration: 0.30,
            ease: 'power2.out',
          },
          0.62
        )
      }
    }, triggerRef)

    const handleResize = () => {
      if (!isMobile) {
        ScrollTrigger.refresh()
      }
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      ctx.revert()
    }
  }, [prefersReducedMotion, isMobile, frameCount])

  // Canvas render + single rAF loop with lerp 0.12 and fractional floor/ceil blending
  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = canvasWrapRef.current
    if (!canvas || !wrap || frameCount === 0 || prefersReducedMotion) return

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const maxDpr = isMobile ? 1.5 : 2

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect()
      const width = Math.max(1, Math.round(rect.width))
      const height = Math.max(1, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
      const isDesktop = !isMobile && window.innerWidth >= 1024

      sizeRef.current = { width, height, dpr, isDesktop }

      const canvasW = Math.round(width * dpr)
      const canvasH = Math.round(height * dpr)
      if (canvas.width !== canvasW || canvas.height !== canvasH) {
        canvas.width = canvasW
        canvas.height = canvasH
        canvas.style.width = `${width}px`
        canvas.style.height = `${height}px`
      }
    }

    syncSize()

    let rafId: number | null = null
    let currentFrame = 0
    let targetFrame = 0
    let lastRenderedKey = ''
    let lastFrameVersion = -1
    let lastFloorImg: LensDecodedFrame | null = null
    let lastCeilImg: LensDecodedFrame | null = null
    let hasLoggedError = false

    const drawImage = (img: LensDecodedFrame, alpha: number) => {
      if (!isLensFrameDrawable(img)) return
      const { width: imgW, height: imgH } = getLensFrameDimensions(img)
      if (imgW === 0 || imgH === 0) return

      const { width, height, isDesktop } = sizeRef.current

      // Contain at full stage height on desktop; cover full portrait screen on mobile
      const scale = isDesktop
        ? Math.min(width / imgW, height / imgH)
        : Math.max(width / imgW, height / imgH)

      const renderW = Math.round(imgW * scale)
      const renderH = Math.round(imgH * scale)
      const dx = Math.round((width - renderW) / 2)
      const dy = Math.round((height - renderH) / 2)

      ctx.globalAlpha = alpha
      ctx.drawImage(img, dx, dy, renderW, renderH)
    }

    const drawFrameAt = (frameFloat: number) => {
      const { width, height, dpr } = sizeRef.current
      const maxIndex = frameCount - 1
      const clamped = Math.max(0, Math.min(maxIndex, frameFloat))

      const floorIdx = Math.floor(clamped)
      const ceilIdx = Math.min(maxIndex, Math.ceil(clamped))
      const frac = clamped - floorIdx

      const floorImg = getNearestLoadedImage(floorIdx)
      if (!isLensFrameDrawable(floorImg)) return

      const ceilImg =
        ceilIdx !== floorIdx && frac >= 0.02 ? getExactLoadedImage(ceilIdx) : null

      const currentVersion = frameVersionRef.current
      const renderKey = `${floorIdx}-${Math.round(frac * 100)}|${width}x${height}`
      if (
        renderKey === lastRenderedKey &&
        currentVersion === lastFrameVersion &&
        floorImg === lastFloorImg &&
        ceilImg === lastCeilImg
      ) {
        return
      }

      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'

      // Preserve exact original colours; base clear matches dark frame edge
      ctx.globalAlpha = 1
      ctx.fillStyle = '#0e0e0f'
      ctx.fillRect(0, 0, width, height)

      drawImage(floorImg, 1)

      if (ceilImg) {
        drawImage(ceilImg, frac)
      }

      ctx.restore()

      lastRenderedKey = renderKey
      lastFrameVersion = currentVersion
      lastFloorImg = floorImg
      lastCeilImg = ceilImg
    }

    const renderLoop = () => {
      try {
        if (!isVisible) {
          rafId = requestAnimationFrame(renderLoop)
          return
        }

        const p = Math.max(0, Math.min(1, scrollProgressRef.current))
        targetFrame = p * (frameCount - 1)
        setTargetIndex(targetFrame)

        const diff = targetFrame - currentFrame
        if (Math.abs(diff) > 0.005) {
          currentFrame += diff * 0.12
        } else {
          currentFrame = targetFrame
        }

        drawFrameAt(currentFrame)
      } catch (err) {
        if (!hasLoggedError) {
          hasLoggedError = true
          console.warn('[LensScene] Draw recovered safely:', err)
        }
      }

      rafId = requestAnimationFrame(renderLoop)
    }

    try {
      drawFrameAt(0)
    } catch {
      // Wait for frame 0 load
    }

    rafId = requestAnimationFrame(renderLoop)

    const resizeObserver = new ResizeObserver(() => {
      try {
        syncSize()
        lastRenderedKey = ''
        drawFrameAt(currentFrame)
      } catch {
        // Ignore resize race
      }
    })
    resizeObserver.observe(wrap)

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
    }
  }, [
    frameCount,
    isMobile,
    isVisible,
    prefersReducedMotion,
    frameVersionRef,
    setTargetIndex,
    getNearestLoadedImage,
    getExactLoadedImage,
  ])

  if (frameCount === 0) return null

  // ==========================================
  // REDUCED MOTION VIEW (Static last frame + tagline + CTA)
  // ==========================================
  if (prefersReducedMotion) {
    return (
      <section
        id="lens-scene"
        aria-label="Camera lens showcase"
        className="relative w-full bg-[#0e0e0f] overflow-hidden py-16"
        style={!isMobile ? DESKTOP_STAGE_BG_STYLE : undefined}
      >
        <div
          className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_bottom,#0e0e0f_0%,transparent_10%,transparent_90%,#0e0e0f_100%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-4xl mx-auto px-4 flex flex-col items-center text-center gap-8">
          {lastFrameUrl && (
            <div
              className="w-full max-w-[340px] sm:max-w-[380px] aspect-[9/16] overflow-hidden rounded-xl"
              style={!isMobile ? DESKTOP_CANVAS_MASK_STYLE : undefined}
            >
              <img
                src={lastFrameUrl}
                alt="Camera zoom lens viewfinder"
                className="w-full h-full object-contain block"
              />
            </div>
          )}

          <div className="relative flex flex-col items-center justify-center px-6 py-8">
            <div
              className="absolute -inset-8 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(14,14,15,0.6)_0%,transparent_72%)]"
              aria-hidden="true"
            />
            <p className="relative z-10 font-script text-3xl sm:text-4xl md:text-5xl text-[#c9a24e] leading-snug mb-6">
              {studioInfo.tagline}
            </p>
            <div className="relative z-10">
              <Button variant="outline" href="#work" showArrow={false}>
                View our work
              </Button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  // ==========================================
  // FULL-SCREEN PINNED LENS SCROLL SCENE
  // ==========================================
  return (
    <div ref={triggerRef} className="relative w-full bg-[#0e0e0f]">
      <section
        id="lens-scene"
        ref={stageRef}
        aria-label="Camera lens scroll showcase"
        className="relative w-full min-h-[100svh] h-[100svh] overflow-hidden bg-[#0e0e0f]"
        style={!isMobile ? DESKTOP_STAGE_BG_STYLE : undefined}
      >
        {/* Canvas Container (contain + horizontal edge mask on desktop; full cover on mobile) */}
        <div
          ref={canvasWrapRef}
          className="absolute inset-0 z-0 w-full h-full pointer-events-none overflow-hidden"
          style={!isMobile ? DESKTOP_CANVAS_MASK_STYLE : undefined}
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Rotating camera zoom lens animation"
            tabIndex={-1}
            className="w-full h-full block focus:outline-none"
          />
        </div>

        {/* 10% Top & Bottom vertical blend into #0e0e0f */}
        <div
          className="absolute inset-0 z-10 pointer-events-none bg-[linear-gradient(to_bottom,#0e0e0f_0%,transparent_10%,transparent_90%,#0e0e0f_100%)]"
          aria-hidden="true"
        />

        {/* Centered Tagline & View Our Work CTA (fades in 0.62 -> 0.92, hidden before 0.55) */}
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none px-4">
          <div
            ref={textWrapRef}
            aria-hidden="true"
            className="relative flex flex-col items-center text-center max-w-2xl px-6 py-10 opacity-0 pointer-events-none"
          >
            {/* Soft dark radial contrast backing for light transition frames */}
            <div
              className="absolute -inset-10 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(14,14,15,0.6)_0%,transparent_72%)]"
              aria-hidden="true"
            />

            <p className="relative z-10 font-script text-3xl sm:text-5xl md:text-6xl text-[#c9a24e] leading-snug mb-8">
              {studioInfo.tagline}
            </p>

            <div className="relative z-10">
              <Button variant="outline" href="#work" showArrow={false}>
                View our work
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export const LensScene: React.FC = () => (
  <LensErrorBoundary>
    <LensSceneInner />
  </LensErrorBoundary>
)
