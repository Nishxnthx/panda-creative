import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

export const Cursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState<string>('')
  const [isHovered, setIsHovered] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Only render and attach on non-touch devices and respect prefers-reduced-motion
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (isTouch || prefersReducedMotion) return

    const cursor = cursorRef.current
    if (!cursor) return

    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.25, ease: 'power3.out' })
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.25, ease: 'power3.out' })

    const handleMouseMove = (e: MouseEvent) => {
      if (!isVisible) setIsVisible(true)
      xTo(e.clientX)
      yTo(e.clientY)

      // Check target element
      const target = e.target as HTMLElement | null
      if (!target) return

      const viewElement = target.closest('[data-cursor="view"]')
      const bookElement = target.closest('[data-cursor="book"]')
      const interactive = target.closest('button, a, input, select, textarea, [data-interactive]')

      if (viewElement) {
        setLabel('VIEW')
        setIsHovered(true)
      } else if (bookElement) {
        setLabel('BOOK')
        setIsHovered(true)
      } else if (interactive) {
        setLabel('')
        setIsHovered(true)
      } else {
        setLabel('')
        setIsHovered(false)
      }
    }

    const handleMouseLeaveWindow = () => {
      setIsVisible(false)
    }

    window.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseleave', handleMouseLeaveWindow)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeaveWindow)
    }
  }, [isVisible])

  // Don't render on mobile screens
  if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
    return null
  }

  const hasLabel = Boolean(label)

  return (
    <div
      ref={cursorRef}
      style={{ display: isVisible ? 'flex' : 'none' }}
      className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-[9999] items-center justify-center rounded-full transition-[width,height,background-color,border-color] duration-300 ease-out ${
        hasLabel
          ? 'w-20 h-20 bg-[#c9a24d] text-[#0e0e0f] font-extrabold text-xs tracking-widest shadow-[0_0_25px_rgba(201,162,77,0.6)]'
          : isHovered
            ? 'w-10 h-10 bg-[#e8e8ec]/20 border-2 border-[#e8e8ec]'
            : 'w-3.5 h-3.5 bg-[#e8e8ec] shadow-[0_0_12px_#e8e8ec]'
      }`}
    >
      {hasLabel && (
        <span className="uppercase tracking-widest select-none animate-pulse text-[11px] font-black">
          {label}
        </span>
      )}
    </div>
  )
}
