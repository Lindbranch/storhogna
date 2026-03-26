# Feature Specification: Booking Management System

**Feature Branch**: `002-booking-management`
**Created**: 2026-03-26
**Status**: Draft
**Input**: User description: "the booking part of the web app, guests should be able to book their stay. Me as admin should be able to accept/deny bookings, and also there should be a calendar that shows available dates"

## User Scenarios & Testing

### User Story 1 - Guest Views Availability Calendar (Priority: P1)

A potential guest navigates to the booking page and views a calendar showing which dates are available for booking.

**Why this priority**: Foundation for entire booking flow. Guest must see availability before making decision to book.

**Independent Test**: Can be fully tested by loading the booking page, verifying calendar displays available/unavailable dates, and confirming dates sync with admin-defined availability.

**Acceptance Scenarios**:

1. **Given** guest opens the booking page, **When** page loads, **Then** calendar displays current month with available dates highlighted green and unavailable dates grayed out
2. **Given** available dates exist, **When** guest hovers over a date, **Then** price and availability status appear in tooltip
3. **Given** guest navigates months, **When** clicking next/previous month, **Then** calendar updates and shows updated availability for the new month

---

### User Story 2 - Guest Selects Dates and Books Stay (Priority: P1)

Guest selects check-in and check-out dates, enters personal information, and submits a booking request.

**Why this priority**: Core conversion flow. Guest must be able to complete booking to generate revenue.

**Independent Test**: Can be fully tested by selecting dates, entering guest information, and verifying booking is created in admin dashboard with "pending" status.

**Acceptance Scenarios**:

1. **Given** guest has selected dates on the calendar, **When** guest clicks to proceed, **Then** form appears requesting guest name, email, phone, and number of guests
2. **Given** guest has entered all required information, **When** guest submits booking, **Then** confirmation email is sent and booking appears in admin dashboard as "pending"
3. **Given** guest attempts to book, **When** selected dates become unavailable before submission, **Then** error message appears and dates must be re-selected

---

### User Story 3 - Admin Views All Bookings (Priority: P1)

Admin can view a list/dashboard of all bookings (pending, accepted, denied) with filtering and search capabilities.

**Why this priority**: Critical for admin to manage business. Must see all booking requests to accept/deny them.

**Independent Test**: Can be fully tested by verifying admin dashboard displays all bookings, filtering works by status, and booking details are correct.

**Acceptance Scenarios**:

1. **Given** admin navigates to booking dashboard, **When** page loads, **Then** all bookings display in a table with columns: guest name, dates, status, action buttons
2. **Given** multiple bookings exist, **When** admin filters by status (pending/accepted/denied), **Then** only bookings with selected status display
3. **Given** bookings exist, **When** admin searches by guest name or email, **Then** matching bookings are highlighted/filtered

---

### User Story 4 - Admin Accepts Booking (Priority: P1)

Admin reviews a pending booking request and accepts it, confirming the dates and notifying the guest.

**Why this priority**: Monetization—admin must be able to accept bookings to confirm reservations and generate revenue.

**Independent Test**: Can be fully tested by accepting a pending booking and verifying: booking status changes to "accepted", guest receives confirmation email, calendar marks dates as booked.

**Acceptance Scenarios**:

1. **Given** admin views a pending booking, **When** admin clicks "Accept", **Then** status changes to "accepted" and confirmation email is sent to guest
2. **Given** booking is accepted, **When** dates are viewed in calendar, **Then** dates are marked as booked (no longer available for other guests)
3. **Given** admin accepts a booking, **When** admin views the booking details, **Then** all guest information and booking total price display

---

### User Story 5 - Admin Denies Booking (Priority: P1)

Admin reviews a pending booking request and denies it (e.g., due to conflict, special request, etc.), notifying the guest with reason.

**Why this priority**: Rejection workflow is essential for managing requests that don't meet criteria (conflicting bookings, special requests, etc.).

**Independent Test**: Can be fully tested by denying a pending booking and verifying: booking status changes to "denied", guest receives denial notification email, dates become available again.

**Acceptance Scenarios**:

1. **Given** admin views a pending booking, **When** admin clicks "Deny" and enters a reason, **Then** status changes to "denied" and notification email with reason is sent to guest
2. **Given** booking is denied, **When** dates are viewed in calendar, **Then** dates are available for other guests to book
3. **Given** multiple bookings exist for same dates, **When** admin denies one, **Then** other bookings remain unaffected

---

### User Story 6 - Admin Manages Calendar Availability (Priority: P2)

Admin can block dates on the calendar (e.g., for maintenance, private use) so guests cannot book those dates.

**Why this priority**: Important for flexibility—admin needs to prevent bookings during maintenance, owner use, or other conflicts. P2 because it's not required for initial MVP (all dates can be available initially).

**Independent Test**: Can be fully tested by blocking dates and verifying: blocked dates appear grayed out, new bookings cannot be made for blocked dates, existing bookings on those dates are handled appropriately.

**Acceptance Scenarios**:

1. **Given** admin is viewing the calendar, **When** admin selects a date range and marks as "blocked", **Then** those dates appear grayed out and cannot be booked by guests
2. **Given** dates are blocked, **When** guest attempts to book those dates, **Then** system prevents booking and shows message "dates unavailable"
3. **Given** blocked dates exist, **When** admin removes the block, **Then** dates become available for guests to book

