# Tasks: Landing Page Hero

**Input**: Design documents from `specs/001-landing-hero/`
**Branch**: `001-landing-hero`
**Prerequisites**: plan.md, spec.md, data-model.md, research.md, quickstart.md

**Tests**: E2E and unit tests included for performance & accessibility validation (developers: implement TDD pattern—write tests first, ensure they fail, then implement)

**Organization**: Tasks grouped by user story to enable independent implementation and testing. User stories can be worked on in parallel after foundational phase.

---

## Format: `[ID] [P?] [Story] Description with file path`

- **[P]**: Task can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this belongs to (US1, US2, US3, US4, US5)
- **File paths**: Exact locations for all code files

---

## Phase 1: Setup (Project Infrastructure)

**Purpose**: Initialize Next.js project and install dependencies

**Dependency**: None - can start immediately

- [ ] T001 Initialize Next.js 15 project with `create-next-app` (TypeScript, App Router, ESLint, Tailwind CSS enabled)
- [ ] T002 [P] Install core dependencies: `next@15`, `react@19`, `typescript@5.3+`, `tailwindcss@3.4+`, `zod@3.22+`
- [ ] T003 [P] Install CMS dependencies: `next-sanity@5+`, `@sanity/client@6+`
- [ ] T004 [P] Install testing dependencies: `vitest@1+`, `@testing-library/react@14+`, `@playwright/test@1.40+`
- [ ] T005 [P] Install image/UI libraries: `next-image-export-optimizer@13+`, `@radix-ui/react-slot@2+` (for shadcn/ui)
- [ ] T006 Create `.env.local` template with Sanity credentials (NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, SANITY_API_TOKEN, REVALIDATE_SECRET)
- [ ] T007 Configure `tsconfig.json` with strict mode and path aliases (`@/*` → `src/*`)
- [ ] T008 [P] Configure ESLint and Prettier in `package.json` (strict rules, 100 char line length)
- [ ] T009 Setup Next.js config in `next.config.ts` with image optimization, ISR, and static generation defaults
- [ ] T010 Create basic directory structure in `src/` (app, components, lib, public)

**Checkpoint**: Project scaffold ready with all dependencies installed. Run `npm run dev` to verify.

---

## Phase 2: Foundational (Core Infrastructure)

**Purpose**: Shared infrastructure that ALL user stories depend on

**Dependency**: Must complete Phase 1 first - **BLOCKS all user story work**

### Sanity CMS Setup

- [ ] T011 [P] Create Sanity client in `src/lib/sanity.ts` with `createClient()` initialization, GROQ query builder, error handling
- [ ] T012 [P] Define TypeScript types for HouseProperty in `src/lib/types.ts` (HouseProperty, Location, Amenity, Image, PricingInfo interfaces)
- [ ] T013 [P] Create Zod validation schemas in `src/lib/validation.ts` with strict type checking for all entities (housePropertySchema, amenitySchema, etc.)
- [ ] T014 [P] Implement `getHouseProperty()` function in `src/lib/sanity.ts` with full GROQ query, Zod validation, error handling
- [ ] T015 Create fallback/error content handling in `src/lib/sanity.ts` (default values for missing CMS data)

### Layout & Global Styles

- [ ] T016 Create root layout in `src/app/layout.tsx` (metadata, font setup, provider wrappers)
- [ ] T017 [P] Setup Tailwind CSS configuration in `tailwind.config.ts` (Scandinavian color palette: whites, wood tones, muted greens)
- [ ] T018 [P] Create global styles in `src/app/globals.css` (Tailwind directives, typography, accessibility)
- [ ] T019 [P] Create reusable container/section components in `src/components/common/Section.tsx` (responsive padding, max-width)

### Next.js Configuration

- [ ] T020 Configure `next.config.ts` with image optimization settings (quality: 90, formats: [webp, avif])
- [ ] T021 Setup static generation in `src/app/page.tsx` with `revalidate = 3600` (ISR for 60min)
- [ ] T022 Create `src/app/page.tsx` stub with `getHouseProperty()` call, RSC structure, main layout

**Checkpoint**: Sanity client working, types validated, layout ready. Test: `npm run dev` → verify type checking passes, Sanity client initialized.

