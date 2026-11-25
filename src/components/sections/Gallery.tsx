import React, { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { galleryPhotos, GalleryPhoto } from '../../data/photos'
import { PhotoSlot } from '../ui/PhotoSlot'
import { Lightbox } from './Lightbox'

gsap.registerPlugin(ScrollTrigger)

const categories = ['All', 'Wedding', 'Baby & Family', 'Events'] as const
type Category = (typeof categories)[number]

export const Gallery: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<Category>('All')
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  const filteredPhotos =
    activeCategory === 'All'
      ? galleryPhotos
      : galleryPhotos.filter((p) => p.category === activeCategory)

  // 1. Initial ScrollTrigger Entrance
  useEffect(() => {
    const heading = headingRef.current
    const grid = gridRef.current
    if (!heading || !grid) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return

      // Heading word reveal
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

      // Gallery tiles staggered clip-path reveal
      const tiles = grid.querySelectorAll('.gallery-tile')
      gsap.fromTo(
        tiles,
        {
          clipPath: 'inset(100% 0% 0% 0% round 16px)',
          opacity: 0,
          y: 40,
        },
        {
          clipPath: 'inset(0% 0% 0% 0% round 16px)',
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: grid,
            start: 'top 85%',
          },
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  // 2. Re-animate tiles on filter change
  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const ctx = gsap.context(() => {
      const tiles = grid.querySelectorAll('.gallery-tile')
      gsap.fromTo(
        tiles,
        {
          clipPath: 'inset(100% 0% 0% 0% round 16px)',
          opacity: 0,
          y: 30,
        },
        {
          clipPath: 'inset(0% 0% 0% 0% round 16px)',
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.06,
          ease: 'power3.out',
        }
      )
    }, gridRef)

    return () => ctx.revert()
  }, [activeCategory])

  return (
    <section
      id="work"
      ref={sectionRef}
      className="py-24 sm:py-32 bg-[#070708] text-[#f4f1ea] relative z-10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <p className="text-xs uppercase font-extrabold tracking-[0.25em] text-[#e8e8ec] mb-3">
            Portfolio
          </p>
          <h2
            ref={headingRef}
            className="heading-glitch text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight"
          >
            {'Moments we’ve captured'.split(' ').map((word, i) => (
              <span key={i} className="inline-block overflow-hidden mr-3">
                <span className="heading-word inline-block">{word}</span>
              </span>
            ))}
          </h2>
          <p className="font-script text-xl sm:text-2xl text-[#e0c386] mt-4">
            A glimpse into real stories, raw joy, and preserved heritage.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-14">
          {categories.map((cat) => {
            const isActive = activeCategory === cat
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-6 py-2.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-[#c9a24d] text-[#0e0e0f] shadow-[0_4px_20px_rgba(201,162,77,0.4)] scale-105'
                    : 'bg-white/5 border border-white/15 text-white/75 hover:border-white/35 hover:text-white hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* CSS-column masonry (3 desktop, 2 mobile) */}
        <div
          ref={gridRef}
          className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6"
        >
          {filteredPhotos.map((item) => (
            <div
              key={item.id}
              data-cursor="view"
              onClick={() => setSelectedPhoto(item)}
              className="gallery-tile break-inside-avoid group relative rounded-2xl overflow-hidden bg-[#0e0e0f] border border-white/10 hover:border-[#e8e8ec]/50 shadow-xl cursor-pointer transition-colors duration-300"
            >
              <PhotoSlot
                src={item.src}
                alt={item.alt}
                label={item.label}
                aspectRatio={item.aspectRatio}
                className="w-full"
                imageClassName="group-hover:scale-108 transition-transform duration-700 ease-out"
              />

              {/* Hover Overlay: Slow zoom + category caption revealed by clip-path */}
              <div
                style={{ clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' }}
                className="absolute inset-0 bg-gradient-to-t from-[#070708]/95 via-[#070708]/60 to-transparent p-6 flex flex-col justify-end group-hover:[clip-path:polygon(0%_0%,100%_0%,100%_100%,0%_100%)] transition-[clip-path] duration-500 ease-out"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#e8e8ec] font-bold">
                    {item.category}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#c9a24d] text-[#0e0e0f] flex items-center justify-center text-xs font-bold shadow-md">
                    ↗
                  </span>
                </div>
                <h4 className="text-base sm:text-lg font-bold text-white mt-1 leading-snug">
                  {item.label}
                </h4>
                <p className="text-xs text-white/70 font-script mt-0.5 line-clamp-1">
                  {item.alt}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Accessible Lightbox Modal */}
      <Lightbox
        photo={selectedPhoto}
        photos={filteredPhotos}
        onClose={() => setSelectedPhoto(null)}
        onSelectPhoto={(p) => setSelectedPhoto(p)}
      />
    </section>
  )
}
