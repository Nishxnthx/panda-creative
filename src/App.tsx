import React, { useState } from 'react'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { WhatsAppButton } from './components/layout/WhatsAppButton'
import { Cursor } from './components/effects/Cursor'
import { Loader } from './components/sections/Loader'
import { Hero } from './components/sections/Hero'
import { LensScene } from './components/sections/LensScene'
import { ServiceMarquee } from './components/sections/ServiceMarquee'
import { Services } from './components/sections/Services'
import { Gallery } from './components/sections/Gallery'
import { WeddingPackage } from './components/sections/WeddingPackage'
import { Polaroids } from './components/sections/Polaroids'
import { FrameSizes } from './components/sections/FrameSizes'
import { Contact } from './components/sections/Contact'

export const App: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false)

  return (
    <div className="relative min-h-screen bg-[#0e0e0f] text-[#f4f1ea]">
      {/* Desktop Custom Cursor */}
      <Cursor />

      {/* Upward wipe Loader (under 2s) */}
      {!isLoaded && <Loader onComplete={() => setIsLoaded(true)} />}

      {/* Navigation Header */}
      <Header />

      {/* Main Content Sections */}
      <main id="main-content" className="relative z-10">
        <Hero />
        <LensScene />
        <ServiceMarquee />
        <Services />
        <Gallery />
        <WeddingPackage />
        <Polaroids />
        <FrameSizes />
        <Contact />
      </main>

      {/* Studio Footer */}
      <Footer />

      {/* Floating WhatsApp Pill Button */}
      <WhatsAppButton />
    </div>
  )
}

export default App
