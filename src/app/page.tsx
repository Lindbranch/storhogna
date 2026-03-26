/**
 * Landing Page - Hero Section MVP
 * Fetches data from Sanity CMS at build time
 * Static generation with ISR (60 minute revalidation)
 */

import { getHouseProperty } from '@/lib/sanity'
import { HeroImage } from '@/components/hero/HeroImage'
import { HeroOverlay } from '@/components/hero/HeroOverlay'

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
      {/* Hero Section - US1 */}
      <HeroSection data={houseProperty} />

      {/* Placeholder for additional sections */}
      <section className="bg-scandinavian-cream py-20">
        <div className="container-max text-center">
          <h2 className="text-3xl md:text-4xl mb-4">More sections coming soon</h2>
          <p className="text-lg opacity-75">
            Overview, Amenities, Gallery, and CTA sections will be added next
          </p>
        </div>
      </section>
    </main>
  )
}

/**
 * Hero Section Component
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