---

## Phase 3: User Story 1 - Guest Views Hero Section (Priority: P1) 🎯 MVP

**Goal**: Display full-screen optimized hero image that captures attention and loads in <2.5s with zero layout shift

**Independent Test**: Load homepage on desktop & mobile, verify hero fills viewport, text overlay visible, loads within 2 seconds, CLS = 0

### Setup for User Story 1

- [ ] T023 Create image optimization wrapper in `src/components/common/Image.tsx` (Next.js Image component wrapper with blur placeholder, accessibility props)

### Components for User Story 1

- [ ] T024 [P] [US1] Create HeroImage component in `src/components/hero/HeroImage.tsx` (Image component, `priority` flag, blur placeholder from LQIP, responsive sizing)
- [ ] T025 [P] [US1] Create HeroOverlay component in `src/components/hero/HeroOverlay.tsx` (text overlay with description, positioned bottom-center, mobile-friendly)
- [ ] T026 [P] [US1] Create HeroSkeleton component in `src/components/hero/HeroSkeleton.tsx` (loading placeholder with dominant color match, same dimensions as final image)
- [ ] T027 [US1] Create Hero wrapper component in `src/components/hero/Hero.tsx` (combines HeroImage, HeroOverlay, responsive layout, error boundary)
- [ ] T028 [US1] Integrate Hero component into `src/app/page.tsx` main layout at top of page

### Tests for User Story 1 (Optional but Recommended - TDD)

- [ ] T029 [P] [US1] Write E2E test in `tests/e2e/hero.spec.ts`: Hero image loads and displays with correct dimensions
- [ ] T030 [P] [US1] Write E2E test in `tests/e2e/hero.spec.ts`: Hero image loads in <2.5s (measure LCP with Lighthouse)
- [ ] T031 [P] [US1] Write E2E test in `tests/e2e/hero.spec.ts`: No layout shift while hero image loads (CLS = 0)
- [ ] T032 [P] [US1] Write unit test in `tests/unit/hero.spec.ts`: HeroImage renders with correct alt text
- [ ] T033 [P] [US1] Write unit test in `tests/unit/hero.spec.ts`: Hero responsive at 375px, 768px, 1024px viewports

### Performance for User Story 1

- [ ] T034 [US1] Add preload link in `src/app/layout.tsx` for hero image (speeds up LCP)
- [ ] T035 [US1] Verify Lighthouse performance score >90 for hero-only page
- [ ] T036 [US1] Test Core Web Vitals locally: LCP <2.5s, FCP <1.8s, CLS <0.1

**Checkpoint**: User Story 1 complete and independently testable. Test: Load homepage, verify hero fills viewport on desktop & mobile, Lighthouse score >90, CLS ~0.

---

## Phase 4: User Story 2 - Guest Reads House Overview (Priority: P1)

**Goal**: Display compelling house description that communicates value proposition and hooks guest into exploring more

**Independent Test**: Verify overview section visible when scrolled past hero, text emphasizes nature/views/luxury, responsive on mobile, scroll position maintained

### Components for User Story 2

- [ ] T037 [P] [US2] Create Overview component in `src/components/overview/Overview.tsx` (description text, semantic HTML h2, responsive typography, Tailwind classes for readability)
- [ ] T038 [US2] Integrate Overview component into `src/app/page.tsx` after Hero section

### Styling for User Story 2

- [ ] T039 [US2] Apply Scandinavian typography in globals.css (font-family, line-height, letter-spacing for readability)
- [ ] T040 [US2] Ensure text contrast meets WCAG AA (4.5:1 ratio for normal text) using Tailwind colors

### Tests for User Story 2 (Optional but Recommended)

- [ ] T041 [P] [US2] Write E2E test in `tests/e2e/overview.spec.ts`: Overview section displays after scrolling past hero
- [ ] T042 [P] [US2] Write E2E test in `tests/e2e/overview.spec.ts`: Text is readable on mobile (375px) and desktop (1024px)
- [ ] T043 [P] [US2] Write unit test in `tests/unit/overview.spec.ts`: Overview component renders with correct house description text

