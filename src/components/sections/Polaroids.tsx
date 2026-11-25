import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { studioInfo, polaroidsData } from '../../data/content'
import { polaroidPhotos } from '../../data/photos'
import { PhotoSlot } from '../ui/PhotoSlot'
import { Button } from '../ui/Button'
import { Magnetic } from '../effects/Magnetic'

gsap.registerPlugin(ScrollTrigger)

export const Polaroids: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const badgeRef = useRef<HTMLDivElement>(null)
  const ropesRef = useRef<HTMLDivElement>(null)
  const tweensRef = useRef<gsap.core.Tween[]>([])

  useEffect(() => {
    const section = sectionRef.current
    const badge = badgeRef.current
    const ropes = ropesRef.current
    if (!section) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return

      // 1. "20% OFF" badge pops in with back.out
      if (badge) {
        gsap.fromTo(
          badge,
          { scale: 0, opacity: 0, rotation: -25 },
          {
            scale: 1,
            opacity: 1,
            rotation: 0,
            duration: 0.9,
            ease: 'back.out(2)',
            scrollTrigger: {
              trigger: badge,
              start: 'top 85%',
            },
          }
        )
      }

      // 2. Polaroids drop in with an elastic ease
      const cards = ropes?.querySelectorAll('.polaroid-item')
      if (cards && cards.length > 0) {
        gsap.fromTo(
          cards,
          { y: -120, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            stagger: 0.12,
            ease: 'elastic.out(1, 0.45)',
            scrollTrigger: {
              trigger: ropes,
              start: 'top 75%',
            },
            onComplete: () => {
              // 3. Continuous pendulum swaying animation
              cards.forEach((card, idx) => {
                const baseAngle = idx % 2 === 0 ? 3.5 : -3.5
                const anim = gsap.fromTo(
                  card,
                  { rotation: -baseAngle },
                  {
                    rotation: baseAngle,
                    duration: 2.2 + (idx % 3) * 0.4,
                    repeat: -1,
                    yoyo: true,
                    ease: 'sine.inOut',
                    transformOrigin: 'top center',
                  }
                )
                tweensRef.current.push(anim)
              })
            },
          }
        )
      }
    }, sectionRef)

    return () => {
      tweensRef.current.forEach((t) => t.kill())
      ctx.revert()
    }
  }, [])

  const handleMouseEnter = (idx: number, e: React.MouseEvent<HTMLDivElement>) => {
    const tween = tweensRef.current[idx]
    if (tween) tween.pause()
    gsap.to(e.currentTarget, {
      rotation: 0,
      scale: 1.08,
      zIndex: 30,
      duration: 0.35,
      ease: 'power2.out',
    })
  }

  const handleMouseLeave = (idx: number, e: React.MouseEvent<HTMLDivElement>) => {
    const tween = tweensRef.current[idx]
    if (tween) tween.resume()
    gsap.to(e.currentTarget, {
      scale: 1,
      zIndex: 10,
      duration: 0.35,
      ease: 'power2.out',
    })
  }

  const orderUrl = `https://wa.me/${studioInfo.whatsapp}?text=${encodeURIComponent(
    'Hi Panda Creative Photography! I want to order customized student polaroids (20% OFF offer).'
  )}`

  return (
    <section
      id="polaroids"
      ref={sectionRef}
      className="py-24 sm:py-32 bg-gradient-to-b from-[#1c1c1f] via-[#111113] to-[#0e0e0f] text-[#f4f1ea] relative z-10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20 relative">
          <p className="text-xs uppercase font-extrabold tracking-[0.25em] text-[#e8e8ec] mb-2">
            {polaroidsData.kicker}
          </p>

          <div className="inline-flex items-center justify-center gap-4 flex-wrap">
            <h2 className="heading-glitch text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight">
              {polaroidsData.heading}
            </h2>

            {/* Pulsing "20% OFF" badge */}
            <div
              ref={badgeRef}
              className="relative inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#c9a24d] text-[#0e0e0f] font-extrabold text-xs sm:text-sm tracking-wider uppercase shadow-[0_0_20px_rgba(201,162,77,0.7)]"
            >
              <span className="animate-pulse">{polaroidsData.discountBadge}</span>
              <span className="absolute -inset-1 rounded-full border border-[#c9a24d] animate-ping opacity-75 pointer-events-none" />
            </div>
          </div>

          <p className="font-script text-2xl sm:text-3xl text-[#e0c386] mt-3">
            {polaroidsData.subheading}
          </p>
        </div>

        {/* Hanging Ropes & Polaroids (6 items on two twine ropes) */}
        <div ref={ropesRef} className="space-y-16 sm:space-y-20 my-12">
          {/* Rope 1: First 3 Polaroids */}
          <div className="relative">
            {/* Twine Rope 1 */}
            <div className="absolute top-2 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[#e0c386]/60 to-transparent shadow-sm z-0" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6 lg:gap-10 relative z-10 pt-2">
              {polaroidPhotos.slice(0, 3).map((item, idx) => (
                <div
                  key={item.id}
                  onMouseEnter={(e) => handleMouseEnter(idx, e)}
                  onMouseLeave={(e) => handleMouseLeave(idx, e)}
                  className="polaroid-item flex flex-col items-center cursor-pointer transition-shadow"
                >
                  {/* Wooden Clothespin */}
                  <div className="w-4 h-7 bg-[#d4a359] rounded-sm border border-[#a27431] shadow-md -mb-3 z-20 flex flex-col items-center justify-center">
                    <span className="w-2.5 h-[1.5px] bg-[#6d4d1f]" />
                  </div>

                  {/* Polaroid Frame */}
                  <div className="w-64 sm:w-60 md:w-64 lg:w-72 bg-white p-3.5 pb-6 rounded-sm shadow-2xl border border-black/10 transition-transform">
                    <PhotoSlot
                      src={item.src}
                      alt={item.alt}
                      label={item.caption}
                      aspectRatio="aspect-square"
                      className="bg-[#0e0e0f] rounded-[2px]"
                    />
                    <div className="mt-3 text-center">
                      <p className="font-script text-base text-[#0e0e0f] font-semibold">
                        {item.caption}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rope 2: Next 3 Polaroids */}
          <div className="relative">
            {/* Twine Rope 2 */}
            <div className="absolute top-2 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[#e0c386]/60 to-transparent shadow-sm z-0" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6 lg:gap-10 relative z-10 pt-2">
              {polaroidPhotos.slice(3, 6).map((item, idx) => {
                const actualIdx = idx + 3
                return (
                  <div
                    key={item.id}
                    onMouseEnter={(e) => handleMouseEnter(actualIdx, e)}
                    onMouseLeave={(e) => handleMouseLeave(actualIdx, e)}
                    className="polaroid-item flex flex-col items-center cursor-pointer transition-shadow"
                  >
                    {/* Wooden Clothespin */}
                    <div className="w-4 h-7 bg-[#d4a359] rounded-sm border border-[#a27431] shadow-md -mb-3 z-20 flex flex-col items-center justify-center">
                      <span className="w-2.5 h-[1.5px] bg-[#6d4d1f]" />
                    </div>

                    {/* Polaroid Frame */}
                    <div className="w-64 sm:w-60 md:w-64 lg:w-72 bg-white p-3.5 pb-6 rounded-sm shadow-2xl border border-black/10 transition-transform">
                      <PhotoSlot
                        src={item.src}
                        alt={item.alt}
                        label={item.caption}
                        aspectRatio="aspect-square"
                        className="bg-[#0e0e0f] rounded-[2px]"
                      />
                      <div className="mt-3 text-center">
                        <p className="font-script text-base text-[#0e0e0f] font-semibold">
                          {item.caption}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Bottom CTA & DM Phone */}
        <div className="text-center mt-16 sm:mt-20 flex flex-col items-center gap-5">
          <p className="text-base sm:text-lg font-mono uppercase tracking-wider text-white/90">
            DM for polaroids:{' '}
            <span className="text-[#e8e8ec] font-bold underline decoration-[#c9a24d]">
              {studioInfo.phone}
            </span>
          </p>

          <Magnetic strength={0.3}>
            <Button
              variant="pink"
              href={orderUrl}
              target="_blank"
            >
              {polaroidsData.ctaText}
            </Button>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}
