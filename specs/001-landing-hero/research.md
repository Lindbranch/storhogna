# Research: Landing Page Hero - Technical Deep Dive

**Phase 0 Output** | **Date**: 2026-03-26 | **Related**: [plan.md](./plan.md)

This document captures technical research, design decisions, and best practices that inform the implementation plan.

---

## 1. Image Optimization & Performance

### Hero Image: Next.js Image Component vs Alternatives

**Decision**: Use Next.js `<Image>` component with `priority` flag and blur placeholder.

**Rationale**:
- Automatic AVIF/WebP generation and serving based on browser support
- Built-in responsive sizing with `srcset` for different device widths
- Blur placeholder support reduces perceived load time
- Priority loading preloads critical images above the fold
- Integrates with Vercel Image Optimization CDN for global caching

**Implementation Pattern**:
```tsx
<Image
  src={heroImage.url}
  alt={heroImage.alt}
  fill
  priority
  quality={90}
  placeholder="blur"
  blurDataURL={heroImage.lqip} // Low Quality Image Placeholder from Sanity
  sizes="100vw"
  className="object-cover"
/>
```

**Performance Benchmarks** (Target):
- First Contentful Paint (FCP): < 1.8s
- Largest Contentful Paint (LCP): < 2.5s (with hero image)
- Cumulative Layout Shift (CLS): < 0.1
- Image file size: 150-250KB (optimized)

**Alternatives Considered & Rejected**:
1. **CSS `background-image`**: No responsive sizing control, harder to optimize, no blur placeholder
2. **Plain `<img>` tag**: No optimization pipeline, manual srcset management, larger bundle
3. **Third-party image CDN (Cloudinary)**: Unnecessary—Sanity has built-in CDN; Next.js Image already handles optimization

---

## 2. Sanity CMS: Content Structure & Queries

### Single Document vs Multiple Documents

**Decision**: Single `HouseProperty` document with embedded amenities and gallery arrays.

**Rationale**:
- Landing page has tight data coupling—all content renders together
- Reduces number of Sanity API calls (1 query instead of N+1)
- Simpler content model for v1 (non-negotiable: single property)
- Marketing team manages one document instead of distributing content across multiple

**Sanity Schema Structure**:
```sanity
{
  _type: "houseProperty",
  _id: "storhogna-house",
  name: "Storhogna House",
  description: "A stunning luxury villa in the heart of nature...",
  heroImage: { /* image asset */ },
  amenities: [ /* array of inline amenities */ ],
  galleryImages: [ /* array of images */ ],
  pricingInfo: { minPrice, currency, pricePerNight },
  location: "Storhogna, Sweden",
  bookingUrl: "https://booking.storhogna.com"
}
```

**GROQ Query Pattern**:
```groq
*[_type == "houseProperty"][0] {
  _id, name, description,
  heroImage { asset->, alt, caption },
  amenities[] { _key, name, description, icon { asset->, alt } },
  galleryImages[] { _key, asset->, alt, caption },
  pricingInfo { minPrice, currency, pricePerNight },
  location, bookingUrl
}
```

**Alternatives Considered**:
1. **Distributed documents** (HouseProperty + separate Amenity docs): Rejected—adds complexity, requires multiple queries, tight coupling anyway
2. **GraphQL over REST**: Rejected—REST GROQ sufficient for simple queries; GraphQL adds overhead

**Validation**: Zod schema validates Sanity response at runtime before rendering

---

## 3. React Server Components & Static Generation

### RSC vs Client Components

**Decision**: Use React Server Components (default), `use client` only for interactive overlays (if needed).

**Rationale**:
- Landing page is mostly static content—no interactive state needed
- RSC reduces JavaScript bundle size (hero + sections render on server)
- Sanity data fetch happens at build time—no runtime API calls
- Faster FCP and LCP due to minimal JavaScript

