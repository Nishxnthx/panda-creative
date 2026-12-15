import React, { useEffect, useRef, useState } from 'react'

export interface HeroStageDecorProps {
  scrollProgress: React.MutableRefObject<number>
  cameraOffset?: React.MutableRefObject<number>
  isPinnedRef?: React.MutableRefObject<boolean>
  reducedMotion?: boolean
  contained?: boolean
}

const APERTURE_STOPS = ['1.4', '2.0', '2.8', '4.0', '5.6', '8']
const SHUTTER_STOPS = [60, 125, 250, 500, 1000]
const ISO_STOPS = [100, 200, 400, 800]
const BEAT_THRESHOLDS = [0.14, 0.34, 0.54, 0.72]

// Precompute 9-blade camera diaphragm geometry (unit = 1vh in viewBox -56..56)
const IRIS_BLADES = Array.from({ length: 9 }, (_, i) => {
  const angle1 = (i * 40 * Math.PI) / 180
  const angle2 = ((i * 40 + 54) * Math.PI) / 180
  const rInner = 25
  const rOuter = 38.5
  return {
    x1: +(Math.cos(angle1) * rInner).toFixed(2),
    y1: +(Math.sin(angle1) * rInner).toFixed(2),
    x2: +(Math.cos(angle2) * rOuter).toFixed(2),
    y2: +(Math.sin(angle2) * rOuter).toFixed(2),
  }
})

