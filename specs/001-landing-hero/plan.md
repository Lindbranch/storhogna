# Implementation Plan: Landing Page Hero

**Branch**: `001-landing-hero` | **Date**: 2026-03-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-landing-hero/spec.md`

## Summary

Build the landing page hero—the first impression that converts guests into bookings. The page must showcase stunning photography, communicate Storhogna's value proposition, and guide guests to book with a single click. Design is photography-first, Scandinavian minimal, mobile-responsive, and blazingly fast (LCP < 2.5s). All content lives in Sanity CMS—no hardcoding. Built with Next.js App Router, React Server Components, Tailwind CSS, and optimized for Core Web Vitals compliance.

## Technical Context

**Language/Version**: TypeScript with Node.js 18+
**Primary Dependencies**: Next.js 15+, React 19, Sanity.io, Tailwind CSS 3+, shadcn/ui
**Storage**: Sanity CMS (house data, photos, pricing) + Next.js Image Optimization
**Testing**: Vitest for unit tests, Playwright for E2E/visual regression
**Target Platform**: Web (Vercel hosting), mobile-first responsive design
**Project Type**: Web application (Next.js 15 with App Router)
**Performance Goals**: Lighthouse 90+, LCP < 2.5s, CLS < 0.1, FCP < 1.8s
**Constraints**: <100KB JS (hero + initial content), WebP images with JPEG fallbacks, WCAG AA accessibility
**Scale/Scope**: Single property landing page, 5 main sections (hero, overview, amenities, gallery preview, CTA), static generation

## Constitution Check

**GATE: PASS** ✅ This feature aligns with all core principles.

| Principle | Compliance | Rationale |
|-----------|-----------|-----------|
| I. Photography-First Aesthetics | ✅ | Hero image is 100% of above-the-fold viewport; design prioritizes imagery |
| II. Mobile-First Design | ✅ | Layout designed mobile-first with responsive breakpoints; thumb-friendly CTA |
| III. Performance Above All | ✅ | LCP < 2.5s, static generation, image optimization, async data loading |
| IV. Content-Driven Architecture | ✅ | All content (description, amenities, photos) fetched from Sanity; zero hardcoding |
| V. Type Safety & Code Quality | ✅ | TypeScript strict mode, Zod validation for CMS data, small composable components |

**Tech Stack Verification**: ✅ All non-negotiable tools confirmed (Next.js + RSC, Sanity, Tailwind, Vercel)

---

## Project Structure

### Documentation (this feature)

```text
specs/001-landing-hero/
├── spec.md                  # Feature specification (✅ complete)
├── plan.md                  # This file (implementation plan)
├── research.md              # Phase 0 (technology/pattern research)
├── data-model.md            # Phase 1 (Sanity schema design)
├── quickstart.md            # Phase 1 (developer quick start)
├── contracts/               # Phase 1 (CMS data contracts)
│   └── house-property.json  # Sanity HouseProperty schema
└── checklists/
    └── requirements.md      # Quality checklist
```

### Source Code (Next.js App Router)

```text
src/
├── app/
│   ├── page.tsx                 # Landing page (RSC root)
│   ├── layout.tsx               # Root layout (header/footer)
│   └── globals.css              # Tailwind + global styles
├── components/
│   ├── hero/
│   │   ├── HeroImage.tsx        # Hero image with optimization
│   │   ├── HeroOverlay.tsx      # Text overlay + CTA
│   │   └── HeroSkeleton.tsx     # Loading placeholder
│   ├── overview/
│   │   └── Overview.tsx         # House description section
│   ├── amenities/
│   │   ├── AmenitiesList.tsx    # Amenities grid
│   │   └── AmenityCard.tsx      # Individual amenity
│   ├── gallery/
│   │   ├── GalleryPreview.tsx   # 4-6 photo preview
│   │   └── GalleryLink.tsx      # Link to full gallery
│   ├── cta/
│   │   └── CallToAction.tsx     # Check Availability button
│   └── common/
│       ├── Image.tsx            # Optimized image wrapper
│       └── Section.tsx          # Reusable section container
├── lib/
│   ├── sanity.ts                # Sanity client + queries
│   ├── types.ts                 # TypeScript interfaces (HouseProperty, Amenity)
│   └── validation.ts            # Zod schemas for CMS data
└── public/
    └── images/
        └── fallback-placeholder.webp  # Color placeholder for hero

