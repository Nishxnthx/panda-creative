import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { navigationLinks, studioInfo } from '../../data/content'
import { PandaLogo } from '../ui/PandaLogo'
import { Button } from '../ui/Button'

export interface MenuOverlayProps {
  isOpen: boolean
  onClose: () => void
}

export const MenuOverlay: React.FC<MenuOverlayProps> = ({ isOpen, onClose }) => {
  const overlayRef = useRef<HTMLDivElement>(null)
  const linksContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const overlay = overlayRef.current
    const links = linksContainerRef.current?.children
    if (!overlay) return

    const ctx = gsap.context(() => {
      if (isOpen) {
        document.body.style.overflow = 'hidden'
        gsap.to(overlay, {
          clipPath: 'circle(150% at top right)',
          duration: 0.6,
          ease: 'power3.inOut',
        })
        if (links) {
          gsap.fromTo(
            links,
            { y: 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.4,
              stagger: 0.08,
              delay: 0.25,
              ease: 'power2.out',
            }
          )
        }
      } else {
        document.body.style.overflow = ''
        gsap.to(overlay, {
          clipPath: 'circle(0% at top right)',
          duration: 0.5,
          ease: 'power3.inOut',
        })
      }
    }, overlayRef)

    return () => {
      document.body.style.overflow = ''
      ctx.revert()
    }
  }, [isOpen])

  return (
    <div
      ref={overlayRef}
      style={{ clipPath: 'circle(0% at top right)' }}
      className={`fixed inset-0 z-50 bg-[#08121a]/95 backdrop-blur-2xl flex flex-col justify-between p-8 md:p-12 transition-all ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Top row */}
      <div className="flex items-center justify-between border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <PandaLogo size={42} />
          <span className="font-extrabold uppercase tracking-wider text-lg text-white">
            {studioInfo.shortName}
          </span>
        </div>
        <button
          onClick={onClose}
          aria-label="Close menu"
          className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center text-white hover:border-[#ff2e93] hover:text-[#ff2e93] transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Staggered Navigation Links */}
      <div ref={linksContainerRef} className="flex flex-col gap-5 my-auto py-8">
        {navigationLinks.map((link, idx) => (
          <a
            key={link.href}
            href={link.href}
            onClick={onClose}
            className="group flex items-center justify-between text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-white/90 hover:text-[#ff2e93] transition-colors"
          >
            <span>{link.label}</span>
            <span className="text-xs font-mono text-[#22e5ff] opacity-60 group-hover:opacity-100 transition-opacity">
              0{idx + 1} ↗
            </span>
          </a>
        ))}
      </div>

      {/* Bottom Contact Pill & Location */}
      <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <p className="text-xs uppercase tracking-widest text-[#22e5ff] font-semibold">
            {studioInfo.location}
          </p>
          <p className="text-sm text-white/70 mt-1 font-script">
            {studioInfo.tagline}
          </p>
        </div>
        <Button
          variant="pink"
          href="#contact"
          onClick={onClose}
          className="w-full sm:w-auto"
        >
          Book Your Event
        </Button>
      </div>
    </div>
  )
}
