# Data Model: Landing Page Hero - Sanity Schema & TypeScript

**Phase 1 Output** | **Date**: 2026-03-26 | **Related**: [research.md](./research.md), [plan.md](./plan.md)

This document defines the data structures used by the landing page: Sanity CMS schema, TypeScript types, and validation rules.

---

## Sanity Schema Definition

### HouseProperty Document

**Purpose**: Central document containing all landing page content (description, amenities, photos, pricing).

**Type**: `houseProperty` (singleton document—only one instance per property)

```sanity
// sanity/schemaTypes/houseProperty.ts

import {defineField, defineType} from 'sanity'

export const housePropertyType = defineType({
  name: 'houseProperty',
  title: 'House Property',
  type: 'document',
  icon: () => '🏠',

  fields: [
    defineField({
      name: 'name',
      title: 'Property Name',
      type: 'string',
      validation: (Rule) => Rule.required().min(3).max(100),
      description: 'E.g. "Storhogna House" or "Villa Storhogna"',
    }),

    defineField({
      name: 'location',
      title: 'Location',
      type: 'object',
      fields: [
        defineField({
          name: 'address',
          title: 'Full Address',
          type: 'string',
          validation: (Rule) => Rule.required(),
          description: 'Street address, city, country',
        }),
        defineField({
          name: 'region',
          title: 'Region',
          type: 'string',
          validation: (Rule) => Rule.required(),
          description: 'E.g. "Jämtland, Sweden"',
        }),
        defineField({
          name: 'coordinates',
          title: 'Coordinates',
          type: 'geopoint',
          description: 'For map integration (optional v1)',
        }),
      ],
    }),

    defineField({
      name: 'description',
      title: 'House Description',
      type: 'text',
      validation: (Rule) => Rule.required().min(100).max(500),
      description: 'Compelling overview (100-500 chars). Mention: nature, views, experience.',
    }),

    defineField({
      name: 'heroImage',
      title: 'Hero Image',
      type: 'object',
      validation: (Rule) => Rule.required(),
      fields: [
        defineField({
          name: 'asset',
          title: 'Image',
          type: 'image',
          validation: (Rule) => Rule.required(),
          options: {
            hotspot: true,
            metadata: ['lqip', 'palette'],
          },
        }),
        defineField({
          name: 'alt',
          title: 'Alt Text (Accessibility)',
          type: 'string',
          validation: (Rule) => Rule.required().min(10).max(200),
          description: 'Describe image for screen readers. Min 10 chars, e.g. "Storhogna house exterior with mountain views"',
        }),
        defineField({
          name: 'caption',
          title: 'Caption (Optional)',
          type: 'string',
          description: 'Short caption displayed below image',
        }),
      ],
    }),

    defineField({
      name: 'amenities',
      title: 'Key Amenities',
      type: 'array',
      of: [{type: 'amenity'}],
      validation: (Rule) => Rule.required().min(4).max(8),
      description: '4-6 key features of the property',
    }),

    defineField({
      name: 'galleryImages',
      title: 'Photo Gallery Preview',
      type: 'array',
      of: [{type: 'galleryImage'}],
      validation: (Rule) => Rule.required().min(4).max(12),
      description: '4-12 photos for landing page gallery preview',
    }),

    defineField({
      name: 'pricingInfo',
      title: 'Pricing Information',
      type: 'object',
      fields: [
        defineField({
          name: 'currency',
          title: 'Currency',
          type: 'string',
          options: {list: ['SEK', 'EUR', 'USD']},
          validation: (Rule) => Rule.required(),
          initialValue: 'SEK',
        }),
        defineField({
          name: 'minPrice',
          title: 'Minimum Price (per night)',
          type: 'number',
          validation: (Rule) => Rule.required().min(0),
          description: 'Lowest nightly rate in SEK',
        }),
        defineField({
          name: 'maxPrice',
          title: 'Maximum Price (per night)',
          type: 'number',
          validation: (Rule) => Rule.required().min(0),
          description: 'Highest nightly rate in SEK (e.g. peak season)',
        }),
        defineField({
          name: 'pricePerNight',
          title: 'Default Price Display',
          type: 'number',
          validation: (Rule) => Rule.required().min(0),
          description: 'Price shown on landing page (e.g. "from 2500 SEK/night")',
        }),
      ],
    }),

    defineField({
      name: 'bookingUrl',
      title: 'Booking Link',
      type: 'url',
      validation: (Rule) => Rule.required().uri({
        scheme: ['http', 'https'],
      }),
      description: 'URL to booking system or availability calendar',
    }),

    defineField({
      name: 'ctaButtonText',
      title: 'Call-to-Action Button Text',
      type: 'string',
      validation: (Rule) => Rule.required().max(30),
      initialValue: 'Check Availability',
      description: 'Text on primary booking button, e.g. "Book Now" or "Check Availability"',
    }),

    defineField({
      name: 'seo',
      title: 'SEO Settings',
      type: 'object',
      fields: [
        defineField({
          name: 'metaDescription',
          title: 'Meta Description',
          type: 'string',
          validation: (Rule) => Rule.max(160),
          description: 'Page description for search engines (max 160 chars)',
        }),
        defineField({
          name: 'ogImage',
          title: 'Open Graph Image',
          type: 'image',
          description: 'Image for social media sharing (1200x630px recommended)',
        }),
      ],
    }),

    defineField({
      name: 'publishedAt',
      title: 'Published Date',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      hidden: true,
    }),
  ],

  preview: {
    select: {
      title: 'name',
      media: 'heroImage.asset',
      location: 'location.region',
    },
    prepare(selection) {
      const {title, location} = selection
      return {
        title,
        subtitle: `${location}`,
        media: selection.media,
      }
    },
  },
})
```

