import React, { useEffect, useRef, useState, useCallback } from 'react'
import gsap from 'gsap'
import { studioInfo } from '../../data/content'
import { heroPhoto, heroSlides } from '../../data/photos'
import { PhotoSlot } from '../ui/PhotoSlot'
import { Button } from '../ui/Button'
import { Magnetic } from '../effects/Magnetic'

export const Hero: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null)
  const bgImageRef = useRef<HTMLDivElement>(null)
  const leftContentRef = useRef<HTMLDivElement>(null)

  // Viewfinder refs
  const tiltWrapRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const sat1Ref = useRef<HTMLDivElement>(null)
  const sat2Ref = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const captionRef = useRef<HTMLParagraphElement>(null)
  const categoryRef = useRef<HTMLSpanElement>(null)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])
  const slideImgRefs = useRef<(HTMLDivElement | null)[]>([])

  const [currentIndex, setCurrentIndex] = useState<number>(0)
  const [isPaused, setIsPaused] = useState<boolean>(false)
  const [isMobile, setIsMobile] = useState<boolean>(false)

  const isAnimatingRef = useRef<boolean>(false)
  const progressTweenRef = useRef<gsap.core.Tween | null>(null)
  const zoomTweenRef = useRef<gsap.core.Tween | null>(null)
  const touchStartXRef = useRef<number>(0)

  // 10. Preload first slide image for optimal performance
  useEffect(() => {
    if (heroSlides[0]?.src) {
      const link = document.createElement('link')
      link.rel = 'preload'
      link.as = 'image'
      link.href = heroSlides[0].src
      document.head.appendChild(link)

      const img = new Image()
      img.src = heroSlides[0].src

      return () => {
        if (document.head.contains(link)) {
          document.head.removeChild(link)
        }
      }
    }
  }, [])

  // Check viewport width
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // 4. Slide Transition with clip-path wipe & parallax
  const goToSlide = useCallback(
    (targetIndex: number) => {
      if (targetIndex === currentIndex || isAnimatingRef.current) return
      isAnimatingRef.current = true

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const outgoing = slideRefs.current[currentIndex]
      const incoming = slideRefs.current[targetIndex]
      const outgoingImg = slideImgRefs.current[currentIndex]
      const incomingImg = slideImgRefs.current[targetIndex]

      if (prefersReducedMotion) {
        if (outgoing) gsap.set(outgoing, { opacity: 0, zIndex: 1 })
        if (incoming) gsap.set(incoming, { opacity: 1, zIndex: 2 })
        setCurrentIndex(targetIndex)
        isAnimatingRef.current = false
        return
      }

      // Prepare incoming slide
      if (incoming && incomingImg) {
        gsap.set(incoming, {
          clipPath: 'inset(100% 0% 0% 0%)',
          opacity: 1,
          zIndex: 10,
        })
        gsap.set(incomingImg, {
          scale: 1.12,
          yPercent: 0,
        })
      }

      if (outgoing) {
        gsap.set(outgoing, { zIndex: 5 })
      }

      // Next photo revealed with clip-path wipe (inset bottom to top, 1s, expo.inOut)
      if (incoming) {
        gsap.to(incoming, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1,
          ease: 'expo.inOut',
          onComplete: () => {
            if (outgoing) {
              gsap.set(outgoing, { opacity: 0, zIndex: 1, clipPath: 'inset(0% 0% 0% 0%)' })
              if (outgoingImg) gsap.set(outgoingImg, { yPercent: 0 })
            }
            gsap.set(incoming, { zIndex: 2 })
            isAnimatingRef.current = false
          },
        })
      }

      // Outgoing image moves up 6% (parallax)
      if (outgoingImg) {
        gsap.to(outgoingImg, {
          yPercent: -6,
          duration: 1,
          ease: 'expo.inOut',
        })
      }

      // Incoming image slowly zooms from scale 1.12 to 1 over slide duration
      const slideDuration = isMobile ? 5.5 : 4.5
      zoomTweenRef.current?.kill()
      if (incomingImg) {
        zoomTweenRef.current = gsap.to(incomingImg, {
          scale: 1,
          duration: slideDuration,
          ease: 'none',
        })
      }

      // Caption slides up from a mask
      if (captionRef.current) {
        gsap.fromTo(
          captionRef.current,
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 0.2 }
        )
      }

      // Category chip pop
      if (categoryRef.current) {
        gsap.fromTo(
          categoryRef.current,
          { scale: 0.85, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2)', delay: 0.1 }
        )
      }

      setCurrentIndex(targetIndex)
    },
    [currentIndex, isMobile]
  )

  const handleNext = useCallback(() => {
    if (isAnimatingRef.current) return
    const nextIdx = (currentIndex + 1) % heroSlides.length
    goToSlide(nextIdx)
  }, [currentIndex, goToSlide])

  const handlePrev = useCallback(() => {
    if (isAnimatingRef.current) return
    const prevIdx = (currentIndex - 1 + heroSlides.length) % heroSlides.length
    goToSlide(prevIdx)
  }, [currentIndex, goToSlide])

  // Autoplay & progress bar management
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const slideDuration = isMobile ? 5.5 : 4.5

    if (progressBarRef.current) {
      progressTweenRef.current?.kill()
      progressTweenRef.current = gsap.fromTo(
        progressBarRef.current,
        { width: '0%' },
        {
          width: '100%',
          duration: slideDuration,
          ease: 'none',
          onComplete: () => {
            handleNext()
          },
        }
      )

      if (isPaused) {
        progressTweenRef.current.pause()
        zoomTweenRef.current?.pause()
      }
    }

    return () => {
      progressTweenRef.current?.kill()
    }
  }, [currentIndex, isPaused, isMobile, handleNext])

  // Pause / Resume listener effects
  useEffect(() => {
    if (isPaused) {
      progressTweenRef.current?.pause()
      zoomTweenRef.current?.pause()
    } else {
      progressTweenRef.current?.resume()
      zoomTweenRef.current?.resume()
    }
  }, [isPaused])

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX
    const diff = touchEndX - touchStartXRef.current
    if (Math.abs(diff) > 40) {
      if (diff < 0) {
        handleNext()
      } else {
        handlePrev()
      }
    }
  }

  // GSAP Entrance & 3D Tilt Context
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        if (frameRef.current) {
          gsap.set(frameRef.current, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 })
        }
        return
      }

      // 1. Hero background photo scale
      if (bgImageRef.current) {
        gsap.fromTo(
          bgImageRef.current,
          { scale: 1.12 },
          {
            scale: 1,
            duration: 1.8,
            ease: 'power2.out',
          }
        )
      }

      // 2. Left mask words entrance
      const maskWords = hero.querySelectorAll('.hero-mask-word')
      if (maskWords.length > 0) {
        gsap.fromTo(
          maskWords,
          {
            y: 60,
            opacity: 0,
            filter: 'blur(10px)',
          },
          {
            y: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 1,
            stagger: 0.12,
            ease: 'power3.out',
            delay: 0.2,
          }
        )
      }

      // 7. Entrance (after loader): frame opens with clip-path reveal (inset 100% to 0) plus scale 1.08 to 1
      if (frameRef.current) {
        gsap.fromTo(
          frameRef.current,
          {
            clipPath: 'inset(100% 0% 0% 0%)',
            scale: 1.08,
            opacity: 0,
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            opacity: 1,
            duration: 1.2,
            ease: 'expo.out',
            delay: 0.3,
          }
        )
      }

      // Brackets draw in (scale 1.6 to 1, opacity 0 to 1)
      const brackets = hero.querySelectorAll('.viewfinder-bracket')
      if (brackets.length > 0) {
        gsap.fromTo(
          brackets,
          { scale: 1.6, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.8,
            stagger: 0.08,
            ease: 'back.out(1.7)',
            delay: 0.7,
          }
        )
      }

      // Satellite cards fly in with 0.12s stagger
      const satCards = hero.querySelectorAll('.satellite-card')
      if (satCards.length > 0) {
        gsap.fromTo(
          satCards,
          { opacity: 0, scale: 0.7, y: 50 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'back.out(1.5)',
            delay: 0.9,
          }
        )
      }

      // 6. 3D tilt (desktop only): whole assembly tilts toward cursor (max 6deg Y, 4deg X) with gsap.quickTo
      if (!isMobile && tiltWrapRef.current) {
        const tiltWrap = tiltWrapRef.current
        const setTiltY = gsap.quickTo(tiltWrap, 'rotationY', { duration: 0.8, ease: 'power3.out' })
        const setTiltX = gsap.quickTo(tiltWrap, 'rotationX', { duration: 0.8, ease: 'power3.out' })

        const handleMouseMove = (e: MouseEvent) => {
          const rect = tiltWrap.getBoundingClientRect()
          const normalX = ((e.clientX - rect.left) / rect.width) * 2 - 1
          const normalY = ((e.clientY - rect.top) / rect.height) * 2 - 1

          setTiltY(normalX * 6)
          setTiltX(-normalY * 4)

          // Satellite cards shift with CSS translate property
          if (sat1Ref.current) {
            sat1Ref.current.style.translate = `${(-normalX * 12).toFixed(1)}px ${(-normalY * 12).toFixed(1)}px`
          }
          if (sat2Ref.current) {
            sat2Ref.current.style.translate = `${(-normalX * 18).toFixed(1)}px ${(-normalY * 18).toFixed(1)}px`
          }
        }

        const handleMouseLeave = () => {
          setTiltY(0)
          setTiltX(0)
          if (sat1Ref.current) sat1Ref.current.style.translate = '0px 0px'
          if (sat2Ref.current) sat2Ref.current.style.translate = '0px 0px'
        }

        hero.addEventListener('mousemove', handleMouseMove)
        hero.addEventListener('mouseleave', handleMouseLeave)
      }
    }, heroRef)

    return () => ctx.revert()
  }, [isMobile])

  const currentSlide = heroSlides[currentIndex] || heroSlides[0]

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-screen w-full flex items-center justify-center overflow-hidden pt-24 pb-16 lg:py-0"
    >
      {/* 1. Full-bleed dark photo slot (50% opacity + gradient overlay) */}
      <div
        ref={bgImageRef}
        className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
      >
        <PhotoSlot
          src={heroPhoto.src}
          alt={heroPhoto.alt}
          label={heroPhoto.label}
          className="w-full h-full opacity-50"
          imageClassName="w-full h-full object-cover scale-105"
        />
        {/* Navy-teal gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0f] via-[#0e0e0f]/70 to-[#070708]/80" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#0e0e0f]/50 to-[#0e0e0f]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center py-12">
        {/* Left Column (7 cols desktop) */}
        <div
          ref={leftContentRef}
          className="lg:col-span-7 flex flex-col items-start text-left"
        >
          {/* Coimbatore Location Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md mb-6 shadow-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-[#25d366] animate-pulse" />
            <span className="text-xs uppercase font-extrabold tracking-widest text-[#f4f1ea]">
              {studioInfo.location}
            </span>
          </div>

          {/* H1 "PANDA CREATIVE" with Glitch Shadow (masked word entrance) */}
          <div className="overflow-hidden mb-1">
            <h1 className="hero-mask-word heading-glitch text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-white tracking-tight">
              PANDA CREATIVE
            </h1>
          </div>

          {/* H2 "PHOTOGRAPHY" with wide letter-spacing */}
          <div className="overflow-hidden mb-4">
            <h2 className="hero-mask-word heading-wide text-2xl sm:text-4xl md:text-5xl text-[#e8e8ec] tracking-[0.22em] font-extrabold">
              PHOTOGRAPHY
            </h2>
          </div>

          {/* Script Tagline */}
          <div className="overflow-hidden mb-4">
            <p className="hero-mask-word font-script text-2xl sm:text-3xl md:text-4xl text-[#e0c386] leading-snug">
              {studioInfo.tagline}
            </p>
          </div>

          {/* Secondary Subline */}
          <div className="overflow-hidden mb-8 max-w-xl">
            <p className="hero-mask-word text-sm sm:text-base text-white/80 leading-relaxed font-medium">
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
        </div>

        {/* Right Column: FEATURED WORK VIEWFINDER (5 cols desktop) */}
        <div className="lg:col-span-5 flex justify-center items-center relative min-h-[460px] sm:min-h-[540px] w-full">
          {/* 6. 3D tilt outer wrapper (gsap.quickTo on mouse move) */}
          <div
            ref={tiltWrapRef}
            className="relative w-full max-w-[420px] sm:max-w-[460px] lg:max-w-[480px] mx-auto select-none"
            style={{
              perspective: '1000px',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* 1. Soft pink/cyan glow behind frame */}
            <div
              className="absolute -inset-6 bg-gradient-to-tr from-[#c9a24d]/20 via-[#e8e8ec]/15 to-[#c9a24d]/10 blur-2xl rounded-[32px] pointer-events-none -z-10"
              aria-hidden="true"
            />

            {/* 1. Main Viewfinder Frame: rounded 20px, aspect-ratio 4/5, height ~70vh, max-h 640px, thin 1px border */}
            <div
              ref={frameRef}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              tabIndex={0}
              role="region"
              aria-label="Featured work slideshow"
              className="relative w-full aspect-[4/5] max-h-[640px] rounded-[20px] border border-white/15 overflow-hidden bg-[#0e0e0f] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] focus:outline-none focus:ring-1 focus:ring-[#e8e8ec]/50"
              style={{
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Slideshow Photo Layers */}
              {heroSlides.map((slide, idx) => {
                const isActive = idx === currentIndex
                return (
                  <div
                    key={slide.src + idx}
                    ref={(el) => {
                      slideRefs.current[idx] = el
                    }}
                    className="absolute inset-0 w-full h-full overflow-hidden"
                    style={{
                      opacity: isActive ? 1 : 0,
                      zIndex: isActive ? 2 : 1,
                    }}
                  >
                    <div
                      ref={(el) => {
                        slideImgRefs.current[idx] = el
                      }}
                      className="w-full h-full will-change-transform"
                    >
                      <PhotoSlot
                        src={slide.src}
                        alt={slide.alt}
                        label={slide.caption}
                        className="w-full h-full"
                        imageClassName="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )
              })}

              {/* 2. Viewfinder Overlay (pointer-events-none) */}
              {/* Four corner brackets (28px each, 2px white lines) */}
              <div
                className="viewfinder-bracket absolute top-4 left-4 w-7 h-7 border-t-2 border-l-2 border-white/80 pointer-events-none z-20"
                aria-hidden="true"
              />
              <div
                className="viewfinder-bracket absolute top-4 right-4 w-7 h-7 border-t-2 border-r-2 border-white/80 pointer-events-none z-20"
                aria-hidden="true"
              />
              <div
                className="viewfinder-bracket absolute bottom-16 left-4 w-7 h-7 border-b-2 border-l-2 border-white/80 pointer-events-none z-20"
                aria-hidden="true"
              />
              <div
                className="viewfinder-bracket absolute bottom-16 right-4 w-7 h-7 border-b-2 border-r-2 border-white/80 pointer-events-none z-20"
                aria-hidden="true"
              />

              {/* Small red blinking REC dot top-right */}
              <div
                className="absolute top-5 right-5 flex items-center gap-1.5 pointer-events-none z-20 bg-black/40 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/10"
                aria-hidden="true"
              >
                <div className="relative flex items-center justify-center w-2 h-2">
                  <span className="w-2 h-2 rounded-full bg-[#c9a24d] animate-ping opacity-75 absolute" />
                  <span className="w-2 h-2 rounded-full bg-[#c9a24d]" />
                </div>
                <span className="text-[10px] font-mono font-extrabold tracking-widest text-white/90 uppercase">
                  REC
                </span>
              </div>

              {/* Tiny exposure stats bottom-left */}
              <div
                className="absolute bottom-16 left-6 pointer-events-none z-20 text-[10px] font-mono uppercase tracking-[0.2em] text-white/70 bg-black/40 backdrop-blur-xs px-2.5 py-1 rounded border border-white/10"
                aria-hidden="true"
              >
                f/2.8 · 1/250 · ISO 100
              </div>

              {/* 3. Caption bar at bottom of frame (frosted glass strip) */}
              <div className="absolute bottom-0 inset-x-0 z-20 bg-[#070708]/75 backdrop-blur-md border-t border-white/15 px-4 py-3 flex items-center justify-between rounded-b-[20px]">
                {/* Category chip */}
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    ref={categoryRef}
                    className="px-2.5 py-0.5 rounded-full bg-[#c9a24d]/20 border border-[#c9a24d]/50 text-[#c9a24d] text-[10px] font-extrabold tracking-wider uppercase inline-block"
                  >
                    {currentSlide.category}
                  </span>
                </div>

                {/* Caption in Cormorant Garamond italic */}
                <div className="overflow-hidden flex-1 mx-2 sm:mx-3 text-center sm:text-left">
                  <p
                    ref={captionRef}
                    className="font-script text-base sm:text-lg text-[#f4f1ea] truncate leading-tight font-medium"
                  >
                    {currentSlide.caption}
                  </p>
                </div>

                {/* Counter & navigation buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous slide"
                    className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-white/90 hover:text-white transition-all cursor-pointer text-xs"
                  >
                    ‹
                  </button>
                  <span className="font-mono text-xs text-white/80 tabular-nums tracking-wider select-none">
                    {String(currentIndex + 1).padStart(2, '0')} /{' '}
                    {String(heroSlides.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next slide"
                    className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-white/90 hover:text-white transition-all cursor-pointer text-xs"
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Progress bar under the frame (fills pink to cyan during slide) */}
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mt-3">
              <div
                ref={progressBarRef}
                className="h-full bg-gradient-to-r from-[#c9a24d] to-[#e8e8ec] rounded-full will-change-[width]"
                style={{ width: '0%' }}
              />
            </div>

            {/* 5. Satellite cards overlapping frame edges */}
            {/* Card 1: Bottom-left (28% width) */}
            <div
              ref={sat1Ref}
              className="satellite-card absolute -left-[7%] bottom-[10%] w-[28%] z-30 pointer-events-none hidden sm:block"
            >
              <div
                className="w-full aspect-[4/5] rounded-lg border border-white/25 bg-[#070708]/80 backdrop-blur-md p-1 shadow-[0_15px_35px_rgba(0,0,0,0.65)] overflow-hidden"
                style={{
                  animation: 'satFloat1 5.6s ease-in-out infinite alternate',
                }}
              >
                <PhotoSlot
                  src={heroSlides[1]?.src || ''}
                  alt={heroSlides[1]?.alt || 'Family Moments'}
                  label={heroSlides[1]?.caption || 'Family Bliss'}
                  className="w-full h-full rounded-[4px]"
                  imageClassName="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Card 2: Top-right (22% width) */}
            <div
              ref={sat2Ref}
              className="satellite-card absolute -right-[6%] top-[6%] w-[22%] z-30 pointer-events-none hidden sm:block"
            >
              <div
                className="w-full aspect-[4/5] rounded-lg border border-white/25 bg-[#070708]/80 backdrop-blur-md p-1 shadow-[0_15px_35px_rgba(0,0,0,0.65)] overflow-hidden"
                style={{
                  animation: 'satFloat2 6.8s ease-in-out infinite alternate',
                }}
              >
                <PhotoSlot
                  src={heroSlides[3]?.src || ''}
                  alt={heroSlides[3]?.alt || 'Traditions'}
                  label={heroSlides[3]?.caption || 'Traditions'}
                  className="w-full h-full rounded-[4px]"
                  imageClassName="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Satellite Floating Animations & Reduced Motion Overrides */}
      <style>{`
        @keyframes satFloat1 {
          0% { transform: translateY(0px) rotate(-4deg); }
          100% { transform: translateY(-10px) rotate(-2deg); }
        }
        @keyframes satFloat2 {
          0% { transform: translateY(0px) rotate(5deg); }
          100% { transform: translateY(-12px) rotate(3deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          #hero * {
            animation: none !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </section>
  )
}
