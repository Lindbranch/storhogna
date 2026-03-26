/**
 * Gallery Preview Component
 * 4-6 photo grid preview of the house
 * User Story 5: Guest Scans Photo Gallery Preview
 */

import type { GalleryImage as GalleryImageType } from '@/lib/types'
import { GalleryImage } from './GalleryImage'
import { Section } from '@/components/common/Section'
import Link from 'next/link'

interface GalleryPreviewProps {
  images: GalleryImageType[]
}

export function GalleryPreview({ images }: GalleryPreviewProps) {
  // Show first 6 images or all if less
  const previewImages = images.slice(0, 6)

  return (
    <Section id="gallery" className="bg-scandinavian-white">
      <div className="mb-12">
        <h2 className="text-4xl md:text-5xl font-bold text-scandinavian-dark text-center mb-4">
          Photo Gallery
        </h2>
        <p className="text-center text-lg text-scandinavian-dark/70 max-w-2xl mx-auto">
          Explore the beauty and elegance of Storhogna House
        </p>
      </div>

      {/* Image Grid */}
      {previewImages.length > 0 ? (
        <>
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8"
            data-testid="gallery-grid"
          >
            {previewImages.map((image, index) => (
              <GalleryImage
                key={image._key}
                image={image}
                priority={index < 2}
              />
            ))}
          </div>

          {/* View More Link */}
          <div className="text-center">
            <Link
              href="#gallery"
              className="btn-primary bg-scandinavian-green hover:bg-scandinavian-dark text-white"
            >
              View Full Gallery
            </Link>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <p className="text-scandinavian-dark/70">Gallery coming soon</p>
        </div>
      )}
    </Section>
  )
}
