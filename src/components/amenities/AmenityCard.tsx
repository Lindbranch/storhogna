/**
 * Amenity Card Component
 * Individual amenity with icon and description
 */

import type { Amenity } from '@/lib/types'
import { OptimizedImage } from '@/components/common/Image'

interface AmenityCardProps {
  amenity: Amenity
  iconEmoji?: string
}

export function AmenityCard({ amenity, iconEmoji }: AmenityCardProps) {
  return (
    <div className="text-center p-6 rounded-lg bg-scandinavian-cream hover:shadow-lg transition-shadow">
      {/* Icon or Emoji */}
      <div className="mb-4 flex justify-center">
        {amenity.icon ? (
          <div className="w-16 h-16 rounded-full overflow-hidden bg-scandinavian-white">
            <OptimizedImage
              image={amenity.icon}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="text-4xl">{iconEmoji || '✨'}</div>
        )}
      </div>

      {/* Content */}
      <h3 className="text-lg font-semibold text-scandinavian-dark mb-2">
        {amenity.name}
      </h3>
      <p className="text-sm text-scandinavian-dark/70 leading-relaxed">
        {amenity.description}
      </p>
    </div>
  )
}
