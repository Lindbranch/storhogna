/**
 * TypeScript types for the landing page
 * Corresponds to Sanity CMS HouseProperty document structure
 */

export interface SanityImage {
  asset: {
    _ref: string
    url: string
    width?: number
    height?: number
  }
  alt: string
  caption?: string
  lqip?: string
}

export interface Location {
  address: string
  region: string
  coordinates?: {
    _type: 'geopoint'
    lat: number
    lng: number
  }
}

export interface Amenity {
  _key: string
  name: string
  description: string
  icon?: SanityImage
}

export interface GalleryImage {
  _key: string
  asset: {
    _ref: string
    url: string
    width?: number
    height?: number
  }
  alt: string
  caption?: string
  lqip?: string
}

export interface PricingInfo {
  currency: 'SEK' | 'EUR' | 'USD'
  minPrice: number
  maxPrice: number
  pricePerNight: number
}

export interface SEOSettings {
  metaDescription?: string
  ogImage?: SanityImage
}

export interface HouseProperty {
  _id: string
  name: string
  location: Location
  description: string
  heroImage: SanityImage
  amenities: Amenity[]
  galleryImages: GalleryImage[]
  pricingInfo: PricingInfo
  bookingUrl: string
  ctaButtonText: string
  seo?: SEOSettings
  publishedAt: string
}
