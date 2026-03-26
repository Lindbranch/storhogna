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
    coordinates: {
      _type: 'geopoint',
      lat: 63.1234,
      lng: 14.5678,
    },
  },
  description:
    'A stunning luxury villa nestled in the pristine Norwegian-Swedish border region. Wake up to breathtaking mountain views, immerse yourself in untouched nature, and experience true Nordic hospitality. Perfect for families and groups seeking an unforgettable escape from everyday life.',
  heroImage: {
    asset: {
      _ref: 'image-landing',
      url: '/images/landing.jpeg',
      width: 1920,
      height: 1080,
    },
    alt: 'Storhogna house exterior with stunning mountain landscape',
    caption: 'Welcome to Storhogna',
  },
  amenities: [
    {
      _key: 'kitchen',
      name: 'Modern Kitchen',
      description:
        'Fully equipped with professional appliances, oversized island, and scenic valley views',
    },
    {
      _key: 'bedrooms',
      name: '4 Spacious Bedrooms',
      description: 'Ensuite bathrooms with heated floors, premium linens, and scenic views',
    },
    {
      _key: 'sauna',
      name: 'Finnish Sauna',
      description: 'Traditional sauna with relaxation area and outdoor cooling deck',
    },
    {
      _key: 'spa',
      name: 'Outdoor Hot Tub',
      description: 'Private heated spa with panoramic valley views; open year-round',
    },
    {
      _key: 'views',
      name: '360° Mountain Views',
      description: 'Panoramic vistas from every room; sunrise and sunset viewing deck',
    },
    {
      _key: 'porch',
      name: 'Expansive Porch',
      description: 'Multiple outdoor terraces for dining, relaxing, and entertaining guests',
    },
  ],
  galleryImages: [
    {
      _key: 'gallery-1',
      asset: {
        _ref: 'image-livingroom',
        url: '/images/livingroom.jpg',
        width: 1600,
        height: 1067,
      },
      alt: 'Spacious living room with floor-to-ceiling windows and mountain views',
      caption: 'Main Living Area',
    },
    {
      _key: 'gallery-2',
      asset: {
        _ref: 'image-kitchen',
        url: '/images/kitchen.jpg',
        width: 1600,
        height: 1067,
      },
      alt: 'Modern kitchen with stainless steel appliances and island seating',
      caption: 'Chef\'s Kitchen',
    },
    {
      _key: 'gallery-3',
      asset: {
        _ref: 'image-masterbedroom',
        url: '/images/masterbedroom.jpg',
        width: 1600,
        height: 1067,
      },
      alt: 'Luxurious master bedroom with mountain views and ensuite bathroom',
      caption: 'Master Bedroom Suite',
    },
    {
      _key: 'gallery-4',
      asset: {
        _ref: 'image-sauna',
        url: '/images/Sauna.jpg',
        width: 1600,
        height: 1067,
      },
      alt: 'Traditional Finnish sauna with wood paneling and relaxation area',
      caption: 'Wellness Sauna',
    },
    {
      _key: 'gallery-5',
      asset: {
        _ref: 'image-bathroom',
        url: '/images/bathroom.jpg',
        width: 1600,
        height: 1067,
      },
      alt: 'Spa-style bathroom with heated floors and premium fixtures',
      caption: 'Luxury Bathroom',
    },
    {
      _key: 'gallery-6',
      asset: {
        _ref: 'image-livingroom2',
        url: '/images/livingroom2.jpg',
        width: 1600,
        height: 1067,
      },
      alt: 'Secondary living area with cozy fireplace and seating arrangement',
      caption: 'Lounge Area',
    },
  ],
  pricingInfo: {
    currency: 'SEK',
    minPrice: 2500,
    maxPrice: 5000,
    pricePerNight: 3500,
  },
  bookingUrl: 'https://booking.storhogna.com',
  ctaButtonText: 'Check Availability',
  seo: {
    metaDescription:
      'Luxury villa in Jämtland, Sweden with stunning mountain views, modern amenities, and private spa facilities. Perfect for families and groups.',
    ogImage: {
      asset: {
        _ref: 'image-landing',
        url: '/images/landing.jpeg',
      },
      alt: 'Storhogna house with mountain views for social sharing',
    },
  },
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
