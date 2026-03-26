/**
 * Landing Page - Complete MVP with All Sections
 * Fetches data from Sanity CMS at build time
 * Static generation with ISR (60 minute revalidation)
 *
 * User Stories Implemented:
 * - US1: Hero Section (guest views hero)
 * - US2: Overview Section (guest reads house description)
 * - US3: Amenities Section (guest views key features)
 * - US4: CTA Button (guest finds booking button)
 * - US5: Gallery Preview (guest scans photo gallery)
 */

import { getHouseProperty } from '@/lib/sanity'
import { HeroImage } from '@/components/hero/HeroImage'
import { HeroOverlay } from '@/components/hero/HeroOverlay'
import { Overview } from '@/components/overview/Overview'
import { AmenitiesList } from '@/components/amenities/AmenitiesList'
import { GalleryPreview } from '@/components/gallery/GalleryPreview'

// Static generation configuration
export const revalidate = 3600 // ISR: revalidate every 60 minutes

/**
 * Force static generation (single route)
 */
export async function generateStaticParams() {
  return [{}]
}

export default async function Home() {
  const houseProperty = await getHouseProperty()

  return (
    <main>
      {/* US1: Hero Section - Guest Views Hero Section */}
      <HeroSection data={houseProperty} />

      {/* US2: Overview Section - Guest Reads House Overview */}
      <Overview houseProperty={houseProperty} />

      {/* US3: Amenities Section - Guest Views Key Amenities */}
      <AmenitiesList amenities={houseProperty.amenities} />

      {/* US5: Gallery Preview - Guest Scans Photo Gallery */}
      <GalleryPreview images={houseProperty.galleryImages} />

      {/* Call-to-Action Banner Section */}
      <CTABanner houseProperty={houseProperty} />
    </main>
  )
}

/**
 * Hero Section Component (US1)
 * Displays full-screen image with text overlay and CTA
 */
function HeroSection({
  data: houseProperty,
}: {
  data: Awaited<ReturnType<typeof getHouseProperty>>
}) {
  return (
    <div className="relative w-full h-screen overflow-hidden bg-scandinavian-dark">
      {/* Hero Image */}
      <HeroImage image={houseProperty.heroImage} />

      {/* Text Overlay */}
      <HeroOverlay houseProperty={houseProperty} />
    </div>
  )
}

/**
 * CTA Banner Section
 * Secondary call-to-action between sections
 */
function CTABanner({
  houseProperty,
}: {
  houseProperty: Awaited<ReturnType<typeof getHouseProperty>>
}) {
  return (
    <section className="bg-scandinavian-green py-16 md:py-24">
      <div className="container-max text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
          Ready to Plan Your Stay?
        </h2>
        <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
          Experience the perfect blend of luxury and nature at Storhogna House
        </p>
        <a
          href={houseProperty.bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary bg-white text-scandinavian-green hover:bg-scandinavian-cream font-semibold"
        >
          {houseProperty.ctaButtonText}
        </a>
      </div>
    </section>
  )
}