**Static Generation with ISR**:
```typescript
// app/page.tsx
export const revalidate = 3600; // 60 minutes

export default async function LandingPage() {
  const houseProperty = await fetchHouseProperty();
  return <Landing data={houseProperty} />;
}

// Force static generation
export async function generateStaticParams() {
  return [{}]; // Single route
}
```

**Revalidation Strategy**:
- ISR revalidates every 60 minutes
- Sanity webhook can trigger Vercel redeployment for immediate updates
- No dynamic route params—single static landing page

**Alternatives Considered**:
1. **Server-side rendering (SSR)**: Rejected—slower LCP (renders on every request), higher server costs
2. **Client-side rendering (CSR)**: Rejected—JavaScript blocks FCP, inconsistent user experience
3. **Hybrid**: Rejected—unnecessary complexity for static landing page

---

## 4. Mobile-First Design Strategy

### Responsive Breakpoints

**Mobile-First Approach**:
- Base styles designed for 375px (mobile)
- `md:` (768px) for tablet adaptations
- `lg:` (1024px+) for desktop enhancements

**Tailwind CSS Example**:
```tsx
<section className="px-4 py-8 md:px-6 md:py-12 lg:px-8 lg:py-16">
  <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold">
    Discover Storhogna
  </h2>
</section>
```

**Hero on Mobile**:
- Image fills 100vh (full viewport height)
- Text overlay positioned center-bottom
- CTA button sticky at bottom for thumb reach (CSS `position: sticky`)
- Font sizes readable without zoom (16px minimum)

**Thumb-Friendly Interactions**:
- Button minimum height: 48px (iOS HIG standard)
- Touch target minimum: 44x44px (WCAG accessibility)
- Spacing between clickables: 8px+ to prevent accidental taps

**Testing Approach**:
- Test on real devices (not just emulators)—touchscreen behavior differs
- Use Chrome DevTools device emulation for initial checks
- Playwright E2E tests with different viewport sizes

---

## 5. Core Web Vitals Optimization

### LCP (Largest Contentful Paint) < 2.5s

**Strategy**:
1. Hero image is LCP candidate → mark as `priority` in Next.js Image
2. Preload critical resource:
   ```html
   <link rel="preload" as="image" href="/hero.webp" />
   ```
3. Minimal critical CSS inline in `<head>`
4. Sanity CDN delivers images with global caching
5. Defer non-critical CSS/fonts

**Measurement**:
- Chrome DevTools → Lighthouse → Performance tab
- Vercel Analytics → Web Vitals dashboard
- Real user monitoring (Vercel Web Analytics is auto-enabled)

### CLS (Cumulative Layout Shift) < 0.1

**Prevention**:
1. Explicit `width` and `height` on all images
   ```tsx
   <Image width={1920} height={1080} />
   ```
2. CSS containment on major sections
   ```css
   section { contain: layout; }
   ```
3. Blur placeholder with exact dimensions prevents shift during load

### FCP (First Contentful Paint) < 1.8s

**Optimization**:
1. Inline critical CSS (Tailwind `@layer base` utilities)
2. No render-blocking JavaScript
3. Server-side render text content (no fetch delays)
4. Async load non-critical resources (fonts, tracking)

---

## 6. Accessibility (WCAG AA Compliance)

### Key Areas

**Images**:
- Every image must have descriptive alt text (min 10 characters)
- Example: `alt="Storhogna house exterior with stone facade and mountain views at sunset"`
- Not: `alt="house"` or `alt="image1"`

**Semantic HTML**:
- Use `<h1>` for page title, `<h2>` for section titles
- Use `<section>`, `<article>` for content grouping
- Use `<button>` for interactive elements (not `<div>` with click handlers)

**Color Contrast**:
- Scandinavian palette: light backgrounds, dark text
- Test with WebAIM Contrast Checker
- Minimum 4.5:1 ratio for normal text, 3:1 for large text (WCAG AA)

**Keyboard Navigation**:
- All interactive elements reachable via Tab key
- Visual focus indicators on buttons/links
- Skip link for navigation (optional but recommended)

