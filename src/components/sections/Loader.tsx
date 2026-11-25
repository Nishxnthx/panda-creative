import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { studioInfo } from '../../data/content'
import { PandaLogo } from '../ui/PandaLogo'

export interface LoaderProps {
  onComplete: () => void
}

export const Loader: React.FC<LoaderProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const counterObj = { value: 0 }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onComplete()
        },
      })

      // 1. Counter 0 to 100 (1.1s)
      tl.to(counterObj, {
        value: 100,
        duration: 1.1,
        ease: 'power2.inOut',
        onUpdate: () => {
          setCount(Math.round(counterObj.value))
        },
      })

      // 2. Upward clip-path wipe revealing the hero (0.55s, total ~1.65s, strictly under 2s)
      tl.to(
        container,
        {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
          duration: 0.55,
          ease: 'power3.inOut',
        },
        '+=0.05'
      )
    }, containerRef)

    return () => ctx.revert()
  }, [onComplete])

  return (
    <div
      ref={containerRef}
      style={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }}
      className="fixed inset-0 z-[100] bg-[#070708] flex flex-col items-center justify-center p-6 select-none"
    >
      <div className="flex flex-col items-center gap-6 max-w-sm w-full text-center">
        {/* Logo Badge */}
        <div className="relative">
          <PandaLogo size={76} className="shadow-2xl animate-pulse" />
          <div className="absolute -inset-2 rounded-full border border-[#c9a24d]/30 animate-ping pointer-events-none" />
        </div>

        {/* Studio Name with Glitch Shadow */}
        <h1 className="heading-glitch text-2xl sm:text-3xl text-white tracking-widest mt-2">
          {studioInfo.shortName}
        </h1>

        <p className="text-xs uppercase tracking-[0.3em] text-[#e8e8ec] font-bold">
          Coimbatore
        </p>

        {/* 0-100 Counter */}
        <div className="mt-8 flex flex-col items-center gap-2 w-48">
          <div className="flex items-baseline justify-between w-full font-mono text-xs text-white/70">
            <span className="uppercase tracking-wider">Loading</span>
            <span className="text-[#c9a24d] font-bold text-sm">{count}%</span>
          </div>
          {/* Progress bar line */}
          <div className="w-full h-[2px] bg-white/10 rounded-full overflow-hidden">
            <div
              style={{ width: `${count}%` }}
              className="h-full bg-gradient-to-r from-[#c9a24d] to-[#e8e8ec] transition-all duration-75"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