tests/
├── e2e/
│   └── landing-page.spec.ts     # Playwright visual + interaction tests
└── unit/
    └── components.test.ts       # Component unit tests
```

**Structure Decision**: Single Next.js application with App Router. Landing page is a static page generated at build time. No separate backend needed—Sanity serves all content via REST API.

---

## Complexity Tracking

No Constitution violations. Implementation follows all principles with minimal complexity:
- Static generation eliminates dynamic server logic
- Sanity CMS handles content management (no custom admin)
- React Server Components keep JS bundle small
- Tailwind + shadcn/ui eliminates custom CSS/component library

---

## Phase 0: Research & Technical Decisions

### Research Areas

#### 1. Image Optimization Strategy for Hero
**Status**: ✅ **DECISION MADE**

- **Approach**: Next.js `<Image>` component with `fill` layout for responsive hero
- **Rationale**: Automatic AVIF/WebP generation, lazy loading, blur placeholder support
- **Implementation**:
  - Store hero image in Sanity CMS with metadata (dimensions, alt text)
  - Fetch image URL from Sanity in `page.tsx`
  - Render with `<Image fill sizes="100vw" priority />`
  - Generate blur placeholder using Sanity's `metadata.lqip` (Low Quality Image Placeholder)
- **Alternatives Considered**: Native CSS background images (rejected—less control over optimization), static `<img>` (rejected—no responsive sizing)
- **Performance Impact**: LCP < 2s for hero image, CLS 0 with `placeholder="blur"`

#### 2. Sanity Schema Design for House Data
**Status**: ✅ **DECISION MADE**

- **Entities**:
  - `HouseProperty`: Single document with name, description, hero image, amenities array, gallery array, prices
  - `Amenity`: Inline object (not separate document) with name, icon/image, description
  - `Image`: Shared object for hero/gallery with URL, alt text, caption, metadata
- **Fetch Strategy**: Single GROQ query from `page.tsx` to fetch entire HouseProperty document with all nested data
- **Rationale**: Monolithic document keeps data tightly coupled for landing page; simpler than distributed documents for this v1
- **Validation**: Zod schema in `lib/validation.ts` validates Sanity response before component rendering

#### 3. Static Generation + ISR Strategy
**Status**: ✅ **DECISION MADE**

- **Approach**: Use Next.js `generateStaticParams()` at build time, with ISR revalidation
- **Rationale**: Consistent fast load times, no runtime database queries
- **Implementation**:
  - `page.tsx` exports `generateStaticParams = async () => [{ }]` (single route)
  - Set `revalidate = 3600` (60 minutes) to trigger re-generation if Sanity content changes
  - Sanity webhook can trigger Vercel redeployment for immediate updates
- **Alternatives Considered**: Server-side rendering (rejected—slower LCP), on-demand ISR (rejected—no user interactions trigger revalidation)

#### 4. Core Web Vitals Optimization
**Status**: ✅ **DECISION MADE**

- **LCP < 2.5s**:
  - Hero image marked as `priority` in Next.js `<Image>`
  - Sanity CDN delivers optimized images globally
  - Preload hero image with `<link rel="preload">`
  - Server-side render hero section (no JavaScript needed)

- **CLS < 0.1**:
  - All images have explicit `width` and `height` to prevent layout shift
  - CSS containment on sections to isolate layout impact
  - `placeholder="blur"` with exact blur placeholder dimensions

- **FCP < 1.8s**:
  - Minimal critical CSS inline in `<head>`
  - Defer Tailwind CSS processing with `@layer`
  - No JavaScript blocking paint

#### 5. Mobile-First Responsive Design
**Status**: ✅ **DECISION MADE**

- **Breakpoints**:
  - Mobile: 375px (base)
  - Tablet: 768px
  - Desktop: 1024px+
- **Hero on Mobile**:
  - Image fills viewport height (100vh on mobile, 85vh on desktop to show CTA below)
  - Text overlay positioned bottom-center for readability
  - CTA button positioned sticky bottom for thumb reach
- **Components Responsive**: All sections use Tailwind's `md:` and `lg:` prefixes for breakpoint-specific styles

#### 6. Accessibility (WCAG AA)
**Status**: ✅ **DECISION MADE**

- **Image Alt Text**: Every image has meaningful alt text describing content (e.g., "Storhogna house with mountain views at sunset")
- **Semantic HTML**: `<section>`, `<article>`, `<h1>`, `<h2>` headings for structure
- **Color Contrast**: Scandinavian palette tested for 4.5:1 WCAG AA contrast
- **Keyboard Navigation**: All CTAs and buttons keyboard-accessible, visible focus indicators
- **Form Accessibility**: CTA button links to booking page (no form on landing page)

#### 7. Performance Monitoring
**Status**: ✅ **DECISION MADE**

- **Vercel Web Analytics**: Auto-enabled on Vercel to track Core Web Vitals
- **Lighthouse CI**: Automated checks on every PR to ensure Lighthouse score doesn't drop below 90
- **Sentry**: Optional error tracking (can be added later)

---

## Phase 1: Design & Data Modeling

### Data Model

#### HouseProperty (Sanity Document)

```typescript
// lib/types.ts
interface HouseProperty {
  _id: string;
  name: string;                    // "Storhogna House"
  description: string;             // 200-300 chars compelling overview
  heroImage: {
    asset: {
      _ref: string;               // Sanity image reference
      url: string;                // CDN URL
    };
    alt: string;
    caption?: string;
  };
  amenities: Amenity[];            // Array of 4-6 key amenities
  galleryImages: Image[];           // Array of 4-6 preview photos
  pricingInfo: {
    minPrice: number;              // SEK price
    currency: string;              // "SEK"
    pricePerNight: number;
  };
  location: string;                // "Storhogna, Sweden" + coordinates
  bookingUrl?: string;             // Link to booking system
}

