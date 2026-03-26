/**
 * Amenities List Component
 * Grid of amenities with icons and descriptions
 * User Story 3: Guest Views Key Amenities
 */

import type { Amenity } from '@/lib/types'
import { AmenityCard } from './AmenityCard'
import { Section } from '@/components/common/Section'

interface AmenitiesListProps {
  amenities: Amenity[]
}

// Emoji icons for amenities (fallback)
const AMENITY_ICONS: Record<string, string> = {
  kitchen: '🍳',
  'modern kitchen': '🍳',
  bedroom: '🛏️',
  bedrooms: '🛏️',
  bathroom: '🚿',
  bathrooms: '🚿',
  sauna: '🧖',
  'hot tub': '🛁',
  'outdoor hot tub': '🛁',
  view: '🏔️',
  views: '🏔️',
  porch: '🏠',
  'mountain': '⛰️',
  heating: '🔥',
}

function getEmojiForAmenity(name: string): string {
  const lowerName = name.toLowerCase()
  for (const [key, emoji] of Object.entries(AMENITY_ICONS)) {
    if (lowerName.includes(key)) {
      return emoji
    }
  }
  return '✨'
}

export function AmenitiesList({ amenities }: AmenitiesListProps) {
  return (
    <Section id="amenities" className="bg-scandinavian-cream">
      <div className="mb-12">
        <h2 className="text-4xl md:text-5xl font-bold text-scandinavian-dark text-center mb-4">
          Amenities & Features
        </h2>
        <p className="text-center text-lg text-scandinavian-dark/70 max-w-2xl mx-auto">
          Everything you need for a comfortable and luxurious stay
        </p>
      </div>

      <div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        data-testid="amenities-grid"
      >
        {amenities.map(amenity => (
          <div
            key={amenity._key}
            data-testid="amenity-card"
          >
            <AmenityCard
              amenity={amenity}
              iconEmoji={getEmojiForAmenity(amenity.name)}
            />
          </div>
        ))}
      </div>
    </Section>
  )
}
