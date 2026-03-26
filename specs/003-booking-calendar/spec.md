# Feature Specification: Guest Availability Calendar (US1)

**Feature ID**: 003-booking-calendar
**Priority**: P1 (MVP)
**Status**: Ready for Implementation
**Related**: 002-booking-management (foundational infrastructure)

## Overview

Guests can navigate to the `/booking` page and view a 12-month availability calendar showing which dates are available for booking. The calendar displays real-time availability updates and shows pricing information on hover.

## Success Criteria

- Calendar loads in <1 second without layout shift
- Displays 12 months of dates from today forward
- Available dates highlighted in green, unavailable in gray
- Month navigation works smoothly (next/prev buttons)
- Hovering over a date shows: date, nightly rate, and total cost for stay
- Real-time updates when bookings change (via Supabase Realtime or 5-second polling)
- Fully responsive on mobile (375px+), tablet (768px), desktop (1440px)
- No layout shift as availability data loads

## User Scenarios

### Scenario 1: Browse Calendar
**Given** a guest visits `/booking`
**When** the page loads
**Then** they see a calendar showing the next 12 months with available dates in green, unavailable in gray

### Scenario 2: Navigate Months
**Given** a guest is viewing the calendar
**When** they click the "Next" button
**Then** the calendar advances to the next month and shows availability for that month

### Scenario 3: Check Pricing
**Given** a guest is viewing the calendar
**When** they hover over an available date
**Then** they see a tooltip with: date, nightly rate (SEK), and total cost for 1 night

### Scenario 4: Real-Time Updates
**Given** another guest books dates while this guest is viewing the calendar
**When** the booking is confirmed
**Then** the calendar updates within 5 seconds to show those dates as unavailable

## Acceptance Criteria

- [ ] Calendar component at `app/(booking)/components/AvailabilityCalendar.tsx`
- [ ] Calendar displays exactly 12 months from today
- [ ] Available dates styled in green (#10b981 or similar)
- [ ] Unavailable dates styled in gray (#9ca3af or similar)
- [ ] Month navigation buttons work correctly
- [ ] Hovering shows: date name, nightly rate, total for 1 night
- [ ] Real-time sync hook (`useAvailabilitySync`) implemented
- [ ] Fallback polling if Realtime not connected
- [ ] Responsive design tested on 3 viewports: 375px, 768px, 1440px
- [ ] Mobile-friendly touch targets (min 44px height)
- [ ] No accessibility issues (keyboard navigation, screen readers)

## Technical Considerations

- **Availability Data Source**: Queried from `/api/availability` endpoint (from foundational setup)
- **Real-Time**: Supabase Realtime on bookings + blocked_dates tables, fallback polling every 5s
- **Pricing**: Fetched from Sanity as nightly rate
- **State Management**: React hooks (useState for month selection, useAvailabilitySync for real-time data)
- **Styling**: Tailwind CSS, mobile-first
- **Performance**: Memoize date cells to prevent unnecessary re-renders

## Dependencies

- **Must Complete First**: 002-booking-management (database, Supabase client, availability API)
- **API Endpoint**: GET `/api/availability?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD`
- **Data Model**: AvailabilityData type from lib/supabase/availability.ts

## Scope Boundaries

**Included**:
- Calendar display and navigation
- Real-time availability updates
- Pricing display on hover
- Mobile responsiveness

**NOT Included**:
- Date selection (that's US2)
- Booking form (that's US2)
- Admin calendar (that's US6)
- Payment integration

## Edge Cases

1. **Leap Years**: Calendar correctly handles February 29th
2. **Timezone Differences**: All dates in property's local timezone (handled server-side)
3. **Network Issues**: Calendar shows last-known state while offline; syncs when online
4. **Performance**: Calendar with 365+ dates must not block render
5. **Rapid Bookings**: If two guests book simultaneously, both see updated availability within 5 seconds
