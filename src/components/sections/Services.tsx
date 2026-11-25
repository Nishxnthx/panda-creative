import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { servicesData } from '../../data/content'
import { servicePhotos } from '../../data/photos'
import { PhotoSlot } from '../ui/PhotoSlot'

gsap.registerPlugin(ScrollTrigger)

export const Services: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const cardsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const heading = headingRef.current
    const cards = cardsRef.current?.children
    if (!section) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return

      // 1. Heading reveals word by word
      if (heading) {
        const words = heading.querySelectorAll('.heading-word')
        gsap.fromTo(
          words,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: heading,
              start: 'top 85%',
            },
          }
        )
      }

      // 2. Service cards staggered clip-path reveal
      if (cards && cards.length > 0) {
        gsap.fromTo(
          cards,
          {
            clipPath: 'inset(100% 0% 0% 0% round 24px)',
            opacity: 0,
            y: 50,
          },
          {
            clipPath: 'inset(0% 0% 0% 0% round 24px)',
            opacity: 1,
            y: 0,
            duration: 1,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: cardsRef.current,
              start: 'top 80%',
            },
          }
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="services"
      ref={sectionRef}
      className="py-24 sm:py-32 bg-[#0c1a24] text-[#f3efe8] relative z-10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <p className="text-xs uppercase font-extrabold tracking-[0.25em] text-[#ff2e93] mb-3">
            What we shoot
          </p>
          <h2
            ref={headingRef}
            className="heading-glitch text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight"
          >
            {'Service portfolio'.split(' ').map((word, i) => (
              <span key={i} className="inline-block overflow-hidden mr-3">
                <span className="heading-word inline-block">{word}</span>
              </span>
            ))}
          </h2>
          <p className="font-script text-xl sm:text-2xl text-[#e8b85c] mt-4">
            Cherished milestones documented with soul, culture, and timeless artistry.
          </p>
        </div>

        {/* 3 Columns (2 tablet, 1 mobile) of tall rounded cards */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {servicesData.map((service) => {
            const photo = servicePhotos.find((p) => p.serviceId === service.id)

            return (
              <div
                key={service.id}
                data-cursor="book"
                className="group relative h-[440px] sm:h-[480px] rounded-3xl overflow-hidden bg-[#12303f] border border-white/10 hover:border-[#ff2e93]/50 transition-all duration-500 shadow-xl flex flex-col justify-end cursor-pointer"
              >
                {/* Background Photo Slot */}
                <div className="absolute inset-0 z-0">
                  <PhotoSlot
                    src={photo?.src}
                    alt={photo?.alt || service.title}
                    label={service.photoLabel}
                    className="w-full h-full"
                    imageClassName="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                  {/* Subtle gradient vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08121a] via-[#08121a]/50 to-transparent group-hover:via-[#08121a]/70 transition-all duration-500" />
                </div>


                {/* Card Content Sliding on Hover */}
                <div className="relative z-10 p-6 sm:p-7 flex flex-col justify-end transition-all duration-500">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-[#22e5ff] font-semibold mb-1">
                    Event Coverage
                  </span>
                  <h3 className="heading-wide text-2xl sm:text-3xl font-extrabold text-white mb-2 group-hover:text-[#ff2e93] transition-colors">
                    {service.title}
                  </h3>

                  {/* Description that slides open on hover */}
                  <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-out">
                    <div className="overflow-hidden">
                      <p className="text-sm text-white/85 leading-relaxed pt-2 border-t border-white/15">
                        {service.description}
                      </p>
                      <div className="mt-4 flex items-center text-xs font-bold uppercase tracking-wider text-[#22e5ff]">
                        <span>Inquire about this event</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
