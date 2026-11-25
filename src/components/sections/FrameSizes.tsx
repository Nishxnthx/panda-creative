import React, { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { frameCategories } from '../../data/content'

export const FrameSizes: React.FC = () => {
  const [selectedSize, setSelectedSize] = useState({
    label: '12×18',
    width: 12,
    height: 18,
  })

  const previewFrameRef = useRef<HTMLDivElement>(null)

  // Morph preview frame to aspect ratio with GSAP expo.out
  useEffect(() => {
    const frame = previewFrameRef.current
    if (!frame) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Calculate normalized dimensions inside a 280x360 container box
    const maxBoxWidth = 260
    const maxBoxHeight = 340
    const ratio = selectedSize.width / selectedSize.height

    let targetWidth: number
    let targetHeight: number

    if (ratio > maxBoxWidth / maxBoxHeight) {
      targetWidth = maxBoxWidth
      targetHeight = maxBoxWidth / ratio
    } else {
      targetHeight = maxBoxHeight
      targetWidth = maxBoxHeight * ratio
    }

    if (prefersReducedMotion) {
      frame.style.width = `${targetWidth}px`
      frame.style.height = `${targetHeight}px`
    } else {
      gsap.to(frame, {
        width: targetWidth,
        height: targetHeight,
        duration: 0.65,
        ease: 'expo.out',
      })
    }
  }, [selectedSize])

  return (
    <section
      id="frames"
      className="py-24 sm:py-32 bg-[#f3efe8] text-[#0c1a24] relative z-10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <p className="text-xs uppercase font-extrabold tracking-[0.25em] text-[#ff2e93] mb-3">
            Custom Framing
          </p>
          <h2 className="heading-wide text-3xl sm:text-5xl lg:text-6xl text-[#0c1a24] font-extrabold uppercase tracking-tight leading-none">
            Frame sizes
          </h2>
          <p className="font-script text-xl sm:text-2xl text-[#12303f] mt-4 font-semibold">
            Available photo frame dimensions (in inches)
          </p>
        </div>

        {/* Content: Left Interactive Frame Preview + Right Category Chips */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Morphing Preview Frame (dark border, white fill) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="w-full max-w-[340px] h-[400px] bg-white rounded-3xl p-6 shadow-xl border border-[#0c1a24]/10 flex flex-col items-center justify-center relative">
              {/* Outer preview frame morphing */}
              <div
                ref={previewFrameRef}
                style={{ width: 220, height: 330 }}
                className="bg-white border-[14px] border-[#0c1a24] rounded-sm shadow-2xl flex flex-col items-center justify-center p-4 relative overflow-hidden transition-shadow"
              >
                {/* Inner passe-partout mat */}
                <div className="w-full h-full border border-black/15 bg-[#faf8f5] flex flex-col items-center justify-center p-2 text-center">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#0c1a24]/50">
                    Panda Creative
                  </span>
                  <div className="my-auto">
                    <span className="font-extrabold text-2xl sm:text-3xl text-[#0c1a24] font-mono block">
                      {selectedSize.label}
                    </span>
                    <span className="text-[11px] text-[#ff2e93] font-semibold uppercase tracking-wider block mt-1">
                      inches
                    </span>
                  </div>
                  <span className="text-[10px] text-[#0c1a24]/40 font-script">
                    Premium Matte Finish
                  </span>
                </div>
              </div>

              {/* Bottom active chip label */}
              <div className="mt-4 text-center">
                <span className="text-xs font-mono uppercase tracking-widest text-[#0c1a24]/70 font-bold">
                  Selected Size:{' '}
                  <span className="text-[#ff2e93] font-black">{selectedSize.label}"</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right: Chips Grouped by Small, Medium, Large */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            {frameCategories.map((cat) => (
              <div
                key={cat.name}
                className="p-6 rounded-2xl bg-white border border-[#0c1a24]/10 shadow-sm"
              >
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#0c1a24]/10">
                  <h3 className="font-extrabold uppercase tracking-wider text-sm sm:text-base text-[#0c1a24] flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ff2e93]" />
                    <span>{cat.name} Dimension Frames</span>
                  </h3>
                  <span className="text-xs font-mono text-[#0c1a24]/50 font-semibold">
                    {cat.sizes.length} Options
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  {cat.sizes.map((size) => {
                    const isSelected = selectedSize.label === size.label

                    return (
                      <button
                        key={size.label}
                        onClick={() => setSelectedSize(size)}
                        className={`px-5 py-2.5 rounded-xl font-mono text-sm font-extrabold tracking-wider transition-all duration-300 cursor-pointer ${
                          isSelected
                            ? 'bg-[#0c1a24] text-white shadow-lg scale-105 ring-2 ring-[#ff2e93]'
                            : 'bg-[#f3efe8] text-[#0c1a24] hover:bg-[#0c1a24]/10 hover:scale-102 border border-[#0c1a24]/10'
                        }`}
                      >
                        {size.label}"
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
