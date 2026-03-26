# Quickstart: Landing Page Hero Development

**Phase 1 Output** | **Date**: 2026-03-26

This guide walks a developer through setting up the landing page hero locally and understanding the architecture.

---

## Prerequisites

- Node.js 18+ and npm/yarn
- Git (for cloning and branching)
- Sanity CLI: `npm install -g @sanity/cli`
- Code editor (VS Code recommended)
- Vercel CLI (optional, for preview deployments): `npm install -g vercel`

---

## Initial Setup

### 1. Clone and Install

```bash
# Clone the repo
git clone <repo-url>
cd storhogna

# Create branch (if not already on 001-landing-hero)
git checkout 001-landing-hero

# Install dependencies
npm install

# Install Sanity CLI
npm install -g @sanity/cli
```

### 2. Environment Variables

Create `.env.local` with Sanity credentials:

```bash
# .env.local (never commit this file)

# Sanity API credentials
NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_SANITY_DATASET=production

# Private token for server-side API access (optional for build time)
SANITY_API_TOKEN=your_api_token_here

# Revalidation secret (for webhook)
REVALIDATE_SECRET=your_secret_here
```

**Get credentials from Sanity**:
1. Go to [sanity.io/manage](https://sanity.io/manage)
2. Select your project
3. Settings → API → Tokens → Create new token
4. Assign "Editor" role for build-time access

### 3. Install Sanity Studio (Optional)

If you want to run Sanity Studio locally:

```bash
# Initialize Sanity (if not already done)
npx sanity@latest init

# Answer prompts:
# - Use existing project? Yes
# - Select your project
# - Dataset: production

# Run Sanity Studio locally
npm run sanity-studio  # or npx sanity dev
```

Studio runs at `http://localhost:3333`

---

## Project Structure Overview

```
src/
├── app/
│   ├── page.tsx              # Landing page (RSC, static generation)
│   ├── layout.tsx            # Root layout (header, footer)
│   └── globals.css           # Tailwind CSS
├── components/
│   ├── hero/                 # Hero section components
│   ├── overview/             # House description
│   ├── amenities/            # Amenities list
│   ├── gallery/              # Photo gallery preview
│   ├── cta/                  # Call-to-action button
│   └── common/               # Shared utilities
├── lib/
│   ├── sanity.ts             # Sanity client + queries
│   ├── types.ts              # TypeScript interfaces
│   └── validation.ts         # Zod validation schemas
└── public/                   # Static assets

specs/001-landing-hero/
├── spec.md                   # Feature specification
├── plan.md                   # Implementation plan
├── research.md               # Technical decisions
├── data-model.md             # Sanity schema + types
└── quickstart.md             # This file
```

---

## Development Workflow

### 1. Start the Dev Server

```bash
# Install dependencies first
npm install

# Start Next.js dev server
npm run dev

# Open browser
open http://localhost:3000
```

### 2. Edit Components

**Landing page root** (`src/app/page.tsx`):
```typescript
import {getHouseProperty} from '@/lib/sanity'
import Hero from '@/components/hero/Hero'
import Overview from '@/components/overview/Overview'
import Amenities from '@/components/amenities/AmenitiesList'
import Gallery from '@/components/gallery/GalleryPreview'
import CTA from '@/components/cta/CallToAction'

export const revalidate = 3600 // ISR: revalidate every 60 min

export default async function Home() {
  const houseProperty = await getHouseProperty()

  return (
    <main>
      <Hero data={houseProperty} />
      <Overview data={houseProperty} />
      <Amenities data={houseProperty.amenities} />
      <Gallery data={houseProperty.galleryImages} />
      <CTA url={houseProperty.bookingUrl} text={houseProperty.ctaButtonText} />
    </main>
  )
}
```

**Component example** (`src/components/hero/HeroImage.tsx`):
```typescript
import Image from 'next/image'
import {SanityImage} from '@/lib/types'

interface HeroImageProps {
  image: SanityImage
}

export default function HeroImage({image}: HeroImageProps) {
  return (
    <div className="relative w-full h-screen overflow-hidden">
      <Image
        src={image.asset.url}
        alt={image.alt}
        fill
        priority
        quality={90}
        className="object-cover"
        placeholder="blur"
        blurDataURL={image.lqip}
        sizes="100vw"
      />
    </div>
  )
}
```

### 3. Test Changes

#### Hot Reload
Changes to components auto-reload in browser (Next.js Fast Refresh)

#### Check TypeScript
```bash
npm run type-check  # or tsc --noEmit
```

#### Run Tests
```bash
npm test  # Vitest
```

#### Check Lighthouse Performance
```bash
npm run lighthouse  # or manual Lighthouse audit in Chrome DevTools
```

---

## Sanity CMS Workflow

### 1. Create House Property Document

In Sanity Studio (local or hosted):

1. Click **"Create"** → Select **"House Property"**
2. Fill in fields:
   - Name: "Storhogna House"
   - Location: "Storhogna, Sweden"
   - Description: Compelling overview text
   - Hero Image: Upload from your device
   - Amenities: Add 4-6 amenities with descriptions
   - Gallery Images: Add 4-12 photos
   - Pricing: Set SEK prices
   - Booking URL: Link to booking system
   - CTA Button Text: "Check Availability"
3. Click **"Publish"** to make live

### 2. Update Content

Edit the document → **"Publish"** → Landing page revalidates within 60 minutes (or immediately if webhook configured)

### 3. Preview Changes

**Draft Preview** (in Sanity Studio):
1. Save (don't publish yet)
2. Click the **eye icon** to preview in browser

**Production Preview** (after publish):
1. After publishing, Vercel ISR revalidates the page
2. Changes visible within 60 minutes (or immediately if webhook set up)

---

## Common Development Tasks

### Add a New Amenity

1. **In Sanity Studio**:
   - Edit House Property document
   - Click **"Add item"** under Amenities
   - Fill: Name, Description, optional Icon image
   - Publish

2. **Code**: No changes needed—components loop over `amenities` array

### Update Hero Image

1. **In Sanity Studio**:
   - Edit House Property
   - Click **"Replace"** under Hero Image
   - Upload new image
   - Update Alt Text
   - Publish

2. **Code**: No changes needed—image URL and alt text pulled from Sanity

### Customize Styling

Edit Tailwind classes in components:
```typescript
// src/components/hero/HeroOverlay.tsx
<h1 className="text-4xl md:text-5xl font-bold text-white drop-shadow-lg">
  {description}
</h1>

// Adjust colors, spacing, sizes here
```

No CSS files needed—Tailwind handles all styling.

### Add a New Section (Advanced)

1. **Create component**:
   ```bash
   mkdir src/components/newSection
   touch src/components/newSection/NewSection.tsx
   ```

2. **Add to page.tsx**:
   ```typescript
   import NewSection from '@/components/newSection/NewSection'

   export default async function Home() {
     const data = await getHouseProperty()
     return (
       <main>
         <Hero data={data} />
         <NewSection data={data} />  {/* Add here */}
         ...
       </main>
     )
   }
   ```

---

## Testing

### Unit Tests (Vitest)

```bash
# Run all tests
npm test

# Watch mode (re-run on changes)
npm test -- --watch

# Coverage report
npm test -- --coverage
```

**Test example** (`tests/unit/components.test.ts`):
```typescript
import {render, screen} from '@testing-library/react'
import AmenityCard from '@/components/amenities/AmenityCard'

describe('AmenityCard', () => {
  it('renders amenity name and description', () => {
    const amenity = {
      _key: 'test',
      name: 'Hot Tub',
      description: 'Outdoor heated spa',
    }

    render(<AmenityCard amenity={amenity} />)
    expect(screen.getByText('Hot Tub')).toBeInTheDocument()
    expect(screen.getByText('Outdoor heated spa')).toBeInTheDocument()
  })
})
```

### E2E Tests (Playwright)

```bash
# Run E2E tests
npm run test:e2e

# Watch mode
npm run test:e2e -- --watch

# Debug a test
npm run test:e2e -- --debug
```

**Test example** (`tests/e2e/landing-page.spec.ts`):
```typescript
import {test, expect} from '@playwright/test'

test.describe('Landing Page', () => {
  test('hero image loads and displays', async ({page}) => {
    await page.goto('/')

    // Check hero image
    const hero = page.locator('img[alt*="Storhogna"]').first()
    await expect(hero).toBeVisible()

    // Check CTA button
    const cta = page.locator('a[href*="booking"]')
    await expect(cta).toBeInViewport()
  })

  test('amenities section displays all amenities', async ({page}) => {
    await page.goto('/')

    // Scroll to amenities
    const amenities = page.locator('[data-testid="amenities"]')
    await amenities.scrollIntoViewIfNeeded()

    // Check minimum 4 amenities
    const cards = page.locator('[data-testid="amenity-card"]')
    await expect(cards).toHaveCount(4)
  })
})
```

---

## Performance Debugging

### Lighthouse Report

```bash
# Local audit
open http://localhost:3000
# Chrome DevTools → Lighthouse → Analyze
```

### Core Web Vitals

**Vercel Analytics** (production):
- Vercel dashboard → Project → Analytics
- Monitor LCP, FCP, CLS in real user data

**Local Testing**:
```bash
# Run Lighthouse programmatically
npm install -g lighthouse
lighthouse http://localhost:3000 --view
```

### Image Optimization Issues

If images are slow:
1. Check file size: `ls -lh public/images/`
2. Ensure WebP format (check in Chrome DevTools → Network)
3. Verify Next.js Image `priority` flag on hero
4. Check `sizes` attribute matches viewport width

---

## Git Workflow

### Branch

```bash
# Ensure you're on feature branch
git status
# Should show: On branch 001-landing-hero

# Create a sub-branch for specific work (optional)
git checkout -b 001-landing-hero/add-hero-component
```

### Commit

```bash
# Add changes
git add src/components/hero/

# Commit with descriptive message
git commit -m "feat: implement hero image with blur placeholder"

# Or commit all changes
git add .
git commit -m "feat: complete landing page hero section

- Hero image with Next.js optimization
- Blur placeholder for faster perceived load
- Responsive text overlay
- Mobile-friendly CTA button"
```

### Push & PR

```bash
# Push to origin
git push origin 001-landing-hero

# Create PR on GitHub
# (Link will be in terminal output)
```

---

## Troubleshooting

### Issue: Sanity Client Error

**Error**: `Missing NEXT_PUBLIC_SANITY_PROJECT_ID`

**Solution**: Check `.env.local`
```bash
# Verify file exists
cat .env.local

# Verify variables are set
echo $NEXT_PUBLIC_SANITY_PROJECT_ID
```

### Issue: Images Not Loading

**Error**: Images show as broken in browser

**Solution**:
1. Verify Sanity asset URL is correct (check Sanity Studio)
2. Check image is published (not just in draft)
3. Verify `NEXT_PUBLIC_SANITY_DATASET` matches dataset name

### Issue: TypeScript Errors

**Error**: `Type X is not assignable to type Y`

**Solution**:
```bash
# Regenerate types from Sanity
npm run sanity:typegen

# Or check if Sanity data matches types
npm run type-check
```

### Issue: Lighthouse Score Low

**Error**: Performance score < 90

**Solution**:
1. Check LCP: Image too large? → Compress or use WebP
2. Check CLS: Missing image dimensions? → Add explicit `width/height`
3. Check FCP: JS blocking render? → Use RSC (no `use client`)

---

## Useful Commands

```bash
npm run dev              # Start dev server
npm run build            # Build for production
npm test                 # Run unit tests
npm test:e2e             # Run E2E tests
npm run type-check       # Check TypeScript
npm run lint             # Lint code (ESLint)
npm run format           # Format code (Prettier)
npm run lighthouse       # Run Lighthouse audit
npm run sanity:studio    # Start Sanity Studio
npm run sanity:typegen   # Regenerate types from Sanity
```

---

## Resources

- **Next.js**: [nextjs.org](https://nextjs.org)
- **Sanity**: [sanity.io/docs](https://www.sanity.io/docs)
- **Tailwind CSS**: [tailwindcss.com](https://tailwindcss.com)
- **React Server Components**: [React RFC](https://github.com/reactjs/rfcs/blob/main/text/0227-server-components.md)
- **Web Vitals**: [web.dev/vitals](https://web.dev/vitals)
- **WCAG Accessibility**: [w3.org/WAI](https://www.w3.org/WAI/)

---

## Next Steps

1. **Environment Setup**: Follow "Initial Setup" section above
2. **Run Dev Server**: `npm run dev` and open `http://localhost:3000`
3. **Create House Property**: Add test data in Sanity Studio
4. **Implement Components**: Start with hero, then overview, amenities, gallery
5. **Test Performance**: Run Lighthouse and ensure score > 90
6. **Deploy**: Push to GitHub → Vercel auto-deploys

**Questions?** Check [plan.md](./plan.md) for architecture, [research.md](./research.md) for design decisions, or [data-model.md](./data-model.md) for CMS schema details.
