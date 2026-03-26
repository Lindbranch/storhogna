# Implementation Plan: Booking Management System

**Branch**: `002-booking-management` | **Date**: 2026-03-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-booking-management/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Build a complete guest booking system for Storhogna House allowing guests to view availability calendar, select dates, and submit booking requests. Admin dashboard enables acceptance/denial of pending bookings and calendar management (blocking dates). System integrates with Supabase for data persistence, Resend for transactional emails, and Sanity for pricing/configuration. Mobile-first responsive design with real-time availability sync.

## Technical Context

**Language/Version**: TypeScript with Node.js (Next.js 14+, React 18+)
**Primary Dependencies**: Next.js, React, Supabase, Resend, shadcn/ui, Tailwind CSS, Zod
**Storage**: PostgreSQL via Supabase
**Testing**: NEEDS CLARIFICATION (Jest vs Vitest)
**Target Platform**: Web (browser, desktop + mobile responsive)
**Project Type**: Full-stack web application
**Performance Goals**: Calendar loads in <1s, form submissions processed in <500ms, no layout shift
**Constraints**: Mobile-first design (375px+), Core Web Vitals optimization, real-time availability sync, offline graceful degradation
**Scale/Scope**: Single property (Storhogna), 12+ months availability calendar, unlimited concurrent bookings (subject to overlap prevention)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principles Verification

| Principle | Status | Notes |
|-----------|--------|-------|
| Photography-First Aesthetics | COMPLIANT | Booking page styling follows Scandinavian minimal design; calendar visual hierarchy respects imagery |
| Mobile-First Design | **REQUIRED** | Calendar must be thumb-friendly; form fields optimized for small screens; required interaction elements on mobile |
| Performance Above All | **CRITICAL** | Calendar rendering (12+ months) must not block paint; availability queries optimized; no loading spinners on initial load where possible |
| Content-Driven Architecture | COMPLIANT | Nightly rates, property info from Sanity; pricing queries flexible for future seasonal adjustments |
| Type Safety & Code Quality | COMPLIANT | All form inputs validated with Zod; TypeScript strict mode; server actions for booking mutations |

### Tech Stack Alignment

| Component | Specification | Status |
|-----------|---------------|--------|
| Framework | Next.js App Router + RSC | ✓ APPROVED |
| Styling | Tailwind + shadcn/ui | ✓ APPROVED |
| CMS | Sanity.io | ✓ APPROVED (pricing, property info) |
| Database | Supabase Postgres | ✓ APPROVED |
| Auth | Supabase Auth | ✓ APPROVED (admin dashboard) |
| Email | Resend | ✓ APPROVED |
| Payments | Stripe (SEK) | DEFERRED (MVP no payment, booking as request) |

**GATE RESULT**: PASS with one clarification needed (testing framework). Proceed to Phase 0 research.

## Project Structure

### Documentation (this feature)

```text
specs/002-booking-management/
├── spec.md                          # Feature specification
├── plan.md                          # This file (/speckit.plan command output) ✓
├── research.md                      # Phase 0 output (/speckit.plan command) ✓
├── data-model.md                    # Phase 1 output (/speckit.plan command) ✓
├── quickstart.md                    # Phase 1 output (/speckit.plan command) ✓
├── contracts/
│   └── api-contracts.md             # Phase 1 output (/speckit.plan command) ✓
└── tasks.md                         # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
app/
├── (booking)/
│   ├── page.tsx                      # Guest booking calendar & form
│   ├── success/page.tsx              # Booking confirmation page
│   └── components/
│       ├── AvailabilityCalendar.tsx
│       ├── BookingForm.tsx
│       └── PriceDisplay.tsx
│
├── admin/
│   ├── bookings/
│   │   ├── page.tsx                  # Admin booking dashboard
│   │   ├── [id]/page.tsx             # Booking detail view
│   │   └── components/
│   │       ├── BookingTable.tsx
│   │       ├── BookingFilters.tsx
│   │       └── BookingActions.tsx
│   │
│   └── calendar/
│       ├── page.tsx                  # Admin calendar management
│       └── components/
│           ├── AdminCalendar.tsx
│           └── BlockDateModal.tsx
│
├── api/
│   ├── bookings/
│   │   ├── route.ts                  # POST: Create booking, GET: List bookings (admin)
│   │   └── [id]/route.ts             # GET: Booking detail, PATCH: Accept/Deny
│   │
│   └── availability/
│       └── route.ts                  # GET: Calendar availability for date range
│
└── middleware.ts                     # Auth protection for /admin routes

lib/
├── supabase/
│   ├── client.ts                     # Supabase client initialization
│   ├── bookings.ts                   # Booking queries/mutations
│   └── availability.ts               # Availability queries
│
├── email/
│   ├── templates.ts                  # Email template functions
│   └── resend.ts                     # Resend service wrapper
│
├── validation/
│   └── bookingSchema.ts              # Zod schemas for booking form
│
└── utils/
    ├── dates.ts                      # Date range calculations
    └── pricing.ts                    # Price calculation logic

tests/
├── unit/
│   ├── utils.test.ts                 # Utility functions (dates, pricing)
│   └── validation.test.ts            # Zod schema validation
│
└── integration/
    ├── bookings.test.ts              # Booking API endpoints
    └── availability.test.ts          # Availability queries
```

**Structure Decision**: Single Next.js web application with co-located guest and admin features. API routes handle all data mutations; server actions for form submissions. Clear separation between guest-facing booking flow and admin dashboard components.

## Complexity Tracking

> No constitutional violations requiring justification.

| Area | Decision | Rationale |
|------|----------|-----------|
| Real-time sync | Polling with ISR revalidation | Simpler than WebSockets for MVP; Incremental Static Regeneration handles availability updates |
| Overlapping bookings | Database-level uniqueness constraint | Prevents race conditions; simpler than application-level locking |
| Email service | Resend templates via API | Aligns with existing email infrastructure; supports future template versioning |

