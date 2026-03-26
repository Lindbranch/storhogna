/**
 * Zod validation schemas for CMS data
 * Validates all Sanity CMS responses at runtime
 */

import { z } from 'zod'
import type {
  HouseProperty,
  SanityImage,
  Amenity,
  GalleryImage,
  PricingInfo,
  Location,
  SEOSettings,
} from './types'

// Image validation
const baseImageSchema = z.object({
  asset: z.object({
    _ref: z.string(),
    url: z.string().url(),
    width: z.number().optional(),
    height: z.number().optional(),
  }),
  alt: z
    .string()
    .min(10, 'Alt text must be descriptive (min 10 chars)')
    .max(200),
  caption: z.string().optional(),
  lqip: z.string().optional(),
})

export const imageSchema = baseImageSchema as z.ZodType<SanityImage>

// Gallery image validation
export const galleryImageSchema = z.object({
  _key: z.string(),
  asset: z.object({
    _ref: z.string(),
    url: z.string().url(),
    width: z.number().optional(),
    height: z.number().optional(),
  }),
  alt: z.string().min(5).max(200),
  caption: z.string().optional(),
  lqip: z.string().optional(),
}) as z.ZodType<GalleryImage>

// Location validation
export const locationSchema = z.object({
  address: z.string().min(1),
  region: z.string().min(1),
  coordinates: z
    .object({
      _type: z.literal('geopoint'),
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
}) as z.ZodType<Location>

// Amenity validation
export const amenitySchema = z.object({
  _key: z.string(),
  name: z.string().min(1).max(30),
  description: z.string().min(1).max(150),
  icon: baseImageSchema.optional(),
}) as z.ZodType<Amenity>

// Pricing validation
export const pricingInfoSchema = z.object({
  currency: z.enum(['SEK', 'EUR', 'USD']),
  minPrice: z.number().positive(),
  maxPrice: z.number().positive(),
  pricePerNight: z.number().positive(),
}) as z.ZodType<PricingInfo>

// SEO validation
export const seoSettingsSchema = z.object({
  metaDescription: z.string().max(160).optional(),
  ogImage: baseImageSchema.optional(),
}) as z.ZodType<SEOSettings>

// Main HouseProperty schema
export const housePropertySchema = z.object({
  _id: z.string(),
  name: z.string().min(3).max(100),
  location: locationSchema,
  description: z.string().min(100).max(500),
  heroImage: baseImageSchema,
  amenities: z.array(amenitySchema).min(4).max(8),
  galleryImages: z.array(galleryImageSchema).min(4).max(12),
  pricingInfo: pricingInfoSchema,
  bookingUrl: z.string().url(),
  ctaButtonText: z.string().max(30),
  seo: seoSettingsSchema.optional(),
  publishedAt: z.string(),
}) as z.ZodType<HouseProperty>

/**
 * Validate house property data from Sanity
 * Throws error if validation fails
 */
export function validateHouseProperty(data: unknown): HouseProperty {
  const result = housePropertySchema.safeParse(data)
  if (!result.success) {
    console.error('House property validation failed:', result.error.errors)
    throw new Error(`Invalid HouseProperty data: ${result.error.message}`)
  }
  return result.data
}
