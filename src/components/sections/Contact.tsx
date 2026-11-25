import React, { useState } from 'react'
import { studioInfo, eventTypeOptions } from '../../data/content'
import { Button } from '../ui/Button'
import { Magnetic } from '../effects/Magnetic'

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    eventType: 'Wedding',
    eventDate: '',
    message: '',
  })
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const prefilledText = [
      `*New Booking Inquiry - Panda Creative Photography*`,
      `Name: ${formData.name}`,
      `Phone: ${formData.phone}`,
      `Event Type: ${formData.eventType}`,
      `Event Date: ${formData.eventDate || 'To be finalized'}`,
      `Message: ${formData.message || 'Please send pricing and availability details.'}`,
    ].join('\n')

    const whatsappUrl = `https://wa.me/${studioInfo.whatsapp}?text=${encodeURIComponent(prefilledText)}`
    window.open(whatsappUrl, '_blank')
    setIsSubmitted(true)
  }

  const phoneTel = `tel:${studioInfo.phone.replace(/\s+/g, '')}`
  const emailMailto = `mailto:${studioInfo.email}`

  return (
    <section
      id="contact"
      className="py-24 sm:py-32 bg-gradient-to-b from-[#0e0e0f] via-[#1c1c1f] to-[#070708] text-[#f4f1ea] relative z-10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <p className="text-xs uppercase font-extrabold tracking-[0.25em] text-[#c9a24d] mb-3">
            Get in touch
          </p>
          <h2 className="heading-glitch text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight">
            Book your special day
          </h2>
          <p className="font-script text-2xl sm:text-3xl text-[#e0c386] mt-4">
            Wedding, puberty, baby shower & more. Send us a message.
          </p>
        </div>

        {/* Content Grid: Left Contact Rows + Right Interactive Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left: Tappable Contact Rows (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Phone Row */}
            <a
              href={phoneTel}
              className="group flex items-center gap-5 p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-[#e8e8ec] hover:bg-white/10 transition-all duration-300"
            >
              <div className="w-13 h-13 rounded-xl bg-[#e8e8ec]/10 text-[#e8e8ec] flex items-center justify-center text-xl flex-shrink-0 group-hover:bg-[#e8e8ec] group-hover:text-[#070708] transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <div>
                <p className="text-xs uppercase font-mono tracking-widest text-[#e8e8ec] font-semibold">
                  Call Direct
                </p>
                <p className="text-base sm:text-lg font-bold text-white group-hover:text-[#e8e8ec] transition-colors">
                  {studioInfo.phone}
                </p>
              </div>
            </a>

            {/* Email Row */}
            <a
              href={emailMailto}
              className="group flex items-center gap-5 p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-[#c9a24d] hover:bg-white/10 transition-all duration-300"
            >
              <div className="w-13 h-13 rounded-xl bg-[#c9a24d]/10 text-[#c9a24d] flex items-center justify-center text-xl flex-shrink-0 group-hover:bg-[#c9a24d] group-hover:text-[#0e0e0f] transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="overflow-hidden">
                <p className="text-xs uppercase font-mono tracking-widest text-[#c9a24d] font-semibold">
                  Email Studio
                </p>
                <p className="text-sm sm:text-base font-bold text-white group-hover:text-[#c9a24d] transition-colors truncate">
                  {studioInfo.email}
                </p>
              </div>
            </a>

            {/* Instagram Row */}
            <a
              href={studioInfo.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-5 p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-[#e0c386] hover:bg-white/10 transition-all duration-300"
            >
              <div className="w-13 h-13 rounded-xl bg-[#e0c386]/10 text-[#e0c386] flex items-center justify-center text-xl flex-shrink-0 group-hover:bg-[#e0c386] group-hover:text-[#070708] transition-all">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </div>
              <div>
                <p className="text-xs uppercase font-mono tracking-widest text-[#e0c386] font-semibold">
                  Follow on Instagram
                </p>
                <p className="text-base sm:text-lg font-bold text-white group-hover:text-[#e0c386] transition-colors">
                  {studioInfo.instagram}
                </p>
              </div>
            </a>

            {/* Location Row */}
            <div className="flex items-center gap-5 p-5 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-13 h-13 rounded-xl bg-[#25d366]/10 text-[#25d366] flex items-center justify-center text-xl flex-shrink-0">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <p className="text-xs uppercase font-mono tracking-widest text-[#25d366] font-semibold">
                  Studio Location
                </p>
                <p className="text-base sm:text-lg font-bold text-white">
                  {studioInfo.location}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Interactive Form with Focus Lift (7 cols) */}
          <div className="lg:col-span-7 bg-[#070708] p-8 sm:p-10 rounded-3xl border border-white/15 shadow-2xl relative overflow-hidden">
            {isSubmitted ? (
              <div className="text-center py-12 flex flex-col items-center gap-4 animate-fadeIn">
                <div className="w-18 h-18 rounded-full bg-[#25d366]/20 border-2 border-[#25d366] text-[#25d366] flex items-center justify-center text-3xl mb-2 animate-bounce">
                  ✓
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold uppercase text-white">
                  Inquiry Dispatched!
                </h3>
                <p className="text-sm text-white/80 max-w-md leading-relaxed font-medium">
                  We opened WhatsApp to send your inquiry directly to our photography team. We
                  look forward to capturing your cherished day!
                </p>
                <Button
                  variant="outline"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-6"
                  showArrow={false}
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs uppercase font-mono tracking-wider text-white/70 font-semibold">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Anand Kumar"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#c9a24d] focus:-translate-y-1 focus:shadow-[0_8px_20px_rgba(201,162,77,0.15)] transition-all duration-300"
                    />
                  </div>

                  {/* Phone */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs uppercase font-mono tracking-wider text-white/70 font-semibold">
                      Your Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#c9a24d] focus:-translate-y-1 focus:shadow-[0_8px_20px_rgba(201,162,77,0.15)] transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Event Type Select */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs uppercase font-mono tracking-wider text-white/70 font-semibold">
                      Event Type *
                    </label>
                    <select
                      value={formData.eventType}
                      onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                      className="px-4 py-3.5 rounded-xl bg-[#0e0e0f] border border-white/15 text-white text-sm focus:outline-none focus:border-[#c9a24d] focus:-translate-y-1 focus:shadow-[0_8px_20px_rgba(201,162,77,0.15)] transition-all duration-300"
                    >
                      {eventTypeOptions.map((opt) => (
                        <option key={opt} value={opt} className="bg-[#0e0e0f] text-white">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Event Date */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs uppercase font-mono tracking-wider text-white/70 font-semibold">
                      Event Date
                    </label>
                    <input
                      type="date"
                      value={formData.eventDate}
                      onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                      className="px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#c9a24d] focus:-translate-y-1 focus:shadow-[0_8px_20px_rgba(201,162,77,0.15)] transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs uppercase font-mono tracking-wider text-white/70 font-semibold">
                    Message / Special Requests
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Tell us about your event, venue in Coimbatore, timing, or photo preferences..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#c9a24d] focus:-translate-y-1 focus:shadow-[0_8px_20px_rgba(201,162,77,0.15)] transition-all duration-300 resize-none"
                  />
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <Magnetic strength={0.25}>
                    <Button
                      type="submit"
                      variant="pink"
                      className="w-full !justify-center"
                    >
                      Send Inquiry on WhatsApp
                    </Button>
                  </Magnetic>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