### Amenity Object Type

```sanity
// sanity/schemaTypes/amenity.ts

export const amenityType = defineType({
  name: 'amenity',
  title: 'Amenity',
  type: 'object',
  icon: () => '✨',

  fields: [
    defineField({
      name: 'name',
      title: 'Amenity Name',
      type: 'string',
      validation: (Rule) => Rule.required().min(2).max(30),
      description: 'E.g. "Modern Kitchen", "Hot Tub", "Mountain Views"',
    }),

    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      validation: (Rule) => Rule.required().max(150),
      description: '1-2 sentences explaining the amenity',
    }),

    defineField({
      name: 'icon',
      title: 'Icon/Image',
      type: 'image',
      options: {
        hotspot: false,
      },
      description: 'Icon or small image representing the amenity (optional)',
    }),
  ],

  preview: {
    select: {
      title: 'name',
      media: 'icon',
    },
  },
})
```

### Gallery Image Object Type

```sanity
// sanity/schemaTypes/galleryImage.ts

export const galleryImageType = defineType({
  name: 'galleryImage',
  title: 'Gallery Image',
  type: 'object',

  fields: [
    defineField({
      name: 'asset',
      title: 'Image',
      type: 'image',
      validation: (Rule) => Rule.required(),
      options: {
        hotspot: false,
        metadata: ['lqip'],
      },
    }),

    defineField({
      name: 'alt',
      title: 'Alt Text',
      type: 'string',
      validation: (Rule) => Rule.required().min(5),
      description: 'Accessibility: describe what is in the photo',
    }),

    defineField({
      name: 'caption',
      title: 'Caption',
      type: 'string',
      description: 'Optional caption displayed with image in gallery',
    }),

    defineField({
      name: 'width',
      title: 'Image Width (px)',
      type: 'number',
      hidden: true,
      description: 'Auto-captured for optimization',
    }),

    defineField({
      name: 'height',
      title: 'Image Height (px)',
      type: 'number',
      hidden: true,
      description: 'Auto-captured for optimization',
    }),
  ],

  preview: {
    select: {
      media: 'asset',
      alt: 'alt',
    },
    prepare({media, alt}) {
      return {
        title: alt,
        media,
      }
    },
  },
})
```

---

## TypeScript Types

### Main Types (`lib/types.ts`)

