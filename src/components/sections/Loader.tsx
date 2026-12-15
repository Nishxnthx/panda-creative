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

    let isFrame1Ready =
      typeof window !== 'undefined' &&
      Boolean((window as unknown as { __heroFrame1Loaded?: boolean }).__heroFrame1Loaded)

    const counterObj = { value: 0 }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline()

      // Function to trigger final completion wipe once frame 1 is loaded
      const triggerCompletion = () => {
        gsap.to(counterObj, {
          value: 100,
          duration: 0.25,
          ease: 'power1.out',
          onUpdate: () => {
            setCount(Math.round(counterObj.value))
          },
          onComplete: () => {
            // Upward clip-path wipe revealing the hero
            gsap.to(container, {
              clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
              duration: 0.55,
              ease: 'power3.inOut',
              delay: 0.05,
              onComplete: () => {
                onComplete()
              },
            })
          },
        })
      }

      // Count up towards 98%
      tl.to(counterObj, {
        value: 98,
        duration: 0.85,
        ease: 'power2.inOut',
        onUpdate: () => {
          setCount(Math.round(counterObj.value))
        },
        onComplete: () => {
          if (isFrame1Ready) {
            triggerCompletion()
          } else {
            // Wait for frame 1 ready event, with a safety timeout of 1.2s max
            const onFrameLoaded = () => {
              isFrame1Ready = true
              window.removeEventListener('hero-frame-1-loaded', onFrameLoaded)
              triggerCompletion()
            }
            window.addEventListener('hero-frame-1-loaded', onFrameLoaded)

            // Safety timeout so slow connections never stall
            setTimeout(() => {
              window.removeEventListener('hero-frame-1-loaded', onFrameLoaded)
              if (!isFrame1Ready) {
                isFrame1Ready = true
                triggerCompletion()
              }
            }, 1200)
          }
        },
      })

      // If frame 1 finishes while counter is still running
      const onEarlyFrameLoaded = () => {
        isFrame1Ready = true
      }
      window.addEventListener('hero-frame-1-loaded', onEarlyFrameLoaded)

      return () => {
        window.removeEventListener('hero-frame-1-loaded', onEarlyFrameLoaded)
      }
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
