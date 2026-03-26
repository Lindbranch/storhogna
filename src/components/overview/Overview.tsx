/**
 * Overview Section
 * Displays compelling house description and key features
 * User Story 2: Guest Reads House Overview
 */

import type { HouseProperty } from '@/lib/types'
import { Section } from '@/components/common/Section'

interface OverviewProps {
  houseProperty: HouseProperty
}

export function Overview({ houseProperty }: OverviewProps) {
  return (
    <Section
      id="overview"
      className="bg-scandinavian-white"
      containerClassName="max-w-3xl"
    >
      <div className="text-center">
        <h2 className="text-4xl md:text-5xl font-bold text-scandinavian-dark mb-6">
          Welcome to Storhogna
        </h2>

        <p className="text-lg md:text-xl text-scandinavian-dark/80 leading-relaxed mb-8">
          {houseProperty.description}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 pt-8 border-t border-scandinavian-sand">
          <div className="text-center">
            <div className="text-4xl font-bold text-scandinavian-green mb-2">
              4
            </div>
            <p className="text-sm uppercase tracking-widest text-scandinavian-dark/60">
              Bedrooms
            </p>
          </div>

          <div className="text-center">
            <div className="text-4xl font-bold text-scandinavian-green mb-2">
              3
            </div>
            <p className="text-sm uppercase tracking-widest text-scandinavian-dark/60">
              Bathrooms
            </p>
          </div>

          <div className="text-center">
            <div className="text-4xl font-bold text-scandinavian-green mb-2">
              360°
            </div>
            <p className="text-sm uppercase tracking-widest text-scandinavian-dark/60">
              Views
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 pt-8 border-t border-scandinavian-sand">
          <div className="text-left">
            <h3 className="font-semibold text-scandinavian-dark mb-3">
              Why Storhogna?
            </h3>
            <ul className="space-y-2 text-sm text-scandinavian-dark/75">
              <li>✓ Pristine mountain location</li>
              <li>✓ Modern luxury amenities</li>
              <li>✓ Private and peaceful setting</li>
              <li>✓ Ideal for families and groups</li>
            </ul>
          </div>

          <div className="text-left">
            <h3 className="font-semibold text-scandinavian-dark mb-3">
              What&apos;s Included
            </h3>
            <ul className="space-y-2 text-sm text-scandinavian-dark/75">
              <li>✓ Fully equipped kitchen</li>
              <li>✓ Outdoor hot tub</li>
              <li>✓ Sauna & spa facilities</li>
              <li>✓ Stunning terraces</li>
            </ul>
          </div>
        </div>
      </div>
    </Section>
  )
}