---

### Edge Cases

- What happens if guest tries to book dates that become unavailable while they're filling out the form?
- What if admin accepts a booking for dates that another guest just booked simultaneously?
- How are cancellations handled? (Out of scope for MVP or requires admin to manually deny?)
- What if guest provides invalid email address? (Confirmation email would fail)
- How many guests can stay at once? (Assuming unlimited, but should be defined)

---

## Requirements

### Functional Requirements

- **FR-001**: Calendar MUST display available and unavailable dates for at least 12 months forward
- **FR-002**: Available dates MUST be highlighted distinctly (green or similar) from unavailable dates
- **FR-003**: Guest MUST be able to select check-in and check-out dates from calendar
- **FR-004**: System MUST calculate and display total booking price based on date range and nightly rate
- **FR-005**: Guest MUST enter name, email, phone, and number of guests before submitting booking
- **FR-006**: System MUST validate all required fields before allowing booking submission
- **FR-007**: Booking submission MUST create a "pending" booking record in the database
- **FR-008**: Confirmation email MUST be sent to guest immediately after booking submission with booking details and reference number
- **FR-009**: Admin dashboard MUST display all bookings (pending, accepted, denied) in a table format
- **FR-010**: Admin MUST be able to accept a pending booking with one click
- **FR-011**: Admin MUST be able to deny a pending booking and enter a denial reason
- **FR-012**: When booking is accepted, confirmation email MUST be sent to guest with booking confirmation
- **FR-013**: When booking is denied, notification email MUST be sent to guest with denial reason
- **FR-014**: When booking is accepted, those dates MUST be marked as unavailable in the calendar for other guests
- **FR-015**: Admin MUST be able to block date ranges on the calendar to prevent guest bookings
- **FR-016**: System MUST prevent overlapping bookings (two bookings cannot occupy same dates)
- **FR-017**: All guest personal information MUST be stored securely (encrypted, if sensitive data)
- **FR-018**: Admin dashboard MUST require authentication (admin login) to prevent unauthorized access

### Key Entities

- **Booking**: Represents a guest's booking request with attributes: guest name, email, phone, check-in date, check-out date, number of guests, status (pending/accepted/denied), created date, booking total
- **AvailabilityDate**: Represents a single date's availability with attributes: date, status (available/booked/blocked), associated booking (if booked)
- **BlockedDate**: Represents dates blocked by admin with attributes: start date, end date, reason
- **Guest**: Guest information (name, email, phone) associated with a booking
- **Admin**: User with permissions to accept/deny bookings and manage calendar

---

## Success Criteria

### Measurable Outcomes

- **SC-001**: Guest can complete booking in under 5 minutes (from landing on booking page to confirmation email)
- **SC-002**: All pending bookings appear in admin dashboard within 1 second of submission
- **SC-003**: Admin can accept/deny a booking in under 30 seconds (click button, submit)
- **SC-004**: Calendar displays up to 12 months of dates without significant lag (<1 second load time per month)
- **SC-005**: 99% of confirmation/notification emails are delivered successfully within 5 minutes
- **SC-006**: Zero overlapping bookings (system prevents double-booking of dates)
- **SC-007**: Admin must complete authentication before accessing booking dashboard (100% compliance)
- **SC-008**: Mobile-responsive design works on 375px (mobile) to 1024px+ (desktop) viewports
- **SC-009**: Guest confirmation includes unique booking reference number for tracking

---

## Assumptions

- **Single Property**: Booking system is designed for Storhogna House only (single property)
- **No Cancellations (MVP)**: Initial release does not support guest-initiated cancellations (admin must manually deny and contact guest)
- **No Guest Limit**: Assume unlimited guests can stay (no max occupancy constraint enforced)
- **Simple Pricing**: Nightly rate is fixed (no seasonal pricing, discounts, or fees in MVP)
- **Email Delivery**: Transactional email service (Resend) is already configured and working
- **Admin Authentication**: Assume admin login system is built separately or uses existing Supabase Auth
- **Manual Calendar Management**: Admin manually blocks dates (no automated maintenance windows)
- **No Payment Processing**: Booking requests don't require payment upfront (payment/deposit handling out of scope for MVP)
- **No Double-Booking Prevention UI**: System prevents double-booking in database validation, but UX might show "unavailable" rather than real-time conflicts
- **Timezone**: All dates are in the property's local timezone (Sweden)
- **Minimum Stay**: No minimum stay requirement enforced (guest can book 1 night)

---

## Questions for Clarification (Optional)

The following areas could be clarified to improve scope definition, but reasonable defaults are assumed for MVP:

1. **Cancellation Policy**: Should guests be able to cancel their own bookings, or only through admin?
   - *Default Assumption (MVP)*: Guests cannot cancel themselves. Admin must deny the booking to free up dates. Refunds handled separately.

2. **Deposit/Payment Upfront**: Should guests pay a deposit or full amount upfront, or pay on arrival?
   - *Default Assumption (MVP)*: No payment processing in MVP. Bookings are "requests" that admin accepts. Payment handled separately (manual, external system, or future phase).

3. **Admin Notifications**: Should admin receive email notifications when new bookings are submitted, or must they check dashboard?
   - *Default Assumption (MVP)*: Admin must check dashboard. Notification emails can be added in future iteration if needed.