// Static SVG feTurbulence noise data-URI (zero animation / zero runtime cost)
const GRAIN_SVG_URI = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`

interface DustParticle {
  x: number // normalized 0..1
  y: number // normalized 0..1
  radius: number // 1..3 px
  opacity: number // 0.15..0.5
  speedY: number // normalized units / sec
  parallax: number
  gold: string
}

function createDustParticles(count: number): DustParticle[] {
  return Array.from({ length: count }, (_, idx) => {
    // Deterministic seeded distribution so SSR/CSR stays clean
    const s1 = ((idx * 9301 + 49297) % 233280) / 233280
    const s2 = ((idx * 4391 + 19381) % 233280) / 233280
    const s3 = ((idx * 7517 + 8321) % 233280) / 233280
    return {
      x: s1,
      y: s2,
      radius: 1 + s3 * 2,
      opacity: 0.15 + s1 * 0.35,
      speedY: 0.012 + s2 * 0.022,
      parallax: 0.06 + s3 * 0.14,
      gold: idx % 2 === 0 ? '#ecd69a' : '#c9a24e',
    }
  })
}

export const HeroStageDecor: React.FC<HeroStageDecorProps> = ({
  scrollProgress,
  cameraOffset,
  isPinnedRef,
  reducedMotion = false,
  contained = false,
}) => {
  const stageRef = useRef<HTMLDivElement>(null)
  const activeEnvelopeRef = useRef<HTMLDivElement>(null)
  const lightSweepRef = useRef<HTMLDivElement>(null)
  const cameraAnchorRef = useRef<HTMLDivElement>(null)
  const outerRingsRef = useRef<SVGGElement>(null)
  const irisGroupRef = useRef<SVGGElement>(null)
  const hudWrapRef = useRef<HTMLDivElement>(null)
  const focusBoxRef = useRef<HTMLDivElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const dustCanvasRef = useRef<HTMLCanvasElement>(null)

  const [isVisible, setIsVisible] = useState<boolean>(true)

  // Cache stage geometry outside rAF / scroll callbacks
  const stageSizeRef = useRef<{ width: number; height: number; isDesktop: boolean }>({
    width: 1440,
    height: 820,
    isDesktop: true,
  })

  // Visibility & IntersectionObserver to pause gold dust rAF when hidden / offscreen
  useEffect(() => {
    const handleVisibility = () => {
      setIsVisible(document.visibilityState === 'visible')
    }
    document.addEventListener('visibilitychange', handleVisibility)

    const stage = stageRef.current
    let observer: IntersectionObserver | null = null
    if (stage) {
      observer = new IntersectionObserver(
        ([entry]) => {
          setIsVisible(entry.isIntersecting && document.visibilityState === 'visible')
        },
        { threshold: 0 }
      )
      observer.observe(stage)
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      observer?.disconnect()
    }
  }, [])

  // Main unified rAF loop driving SVG transforms, HUD counters, light sweep, and DPR-1 gold dust canvas
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const syncStageSize = () => {
      const rect = stage.getBoundingClientRect()
      const width = Math.max(1, Math.round(rect.width))
      const height = Math.max(1, Math.round(rect.height))
      const isDesktop = window.innerWidth >= 1024

      stageSizeRef.current = { width, height, isDesktop }

      const dustCanvas = dustCanvasRef.current
      if (dustCanvas) {
        // DPR 1 strictly per spec
        if (dustCanvas.width !== width || dustCanvas.height !== height) {
          dustCanvas.width = width
          dustCanvas.height = height
        }
      }
    }

    syncStageSize()

    const resizeObserver = new ResizeObserver(syncStageSize)
    resizeObserver.observe(stage)

    // Static reduced-motion setup
    if (reducedMotion) {
      if (activeEnvelopeRef.current) activeEnvelopeRef.current.style.opacity = '1'
      if (readoutRef.current) readoutRef.current.textContent = 'f/2.8  1/125  ISO 200'
      if (counterRef.current) counterRef.current.textContent = '18 / 36'
      return () => resizeObserver.disconnect()
    }

    let rafId: number | null = null
    let lastTime = performance.now()
    let prevProgress = scrollProgress.current
    let prevReadoutText = ''
    let prevCounterText = ''
    let focusPulseTimer = 0
    let lastBeatIdx = -1

    // Gold dust particle pool (36 desktop / 16 mobile)
    let currentDustCount = stageSizeRef.current.isDesktop ? 36 : 16
    let particles = createDustParticles(currentDustCount)

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      if (!isVisible) {
        rafId = requestAnimationFrame(tick)
        return
      }

      const { width, height, isDesktop } = stageSizeRef.current
      const p = Math.max(0, Math.min(1, scrollProgress.current))
      const offRatio = cameraOffset ? cameraOffset.current : 0
      const pinned = isPinnedRef ? isPinnedRef.current : true

      // 1. Visibility envelope: strictly inside [0.10, 0.92] so hero text stays completely clear
      let envelopeOpacity = 0
      if (p >= 0.10 && p <= 0.92) {
        if (p < 0.14) {
          envelopeOpacity = (p - 0.10) / 0.04
        } else if (p > 0.88) {
          envelopeOpacity = (0.92 - p) / 0.04
        } else {
          envelopeOpacity = 1
        }
      }

      if (activeEnvelopeRef.current) {
        activeEnvelopeRef.current.style.opacity = envelopeOpacity.toFixed(3)
        activeEnvelopeRef.current.style.willChange = pinned ? 'opacity' : 'auto'
      }

      // 2. Track camera horizontal position on desktop (0 on mobile)
      const shiftX = isDesktop ? Math.round(width * offRatio) : 0
      const anchorY = isDesktop ? '50%' : '38%'

      if (cameraAnchorRef.current) {
        cameraAnchorRef.current.style.top = anchorY
        cameraAnchorRef.current.style.transform = `translate3d(calc(-50% + ${shiftX}px), -50%, 0)`
        cameraAnchorRef.current.style.willChange = pinned ? 'transform' : 'auto'
      }

      if (hudWrapRef.current && isDesktop) {
        hudWrapRef.current.style.transform = `translate3d(calc(-50% + ${shiftX}px), -50%, 0)`
        hudWrapRef.current.style.willChange = pinned ? 'transform' : 'auto'
      }

      // 3. Aperture rings (-40deg) & 9-blade iris (+120deg) scroll rotations
      if (irisGroupRef.current) {
        irisGroupRef.current.style.transform = `rotate(${(p * 120).toFixed(2)}deg)`
      }
      if (outerRingsRef.current) {
        outerRingsRef.current.style.transform = `rotate(${(-p * 40).toFixed(2)}deg)`
      }

      // 4. Light sweep (-18vw to +18vw across progress 0.10 -> 0.92 relative to camera center)
      if (lightSweepRef.current) {
        const sweepT = Math.max(0, Math.min(1, (p - 0.10) / 0.82))
        const sweepOffsetPx = shiftX + (-0.18 + sweepT * 0.36) * width
        lightSweepRef.current.style.top = anchorY
        lightSweepRef.current.style.transform = `translate3d(calc(-50% + ${sweepOffsetPx.toFixed(1)}px), -50%, 0)`
        lightSweepRef.current.style.willChange = pinned ? 'transform' : 'auto'
      }

      // 5. Desktop Viewfinder HUD stepped values & beat pulse
      if (isDesktop && envelopeOpacity > 0.01) {
        const hudT = Math.max(0, Math.min(1, (p - 0.10) / 0.82))
        const ap = APERTURE_STOPS[Math.min(APERTURE_STOPS.length - 1, Math.floor(hudT * APERTURE_STOPS.length))]
        const sh = SHUTTER_STOPS[Math.min(SHUTTER_STOPS.length - 1, Math.floor(hudT * SHUTTER_STOPS.length))]
        const iso = ISO_STOPS[Math.min(ISO_STOPS.length - 1, Math.floor(hudT * ISO_STOPS.length))]
        const readout = `f/${ap}  1/${sh}  ISO ${iso}`

        if (readout !== prevReadoutText && readoutRef.current) {
          readoutRef.current.textContent = readout
          prevReadoutText = readout
        }

        const frameNum = Math.max(1, Math.min(36, Math.round(1 + hudT * 35)))
        const counterText = `${String(frameNum).padStart(2, '0')} / 36`
        if (counterText !== prevCounterText && counterRef.current) {
          counterRef.current.textContent = counterText
          prevCounterText = counterText
        }

        // Detect crossing into any of the 4 rotation/photo beats -> single pulse
        let beatIdx = -1
        for (let b = 0; b < BEAT_THRESHOLDS.length; b++) {
          if (p >= BEAT_THRESHOLDS[b]) beatIdx = b
        }
        if (beatIdx !== lastBeatIdx && beatIdx >= 0) {
          focusPulseTimer = 0.45
        }
        lastBeatIdx = beatIdx

        if (focusBoxRef.current) {
          if (focusPulseTimer > 0) {
            focusPulseTimer = Math.max(0, focusPulseTimer - dt)
            const pt = 1 - focusPulseTimer / 0.45
            const pulseWave = Math.sin(pt * Math.PI)
            const s = 1 + pulseWave * 0.22
            const o = 0.35 + pulseWave * 0.6
            focusBoxRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${s.toFixed(3)})`
            focusBoxRef.current.style.opacity = o.toFixed(3)
          } else {
            focusBoxRef.current.style.transform = 'translate3d(-50%, -50%, 0) scale(1)'
            focusBoxRef.current.style.opacity = '0.35'
          }
        }
      }

      // 6. Gold dust canvas (DPR 1, 36 desktop / 16 mobile particles)
      const dustCanvas = dustCanvasRef.current
      if (dustCanvas && envelopeOpacity > 0.01) {
        const desiredCount = isDesktop ? 36 : 16
        if (desiredCount !== currentDustCount) {
          currentDustCount = desiredCount
          particles = createDustParticles(desiredCount)
        }

        const dctx = dustCanvas.getContext('2d')
        if (dctx) {
          const scrollDelta = p - prevProgress
          dctx.clearRect(0, 0, width, height)
          dctx.shadowBlur = 6
          dctx.shadowColor = 'rgba(236, 214, 154, 0.7)'

          for (let i = 0; i < particles.length; i++) {
            const pt = particles[i]
            pt.y -= pt.speedY * dt + scrollDelta * pt.parallax
            if (pt.y < -0.04) pt.y += 1.08
            if (pt.y > 1.04) pt.y -= 1.08

            const px = pt.x * width
            const py = pt.y * height

            dctx.globalAlpha = pt.opacity
            dctx.fillStyle = pt.gold
            dctx.beginPath()
            dctx.arc(px, py, pt.radius, 0, Math.PI * 2)
            dctx.fill()
          }
          dctx.shadowBlur = 0
          dctx.globalAlpha = 1
        }
      }

      prevProgress = p
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
    }
  }, [scrollProgress, cameraOffset, isPinnedRef, reducedMotion, isVisible])

  const unitScale = contained ? 'h-[95%] w-[95%]' : 'w-[72vh] h-[72vh] lg:w-[112vh] lg:h-[112vh]'

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
    >
      {/* e. Static subtle film grain at 0.04 opacity (no animation) */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: GRAIN_SVG_URI,
          backgroundRepeat: 'repeat',
          backgroundSize: '180px 180px',
        }}
      />

      {/* Progressive envelope: visible only in [0.10, 0.92] so hero text stays uncluttered */}
      <div
        ref={activeEnvelopeRef}
        className="absolute inset-0 pointer-events-none"
        style={{ opacity: reducedMotion ? 1 : 0 }}
      >
        {/* d. Light sweep behind rings/HUD (-18vw to +18vw, mix-blend-mode: screen) */}
        <div
          ref={lightSweepRef}
          className="hidden lg:block absolute left-1/2 top-1/2 pointer-events-none mix-blend-screen"
          style={{
            width: '56vh',
            height: '56vh',
            transform: 'translate3d(-50%, -50%, 0)',
            background:
              'radial-gradient(circle 28vh at center, rgba(201, 162, 78, 0.14) 0%, transparent 100%)',
          }}
        />

        {/* c. Gold dust particle canvas (DPR 1, 36 desktop / 16 mobile, hidden in reduced-motion) */}
        {!reducedMotion && (
          <canvas
            ref={dustCanvasRef}
            className="absolute inset-0 w-full h-full block pointer-events-none"
          />
        )}

        {/* a. Aperture Rings + 9-Blade Iris (centered on camera, radial-masked inside 24vh) */}
        <div
          ref={cameraAnchorRef}
          className={`absolute left-1/2 ${contained ? 'top-1/2' : 'top-[38%] lg:top-1/2'} pointer-events-none flex items-center justify-center opacity-50 lg:opacity-100`}
          style={{ transform: 'translate3d(-50%, -50%, 0)' }}
        >
          <svg
            viewBox="-56 -56 112 112"
            className={`${unitScale} overflow-visible block`}
          >
            <defs>
              <mask id="hero-aperture-inner-mask">
                <rect x="-60" y="-60" width="120" height="120" fill="white" />
                <circle cx="0" cy="0" r="24" fill="black" />
              </mask>
            </defs>

            <g mask="url(#hero-aperture-inner-mask)">
              {/* Outer 3 concentric rings (30vh, 40vh, 52vh), rotate progress * -40deg */}
              <g ref={outerRingsRef} style={{ transformOrigin: '0px 0px' }}>
                <circle
                  cx="0"
                  cy="0"
                  r="30"
                  fill="none"
                  stroke="#c9a24e"
                  strokeWidth="1"
                  strokeDasharray="6 3"
                  opacity="0.22"
                  vectorEffect="non-scaling-stroke"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="40"
                  fill="none"
                  stroke="#ecd69a"
                  strokeWidth="1"
                  strokeDasharray="12 4"
                  opacity="0.16"
                  vectorEffect="non-scaling-stroke"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="52"
                  fill="none"
                  stroke="#c9a24e"
                  strokeWidth="1"
                  strokeDasharray="2 4"
                  opacity="0.12"
                  vectorEffect="non-scaling-stroke"
                />
              </g>

              {/* 9-blade iris diaphragm outline, rotates progress * +120deg */}
              <g ref={irisGroupRef} style={{ transformOrigin: '0px 0px' }}>
                {IRIS_BLADES.map((b, i) => (
                  <line
                    key={i}
                    x1={b.x1}
                    y1={b.y1}
                    x2={b.x2}
                    y2={b.y2}
                    stroke="#ecd69a"
                    strokeWidth="1"
                    opacity="0.15"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </g>
            </g>
          </svg>
        </div>

        {/* b. Viewfinder HUD (Desktop >=1024px only; hidden on mobile per spec) */}
        <div
          ref={hudWrapRef}
          className={`hidden lg:block absolute left-1/2 top-1/2 pointer-events-none ${
            contained ? 'w-[65%] h-[68%]' : 'w-[46vh] h-[34vh]'
          }`}
          style={{ transform: 'translate3d(-50%, -50%, 0)' }}
        >
          {/* 4 Corner Brackets (22px, 2px, rgba(246,241,230,.7)) */}
          <span className="absolute top-0 left-0 w-[22px] h-[22px] border-t-2 border-l-2 border-[rgba(246,241,230,0.7)]" />
          <span className="absolute top-0 right-0 w-[22px] h-[22px] border-t-2 border-r-2 border-[rgba(246,241,230,0.7)]" />
          <span className="absolute bottom-0 left-0 w-[22px] h-[22px] border-b-2 border-l-2 border-[rgba(246,241,230,0.7)]" />
          <span className="absolute bottom-0 right-0 w-[22px] h-[22px] border-b-2 border-r-2 border-[rgba(246,241,230,0.7)]" />

          {/* Top-right REC indicator + frame counter "{nn} / 36" */}
          <div className="absolute -top-6 right-0 flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-[rgba(246,241,230,0.7)]">
            <span
              className={`w-2 h-2 rounded-full bg-red-500 ${
                reducedMotion ? '' : 'animate-[recBlink_1.6s_ease-in-out_infinite]'
              }`}
            />
            <span ref={counterRef} className="tabular-nums">
              01 / 36
            </span>
          </div>

          {/* Centre focus box (60px, 1.5px gold corner reticle, pulses on beat arrivals) */}
          <div
            ref={focusBoxRef}
            className="absolute left-1/2 top-1/2 w-[60px] h-[60px] pointer-events-none"
            style={{
              transform: 'translate3d(-50%, -50%, 0)',
              opacity: 0.35,
            }}
          >
            <span className="absolute top-0 left-0 w-3 h-3 border-t-[1.5px] border-l-[1.5px] border-[#c9a24e]" />
            <span className="absolute top-0 right-0 w-3 h-3 border-t-[1.5px] border-r-[1.5px] border-[#c9a24e]" />
            <span className="absolute bottom-0 left-0 w-3 h-3 border-b-[1.5px] border-l-[1.5px] border-[#c9a24e]" />
            <span className="absolute bottom-0 right-0 w-3 h-3 border-b-[1.5px] border-r-[1.5px] border-[#c9a24e]" />
          </div>

          {/* Monospace camera settings line below rectangle */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-center">
            <span
              ref={readoutRef}
              className="font-mono text-[11px] tracking-[0.12em] text-[rgba(246,241,230,0.7)] tabular-nums"
            >
              f/2.8  1/125  ISO 200
            </span>
          </div>
        </div>
      </div>

      {/* Keyframe for 1.6s REC blink */}
      <style>{`
        @keyframes recBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0.15; }
        }
      `}</style>
    </div>
  )
}