**Animations**:
- Respect `prefers-reduced-motion` media query
- Avoid flashing content (> 3 flashes per second)

**Tools**:
- axe-core for automated testing
- Chrome DevTools Accessibility Audit
- Screen reader testing (NVDA on Windows, VoiceOver on Mac)

---

## 7. Sanity Studio Integration

### Admin Interface at `/studio`

**Setup**:
- Sanity CLI: `npx sanity init` or `npx sanity@latest`
- Embed Studio in Next.js route: `app/studio/[[...index]]/page.tsx`
- Studio runs locally during development, hosted by Sanity in production

**Content Editing Workflow**:
1. Marketing team edits HouseProperty document in Sanity Studio
2. Updates images, prices, amenities text
3. Publishes changes
4. Vercel webhook triggers redeployment (ISR revalidation)
5. Changes live within 60 minutes (or immediately if webhook configured)

**Schema Definition**:
- Define in `sanity/schemaTypes/houseProperty.ts`
- Validation rules in schema (required fields, min/max lengths)
- Preview configuration for document editor

---

## 8. Performance Monitoring

### Vercel Web Analytics (Built-in)

**Auto-enabled on Vercel deployment**:
- Tracks Core Web Vitals automatically
- Real User Monitoring (RUM) data
- Dashboard shows LCP, FID, CLS, TTFB distributions

### Lighthouse CI

**Automated checks on every PR**:
```yaml
# .github/workflows/lighthouse-ci.yml
- name: Run Lighthouse CI
  uses: treosh/lighthouse-ci-action@v10
  with:
    configPath: './lighthouserc.json'
```

### Error Tracking (Optional)

**Sentry Integration** (can be added later):
- Captures runtime errors
- Tracks performance metrics
- Source maps for debugging

---

## 9. Testing Strategy

### Unit Tests (Vitest)

**Components to test**:
- Image optimization (rendering with correct props)
- Data validation (Zod schemas)
- Text formatting (amenities, descriptions)

### E2E Tests (Playwright)

**Key flows**:
1. Page loads without errors
2. Hero image loads and displays
3. All sections render without layout shift
4. CTA button navigates to booking URL
5. Visual regression tests (screenshot comparisons)

**Performance E2E**:
- Measure LCP, FCP, CLS during test runs
- Compare against baseline to catch regressions

---

## 10. Deployment & CI/CD

### Vercel Deployment

**Automatic from Git**:
- Push to `main` branch → deploys automatically
- Preview deployments for PRs
- Environment variables for API keys (Sanity token)

**Environment Configuration**:
```bash
# .env.local (local development)
NEXT_PUBLIC_SANITY_PROJECT_ID=xxxxx
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_API_TOKEN=xxxxx  # Private—never commit

# Vercel (via UI or CLI)
vercel env pull  # Fetch secrets locally
```

### Sanity Webhook for ISR Revalidation

**Configure in Sanity**:
- Settings → API → Webhooks
- Hook URL: `https://yourdomain.com/api/revalidate?secret=REVALIDATE_SECRET`
- Trigger on: "Publish" events
- Vercel revalidates next.js cache immediately after publish

---

## Summary Table

| Area | Decision | Key Benefit |
|------|----------|------------|
| Images | Next.js `<Image>` + Sanity CDN | Optimized delivery, blur placeholder, LCP < 2.5s |
| CMS | Single Sanity document | Simplified queries, tightly coupled landing page |
| Rendering | React Server Components | Minimal JS, fast FCP, no runtime data fetches |
| Generation | Static with ISR 60min | Consistent fast load, automatic revalidation |
| Styling | Tailwind CSS mobile-first | Responsive, maintainable, small bundle |
| Accessibility | WCAG AA (alt text, semantic HTML, keyboard nav) | Legal compliance, inclusive UX |
| Monitoring | Vercel Analytics + Lighthouse CI | Real user data, automated performance gates |
| Testing | Vitest + Playwright | Unit + E2E coverage, visual regression |

