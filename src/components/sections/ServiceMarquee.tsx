import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { marqueeItems } from '../../data/content'

gsap.registerPlugin(ScrollTrigger)

export const ServiceMarquee: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const track = trackRef.current
    if (!container || !track) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return

      // Continuous infinite scroll
      const tl = gsap.timeline({ repeat: -1 })
      tl.to(track, {
        xPercent: -50,
        duration: 22,
        ease: 'none',
      })

      // Marquee speed reacts to scroll using ScrollTrigger velocity (no GSAP Observer)
      ScrollTrigger.create({
        trigger: container,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const velocity = Math.abs(self.getVelocity())
          // Scale speed proportionally based on velocity
          const boost = Math.min(velocity / 250, 4.5)
          const newTimeScale = 1 + boost

          gsap.to(tl, {
            timeScale: newTimeScale,
            duration: 0.25,
            overwrite: 'auto',
          })

          // Decay smoothly back to normal base speed
          gsap.to(tl, {
            timeScale: 1,
            duration: 1.2,
            delay: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
          })
        },
      })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  const fullText = marqueeItems.map((item) => `${item} ✦`).join(' ')

  return (
    <div
      ref={containerRef}
      className="w-full bg-[#ff2e93] text-[#08121a] py-3.5 sm:py-4.5 overflow-hidden select-none border-y-2 border-[#ff2e93] shadow-[0_4px_25px_rgba(255,46,147,0.35)] relative z-20"
    >
      <div
        ref={trackRef}
        className="flex w-max whitespace-nowrap will-change-transform"
      >
        <span className="font-extrabold text-sm sm:text-base md:text-lg uppercase tracking-[0.16em] px-4 font-mono">
          {fullText} {fullText}
        </span>
        <span className="font-extrabold text-sm sm:text-base md:text-lg uppercase tracking-[0.16em] px-4 font-mono">
          {fullText} {fullText}
        </span>
      </div>
    </div>
  )
}
