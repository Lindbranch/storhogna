# Feature Specification: Admin Denies Bookings (US5)

**Feature ID**: 007-booking-deny
**Priority**: P1 (MVP)
**Status**: Ready for Implementation
**Related**: 005-booking-admin-dashboard (depends on)

## Overview

From the booking detail page, an admin can click "Deny" to reject a pending booking. A modal appears asking for a reason (optional). The booking status changes to "denied" and dates are freed for other guests. The guest receives a denial email with the provided reason and a link to book again.

## Success Criteria

- Deny button visible on pending bookings only
- Clicking Deny opens a modal with reason textarea
- Admin can optionally provide a reason (e.g., "Already booked by another guest")
- Deny action is idempotent
- Booking status changes to "denied" immediately
- Dates become available again for new bookings
- Guest receives denial email with reason and link to rebook
- Reason stored in database for admin reference
- Confirmation before denying to prevent accidents

## User Scenarios

### Scenario 1: Deny with Reason
**Given** admin views a pending booking detail page
**When** they click Deny, enter "Maintenance scheduled", and confirm
**Then** the booking is denied and guest receives email with that reason

### Scenario 2: Deny without Reason
**Given** admin wants to deny a booking quickly
**When** they click Deny and submit the modal without entering a reason
**Then** the booking is denied and guest receives generic denial email

### Scenario 3: Dates Become Available
**Given** a booking was denied for June 1-5
**When** another guest tries to book June 2-4
**Then** the dates are available and booking succeeds

### Scenario 4: Cannot Rebook Same Dates Immediately
**Given** a guest is denied a booking
**When** they immediately try to rebook the same dates
**Then** another guest can book those dates first

## Acceptance Criteria

- [ ] Deny button visible when booking status = "pending"
- [ ] Clicking Deny shows DenyBookingModal component
- [ ] Modal has textarea for denial reason (optional, max 500 chars)
- [ ] PATCH `/api/bookings/[id]/deny` endpoint with optional reason
- [ ] Booking status updated to "denied" in database
- [ ] Reason stored in booking_notes or similar field
- [ ] BookingDenial email template sent via Resend
- [ ] Email includes reason, guest name, dates, and link to rebook
- [ ] UI updates optimistically while API call in progress
- [ ] Loading state shown on button during submission
- [ ] Success toast notification shown after denying
- [ ] Deny action idempotent: denying twice is safe
- [ ] Dates freed: EXCLUDE constraint only checks pending/accepted, not denied
- [ ] Error handling for auth/validation failures

## Technical Considerations

- **Reason Field**: Optional, max 500 characters, stored in booking_notes or new denial_reason column
- **Idempotency**: If booking already denied, return success
- **Date Availability**: EXCLUDE constraint uses `WHERE (status IN ('accepted', 'pending'))` — denied bookings don't block dates
- **Email**: BookingDenial template with reason, dates, link to `/booking`
- **Optimistic Update**: UI shows status="denied" immediately
- **Modal Component**: Separate DenyBookingModal.tsx for reusability

## Dependencies

- **Must Complete First**: 005-booking-admin-dashboard (booking detail page)
- **API Endpoint**: PATCH `/api/bookings/[id]/deny` (from foundational setup)
- **Email Template**: BookingDenial from src/emails/templates/
- **Server Action**: denyBooking in app/actions/adminActions.ts
- **Database**: Bookings table with reason/notes field

## Scope Boundaries

**Included**:
- Deny action with optional reason
- Status update to "denied"
- Email notification with reason
- Date release (freed for rebook)
- Confirmation modal

**NOT Included**:
- Automatic rebooking offers
- Refund processing
- Admin notification to owner
- Reason templates/presets (can add later)

## Edge Cases

1. **Very Long Reason**: Admin enters 1000 chars → truncate to 500 or show validation error
2. **Special Characters in Reason**: Admin enters emoji or Unicode → handled in email template
3. **Double-Click Protection**: User clicks Deny twice → second click is no-op
4. **Booking Already Accepted**: Try to deny an accepted booking → 400 error "Cannot deny accepted booking"
5. **Email Delivery Failure**: If Resend down, booking still denied; log error, alert admin
6. **Rapid Deny-and-Rebook**: Guest denied for June 1-5, another guest books June 2-4 → second guest succeeds
7. **No Reason Provided**: Admin leaves textarea empty → default message sent to guest

## UI/UX Considerations

- Deny button: red or warning color
- Confirmation modal: shows guest name, dates, and "Are you sure?" message
- Reason textarea: placeholder "Optional: let the guest know why (e.g., double-booked, maintenance)"
- Loading state: button shows spinner, disabled
- Success: green toast "Booking denied"
- Error: red toast with specific error message
- Email preview: admin sees preview of denial email before confirming
- Reason character counter: shows "350/500 chars"
