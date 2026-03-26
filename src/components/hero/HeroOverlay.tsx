/**
 * Hero Overlay Component
 * Text content and call-to-action button over hero image
 * Mobile-first responsive positioning
 */

import type { HouseProperty } from '@/lib/types'
import Link from 'next/link'

interface HeroOverlayProps {
  houseProperty: HouseProperty
}

export function HeroOverlay({ houseProperty }: HeroOverlayProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-end pb-12 md:pb-20 px-4 md:px-6">
      {/* Overlay gradient */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent"
        aria-hidden="true"
      />

      {/* Content - positioned above overlay gradient */}
      <div className="relative z-10 max-w-2xl mx-auto text-center">
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 md:mb-6 drop-shadow-lg">
          {houseProperty.name}
        </h1>

        <p className="text-base md:text-lg text-white/90 mb-6 md:mb-8 max-w-xl mx-auto drop-shadow leading-relaxed">
          Discover luxury in pristine nature. Mountain views, modern comfort, unforgettable experience.
        </p>

        {/* CTA Button */}
        <Link
          href={houseProperty.bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary bg-scandinavian-green hover:bg-scandinavian-dark text-white inline-flex"
        >
          {houseProperty.ctaButtonText}
        </Link>
      </div>

      {/* Mobile CTA - sticky bottom for mobile devices */}
      <div className="fixed bottom-0 left-0 right-0 md:hidden bg-white border-t border-scandinavian-sand p-4 z-40 safe-area-inset-bottom">
        <Link
          href={houseProperty.bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary bg-scandinavian-green hover:bg-scandinavian-dark text-white w-full"
        >
          {houseProperty.ctaButtonText}
        </Link>
      </div>
    </div>
  )
}