**Checkpoint**: User Story 2 complete. Test: Scroll past hero, verify overview visible and readable on desktop & mobile, text matches CMS data.

---

## Phase 5: User Story 3 - Guest Views Key Amenities (Priority: P2)

**Goal**: Display 4-6 key amenities with visual icons/images and descriptions to justify booking

**Independent Test**: Verify amenities section loads with correct count, images display, descriptions match CMS, responsive grid on mobile

### Components for User Story 3

- [ ] T044 [P] [US3] Create AmenityCard component in `src/components/amenities/AmenityCard.tsx` (name, description, optional icon image, responsive sizing)
- [ ] T045 [P] [US3] Create AmenitiesList component in `src/components/amenities/AmenitiesList.tsx` (maps amenities array, responsive grid 4-6 items, CSS Grid or Flexbox)
- [ ] T046 [US3] Integrate AmenitiesList into `src/app/page.tsx` after Overview section

### Responsive Layout for User Story 3

- [ ] T047 [US3] Configure responsive grid in AmenitiesList: 1 column (mobile 375px), 2 columns (tablet 768px), 3-4 columns (desktop 1024px+)
- [ ] T048 [US3] Ensure amenity card is thumb-friendly on mobile (min 44px touch targets)

### Tests for User Story 3 (Optional)

- [ ] T049 [P] [US3] Write E2E test in `tests/e2e/amenities.spec.ts`: Amenities section renders with correct count (min 4)
- [ ] T050 [P] [US3] Write E2E test in `tests/e2e/amenities.spec.ts`: Grid layout responsive on mobile (1 col), tablet (2 col), desktop (3-4 col)
- [ ] T051 [P] [US3] Write unit test in `tests/unit/amenities.spec.ts`: AmenityCard renders with name and description

**Checkpoint**: User Story 3 complete. Test: Scroll to amenities, verify grid layout correct for viewport size, all amenities display with icons/text.

---

## Phase 6: User Story 4 - Guest Finds Call-to-Action (Priority: P1)

**Goal**: Position prominent CTA button above the fold for desktop, sticky for mobile, linking to booking system

**Independent Test**: Verify CTA visible on desktop without scroll, sticky bottom on mobile, clicking navigates to bookingUrl from CMS

### Components for User Story 4

- [ ] T052 [P] [US4] Create CallToAction component in `src/components/cta/CallToAction.tsx` (button, receives bookingUrl and ctaButtonText from CMS, links externally)
- [ ] T053 [P] [US4] Create CTA positioning wrapper in `src/components/cta/CTAWrapper.tsx` (sticky positioning on mobile, fixed for desktop, accessible focus states)

### Integration for User Story 4

- [ ] T054 [US4] Integrate CTA into Hero section `src/components/hero/HeroOverlay.tsx` (visible in hero text overlay, above the fold)
- [ ] T055 [US4] Add secondary CTA positioning option in `src/app/page.tsx` (optional: second CTA between sections)

### Accessibility for User Story 4

- [ ] T056 [US4] Ensure CTA button is keyboard accessible (Tab key navigation, visible focus indicator)
- [ ] T057 [US4] Verify CTA has sufficient color contrast (3:1 for large text, WCAG AA)

### Tests for User Story 4 (Optional)

- [ ] T058 [P] [US4] Write E2E test in `tests/e2e/cta.spec.ts`: CTA button visible above fold on desktop
- [ ] T059 [P] [US4] Write E2E test in `tests/e2e/cta.spec.ts`: CTA sticky bottom on mobile (375px)
- [ ] T060 [P] [US4] Write E2E test in `tests/e2e/cta.spec.ts`: Click CTA → navigate to bookingUrl
- [ ] T061 [P] [US4] Write a11y test in `tests/e2e/accessibility.spec.ts`: CTA keyboard accessible (Tab focus)

**Checkpoint**: User Story 4 complete. Test: Load page on desktop → CTA visible without scroll; on mobile → CTA sticky at bottom; click → bookingUrl opens.

---

## Phase 7: User Story 5 - Guest Scans Photo Gallery Preview (Priority: P2)

**Goal**: Display 4-6 photos in responsive grid/carousel, with link to full gallery

