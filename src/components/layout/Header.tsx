import React, { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { studioInfo, navigationLinks } from '../../data/content'
import { PandaLogo } from '../ui/PandaLogo'
import { Button } from '../ui/Button'
import { Magnetic } from '../effects/Magnetic'
import { MenuOverlay } from './MenuOverlay'

gsap.registerPlugin(ScrollTrigger)

export const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const header = headerRef.current
    const progressBar = progressBarRef.current
    if (!header || !progressBar) return

    const ctx = gsap.context(() => {
      // 1. Scroll progress bar at the very top
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          start: 'top top',
          end: 'max',
          scrub: 0.2,
        },
      })

      // 2. Hide on scroll down, show on scroll up
      let lastScrollY = window.scrollY
      ScrollTrigger.create({
        start: 'top top',
        end: 'max',
        onUpdate: (self) => {
          const currentScrollY = self.scroll()
          if (currentScrollY > 120) {
            if (self.direction === 1 && currentScrollY > lastScrollY + 5) {
              // Scrolling down
              gsap.to(header, {
                yPercent: -100,
                duration: 0.35,
                ease: 'power2.out',
              })
            } else if (self.direction === -1) {
              // Scrolling up
              gsap.to(header, {
                yPercent: 0,
                duration: 0.35,
                ease: 'power2.out',
              })
            }
          } else {
            gsap.to(header, {
              yPercent: 0,
              duration: 0.3,
              ease: 'power2.out',
            })
          }
          lastScrollY = currentScrollY
        },
      })
    }, headerRef)

    return () => ctx.revert()
  }, [])

  return (
    <>
      <header
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-40 bg-[#0e0e0f]/85 backdrop-blur-md border-b border-white/10 transition-colors"
      >
        {/* Top Scroll Progress Bar */}
        <div
          ref={progressBarRef}
          style={{ transformOrigin: 'left' }}
          className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#c9a24d] via-[#e0c386] to-[#e8e8ec] scale-x-0 z-50 pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo Badge + Studio Name */}
          <a
            href="#"
            className="flex items-center gap-3.5 group cursor-pointer focus:outline-none"
            aria-label="Panda Creative Photography Home"
          >
            <PandaLogo size={46} className="group-hover:scale-105 transition-transform" />
            <div className="flex flex-col">
              <span className="font-extrabold tracking-wide uppercase text-base sm:text-lg text-white group-hover:text-[#e8e8ec] transition-colors leading-tight">
                {studioInfo.shortName}
              </span>
              <span className="text-[10px] tracking-[0.2em] uppercase font-semibold text-[#c9a24d]">
                Photography
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navigationLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-bold uppercase tracking-wider text-white/80 hover:text-[#e8e8ec] transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#c9a24d] hover:after:w-full after:transition-all after:duration-300"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Action: Book CTA + Mobile Hamburger */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:block">
              <Magnetic strength={0.25}>
                <Button variant="pink" href="#contact" className="!h-11 !px-5 !text-xs">
                  Book now
                </Button>
              </Magnetic>
            </div>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open Navigation Menu"
              className="md:hidden w-11 h-11 rounded-full border border-white/20 flex flex-col items-center justify-center gap-1.5 text-white hover:border-[#e8e8ec] hover:text-[#e8e8ec] transition-colors focus:outline-none"
            >
              <span className="w-5 h-0.5 bg-current transition-transform" />
              <span className="w-5 h-0.5 bg-current transition-transform" />
              <span className="w-3.5 h-0.5 bg-current transition-transform self-end mr-3" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Mobile Menu Overlay */}
      <MenuOverlay isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  )
}
