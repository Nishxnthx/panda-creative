import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { studioInfo, weddingPackageData } from '../../data/content'
import { Button } from '../ui/Button'
import { Magnetic } from '../effects/Magnetic'

gsap.registerPlugin(ScrollTrigger)

export const WeddingPackage: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const listItems = listRef.current?.children
    const card = cardRef.current
    if (!section) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return

      // Package list slides in from the left
      if (listItems && listItems.length > 0) {
        gsap.fromTo(
          listItems,
          { x: -60, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: listRef.current,
              start: 'top 80%',
            },
          }
        )
      }

      // Complementary card pops in from the right
      if (card) {
        gsap.fromTo(
          card,
          { x: 60, opacity: 0, scale: 0.95 },
          {
            x: 0,
            opacity: 1,
            scale: 1,
            duration: 1,
            ease: 'back.out(1.4)',
            scrollTrigger: {
              trigger: card,
              start: 'top 80%',
            },
          }
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const whatsappInquiryUrl = `https://wa.me/${studioInfo.whatsapp}?text=${encodeURIComponent(
    'Hello Panda Creative Photography! I am interested in your Wedding Package (including the 20x30 frame & 6ft Panda teddy complementary offer).'
  )}`

  return (
    <section
      id="packages"
      ref={sectionRef}
      className="py-24 sm:py-32 bg-[#f4f1ea] text-[#161617] relative z-10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 sm:mb-20">
          <p className="text-xs uppercase font-extrabold tracking-[0.25em] text-[#8a6a1f] mb-3">
            Signature Wedding Collection
          </p>
          <h2 className="heading-wide text-3xl sm:text-5xl lg:text-6xl text-[#161617] tracking-tight font-extrabold uppercase leading-none">
            {weddingPackageData.heading}
          </h2>
          <p className="font-script text-2xl sm:text-3xl text-[#161617] mt-4 font-semibold">
            Every moment of your holy union preserved in cinematic luxury.
          </p>
        </div>

        {/* Content Grid: Left List + Right Complementary Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left: Numbered Deliverables (7 cols) */}
          <div ref={listRef} className="lg:col-span-7 flex flex-col gap-4 sm:gap-5">
            {weddingPackageData.inclusions.map((item, idx) => (
              <div
                key={idx}
                className="group flex items-center gap-5 p-5 sm:p-6 rounded-2xl bg-white border border-[#161617]/10 hover:border-[#c9a24d] shadow-sm hover:shadow-md transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-[#161617] text-white flex items-center justify-center font-mono font-extrabold text-base flex-shrink-0 group-hover:bg-[#c9a24d] group-hover:text-[#0e0e0f] transition-colors">
                  0{idx + 1}
                </div>
                <div className="flex-1">
                  <h3 className="text-base sm:text-lg font-bold text-[#161617] group-hover:text-[#c9a24d] transition-colors">
                    {item}
                  </h3>
                  <span className="text-xs text-[#161617]/60 font-medium">
                    Signature Coimbatore studio coverage & master post-processing
                  </span>
                </div>
                <div className="text-[#25d366] text-xl font-bold flex-shrink-0">
                  ✓
                </div>
              </div>
            ))}
          </div>

          {/* Right: Dark Complementary Card (5 cols) */}
          <div
            ref={cardRef}
            className="lg:col-span-5 relative rounded-3xl bg-[#0e0e0f] text-white p-8 sm:p-10 shadow-2xl border border-white/10 overflow-hidden flex flex-col justify-between"
          >
            {/* Top Right "COMPLEMENTARY" Tag */}
            <div className="absolute top-0 right-0">
              <div className="bg-[#c9a24d] text-[#0e0e0f] text-[11px] font-extrabold tracking-widest uppercase px-6 py-2.5 rounded-bl-2xl shadow-lg flex items-center gap-1.5 font-mono">
                <span>✦</span>
                <span>{weddingPackageData.complementary.tag}</span>
              </div>
            </div>

            <div className="pt-6">
              <span className="text-xs uppercase font-mono tracking-widest text-[#e8e8ec] font-semibold">
                Special Studio Bonus
              </span>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-3 mb-4 leading-tight">
                {weddingPackageData.complementary.title}
              </h3>

              <p className="text-sm text-white/80 leading-relaxed mb-6 font-medium">
                Book our full wedding collection and receive a grand 20×30 designer wall
                portrait frame along with an iconic 6-foot Panda teddy gift for your celebration.
              </p>

              <div className="p-4 rounded-xl bg-white/5 border border-white/10 mb-8">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🎁</span>
                  <div>
                    <p className="text-xs font-bold text-white uppercase tracking-wider">
                      Complimentary Gifts!
                    </p>
                    <p className="text-[11px] text-white/60">
                      Included complimentary with all full-day wedding contracts
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Button: "Ask about packages ↗" (WhatsApp) */}
            <div>
              <Magnetic strength={0.3}>
                <Button
                  variant="pink"
                  href={whatsappInquiryUrl}
                  target="_blank"
                  className="w-full !justify-center"
                >
                  {weddingPackageData.complementary.ctaText}
                </Button>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