**Independent Test**: Verify gallery section displays correct photo count, responsive grid on mobile, images lazy-loaded, gallery link functional

### Components for User Story 5

- [ ] T062 [P] [US5] Create GalleryImage component in `src/components/gallery/GalleryImage.tsx` (image with lazy loading, caption, alt text)
- [ ] T063 [P] [US5] Create GalleryPreview component in `src/components/gallery/GalleryPreview.tsx` (displays 4-6 gallery images in grid, responsive columns)
- [ ] T064 [P] [US5] Create GalleryLink component in `src/components/gallery/GalleryLink.tsx` (button or link to full gallery page, styled as CTA)
- [ ] T065 [US5] Integrate GalleryPreview into `src/app/page.tsx` after Amenities section

### Responsive Layout for User Story 5

- [ ] T066 [US5] Configure gallery grid: 2 columns (mobile 375px), 3 columns (tablet 768px), 4 columns (desktop 1024px+)
- [ ] T067 [US5] Setup image lazy loading in GalleryImage (Next.js Image `loading="lazy"`)
- [ ] T068 [US5] Ensure gallery images have explicit aspect ratios (CSS `aspect-ratio`)

### Tests for User Story 5 (Optional)

- [ ] T069 [P] [US5] Write E2E test in `tests/e2e/gallery.spec.ts`: Gallery displays correct photo count (4-6)
- [ ] T070 [P] [US5] Write E2E test in `tests/e2e/gallery.spec.ts`: Grid layout responsive on mobile (2 col), tablet (3 col), desktop (4 col)
- [ ] T071 [P] [US5] Write E2E test in `tests/e2e/gallery.spec.ts`: Gallery link navigates to full gallery page
- [ ] T072 [P] [US5] Write unit test in `tests/unit/gallery.spec.ts`: GalleryImage renders with correct alt text

**Checkpoint**: User Story 5 complete. Test: Scroll to gallery, verify grid layout correct, images load on scroll, gallery link functional.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Performance, accessibility, and quality across all user stories

**Dependency**: All user story phases (3-7) should be complete before this phase

### Performance Optimization

- [ ] T073 [P] Run Lighthouse audit on production build, target 90+ score for desktop & mobile in `npm run build && npm run start`
- [ ] T074 [P] Measure Core Web Vitals with Vercel Analytics dashboard: LCP <2.5s, FCP <1.8s, CLS <0.1
- [ ] T075 [P] Test page performance on simulated 4G connection (Chrome DevTools → Network → Slow 4G)
- [ ] T076 [P] Optimize all images for web (ensure WebP format, JPEG fallback, compression ratio 0.8+)
- [ ] T077 Implement image preloading for hero in `src/app/layout.tsx` if LCP >2.5s

### Accessibility Audit

- [ ] T078 [P] Run axe-core audit in `tests/e2e/accessibility.spec.ts` (automated WCAG AA checks)
- [ ] T079 [P] Verify all images have descriptive alt text (min 10 characters, passing WCAG)
- [ ] T080 [P] Test keyboard navigation: Tab through all interactive elements, verify focus visible
- [ ] T081 [P] Test screen reader (NVDA on Windows or VoiceOver on Mac) for semantic HTML (h1, h2, section, article)
- [ ] T082 [P] Verify color contrast: Text vs background 4.5:1 (WCAG AA normal text), test with WebAIM contrast checker
- [ ] T083 Verify no flashing content >3 flashes/second (WCAG A photosensitivity)

### Component Tests

- [ ] T084 [P] Write unit tests in `tests/unit/components.test.ts` for all components (Hero, Overview, AmenitiesList, GalleryPreview, CTA)
- [ ] T085 [P] Run `npm test` to ensure all unit tests pass
- [ ] T086 [P] Setup test coverage in vitest.config.ts, target >80% coverage

### E2E/Integration Tests

- [ ] T087 [P] Write main landing page E2E test in `tests/e2e/landing-page.spec.ts` (full user journey: load → scroll → click CTA)
- [ ] T088 [P] Test edge cases in `tests/e2e/edge-cases.spec.ts`: missing CMS data, slow network, image load failures
- [ ] T089 [P] Run `npm run test:e2e` to ensure all E2E tests pass
- [ ] T090 [P] Setup visual regression tests with Playwright (screenshot comparisons on mobile & desktop)

