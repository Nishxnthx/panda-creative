import React from 'react'

export type ButtonVariant = 'pink' | 'white' | 'outline' | 'dark-outline'

export interface ButtonProps {
  children: React.ReactNode
  variant?: ButtonVariant
  href?: string
  onClick?: (e: React.MouseEvent<HTMLElement>) => void
  className?: string
  showArrow?: boolean
  type?: 'button' | 'submit' | 'reset'
  target?: string
  rel?: string
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'pink',
  href,
  onClick,
  className = '',
  showArrow = true,
  type = 'button',
  target,
  rel,
}) => {
  const variantStyles: Record<ButtonVariant, string> = {
    pink: 'bg-[#c9a24d] text-[#0e0e0f] hover:bg-[#b8903f] shadow-[0_10px_25px_-5px_rgba(201,162,77,0.4)] border border-[#c9a24d]',
    white: 'bg-[#f4f1ea] text-[#0e0e0f] hover:bg-white shadow-[0_10px_25px_-5px_rgba(244,241,234,0.25)] border border-[#f4f1ea]',
    outline: 'bg-transparent text-[#f4f1ea] border border-white/30 hover:border-[#e8e8ec] hover:text-[#e8e8ec] hover:bg-white/5',
    'dark-outline': 'bg-transparent text-[#0e0e0f] border border-[#0e0e0f]/30 hover:border-[#c9a24d] hover:text-[#c9a24d] hover:bg-[#0e0e0f]/5',
  }

  const baseStyles = `group h-[54px] rounded-full px-7 inline-flex items-center justify-center gap-2.5 font-bold uppercase text-xs md:text-sm tracking-wider cursor-pointer transition-all duration-300 select-none btn-shine ${variantStyles[variant]} ${className}`

  const content = (
    <>
      <span className="relative z-10">{children}</span>
      {showArrow && (
        <span
          aria-hidden="true"
          className="relative z-10 text-base font-bold transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-1 inline-block"
        >
        </span>
      )}
    </>
  )

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        target={target}
        rel={target === '_blank' ? 'noopener noreferrer' : rel}
        className={baseStyles}
      >
        {content}
      </a>
    )
  }

  return (
    <button type={type} onClick={onClick} className={baseStyles}>
      {content}
    </button>
  )
}