interface Amenity {
  _key: string;
  name: string;                    // "Kitchen", "Bedrooms", etc.
  description: string;             // 1-2 lines
  icon?: {
    asset: { _ref: string; url: string };
    alt: string;
  };
}

interface Image {
  _key: string;
  asset: {
    _ref: string;
    url: string;
  };
  alt: string;
  caption?: string;
}
```

#### Sanity Schema (GROQ Query)

```groq
*[_type == "houseProperty"][0] {
  _id,
  name,
  description,
  heroImage {
    asset-> { url },
    alt,
    caption
  },
  amenities[] {
    _key,
    name,
    description,
    icon { asset-> { url }, alt }
  },
  galleryImages[] {
    _key,
    asset-> { url },
    alt,
    caption
  },
  pricingInfo { minPrice, currency, pricePerNight },
  location,
  bookingUrl
}
```

### Component Architecture

**Landing Page (RSC Root)**:
- `page.tsx`: Fetches HouseProperty from Sanity, validates with Zod, renders sections
- No `use client` directive—full server-side rendering
- Exports `generateStaticParams()` for static generation

**Hero Section (Sub-components)**:
- `HeroImage.tsx`: Renders optimized `<Image>` with blur placeholder
- `HeroOverlay.tsx`: Text overlay with description snippet (client component for scroll effects)
- Static: Text, headings, CTA button

**Overview Section**:
- `Overview.tsx`: Displays full house description with typography and spacing

**Amenities Section**:
- `AmenitiesList.tsx`: Maps over amenities array, responsive grid
- `AmenityCard.tsx`: Individual amenity with icon/image and description

**Gallery Section**:
- `GalleryPreview.tsx`: Displays 4-6 photos in responsive grid/carousel
- `GalleryLink.tsx`: "View Full Gallery" link/button

**Call-to-Action**:
- `CallToAction.tsx`: Sticky button for mobile, inline for desktop, links to booking URL from Sanity

### Validation & Type Safety

**Zod Schema** (`lib/validation.ts`):
```typescript
const amenitySchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  icon: z.object({ url: z.string().url(), alt: z.string() }).optional(),
});

