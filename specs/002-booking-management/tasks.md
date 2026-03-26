# Phase 2: Implementation Tasks - Booking Management System

**Status**: Ready for implementation | **Total Tasks**: 54 | **Generated**: 2026-03-26

---

## Overview

This document contains actionable implementation tasks for the Booking Management System feature. Tasks are organized by user story in priority order, with dependencies clearly marked. Each task includes the exact file path to maintain focus and prevent context-switching.

**Task Counts by User Story**:
- Setup & Infrastructure: 8 tasks
- Foundational: 7 tasks
- US1 (Guest Views Calendar): 5 tasks
- US2 (Guest Books): 8 tasks
- US3 (Admin Views Bookings): 6 tasks
- US4 (Admin Accepts): 5 tasks
- US5 (Admin Denies): 5 tasks
- US6 (Admin Manages Calendar): 4 tasks
- Polish & Testing: 6 tasks

**MVP Scope Recommendation**: Complete Phase 1 + Phase 2 + User Stories 1-5 (P1 features). User Story 6 can ship in next iteration.

---

## Phase 1: Setup & Infrastructure

### Database & Environment

- [ ] T001 Create Supabase database migration file at `migrations/001-create-booking-system.sql` with bookings and blocked_dates tables, EXCLUDE constraints, and indexes
- [ ] T002 Execute database migration in Supabase console to create tables and enable RLS
- [ ] T003 Configure environment variables in `.env.local` for Supabase URL, anon key, service role key, Resend API key, and app URL
- [ ] T004 [P] Create Supabase client initialization at `lib/supabase/client.ts` with both anon and admin clients

### Validation & Email

- [ ] T005 [P] Create Zod validation schema at `lib/validation/bookingSchema.ts` for booking form inputs with all constraints (email, dates, guest count, phone format)
- [ ] T006 [P] Create React Email base layout component at `src/emails/layouts/BaseLayout.tsx` with Storhogna branding, footer, and consistent styling
- [ ] T007 [P] Create Resend email service wrapper at `lib/email/resend.ts` with functions for sending confirmation, denial, and reminder emails
- [ ] T008 Create email action wrapper at `app/actions/emailActions.ts` with server actions for sending each email type

---

## Phase 2: Foundational (Blocking Prerequisites)

### API Foundation

- [ ] T009 Create API route handler structure at `app/api/bookings/route.ts` with POST (create) and GET (admin list) endpoints
- [ ] T010 Create API route handler at `app/api/bookings/[id]/route.ts` for booking detail (GET) and admin actions (PATCH accept/deny)
- [ ] T011 Create public API route at `app/api/availability/route.ts` for calendar availability queries
- [ ] T012 Create API route at `app/api/admin/blocked-dates/route.ts` for blocking/unblocking date ranges

### Database Access Layer

- [ ] T013 [P] Create Supabase bookings queries at `lib/supabase/bookings.ts` with functions: createBooking, updateBookingStatus, listBookings, getBookingById, checkAvailability
- [ ] T014 [P] Create Supabase availability queries at `lib/supabase/availability.ts` with functions: getAvailableDates, getBlockedDates, checkDateRange
- [ ] T015 Create authentication middleware at `app/middleware.ts` to protect /admin routes with Supabase auth and admin role check

---

## Phase 3: User Story 1 - Guest Views Availability Calendar (P1)

**Goal**: Guest can navigate to booking page and see a calendar with available/unavailable dates for 12 months.

**Independent Test**: Load `/booking`, verify calendar displays current + next 11 months, dates are color-coded (green=available, gray=unavailable), month navigation works, price tooltip appears on hover.

### Frontend Components

- [ ] T016 [P] [US1] Create AvailabilityCalendar component at `app/(booking)/components/AvailabilityCalendar.tsx` with month navigation, date grid, color coding, hover tooltips, and Supabase Realtime sync hook
- [ ] T017 [P] [US1] Create useAvailabilitySync React hook at `lib/hooks/useAvailabilitySync.ts` for real-time availability updates via Supabase with fallback polling every 5 seconds
- [ ] T018 [P] [US1] Create PriceDisplay component at `app/(booking)/components/PriceDisplay.tsx` to show nightly rate and total price based on selected dates

### Pages & Styling

- [ ] T019 [US1] Create booking page layout at `app/(booking)/page.tsx` that renders AvailabilityCalendar with Tailwind styling (mobile-first, responsive from 375px+)
- [ ] T020 [US1] Implement GET `/api/availability` endpoint in `app/api/availability/route.ts` to return available/blocked dates for requested date range

---

## Phase 4: User Story 2 - Guest Selects Dates and Books (P1)

