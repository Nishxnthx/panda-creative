import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { studioInfo } from '../../data/content'
import { heroPhoto, heroStackPhotos } from '../../data/photos'
import { PhotoSlot } from '../ui/PhotoSlot'
import { Button } from '../ui/Button'
import { Magnetic } from '../effects/Magnetic'

export const Hero: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null)
  const bgImageRef = useRef<HTMLDivElement>(null)
  const leftContentRef = useRef<HTMLDivElement>(null)
  const stackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return

      // 1. Hero background image scales 1.12 to 1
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

      // 2. Hero words rise from masks with blur-to-sharp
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

      // 3. Right side polaroid stack entrance & gentle floating
      const polaroids = stackRef.current?.children
      if (polaroids) {
        gsap.fromTo(
          polaroids,
          {
            opacity: 0,
            scale: 0.8,
            y: 80,
          },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1.2,
            stagger: 0.2,
            ease: 'back.out(1.4)',
            delay: 0.4,
            onComplete: () => {
              // Floating animation
              Array.from(polaroids).forEach((pol, idx) => {
                gsap.to(pol, {
                  y: idx % 2 === 0 ? '-=14' : '+=14',
                  rotation: idx === 0 ? -10 : idx === 1 ? 9 : -4,
                  duration: 2.5 + idx * 0.7,
                  repeat: -1,
                  yoyo: true,
                  ease: 'sine.inOut',
                })
              })
            },
          }
        )
      }
    }, heroRef)

    return () => ctx.revert()
  }, [])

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
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c1a24] via-[#0c1a24]/70 to-[#08121a]/80" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#0c1a24]/50 to-[#0c1a24]" />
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
            <span className="text-xs uppercase font-extrabold tracking-widest text-[#f3efe8]">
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
            <h2 className="hero-mask-word heading-wide text-2xl sm:text-4xl md:text-5xl text-[#22e5ff] tracking-[0.22em] font-extrabold">
              PHOTOGRAPHY
            </h2>
          </div>

          {/* Script Tagline */}
          <div className="overflow-hidden mb-4">
            <p className="hero-mask-word font-script text-2xl sm:text-3xl md:text-4xl text-[#e8b85c] leading-snug">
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

        {/* Right Column: Three overlapping white polaroids (5 cols desktop) */}
        <div className="lg:col-span-5 flex justify-center items-center relative min-h-[380px] sm:min-h-[460px]">
          <div
            ref={stackRef}
            className="relative w-72 sm:w-80 h-96 flex items-center justify-center"
          >
            {heroStackPhotos.map((item, idx) => {
              // Rotation styles: -8deg, 7deg, -2deg
              const rotationClass =
                idx === 0
                  ? '-rotate-[8deg] -translate-x-6 -translate-y-4 z-10'
                  : idx === 1
                    ? 'rotate-[7deg] translate-x-6 translate-y-3 z-20'
                    : '-rotate-[2deg] translate-x-1 translate-y-8 z-30'

              return (
                <div
                  key={item.id}
                  className={`absolute w-64 sm:w-72 bg-white p-3.5 pb-6 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.6)] border border-black/5 transition-transform duration-300 hover:scale-105 hover:z-40 ${rotationClass}`}
                >
                  <PhotoSlot
                    src={item.src}
                    alt={item.alt}
                    label={item.caption}
                    aspectRatio="aspect-[4/5]"
                    className="bg-[#0c1a24] rounded-[2px]"
                  />
                  <div className="mt-3 text-center">
                    <span className="font-script text-base text-[#0c1a24] font-semibold">
                      {item.caption}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
