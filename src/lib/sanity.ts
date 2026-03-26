/**
 * Sanity CMS client and queries
 * Fetches and validates house property data at build time
 */

import { createClient } from 'next-sanity'
import type { HouseProperty } from './types'
import { validateHouseProperty } from './validation'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
const apiToken = process.env.SANITY_API_TOKEN

// Create client only if projectId is configured and valid
let client: ReturnType<typeof createClient> | null = null

if (projectId && projectId !== 'your_project_id_here') {
  try {
    client = createClient({
      projectId,
      dataset,
      apiVersion: '2025-03-26',
      useCdn: true,
      token: apiToken,
    })
  } catch (error) {
    console.warn('Could not initialize Sanity client:', error)
  }
}

export { client }

/**
 * GROQ query to fetch the HouseProperty document with all nested data
 */
const HOUSE_PROPERTY_QUERY = `
  *[_type == "houseProperty"][0] {
    _id,
    name,
    location {
      address,
      region,
      "coordinates": coordinates
    },
    description,
    heroImage {
      "asset": asset-> {
        "_ref": _id,
        "url": url,
        "width": metadata.dimensions.width,
        "height": metadata.dimensions.height
      },
      alt,
      caption,
      "lqip": metadata.lqip
    },
    amenities[] {
      _key,
      name,
      description,
      icon {
        "asset": asset-> {
          "_ref": _id,
          "url": url
        },
        alt
      }
    },
    galleryImages[] {
      _key,
      "asset": asset-> {
        "_ref": _id,
        "url": url,
        "width": metadata.dimensions.width,
        "height": metadata.dimensions.height
      },
      alt,
      caption,
      "lqip": metadata.lqip
    },
    pricingInfo {
      currency,
      minPrice,
      maxPrice,
      pricePerNight
    },
    bookingUrl,
    ctaButtonText,
    "seo": seo {
      metaDescription,
      "ogImage": ogImage-> {
        "_ref": _id,
        "url": url
      }
    },
    publishedAt
  }
`

/**
 * Default/fallback data when CMS is not available
 * Used during development and for testing
 */
const DEFAULT_HOUSE_PROPERTY: HouseProperty = {
  _id: 'default-storhogna',
  name: 'Storhogna House',
  location: {
    address: 'Storhogna, Sweden',
    region: 'Jämtland, Sweden',
  },
  description:
    'A stunning luxury villa nestled in the pristine Norwegian-Swedish border region. Wake up to breathtaking mountain views, immerse yourself in untouched nature, and experience true Nordic hospitality.',
  heroImage: {
    asset: {
      _ref: 'image-placeholder',
      url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"%3E%3Crect fill="%238B9F8F" width="1920" height="1080"/%3E%3C/svg%3E',
      width: 1920,
      height: 1080,
    },
    alt: 'Storhogna house with mountain views',
  },
  amenities: [
    {
      _key: 'kitchen',
      name: 'Modern Kitchen',
      description:
        'Fully equipped with professional appliances, dishwasher, and views over the valley',
    },
    {
      _key: 'bedrooms',
      name: '4 Spacious Bedrooms',
      description: 'Ensuite bathrooms with heated floors and premium linens throughout',
    },
    {
      _key: 'views',
      name: '360° Mountain Views',
      description: 'Panoramic vistas from every room; sunrise and sunset viewing deck',
    },
    {
      _key: 'spa',
      name: 'Outdoor Hot Tub',
      description: 'Private heated spa with views of the valley; open year-round',
    },
  ],
  galleryImages: [],
  pricingInfo: {
    currency: 'SEK',
    minPrice: 2500,
    maxPrice: 5000,
    pricePerNight: 3500,
  },
  bookingUrl: 'https://booking.storhogna.com',
  ctaButtonText: 'Check Availability',
  publishedAt: new Date().toISOString(),
}

/**
 * Fetch house property from Sanity CMS
 * Validates data and falls back to default if CMS is unavailable
 *
 * @returns Validated HouseProperty data
 */
export async function getHouseProperty(): Promise<HouseProperty> {
  try {
    if (!projectId || projectId === 'your_project_id_here' || !client) {
      console.warn(
        'Sanity not configured. Using default data. Configure NEXT_PUBLIC_SANITY_PROJECT_ID to connect to CMS.'
      )
      return DEFAULT_HOUSE_PROPERTY
    }

    const data = await client.fetch(HOUSE_PROPERTY_QUERY)

    if (!data) {
      console.warn('No house property found in CMS, using default data')
      return DEFAULT_HOUSE_PROPERTY
    }

    return validateHouseProperty(data)
  } catch (error) {
    console.error('Error fetching house property from Sanity:', error)
    console.warn('Using default house property data')
    return DEFAULT_HOUSE_PROPERTY
  }
}