**Goal**: Guest can select check-in/out dates, enter personal info, submit booking, and receive confirmation email.

**Independent Test**: Select dates on calendar, fill booking form, submit, verify: booking appears in admin dashboard as "pending", guest receives confirmation email with booking ID.

### Form & Submission

- [ ] T021 [P] [US2] Create BookingForm component at `app/(booking)/components/BookingForm.tsx` with name, email, phone, guest count inputs, date selectors, validation feedback, and submit button
- [ ] T022 [US2] Implement POST `/api/bookings` endpoint in `app/api/bookings/route.ts` that: validates input with Zod, checks availability, creates booking with "pending" status, sends confirmation email
- [ ] T023 [US2] Create server action at `app/actions/bookingActions.ts` for form submission with error handling and availability check before API call
- [ ] T024 [P] [US2] Create React Email BookingConfirmation template at `src/emails/templates/BookingConfirmation.tsx` with booking details, reference number, and "View Booking" CTA

### Success Page

- [ ] T025 [US2] Create success page at `app/(booking)/success/page.tsx` that displays booking confirmation with reference number, dates, and guest information
- [ ] T026 [US2] Add error handling in booking form to catch "UNAVAILABLE_DATES" errors and prompt user to re-select dates
- [ ] T027 [P] [US2] Create guest booking lookup at `app/(booking)/status/page.tsx` allowing guests to retrieve booking details by ID + email verification
- [ ] T028 [US2] Implement GET `/api/bookings/[id]?email={email}` endpoint for guest booking lookup with email verification

---

## Phase 5: User Story 3 - Admin Views All Bookings (P1)

**Goal**: Admin can see a dashboard of all bookings with filtering by status and search by guest name/email.

**Independent Test**: Navigate to `/admin/bookings`, verify all bookings display in table, filter by "pending" shows only pending, search "john" filters results.

### Admin Dashboard

- [ ] T029 [P] [US3] Create admin booking dashboard page at `app/admin/bookings/page.tsx` with BookingTable component and BookingFilters component
- [ ] T030 [P] [US3] Create BookingTable component at `app/admin/bookings/components/BookingTable.tsx` showing: guest name, dates, status, total price, action buttons (accept/deny)
- [ ] T031 [P] [US3] Create BookingFilters component at `app/admin/bookings/components/BookingFilters.tsx` with: status dropdown (all/pending/accepted/denied), search by name/email, date range filter
- [ ] T032 [US3] Implement GET `/api/bookings` endpoint in `app/api/bookings/route.ts` to return paginated, filtered, searchable booking list for admin (requires auth)
- [ ] T033 [US3] Add pagination controls to BookingTable (page number, items per page, total count)
- [ ] T034 [P] [US3] Create booking detail page at `app/admin/bookings/[id]/page.tsx` showing full booking info, guest details, and action buttons

---

## Phase 6: User Story 4 - Admin Accepts Booking (P1)

**Goal**: Admin can accept pending bookings, which locks dates and sends guest confirmation email.

**Independent Test**: Click "Accept" on pending booking, verify: status changes to "accepted" in UI, guest receives confirmation email, calendar marks dates as booked.

### Accept Functionality

- [ ] T035 [P] [US4] Create BookingActions component at `app/admin/bookings/components/BookingActions.tsx` with "Accept" and "Deny" buttons with loading states
- [ ] T036 [US4] Implement PATCH `/api/bookings/[id]/accept` endpoint that: updates status to "accepted", checks EXCLUDE constraint doesn't fail, sends confirmation email
- [ ] T037 [US4] Create server action at `app/actions/adminActions.ts` with acceptBooking function that calls API and updates UI optimistically
- [ ] T038 [P] [US4] Create React Email BookingAcceptance template at `src/emails/templates/BookingAcceptance.tsx` with confirmation details and check-in instructions
- [ ] T039 [US4] Handle 409 CONFLICT error when accepting (dates became unavailable) and show user-friendly error message

---

## Phase 7: User Story 5 - Admin Denies Booking (P1)

**Goal**: Admin can deny pending bookings, which frees dates and sends guest denial email with reason.

**Independent Test**: Click "Deny" on pending booking, enter reason, verify: status changes to "denied", guest receives denial email with reason, dates available for new bookings.

### Deny Functionality

- [ ] T040 [US5] Create DenyBookingModal component at `app/admin/bookings/components/DenyBookingModal.tsx` with reason textarea and submit button
- [ ] T041 [US5] Implement PATCH `/api/bookings/[id]/deny` endpoint that: accepts reason, updates status to "denied", sends denial email
- [ ] T042 [US5] Create denyBooking server action at `app/actions/adminActions.ts` that calls API and handles errors
- [ ] T043 [P] [US5] Create React Email BookingDenial template at `src/emails/templates/BookingDenial.tsx` with denial reason and link to rebook
- [ ] T044 [US5] Verify that denied bookings no longer block dates (EXCLUDE constraint only checks "accepted" and "pending")

