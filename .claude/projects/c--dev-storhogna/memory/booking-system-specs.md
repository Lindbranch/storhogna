---
name: Booking System Spec Organization
description: Split booking management into separate per-user-story specs for MVP execution
type: project
---

## Booking System MVP Structure

The booking management feature has been reorganized into focused, per-user-story specs to reduce cognitive load and enable parallel implementation.

**Shared Foundation** (002-booking-management):
- Database schema (bookings, blocked_dates tables)
- Supabase client setup (anon + service_role)
- API routes: GET /api/bookings, POST /api/bookings, PATCH /api/bookings/[id], GET /api/availability
- Middleware: Auth protection for /admin routes
- Email service (Resend integration)
- Validation schemas (Zod)

**User Story Specs** (each is independent after foundation):
- **003-booking-calendar** (US1): Guest views 12-month availability calendar with real-time updates
- **004-booking-guest-form** (US2): Guest selects dates and submits booking form, receives confirmation email
- **005-booking-admin-dashboard** (US3): Admin views all bookings, filters by status, searches by name/email
- **006-booking-accept** (US4): Admin accepts pending bookings, guest gets acceptance email
- **007-booking-deny** (US5): Admin denies bookings with optional reason, guest gets denial email

**Deferred** (Post-MVP):
- **008-booking-admin-calendar** (US6): Admin blocks dates for maintenance

## Why:
- Foundation is complex (DB, APIs, email, auth) but shared across all UIs
- Once foundation works, each US is implementable independently
- Easier to test, review, and merge smaller focused PRs
- Team can work on different USs in parallel
- Each spec fits in one PR

## Testing Strategy (MVP):
- Focus on integration tests: happy path + error cases
- No exhaustive unit tests
- Manual mobile testing (375px, 768px, 1440px) before each release
- E2E: Guest books → Admin accepts → Email sent

## Constitution Updated:
- Added "MVP Scope & Feature Prioritization" section
- Clarified testing strategy (integration > unit, focus on workflows)
- Deferred: payments, admin notifications, calendar blocking
