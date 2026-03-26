# Feature Specification: Guest Books Dates (US2)

**Feature ID**: 004-booking-guest-form
**Priority**: P1 (MVP)
**Status**: Ready for Implementation
**Related**: 003-booking-calendar (depends on)

## Overview

After viewing the availability calendar, a guest can select check-in and check-out dates, enter their contact information (name, email, phone, number of guests), and submit a booking. They receive an email confirmation with booking reference number. A success page confirms the booking was received.

## Success Criteria

- Guest can select two dates on the calendar (check-in and check-out)
- Booking form appears with fields: name, email, phone, guest count
- Form validates all inputs before allowing submission
- Booking is created with "pending" status and booking ID assigned
- Confirmation email sent immediately with booking details and reference number
- Success page displays booking ID, dates, and guest information
- Guest can look up their booking by ID + email on a separate "status" page
- Booking persists to database (bookings table)
- If dates become unavailable (race condition), user sees error and can select new dates

## User Scenarios

### Scenario 1: Select Dates
**Given** a guest is viewing the calendar
**When** they click on a check-in date, then a check-out date
**Then** the form appears showing the selected date range and total cost

### Scenario 2: Fill Form
**Given** the booking form is displayed
**When** they enter: name, email, phone, guest count
**Then** all fields show as filled and ready to submit

### Scenario 3: Submit Booking
**Given** the form is complete and valid
**When** they click "Book Now"
**Then** the booking is created, and they see a success page with booking ID

### Scenario 4: Receive Confirmation
**Given** a booking was created
**When** 2 seconds pass
**Then** the guest receives an email with booking details and booking ID

### Scenario 5: Check Booking Status
**Given** a guest knows their booking ID
**When** they visit `/booking/status` and enter their ID + email
**Then** they see their booking details and current status

## Acceptance Criteria

- [ ] Booking form component at `app/(booking)/components/BookingForm.tsx`
- [ ] Date selection UI shows selected check-in and check-out dates
- [ ] Form fields: guest_name, guest_email, phone, num_guests (required)
- [ ] Form validation with error messages for invalid inputs
- [ ] Phone format validation (Swedish format or international)
- [ ] Guest count 1-20
- [ ] Email validation (valid format)
- [ ] Form submission calls POST `/api/bookings` via server action
- [ ] Booking created with status='pending' and unique booking_id
- [ ] Total price calculated and stored
- [ ] Confirmation email sent within 2 seconds
- [ ] Success page at `app/(booking)/success/page.tsx`
- [ ] Success page shows: booking ID, check-in, check-out, guest count, total
- [ ] Guest lookup page at `app/(booking)/status/page.tsx`
- [ ] Lookup validates email matches booking email
- [ ] Error handling: dates unavailable → show error, prompt to re-select
- [ ] Responsive form on mobile (375px+)

## Technical Considerations

- **Validation**: Zod schema (bookingSchema) validates all inputs
- **Booking Creation**: POST `/api/bookings` creates record and validates availability
- **Price Calculation**: Nightly rate × number of nights (checked out - checked in)
- **Email**: BookingConfirmation template sent via Resend
- **Race Condition**: If dates booked by another user between selection and submission, return 409 with "UNAVAILABLE_DATES"
- **Success Page**: Redirect to `/booking/success?id={booking_id}`
- **State Management**: Form state in component, server action handles submission

## Dependencies

- **Must Complete First**: 003-booking-calendar (date selection UI), 002-booking-management (API routes, email)
- **API Endpoint**: POST `/api/bookings` (from foundational setup)
- **Email Template**: BookingConfirmation from src/emails/templates/
- **Validation**: bookingSchema from lib/validation/bookingSchema.ts

## Scope Boundaries

**Included**:
- Date selection interface
- Guest information form
- Booking creation and confirmation email
- Success page with booking details
- Booking status lookup page

**NOT Included**:
- Payment processing (booking is a request, not a charge)
- Admin approval flow (that's US4)
- Cancellation by guest (MVP admin-only)
- Multiple bookings per guest

## Edge Cases

1. **Dates Become Unavailable**: Between form load and submission, another guest books those dates → 409 error
2. **Double Submission**: Guest clicks "Book" twice rapidly → idempotent API prevents duplicates
3. **Email Delivery**: If email fails, booking still created; guest can resend from status page
4. **Timezone Edge Case**: Guest checks out same date as check-in (0 nights) → validation error
5. **Very Large Guest Count**: Guest enters 100 people → form validation caps at 20
6. **Invalid Phone**: Guest enters letters or special chars → validation error with hint

## Form Validation Rules

- **guest_name**: Required, 2-100 characters, no special characters
- **guest_email**: Required, valid email format, must match confirmation email
- **phone**: Required, valid Swedish format (+46 or 0) or international
- **num_guests**: Required, integer 1-20
- **check_in_date**: Must be in future, no more than 365 days out
- **check_out_date**: Must be after check_in_date, at least 1 day stay