---

## Phase 8: User Story 6 - Admin Manages Calendar Availability (P2)

**Goal**: Admin can block date ranges to prevent guest bookings during maintenance or personal use.

**Independent Test**: Block 2026-07-01 to 2026-07-10, verify: blocked dates appear grayed in calendar, guest cannot book those dates.

### Calendar Management

- [ ] T045 [P] [US6] Create admin calendar page at `app/admin/calendar/page.tsx` with AdminCalendar component showing accepted bookings and blocked dates overlay
- [ ] T046 [P] [US6] Create AdminCalendar component at `app/admin/calendar/components/AdminCalendar.tsx` with click-to-block date range selection and BlockDateModal
- [ ] T047 [US6] Implement POST `/api/admin/blocked-dates` endpoint that: validates date range, checks for overlapping blocks, creates blocked_dates record
- [ ] T048 [US6] Create blockDates server action at `app/actions/adminActions.ts` with date range selection and error handling for overlapping blocks

---

## Phase 9: Polish, Testing & Optimization

### Testing

- [ ] T049 Create integration tests at `tests/integration/bookings.test.ts` for booking creation, acceptance, denial with Vitest
- [ ] T050 Create unit tests at `tests/unit/bookingSchema.test.ts` for Zod validation schemas
- [ ] T051 Create component tests at `tests/components/AvailabilityCalendar.test.tsx` for calendar rendering and date selection
- [ ] T052 Create API route tests at `tests/api/availability.test.ts` for availability endpoint with different date ranges

### Performance & Polish

- [ ] T053 [P] Implement Core Web Vitals monitoring: LCP (<2.5s), FID (<100ms), CLS (<0.1) on all booking pages
- [ ] T054 [P] Optimize calendar rendering: use React.memo on date cells, virtualization for large date ranges if needed
- [ ] T055 [P] Add error boundaries at `app/(booking)/error.tsx` and `app/admin/error.tsx` for graceful error handling
- [ ] T056 Test mobile responsiveness on iPhone SE (375px), iPad (768px), desktop (1440px) viewports

### Documentation & Deployment

- [ ] T057 Update README with booking system setup instructions and deployment checklist
- [ ] T058 Create Supabase RLS policies at `migrations/002-enable-rls-policies.sql` for guest and admin access control

---

## Dependencies & Execution Plan

### Dependency Graph

```
Phase 1 (Setup)
    ↓
Phase 2 (Foundational)
    ├─→ Phase 3 (US1: Calendar)
    │     ├─→ Phase 4 (US2: Booking)
    │     │     └─→ Phase 5 (US3: Admin List)
    │     │           ├─→ Phase 6 (US4: Accept)
    │     │           └─→ Phase 7 (US5: Deny)
    │     └─→ Phase 8 (US6: Block Dates)
    └─→ Phase 9 (Polish)
```

### Parallel Execution Within Phases

**Phase 1** (can run in parallel):
- T001-T004 (Database & Supabase)
- T005-T008 (Validation & Email)

**Phase 2** (can run in parallel):
- T009-T012 (API routes)
- T013-T015 (Database layer)

**Phase 3** (can run in parallel):
- T016-T018 (Components & hooks)
- T019-T020 (Pages & API)

**Phase 4** (can run in parallel):
- T021-T023 (Form & submission)
- T024-T028 (Success page & lookup)

**Phase 5** (can run in parallel):
- T029-T034 (Dashboard components)

**Phase 9** (can run in parallel):
- T049-T052 (Different test files)
- T053-T056 (Optimization tasks)

### MVP Scope (First Release)

**Recommended MVP**: Tasks T001-T044 (all Phase 1-5 + US4-5)

This delivers:
- ✅ Guest can view calendar and book
- ✅ Guest receives confirmation emails
- ✅ Admin can view all bookings
- ✅ Admin can accept/deny bookings
- ✅ Guests receive acceptance/denial emails
- ⏸️ Calendar blocking (US6) → v1.1

**Nice-to-have for MVP but can ship later**:
- T049-T058: Tests and optimizations (can ship in patch)

---

## Task Execution Tips

1. **Database first**: Complete T001-T004 before any other tasks depend on them
2. **Parallel components**: Frontend components (T016-T018, T021, etc.) can be built in parallel with API routes
3. **Email templates**: Build all email templates early (T006-T008) and test with Resend preview
4. **Testing**: Write tests during implementation (T049-T052) or add in final polish phase
5. **Mobile-first**: Test each component on mobile (375px) before considering desktop done