### Type Safety & Validation

- [ ] T091 [P] Run `npm run type-check` to ensure TypeScript strict mode compliance (zero `any` types)
- [ ] T092 [P] Verify all Sanity data passes Zod validation in `src/lib/validation.ts` (test with invalid data)
- [ ] T093 [P] Run `npm run lint` to check ESLint rules (no console logs, import ordering, etc.)

### Documentation & Quickstart

- [ ] T094 Verify `specs/001-landing-hero/quickstart.md` is accurate (test setup instructions from scratch)
- [ ] T095 Add inline code comments for complex logic (image optimization, responsive layout, Sanity queries)
- [ ] T096 Create CHANGELOG.md entry for landing page hero release

### Deployment & CI/CD

- [ ] T097 [P] Setup Lighthouse CI in `.github/workflows/lighthouse-ci.yml` (auto-check Lighthouse >90 on PRs)
- [ ] T098 [P] Configure Vercel Web Analytics in `next.config.ts` for Core Web Vitals monitoring
- [ ] T099 [P] Setup Sanity webhook in Sanity dashboard → revalidate Vercel on publish
- [ ] T100 Test full deployment: `git push origin 001-landing-hero` → Vercel preview deployment → verify Lighthouse >90

### Final Validation

- [ ] T101 Run full test suite: `npm run type-check && npm run lint && npm test && npm run test:e2e`
- [ ] T102 Create PR from `001-landing-hero` to `main` with detailed description (user stories, design decisions, performance metrics)
- [ ] T103 Code review: Constitution compliance check (photography-first, mobile-first, performance, CMS-driven, type-safe)
- [ ] T104 Merge to main after review approval

**Checkpoint**: Landing page hero complete, tested, optimized, and ready for production.

---

## Dependencies & Execution Order

### Phase Dependencies

| Phase | Dependencies | Status |
|-------|-------------|--------|
| Phase 1: Setup | None | Can start immediately |
| Phase 2: Foundational | Phase 1 complete | **BLOCKS all user stories** |
| Phase 3: US1 Hero | Phase 2 complete | Can run after Foundational ✅ MVP |
| Phase 4: US2 Overview | Phase 2 complete | Can run after Foundational |
| Phase 5: US3 Amenities | Phase 2 complete | Can run after Foundational |
| Phase 6: US4 CTA | Phase 2 complete, US1 recommended | Can run after Foundational |
| Phase 7: US5 Gallery | Phase 2 complete | Can run after Foundational |
| Phase 8: Polish | All phases 3-7 recommended | Final validation & optimization |

### User Story Dependencies

- **US1 (Hero)**: No dependencies on other stories - can be implemented first
- **US2 (Overview)**: Independent of US1 (but follows in page flow)
- **US3 (Amenities)**: Independent of US1/US2 (but follows in page flow)
- **US4 (CTA)**: Can integrate with US1 but independently testable
- **US5 (Gallery)**: Independent of all other stories

All user stories can be worked **in parallel** by different developers after Phase 2 completes.

### Parallel Execution Opportunities

#### Phase 1: Setup (All tasks can run in parallel)
```
T001 (initialize) → {T002, T003, T004, T005} (all can install in parallel)
                 → {T006, T008, T009} (config can run in parallel)
                 → T007 (depends on T001) → T010 (final)
```

#### Phase 2: Foundational (Multiple tasks parallelizable)
```
{T011, T012, T013, T014, T015} (Sanity setup) can run in parallel
{T017, T018, T019} (Tailwind setup) can run in parallel
T020, T021, T022 (Next.js config) can run in parallel with T016
```

#### Phase 3-7: User Stories (All can run in parallel after Phase 2)
```
Developer A: US1 Hero (T024-T036 in sequence)
Developer B: US2 Overview (T037-T043 in sequence)
Developer C: US3 Amenities (T044-T051 in sequence)
Developer D: US4 CTA (T052-T061 in sequence)
Developer E: US5 Gallery (T062-T072 in sequence)
```