```typescript
/**
 * Complete landing page data structure
 * Fetched from Sanity at build time
 */
export interface HouseProperty {
  _id: string;
  name: string;
  location: Location;
  description: string;
  heroImage: SanityImage;
  amenities: Amenity[];
  galleryImages: GalleryImage[];
  pricingInfo: PricingInfo;
  bookingUrl: string;
  ctaButtonText: string;
  seo?: SEOSettings;
  publishedAt: string;
}

export interface Location {
  address: string;
  region: string;
  coordinates?: {
    _type: 'geopoint';
    lat: number;
    lng: number;
  };
}

export interface SanityImage {
  asset: {
    _ref: string;
    _type: 'reference';
    url: string;
    width?: number;
    height?: number;
  };
  alt: string;
  caption?: string;
  lqip?: string; // Low Quality Image Placeholder
}

export interface Amenity {
  _key: string;
  name: string;
  description: string;
  icon?: SanityImage;
}

export interface GalleryImage {
  _key: string;
  asset: {
    _ref: string;
    _type: 'reference';
    url: string;
    width?: number;
    height?: number;
  };
  alt: string;
  caption?: string;
  lqip?: string;
}

export interface PricingInfo {
  currency: 'SEK' | 'EUR' | 'USD';
  minPrice: number;
  maxPrice: number;
  pricePerNight: number;
}

export interface SEOSettings {
  metaDescription?: string;
  ogImage?: SanityImage;
}
```

---

## Validation Schemas (Zod)

### Validation Rules (`lib/validation.ts`)

```typescript
import {z} from 'zod'

// Image validation
const imageSchema = z.object({
  asset: z.object({
    _ref: z.string(),
    url: z.string().url(),
    width: z.number().optional(),
    height: z.number().optional(),
  }),
  alt: z.string().min(10, 'Alt text must be descriptive (min 10 chars)'),
  caption: z.string().optional(),
  lqip: z.string().optional(),
})

// Amenity validation
const amenitySchema = z.object({
  _key: z.string(),
  name: z.string().min(1).max(30),
  description: z.string().min(1).max(150),
  icon: imageSchema.optional(),
})

// Gallery image validation
const galleryImageSchema = imageSchema.extend({
  _key: z.string(),
})

// Pricing validation
const pricingInfoSchema = z.object({
  currency: z.enum(['SEK', 'EUR', 'USD']),
  minPrice: z.number().positive(),
  maxPrice: z.number().positive(),
  pricePerNight: z.number().positive(),
})

// Location validation
const locationSchema = z.object({
  address: z.string().min(1),
  region: z.string().min(1),
  coordinates: z.object({
    _type: z.literal('geopoint'),
    lat: z.number(),
    lng: z.number(),
  }).optional(),
})

// Main HouseProperty schema
export const housePropertySchema = z.object({
  _id: z.string(),
  name: z.string().min(3).max(100),
  location: locationSchema,
  description: z.string().min(100).max(500),
  heroImage: imageSchema,
  amenities: z.array(amenitySchema).min(4).max(8),
  galleryImages: z.array(galleryImageSchema).min(4).max(12),
  pricingInfo: pricingInfoSchema,
  bookingUrl: z.string().url(),
  ctaButtonText: z.string().max(30),
  seo: z.object({
    metaDescription: z.string().max(160).optional(),
    ogImage: imageSchema.optional(),
  }).optional(),
  publishedAt: z.string(),
})

// Runtime validation function
export function validateHouseProperty(data: unknown): HouseProperty {
  const result = housePropertySchema.safeParse(data)
  if (!result.success) {
    console.error('Sanity data validation failed:', result.error)
    throw new Error(
      `Invalid HouseProperty data: ${result.error.message}`
    )
  }
  return result.data
}
```

---

## Sanity Client & GROQ Query

### Sanity Client Setup (`lib/sanity.ts`)

```typescript
import {createClient} from 'next-sanity'

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2025-03-26',
  useCdn: true, // Enable CDN for faster reads
})

/**
 * GROQ query for landing page
 * Fetches complete HouseProperty with all nested data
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
 * Fetch house property from Sanity
 * Used in page.tsx at build time for static generation
 */
export async function getHouseProperty(): Promise<HouseProperty> {
  const data = await client.fetch(HOUSE_PROPERTY_QUERY)
  return validateHouseProperty(data)
}
```

---

## Data Flow

