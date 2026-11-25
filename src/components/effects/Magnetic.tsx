import React, { useRef, useEffect } from 'react'
import gsap from 'gsap'

export interface MagneticProps {
  children: React.ReactElement<React.HTMLAttributes<HTMLElement>>
  strength?: number
  className?: string
}

export const Magnetic: React.FC<MagneticProps> = ({
  children,
  strength = 0.35,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const inner = innerRef.current
    if (!container || !inner) return

    // Check prefers-reduced-motion or touch device
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    if (prefersReducedMotion || isTouch) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect()
      const x = (e.clientX - (rect.left + rect.width / 2)) * strength
      const y = (e.clientY - (rect.top + rect.height / 2)) * strength

      // Using CSS 'translate' property explicitly (NOT 'transform')
      gsap.to(inner, {
        translate: `${x}px ${y}px`,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    const handleMouseLeave = () => {
      // Reset translate back to 0px 0px
      gsap.to(inner, {
        translate: '0px 0px',
        duration: 0.5,
        ease: 'elastic.out(1, 0.3)',
        overwrite: 'auto',
      })
    }

    container.addEventListener('mousemove', handleMouseMove)
    container.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      container.removeEventListener('mousemove', handleMouseMove)
      container.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [strength])

  return (
    <div ref={containerRef} className={`inline-block ${className}`}>
      <div ref={innerRef} className="inline-block transition-none">
        {children}
      </div>
    </div>
  )
}