#### Phase 8: Polish (Tests parallelizable, optimization sequential)
```
{T073, T074, T075, T076} (performance) can run in parallel
{T078, T079, T080, T081, T082} (a11y) can run in parallel
{T084, T085, T086} (unit tests) can run in parallel
{T087, T088, T089, T090} (E2E tests) can run in parallel
{T091, T092, T093} (validation) can run in parallel
```

---

## Implementation Strategies

### Strategy 1: MVP First (Recommended for Solo Developer)

1. ✅ Complete **Phase 1: Setup** (T001-T010)
2. ✅ Complete **Phase 2: Foundational** (T011-T022) - **CRITICAL GATE**
3. ✅ Complete **Phase 3: US1 Hero** (T023-T036)
4. **STOP and VALIDATE**: Test US1 independently on desktop & mobile
   - Load page → verify hero fills viewport
   - Lighthouse >90, LCP <2.5s, CLS <0.1
   - Deploy to Vercel preview
5. **DEPLOY & DEMO**: Show MVP to stakeholders
6. Then add US2, US3, US4, US5 incrementally

**Timeline**: ~3-4 days for MVP (hero only)

### Strategy 2: Parallel Team (Recommended for 2-5 Developers)

1. **All developers** complete Phase 1: Setup together (1-2 hours)
2. **All developers** complete Phase 2: Foundational together (2-3 hours) - **CRITICAL GATE**
3. **Parallel**: Each developer picks a user story (US1-US5)
   - Dev 1: US1 Hero (most important - ~1 day)
   - Dev 2: US2 Overview (easy - ~4 hours)
   - Dev 3: US3 Amenities (medium - ~8 hours)
   - Dev 4: US4 CTA (medium - ~6 hours)
   - Dev 5: US5 Gallery (medium - ~8 hours)
4. **All developers** converge on Phase 8: Polish & Testing (2-3 days)
   - Performance optimization
   - Accessibility audit
   - Full E2E testing
5. **All developers** final validation & merge to main

**Timeline**: ~2-3 weeks for full feature (all stories + polish)

### Strategy 3: Incremental Delivery (Recommended for Stakeholder Feedback)

1. Phase 1 + Phase 2 (Setup + Foundational)
2. **Deliver Increment 1**: US1 Hero only
   - Test & deploy to production
   - Get feedback
3. **Deliver Increment 2**: Add US2 Overview + US4 CTA
   - Test & deploy
   - Measure conversion improvement
4. **Deliver Increment 3**: Add US3 Amenities
   - Test & deploy
5. **Deliver Increment 4**: Add US5 Gallery
   - Test & deploy
6. **Polish Phase**: Optimize, test, finalize all stories

**Timeline**: ~4 weeks (1 week per increment + 1 week polish)

---

## Task Checklist Quick Reference

### Must Complete Before User Stories
- [x] Phase 1: Setup (T001-T010)
- [x] Phase 2: Foundational (T011-T022)

### MVP (Phase 3 Only)
- [ ] Phase 3: US1 Hero (T023-T036)
- Test independently
- Deploy when ready

### Add After MVP (Any Order)
- [ ] Phase 4: US2 Overview (T037-T043)
- [ ] Phase 5: US3 Amenities (T044-T051)
- [ ] Phase 6: US4 CTA (T052-T061)
- [ ] Phase 7: US5 Gallery (T062-T072)

### Final Polish (After all desired user stories)
- [ ] Phase 8: Polish & Cross-Cutting (T073-T104)

---

## Notes & Best Practices

- **[P] = Parallelizable**: Different files, no dependencies → can assign to different developers
- **[Story] label**: Maps task to specific user story for traceability
- **TDD Recommended**: Write tests first, ensure they FAIL, then implement
- **Commit Strategy**: Commit after each task or logical group
- **Validation Points**: Test after each phase/story before moving forward
- **Avoid**: Vague task descriptions, same-file conflicts, cross-story dependencies that break independence
- **Test Framework**: Vitest (unit), Playwright (E2E), axe-core (accessibility)
- **Performance**: Monitor Lighthouse & Core Web Vitals continuously (Vercel Analytics)
- **Deploy Strategy**: Feature branch → Vercel preview → Code review → Merge to main
