import React, { useState } from 'react'

export interface PhotoSlotProps {
  src?: string
  alt?: string
  label?: string
  className?: string
  imageClassName?: string
  aspectRatio?: string
  onClick?: () => void
  children?: React.ReactNode
}

export const PhotoSlot: React.FC<PhotoSlotProps> = ({
  src,
  alt = 'Panda Creative Photography',
  label = 'Capture Your Memories',
  className = '',
  imageClassName = '',
  aspectRatio = '',
  onClick,
  children,
}) => {
  const [hasError, setHasError] = useState(false)
  const isImageValid = Boolean(src && src.trim().length > 0 && !hasError)

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden select-none ${aspectRatio} ${className}`}
    >
      {isImageValid ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover transition-transform duration-700 ease-out ${imageClassName}`}
        />
      ) : (
        <div className="w-full h-full min-h-[160px] bg-gradient-to-br from-[#1c1c1f] via-[#0e0e0f] to-[#070708] flex flex-col items-center justify-center p-6 text-center border border-white/10 group-hover:border-[#c9a24d]/40 transition-colors">
          <div className="w-14 h-14 rounded-full bg-white/5 border border-white/15 flex items-center justify-center mb-3 shadow-inner group-hover:scale-110 group-hover:border-[#c9a24d] transition-all duration-300">
            <svg
              className="w-7 h-7 text-[#e8e8ec] group-hover:text-[#c9a24d] transition-colors"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.75}
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.75}
                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-white/90 max-w-[200px] leading-tight line-clamp-2">
            {label}
          </span>
          <span className="text-[10px] tracking-widest text-[#e8e8ec]/80 mt-1 uppercase font-semibold">
            Panda Creative Studio
          </span>
        </div>
      )}
      {children}
    </div>
  )
}
