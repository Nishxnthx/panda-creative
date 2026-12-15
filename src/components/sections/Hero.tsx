import React, { Component, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { studioInfo, heroStoryPhotos } from '../../data/content'
import {
  STORY_PHOTO_URLS,
  detectIsMobileHero,
  loadActiveBeautyFrameUrl,
} from '../../hooks/useImageSequence'
import { Button } from '../ui/Button'
import { Magnetic } from '../effects/Magnetic'
import { HeroCameraSequence } from './HeroCameraSequence'
import { HeroStageDecor } from './HeroStageDecor'

// Register ScrollTrigger and ignore mobile address-bar resize jumps (without normalizeScroll)
gsap.registerPlugin(ScrollTrigger)
if (typeof window !== 'undefined') {
  ScrollTrigger.config({ ignoreMobileResize: true })
}

export const PIN_VH_DESKTOP = 300
export const PIN_VH_MOBILE = 200

interface PhotoWindowConfig {
  start: number
  end: number
  side: 'left' | 'right'
  slotX: string
  slotY: string
  driftX: string
  driftY: string
  restRotation: number
  ejectRotation: number
}

const PHOTO_WINDOWS: PhotoWindowConfig[] = [
  {
    start: 0.14,
    end: 0.38,
    side: 'left',
    slotX: '-30vw',
    slotY: '-4vh',
    driftX: '-36vw',
    driftY: '-7vh',
    restRotation: -5,
    ejectRotation: -25,
  },
  {
    start: 0.34,
    end: 0.58,
    side: 'right',
    slotX: '30vw',
    slotY: '6vh',
    driftX: '36vw',
    driftY: '3vh',
    restRotation: 5,
    ejectRotation: 25,
  },
  {
    start: 0.54,
    end: 0.76,
    side: 'left',
    slotX: '-30vw',
    slotY: '-4vh',
    driftX: '-36vw',
    driftY: '-7vh',
    restRotation: -5,
    ejectRotation: -25,
  },
  {
    start: 0.72,
    end: 0.90,
    side: 'right',
    slotX: '30vw',
    slotY: '6vh',
    driftX: '36vw',
    driftY: '3vh',
    restRotation: 5,
    ejectRotation: 25,
  },
]

const POLAROID_CAPTION_FONT: React.CSSProperties = {
  fontFamily: "'Segoe Script', 'Bradley Hand', cursive",
}

// ==========================================
// SHARED HERO TEXT BLOCK (untouched copy & styling, mobile-safe pill background)
// ==========================================
const HeroTextContent: React.FC<{ animateWords?: boolean }> = ({ animateWords = true }) => {
  const maskClass = animateWords ? 'hero-mask-word ' : ''
  return (
    <>
      {/* Coimbatore Location Pill (solid rgba on mobile, backdrop-blur on desktop) */}
      <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[rgba(14,14,15,0.82)] lg:bg-white/10 lg:backdrop-blur-md border border-white/15 mb-6 shadow-sm">
        <span className="w-2.5 h-2.5 rounded-full bg-[#25d366] animate-pulse" />
        <span className="text-xs uppercase font-extrabold tracking-widest text-[#f4f1ea]">
          {studioInfo.location}
        </span>
      </div>

      {/* H1 "PANDA CREATIVE" with Glitch Shadow */}
      <div className="overflow-hidden mb-1">
        <h1 className={`${maskClass}heading-glitch text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-white tracking-tight`}>
          PANDA CREATIVE
        </h1>
      </div>

      {/* H2 "PHOTOGRAPHY" with wide letter-spacing */}
      <div className="overflow-hidden mb-4">
        <h2 className={`${maskClass}heading-wide text-2xl sm:text-4xl md:text-5xl text-[#e8e8ec] tracking-[0.22em] font-extrabold`}>
          PHOTOGRAPHY
        </h2>
      </div>

      {/* Script Tagline */}
      <div className="overflow-hidden mb-4">
        <p className={`${maskClass}font-script text-2xl sm:text-3xl md:text-4xl text-[#e0c386] leading-snug`}>
          {studioInfo.tagline}
        </p>
      </div>

      {/* Secondary Subline */}
      <div className="overflow-hidden mb-8 max-w-xl">
        <p className={`${maskClass}text-sm sm:text-base text-white/80 leading-relaxed font-medium`}>
          {studioInfo.subline}
        </p>
      </div>

      {/* CTA Buttons */}
      <div className="flex flex-wrap items-center gap-4">
        <Magnetic strength={0.3}>
          <Button variant="pink" href="#contact">
            Book now
          </Button>
        </Magnetic>
        <Magnetic strength={0.25}>
          <Button variant="outline" href="#work" showArrow={false}>
            View our work
          </Button>
        </Magnetic>
      </div>
    </>
  )
}

// ==========================================
// STATIC FALLBACK ON ERROR BOUNDARY CATCH
// ==========================================
const HeroStaticFallback: React.FC = () => {
  const [beautyUrl, setBeautyUrl] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    loadActiveBeautyFrameUrl().then((url) => {
      if (active && url) {
        setBeautyUrl(url)
        ;(window as unknown as { __heroFrame1Loaded?: boolean }).__heroFrame1Loaded = true
        window.dispatchEvent(new CustomEvent('hero-frame-1-loaded'))
      }
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <section
      id="hero"
      className="relative w-full min-h-[100svh] bg-[#050505] pt-24 pb-16 flex items-center overflow-hidden"
    >
      {beautyUrl && (
        <img
          src={beautyUrl}
          alt="Vintage film camera"
          className="absolute inset-0 w-full h-full object-cover opacity-80 lg:object-right pointer-events-none"
        />
      )}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_bottom,#0e0e0f_0%,transparent_10%,transparent_90%,#0e0e0f_100%)] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,rgba(14,14,15,0.88)_0%,transparent_65%)] pointer-events-none"
        aria-hidden="true"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-xl lg:max-w-2xl flex flex-col items-start text-left">
          <HeroTextContent animateWords={false} />
        </div>
      </div>
    </section>
  )
}

interface ErrorBoundaryState {
  hasError: boolean
}

class HeroErrorBoundary extends Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(err: Error) {
    console.warn('[HeroErrorBoundary] Rendered static fallback:', err)
  }

  render() {
    if (this.state.hasError) {
      return <HeroStaticFallback />
    }
    return this.props.children
  }
}

// ==========================================
// MAIN HERO SCENE
// ==========================================
const HeroScene: React.FC = () => {
  const triggerRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const leftContentRef = useRef<HTMLDivElement>(null)
  const textGradientRef = useRef<HTMLDivElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)
  const polaroidRefs = useRef<(HTMLDivElement | null)[]>([])
  const polaroidFloatRefs = useRef<(HTMLDivElement | null)[]>([])

  const scrollProgressRef = useRef<number>(0)
  const cameraOffsetRef = useRef<number>(0.24)
  const isPinnedRef = useRef<boolean>(false)

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false)

  const storyPhotos = STORY_PHOTO_URLS.map((src, idx) => ({
    src,
    caption: heroStoryPhotos[idx]?.caption ?? '',
    alt: heroStoryPhotos[idx]?.alt ?? 'Event photography',
    win: PHOTO_WINDOWS[idx],
  })).filter((item) => Boolean(item.win))

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches)
    }
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    const trigger = triggerRef.current
    const hero = heroRef.current
    const leftContent = leftContentRef.current
    const textGradient = textGradientRef.current
    const flashEl = flashRef.current

    if (!trigger || !hero || prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const isMobile = detectIsMobileHero()
      const isDesktop = !isMobile && window.innerWidth >= 1024
      const scrollDistance = isDesktop ? `+=${PIN_VH_DESKTOP}%` : `+=${PIN_VH_MOBILE}%`

      // 1. Hero mask words entrance (avoid heavy filter blur on mobile)
      const maskWords = hero.querySelectorAll('.hero-mask-word')
      if (maskWords.length > 0) {
        gsap.fromTo(
          maskWords,
          isDesktop
            ? { y: 50, opacity: 0, filter: 'blur(8px)' }
            : { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            ...(isDesktop ? { filter: 'blur(0px)' } : {}),
            duration: isDesktop ? 1 : 0.75,
            stagger: 0.1,
            ease: 'power3.out',
            delay: 0.2,
          }
        )
      }

      const cameraOffset = { x: isDesktop ? 0.24 : 0 }
      cameraOffsetRef.current = cameraOffset.x

      if (leftContent) gsap.set(leftContent, { opacity: 1, y: 0 })
      if (textGradient) gsap.set(textGradient, { opacity: 1 })

      // Dynamic will-change only while pinned
      const setActiveWillChange = (isActive: boolean) => {
        const wcVal = isActive ? 'transform, opacity' : 'auto'
        if (leftContent) leftContent.style.willChange = wcVal
        if (textGradient) textGradient.style.willChange = isActive ? 'opacity' : 'auto'
        polaroidRefs.current.forEach((el) => {
          if (el) el.style.willChange = wcVal
        })
      }

      // 2. Master Pinned Scrollytelling Timeline (scrub 0.6 desktop / 0.3 mobile)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: trigger,
          pin: hero,
          start: 'top top',
          end: () => scrollDistance,
          scrub: isDesktop ? 0.6 : 0.3,
          pinSpacing: true,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            isPinnedRef.current = self.isActive
            setActiveWillChange(self.isActive)
          },
          onUpdate: (self) => {
            const p = self.progress
            scrollProgressRef.current = p

            const isTextInteractive = p < 0.09 || p >= 0.95
            if (leftContentRef.current) {
              leftContentRef.current.style.pointerEvents = isTextInteractive ? 'auto' : 'none'
            }

            polaroidRefs.current.forEach((el, idx) => {
              if (!el) return
              const win = PHOTO_WINDOWS[idx]
              if (!win) return
              const isVisible = p >= win.start && p <= win.end
              el.setAttribute('aria-hidden', isVisible ? 'false' : 'true')
              el.style.pointerEvents = isVisible ? 'auto' : 'none'
            })
          },
        },
      })

      // A. Hero Text fades out by progress 0.10
      if (leftContent) {
        tl.to(
          leftContent,
          { opacity: 0, y: -24, duration: 0.08, ease: 'power1.inOut' },
          0.02
        )
      }
      if (textGradient) {
        tl.to(
          textGradient,
          { opacity: 0, duration: 0.08, ease: 'power1.inOut' },
          0.02
        )
      }

      // B. Desktop camera offset: +24% (0..0.10) -> center (0.10..0.16) -> +24% (0.88..0.95)
      if (isDesktop) {
        tl.to(
          cameraOffset,
          {
            x: 0,
            duration: 0.06,
            ease: 'power2.inOut',
            onUpdate: () => {
              cameraOffsetRef.current = cameraOffset.x
            },
          },
          0.10
        )

        tl.to(
          cameraOffset,
          {
            x: 0.24,
            duration: 0.07,
            ease: 'power2.inOut',
            onUpdate: () => {
              cameraOffsetRef.current = cameraOffset.x
            },
          },
          0.88
        )
      }

      // C. Photos flying out of the camera lens (transform & opacity only)
      polaroidRefs.current.forEach((el, idx) => {
        const floatEl = polaroidFloatRefs.current[idx]
        const win = PHOTO_WINDOWS[idx]
        if (!el || !win) return

        const winDur = win.end - win.start
        const ejectDur = winDur * 0.25
        const holdDur = winDur * 0.50
        const exitDur = winDur * 0.25

        const targetX = isDesktop ? win.slotX : '0vw'
        const targetY = isDesktop ? win.slotY : '24vh'
        const targetRot = isDesktop ? win.restRotation : idx % 2 === 0 ? -4 : 4
        const exitX = isDesktop ? win.driftX : '0vw'
        const exitY = isDesktop ? win.driftY : '21vh'

        if (flashEl && isDesktop) {
          tl.to(
            flashEl,
            { opacity: 0.08, duration: 0.02, ease: 'power1.out' },
            win.start
          )
          tl.to(
            flashEl,
            { opacity: 0, duration: 0.04, ease: 'power1.in' },
            win.start + 0.02
          )
        }

        tl.fromTo(
          el,
          {
            x: '0vw',
            y: isDesktop ? '0vh' : '-8vh',
            scale: 0.15,
            opacity: 0,
            rotation: win.ejectRotation,
          },
          {
            x: targetX,
            y: targetY,
            scale: 1,
            opacity: 1,
            rotation: targetRot,
            duration: ejectDur,
            ease: 'power2.out',
          },
          win.start
        )

        if (floatEl) {
          tl.fromTo(
            floatEl,
            { y: 0 },
            { y: -6, duration: holdDur, ease: 'sine.inOut' },
            win.start + ejectDur
          )
        }

        tl.to(
          el,
          {
            x: exitX,
            y: exitY,
            opacity: 0,
            duration: exitDur,
            ease: 'power1.in',
          },
          win.start + ejectDur + holdDur
        )
      })

      // D. Hero Text & Readability Gradient return cleanly (0.95 -> 1.0)
      if (leftContent) {
        tl.to(
          leftContent,
          { opacity: 1, y: 0, duration: 0.05, ease: 'power1.inOut' },
          0.95
        )
      }
      if (textGradient) {
        tl.to(
          textGradient,
          { opacity: 1, duration: 0.05, ease: 'power1.inOut' },
          0.95
        )
      }
    }, triggerRef)

    const handleResize = () => {
      if (!detectIsMobileHero()) {
        ScrollTrigger.refresh()
      }
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      ctx.revert()
    }
  }, [prefersReducedMotion, storyPhotos.length])

  // ==========================================
  // REDUCED MOTION VIEW: Static Stack (No Pinning)
  // ==========================================
  if (prefersReducedMotion) {
    return (
      <section
        id="hero"
        className="relative w-full min-h-[100svh] bg-[#0e0e0f] pt-28 pb-20 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center min-h-[65vh]">
            <div className="lg:col-span-6 flex flex-col items-start text-left z-10">
              <HeroTextContent animateWords={false} />
            </div>

            <div className="lg:col-span-6 flex items-center justify-center relative w-full aspect-video rounded-2xl overflow-hidden bg-[#050505] border border-white/10 shadow-md lg:shadow-2xl">
              <HeroCameraSequence
                mode="scroll"
                scrollProgress={0}
                offsetX={0}
                fit="cover"
                className="w-full h-full"
              />
              <HeroStageDecor
                scrollProgress={scrollProgressRef}
                reducedMotion
                contained
              />
            </div>
          </div>

          {storyPhotos.length > 0 && (
            <div className="mt-16 pt-8 border-t border-white/10">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 justify-items-center">
                {storyPhotos.map((photo, idx) => (
                  <div
                    key={photo.src}
                    className="w-[56vw] max-w-[260px] lg:w-full lg:max-w-[300px] bg-[#f4eddd] pt-[10px] px-[10px] pb-0 shadow-[0_8px_12px_rgba(0,0,0,0.55)] lg:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.7)] rounded-[2px] flex flex-col"
                    style={{
                      transform: `rotate(${idx % 2 === 0 ? -3 : 3}deg)`,
                    }}
                  >
                    <div className="w-full aspect-[4/5] overflow-hidden bg-[#1a1408]/10">
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        width={400}
                        height={500}
                        decoding="async"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        className="w-full h-full object-cover block"
                      />
                    </div>
                    <div className="h-[44px] flex items-center justify-center">
                      <span
                        style={POLAROID_CAPTION_FONT}
                        className="text-[#3a2f1a] text-lg leading-none tracking-tight"
                      >
                        {photo.caption}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    )
  }

  // ==========================================
  // FULL-SCREEN PINNED SCROLLYTELLING STAGE
  // ==========================================
  return (
    <div ref={triggerRef} className="relative w-full bg-[#050505]">
      <section
        id="hero"
        ref={heroRef}
        className="relative w-full min-h-[100svh] h-[100svh] pt-20 overflow-hidden bg-[#050505]"
      >
        {/* Fixed Header Backing Strip */}
        <div
          className="absolute top-0 left-0 right-0 h-20 bg-[#0e0e0f] pointer-events-none z-0"
          aria-hidden="true"
        />

        {/* Full-stage Camera Sequence Wrapper (svh safe height) */}
        <div className="absolute inset-0 top-20 z-0 w-full h-[calc(100svh-5rem)] pointer-events-none overflow-hidden bg-[#050505]">
          <HeroCameraSequence
            mode="scroll"
            scrollProgress={scrollProgressRef}
            offsetX={cameraOffsetRef}
            fit="cover"
            className="w-full h-full"
          />
        </div>

        {/* 8% Vertical Fade at Top and Bottom into #0e0e0f */}
        <div
          className="absolute inset-0 top-20 z-10 pointer-events-none bg-[linear-gradient(to_bottom,#0e0e0f_0%,transparent_8%,transparent_92%,#0e0e0f_100%)]"
          aria-hidden="true"
        />

        {/* Decorative Photography Layers ABOVE frame canvas (z-12) */}
        <div className="absolute inset-0 top-20 z-12 pointer-events-none overflow-hidden">
          <HeroStageDecor
            scrollProgress={scrollProgressRef}
            cameraOffset={cameraOffsetRef}
            isPinnedRef={isPinnedRef}
          />
        </div>

        {/* Readability Gradient behind Hero Text */}
        <div
          ref={textGradientRef}
          className="absolute inset-0 top-20 z-15 pointer-events-none bg-[linear-gradient(to_bottom,rgba(14,14,15,0.45)_0%,rgba(14,14,15,0.85)_70%)] lg:bg-[linear-gradient(to_right,rgba(14,14,15,0.85)_0%,transparent_60%)]"
          aria-hidden="true"
        />

        {/* Polaroid Story Photos flying out from camera lens (z-20) */}
        {storyPhotos.length > 0 && (
          <div className="absolute inset-0 top-20 z-20 pointer-events-none flex items-center justify-center overflow-hidden">
            {storyPhotos.map((photo, idx) => (
              <div
                key={photo.src}
                ref={(el) => {
                  polaroidRefs.current[idx] = el
                }}
                aria-hidden="true"
                className="absolute opacity-0 pointer-events-none select-none w-[56vw] max-w-[260px] lg:w-[clamp(220px,22vw,340px)] lg:max-w-[340px]"
              >
                <div
                  ref={(el) => {
                    polaroidFloatRefs.current[idx] = el
                  }}
                  className="bg-[#f4eddd] pt-[10px] px-[10px] pb-0 shadow-[0_8px_12px_rgba(0,0,0,0.55)] lg:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.7)] rounded-[2px] flex flex-col"
                >
                  <div className="w-full aspect-[4/5] overflow-hidden bg-[#1a1408]/10">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width={400}
                      height={500}
                      decoding="async"
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <div className="h-[44px] flex items-center justify-center">
                    <span
                      style={POLAROID_CAPTION_FONT}
                      className="text-[#3a2f1a] text-base sm:text-lg leading-none tracking-tight"
                    >
                      {photo.caption}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Subtle Shutter Flash Overlay (Desktop only) */}
        <div
          ref={flashRef}
          className="hidden lg:block absolute inset-0 top-20 z-25 bg-white opacity-0 pointer-events-none"
          aria-hidden="true"
        />

        {/* Original Hero Text Container (z-30) */}
        <div className="absolute inset-0 top-20 z-30 pointer-events-none flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div
              ref={leftContentRef}
              className="max-w-xl lg:max-w-2xl flex flex-col items-start text-left pointer-events-auto"
            >
              <HeroTextContent />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export const Hero: React.FC = () => (
  <HeroErrorBoundary>
    <HeroScene />
  </HeroErrorBoundary>
)