const housePropertySchema = z.object({
  _id: z.string(),
  name: z.string(),
  description: z.string(),
  heroImage: z.object({
    url: z.string().url(),
    alt: z.string().min(10), // Alt text must be descriptive
  }),
  amenities: z.array(amenitySchema).min(1),
  galleryImages: z.array(z.object({
    url: z.string().url(),
    alt: z.string(),
  })).min(4),
  pricingInfo: z.object({
    minPrice: z.number().positive(),
    currency: z.literal("SEK"),
    pricePerNight: z.number().positive(),
  }),
  location: z.string(),
  bookingUrl: z.string().url().optional(),
});
```

### Sanity Configuration

**Sanity Studio**: Located at `/studio` route (handled by Vercel + Sanity hosting)
- Marketing team can edit HouseProperty document directly
- Upload images, update prices, manage amenities list
- No developer involvement required for content updates

---

## Deliverables (Phase 0 & 1 Output)

### Files to Generate

- ✅ `research.md` — Technical research and decisions (this section)
- ✅ `data-model.md` — Sanity schema definition + TypeScript types
- ✅ `quickstart.md` — Developer guide (setup, local Sanity, testing)
- ✅ `contracts/house-property.json` — CMS data contract
- ✅ `plan.md` — This implementation plan

### Phase 2 Deliverable

- `tasks.md` — Generated by `/speckit.tasks` with actionable implementation tasks
  - Setup Next.js project + dependencies
  - Configure Sanity CMS client
  - Implement components (hero, overview, amenities, gallery, CTA)
  - Image optimization + performance tuning
  - Accessibility audit (WCAG AA)
  - Visual regression testing with Playwright
  - Deploy to Vercel

---

## Success Criteria Verification

| Success Criterion | Implementation Detail | Testable |
|-------------------|----------------------|----------|
| SC-001: LCP < 2.5s | Hero image marked `priority`, Sanity CDN, preload link | Lighthouse, Core Web Vitals |
| SC-002: Lighthouse 90+ | Minimal JS, RSC, image optimization, CSS containment | Lighthouse CI |
| SC-003: CLS < 0.1 | Explicit image dimensions, blur placeholder, CSS containment | Core Web Vitals, Chrome DevTools |
| SC-004: 100% CMS content | All text/images/amenities from Sanity, zero hardcoding | Code review, E2E test |
| SC-005: CTA visible 90%+ | Sticky position on mobile, inline on desktop, responsive positioning | Visual regression test |
| SC-006: Booking link in one click | CTA button links directly to bookingUrl from CMS | E2E test: click → navigate |
| SC-007: WCAG AA accessibility | Alt text, semantic HTML, keyboard nav, color contrast | axe-core audit, manual test |
| SC-008: Responsive across viewports | Tailwind breakpoints, tested on 375/768/1024px widths | Playwright E2E tests |

---

## Next Steps

1. **Run `/speckit.tasks`** to generate implementation tasks in `tasks.md`
2. **Review architecture** with team—no changes needed if all decisions approved
3. **Begin Phase 2 implementation**—start with environment setup, then component work
4. **Monitor Core Web Vitals** throughout development using Vercel Analytics
