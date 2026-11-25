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
    pink: 'bg-[#ff2e93] text-white hover:bg-[#ff1484] shadow-[0_10px_25px_-5px_rgba(255,46,147,0.4)] border border-[#ff2e93]',
    white: 'bg-[#f3efe8] text-[#0c1a24] hover:bg-white shadow-[0_10px_25px_-5px_rgba(243,239,232,0.25)] border border-[#f3efe8]',
    outline: 'bg-transparent text-[#f3efe8] border border-white/30 hover:border-[#22e5ff] hover:text-[#22e5ff] hover:bg-white/5',
    'dark-outline': 'bg-transparent text-[#0c1a24] border border-[#0c1a24]/30 hover:border-[#ff2e93] hover:text-[#ff2e93] hover:bg-[#0c1a24]/5',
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
