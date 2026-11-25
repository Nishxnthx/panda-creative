import React from 'react'

export interface PandaLogoProps {
  size?: number
  className?: string
  alt?: string
}

export const PandaLogo: React.FC<PandaLogoProps> = ({
  size = 48,
  className = '',
  alt = 'Panda Creative Photography Logo',
}) => {
  return (
    <div
      style={{ width: `${size}px`, height: `${size}px` }}
      className={`rounded-full bg-white flex items-center justify-center p-1 shadow-lg ring-2 ring-white/30 overflow-hidden flex-shrink-0 select-none ${className}`}
    >
      <img
        src="/logo.png"
        alt={alt}
        className="w-full h-full object-contain rounded-full"
        loading="eager"
      />
    </div>
  )
}