---

## Success Criteria Per User Story

### US1: Guest Views Calendar
- [ ] Calendar displays 12 months without lag
- [ ] Available dates highlighted green, unavailable gray
- [ ] Month navigation works (next/prev buttons)
- [ ] Hover tooltip shows date and nightly rate
- [ ] Real-time updates when bookings change
- [ ] Responsive on 375px+ viewports

### US2: Guest Books
- [ ] Form appears after selecting dates
- [ ] All fields validated before submission
- [ ] "Dates no longer available" error handled
- [ ] Confirmation email sent immediately
- [ ] Success page shows booking ID and details
- [ ] Guest lookup page works with email verification

### US3: Admin Views
- [ ] Table shows all bookings with guest name, dates, status
- [ ] Filter by status (pending/accepted/denied) works
- [ ] Search by name or email filters results
- [ ] Pagination works for 50+ bookings
- [ ] Booking detail page shows all info

### US4: Accept Booking
- [ ] Accept button appears on pending bookings
- [ ] Status changes to "accepted" immediately
- [ ] Confirmation email sent with details
- [ ] Calendar shows dates as booked
- [ ] Error handling for race conditions (dates accepted by another admin)

### US5: Deny Booking
- [ ] Deny button with reason modal appears
- [ ] Status changes to "denied" immediately
- [ ] Denial email sent with reason
- [ ] Dates become available again for new bookings
- [ ] Dates not double-blocked by other pending bookings

### US6: Block Dates
- [ ] Admin can select date range on calendar
- [ ] Block created and visible on calendar
- [ ] Guests cannot book blocked dates
- [ ] Admin can unblock dates
- [ ] Overlapping blocks prevented with error message

---

## File Structure Checklist

By end of implementation, verify these files exist:

```
✅ app/
  ✅ (booking)/
    ✅ page.tsx
    ✅ success/page.tsx
    ✅ status/page.tsx
    ✅ components/
      ✅ AvailabilityCalendar.tsx
      ✅ BookingForm.tsx
      ✅ PriceDisplay.tsx
  ✅ admin/
    ✅ bookings/
      ✅ page.tsx
      ✅ [id]/page.tsx
      ✅ components/
        ✅ BookingTable.tsx
        ✅ BookingFilters.tsx
        ✅ BookingActions.tsx
    ✅ calendar/
      ✅ page.tsx
      ✅ components/
        ✅ AdminCalendar.tsx
        ✅ BlockDateModal.tsx
  ✅ api/
    ✅ bookings/route.ts
    ✅ bookings/[id]/route.ts
    ✅ availability/route.ts
    ✅ admin/blocked-dates/route.ts
  ✅ actions/
    ✅ emailActions.ts
    ✅ bookingActions.ts
    ✅ adminActions.ts
  ✅ middleware.ts

✅ lib/
  ✅ supabase/
    ✅ client.ts
    ✅ bookings.ts
    ✅ availability.ts
  ✅ email/
    ✅ resend.ts
  ✅ validation/
    ✅ bookingSchema.ts
  ✅ hooks/
    ✅ useAvailabilitySync.ts

✅ src/emails/
  ✅ layouts/
    ✅ BaseLayout.tsx
  ✅ templates/
    ✅ BookingConfirmation.tsx
    ✅ BookingDenial.tsx
    ✅ BookingAcceptance.tsx

✅ migrations/
  ✅ 001-create-booking-system.sql
  ✅ 002-enable-rls-policies.sql

✅ tests/
  ✅ unit/
    ✅ bookingSchema.test.ts
  ✅ integration/
    ✅ bookings.test.ts
  ✅ components/
    ✅ AvailabilityCalendar.test.tsx
  ✅ api/
    ✅ availability.test.ts
```

---

## Estimated Effort

| Phase | Tasks | Est. Hours | Notes |
|-------|-------|-----------|-------|
| 1: Setup | 8 | 4 | Database + env setup |
| 2: Foundation | 7 | 6 | API routes + auth |
| 3: US1 Calendar | 5 | 8 | Complex real-time sync |
| 4: US2 Booking | 8 | 10 | Form + email pipeline |
| 5: US3 Admin List | 6 | 6 | Dashboard + filtering |
| 6: US4 Accept | 5 | 4 | Simple action |
| 7: US5 Deny | 5 | 4 | Similar to accept |
| 8: US6 Block | 4 | 4 | Calendar UI |
| 9: Polish | 10 | 6 | Tests + optimization |
| **Total** | **58** | **52** | ~2 weeks, 1 dev |

---
