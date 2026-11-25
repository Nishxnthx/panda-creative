import React, { useEffect, useCallback } from 'react'
import { GalleryPhoto } from '../../data/photos'

export interface LightboxProps {
  photo: GalleryPhoto | null
  photos: GalleryPhoto[]
  onClose: () => void
  onSelectPhoto: (photo: GalleryPhoto) => void
}

export const Lightbox: React.FC<LightboxProps> = ({
  photo,
  photos,
  onClose,
  onSelectPhoto,
}) => {
  const currentIndex = photo ? photos.findIndex((p) => p.id === photo.id) : -1

  const handlePrev = useCallback(() => {
    if (currentIndex <= 0) {
      onSelectPhoto(photos[photos.length - 1])
    } else {
      onSelectPhoto(photos[currentIndex - 1])
    }
  }, [currentIndex, photos, onSelectPhoto])

  const handleNext = useCallback(() => {
    if (currentIndex >= photos.length - 1) {
      onSelectPhoto(photos[0])
    } else {
      onSelectPhoto(photos[currentIndex + 1])
    }
  }, [currentIndex, photos, onSelectPhoto])

  useEffect(() => {
    if (!photo) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft') {
        handlePrev()
      } else if (e.key === 'ArrowRight') {
        handleNext()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [photo, onClose, handlePrev, handleNext])

  if (!photo) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image Lightbox"
      className="fixed inset-0 z-50 bg-[#070708]/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 lg:p-8 animate-fadeIn"
    >
      {/* Top Bar: Counter & Close Button */}
      <div className="flex items-center justify-between w-full max-w-6xl mx-auto z-10">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-mono uppercase tracking-widest text-[#e8e8ec]">
            {photo.category}
          </span>
          <span className="text-xs font-mono text-white/60">
            {currentIndex + 1} / {photos.length}
          </span>
        </div>

        <button
          onClick={onClose}
          aria-label="Close lightbox"
          className="w-12 h-12 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center hover:bg-[#c9a24d] hover:border-[#c9a24d] hover:text-[#0e0e0f] transition-colors focus:outline-none"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Main Image Frame with Prev/Next Controls */}
      <div className="relative flex items-center justify-center flex-1 my-4 max-w-6xl w-full mx-auto overflow-hidden">
        {/* Previous Button */}
        <button
          onClick={handlePrev}
          aria-label="Previous photo"
          className="absolute left-2 sm:left-4 z-20 w-12 h-12 rounded-full bg-black/50 border border-white/20 text-white flex items-center justify-center hover:bg-[#c9a24d] hover:border-[#c9a24d] hover:text-[#0e0e0f] transition-all focus:outline-none backdrop-blur-sm"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Image / Fallback Container */}
        <div className="max-h-[75vh] max-w-full flex items-center justify-center rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-[#0e0e0f]">
          {photo.src ? (
            <img
              src={photo.src}
              alt={photo.alt}
              className="max-h-[75vh] w-auto object-contain select-none transition-all duration-300"
            />
          ) : (
            <div className="w-[80vw] max-w-lg h-96 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#1c1c1f] to-[#070708]">
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-[#c9a24d] mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                </svg>
              </div>
              <h4 className="text-xl font-bold uppercase tracking-wide text-white">{photo.label}</h4>
              <p className="text-sm text-white/60 font-script mt-2">Placeholder Slot - Real photograph slot</p>
            </div>
          )}
        </div>

        {/* Next Button */}
        <button
          onClick={handleNext}
          aria-label="Next photo"
          className="absolute right-2 sm:right-4 z-20 w-12 h-12 rounded-full bg-black/50 border border-white/20 text-white flex items-center justify-center hover:bg-[#c9a24d] hover:border-[#c9a24d] hover:text-[#0e0e0f] transition-all focus:outline-none backdrop-blur-sm"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Bottom Caption & Keyboard Hints */}
      <div className="flex flex-col sm:flex-row items-center justify-between w-full max-w-6xl mx-auto z-10 pt-2 border-t border-white/10 text-center sm:text-left">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-wide">
            {photo.label}
          </h3>
          <p className="text-xs text-white/60 font-script">
            {photo.alt}
          </p>
        </div>
        <p className="hidden md:block text-[11px] font-mono text-white/40 uppercase tracking-widest mt-2 sm:mt-0">
          Esc to close • ← / → to navigate
        </p>
      </div>
    </div>
  )
}