```
┌──────────────────┐
│   Sanity Studio  │  (CMS)
│  (Marketing team)│
│    edits data    │
└────────┬─────────┘
         │ Publish
         ▼
┌──────────────────┐
│  Sanity API      │  (REST/GraphQL)
│  GROQ Query      │
└────────┬─────────┘
         │ Next.js build time
         ▼
┌──────────────────┐
│ getHouseProperty │  (lib/sanity.ts)
│   validates Zod  │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Static HTML     │
│  page.tsx        │  (Generated at build time)
│  (RSC)           │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Vercel CDN      │  (Global caching)
│  page.html       │
│  images.webp     │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  User's Browser  │  (< 2.5s LCP)
│  Rendered page   │
└──────────────────┘
```

---

## Sample Data

### Example HouseProperty Document

```json
{
  "_id": "storhogna-house",
  "_type": "houseProperty",
  "name": "Storhogna House",
  "location": {
    "address": "Storhogna 1, 831 92 Östersund, Sweden",
    "region": "Jämtland, Sweden",
    "coordinates": {
      "_type": "geopoint",
      "lat": 63.1234,
      "lng": 14.5678
    }
  },
  "description": "A stunning luxury villa nestled in the pristine Norwegian-Swedish border region. Wake up to breathtaking mountain views, immerse yourself in untouched nature, and experience true Nordic hospitality. Perfect for families and groups seeking an unforgettable escape.",
  "heroImage": {
    "asset": {
      "_ref": "image-xyz123-1920x1080-webp",
      "url": "https://cdn.sanity.io/images/xyz123/production/abc456.webp",
      "width": 1920,
      "height": 1080
    },
    "alt": "Storhogna house exterior with stone facade overlooking mountain valley during golden sunset",
    "caption": "Welcome to Storhogna"
  },
  "amenities": [
    {
      "_key": "kitchen",
      "name": "Modern Kitchen",
      "description": "Fully equipped with professional appliances, dishwasher, and views over the valley",
      "icon": {
        "asset": {
          "_ref": "image-kitchen-icon",
          "url": "https://cdn.sanity.io/images/xyz123/production/kitchen-icon.svg"
        },
        "alt": "Kitchen icon"
      }
    },
    {
      "_key": "bedrooms",
      "name": "4 Spacious Bedrooms",
      "description": "Ensuite bathrooms with heated floors and premium linens throughout"
    },
    {
      "_key": "views",
      "name": "360° Mountain Views",
      "description": "Panoramic vistas from every room; sunrise and sunset viewing deck"
    },
    {
      "_key": "spa",
      "name": "Outdoor Hot Tub",
      "description": "Private heated spa with views of the valley; open year-round"
    }
  ],
  "galleryImages": [
    {
      "_key": "gallery-1",
      "asset": {
        "url": "https://cdn.sanity.io/images/xyz123/production/gallery-1.webp",
        "width": 1600,
        "height": 1067
      },
      "alt": "Living room with floor-to-ceiling windows and mountain views",
      "caption": "Main living area"
    }
    // ... more images
  ],
  "pricingInfo": {
    "currency": "SEK",
    "minPrice": 2500,
    "maxPrice": 5000,
    "pricePerNight": 3500
  },
  "bookingUrl": "https://booking.storhogna.com",
  "ctaButtonText": "Check Availability",
  "seo": {
    "metaDescription": "Luxury villa in Jämtland, Sweden. Stunning mountain views, modern amenities, perfect for groups and families.",
    "ogImage": {
      "asset": {
        "url": "https://cdn.sanity.io/images/xyz123/production/og-image.jpg"
      }
    }
  },
  "publishedAt": "2026-03-26T10:00:00Z"
}
```

---

## Constraints & Validation Rules

| Field | Type | Required | Validation | Example |
|-------|------|----------|-----------|---------|
| `name` | string | Yes | 3-100 chars | "Storhogna House" |
| `description` | text | Yes | 100-500 chars | "A stunning luxury villa..." |
| `heroImage.alt` | string | Yes | 10-200 chars, descriptive | "Storhogna house with mountain views" |
| `amenities` | array | Yes | 4-8 items min | [...] |
| `galleryImages` | array | Yes | 4-12 items min | [...] |
| `pricePerNight` | number | Yes | > 0 | 3500 |
| `bookingUrl` | URL | Yes | Valid URL | "https://booking.storhogna.com" |
| `ctaButtonText` | string | Yes | Max 30 chars | "Check Availability" |

