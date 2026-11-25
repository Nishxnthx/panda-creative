import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { studioInfo } from '../../data/content'
import { Magnetic } from '../effects/Magnetic'

gsap.registerPlugin(ScrollTrigger)

export const WhatsAppButton: React.FC = () => {
  const buttonRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = buttonRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      // Initially hide off-screen
      gsap.set(el, { y: 100, opacity: 0, scale: 0.8, pointerEvents: 'none' })

      // Show after hero section (after 500px scroll)
      ScrollTrigger.create({
        start: 'top -500px',
        end: 'max',
        onEnter: () => {
          gsap.to(el, {
            y: 0,
            opacity: 1,
            scale: 1,
            pointerEvents: 'auto',
            duration: 0.4,
            ease: 'back.out(1.7)',
          })
        },
        onLeaveBack: () => {
          gsap.to(el, {
            y: 100,
            opacity: 0,
            scale: 0.8,
            pointerEvents: 'none',
            duration: 0.3,
            ease: 'power2.in',
          })
        },
      })

      // Hide when #contact is reached
      ScrollTrigger.create({
        trigger: '#contact',
        start: 'top 85%',
        end: 'bottom top',
        onEnter: () => {
          gsap.to(el, {
            y: 100,
            opacity: 0,
            scale: 0.8,
            pointerEvents: 'none',
            duration: 0.3,
            ease: 'power2.in',
          })
        },
        onLeaveBack: () => {
          gsap.to(el, {
            y: 0,
            opacity: 1,
            scale: 1,
            pointerEvents: 'auto',
            duration: 0.4,
            ease: 'back.out(1.7)',
          })
        },
      })
    })

    return () => ctx.revert()
  }, [])

  const message = encodeURIComponent(
    'Hello Panda Creative Photography! I would like to inquire about event photography packages.'
  )
  const whatsappUrl = `https://wa.me/${studioInfo.whatsapp}?text=${message}`

  return (
    <div
      ref={buttonRef}
      className="fixed bottom-6 right-6 z-40 transition-transform duration-200"
    >
      <Magnetic strength={0.3}>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp with Panda Creative Photography"
          className="relative group flex items-center gap-[10px] px-5 py-3.5 bg-[#25d366] text-[#08210f] rounded-full font-bold text-xs uppercase tracking-wider shadow-[0_10px_30px_rgba(37,211,102,0.45)] hover:bg-[#20ba5a] transition-all"
        >
          {/* Pulsing ring */}
          <span className="absolute -inset-1 rounded-full bg-[#25d366] opacity-40 animate-ping pointer-events-none group-hover:hidden" />

          {/* WhatsApp SVG Icon */}
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" className="w-6 h-6 flex-shrink-0 opacity-100">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
          </svg>
          <span>WHATSAPP</span>
        </a>
      </Magnetic>
    </div>
  )
}
