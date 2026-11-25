import React from 'react'
import { studioInfo, navigationLinks } from '../../data/content'
import { PandaLogo } from '../ui/PandaLogo'

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#070708] text-[#f4f1ea] border-t border-white/10 relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 border-b border-white/10 pb-12">
          {/* Logo badge (size 32) + Studio identity */}
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <PandaLogo size={32} />
            <div>
              <div className="font-extrabold uppercase tracking-wide text-lg text-white">
                {studioInfo.name}
              </div>
              <p className="text-sm text-white/60 font-script mt-0.5">
                {studioInfo.tagline}
              </p>
            </div>
          </div>

          {/* Anchor Navigation Links */}
          <nav className="flex flex-wrap items-center justify-center gap-6 text-xs font-bold uppercase tracking-wider text-white/70">
            {navigationLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#c9a24d] transition-colors py-1"
              >
                {link.label}
              </a>
            ))}
            <a
              href={studioInfo.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#e8e8ec] text-[#e8e8ec]/90 transition-colors py-1 flex items-center gap-1"
            >
              <span>Instagram</span>
            </a>
          </nav>
        </div>

        {/* Bottom copyright and location */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>{studioInfo.copyright}</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#25d366]" />
            <span>{studioInfo.location}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
