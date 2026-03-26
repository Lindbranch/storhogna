# Feature Specification: Admin Accepts Bookings (US4)

**Feature ID**: 006-booking-accept
**Priority**: P1 (MVP)
**Status**: Ready for Implementation
**Related**: 005-booking-admin-dashboard (depends on)

## Overview

From the booking detail page, an admin can click "Accept" to approve a pending booking. The booking status changes to "accepted" and the dates are now locked (no other bookings can use those dates). The guest receives an acceptance email with check-in instructions and confirmation.

## Success Criteria

- Accept button visible on pending bookings only
- Clicking Accept changes status to "accepted" immediately (optimistic update)
- Dates are locked: database EXCLUDE constraint prevents overlapping bookings
- Guest receives acceptance email within 2 seconds
- Email includes: booking ID, dates, check-in instructions, guest count, total
- Error handling: if dates were just booked by another guest, show friendly error
- Accept action is idempotent: clicking twice doesn't create issues
- Confirmation modal before accepting to prevent accidental approvals

## User Scenarios

### Scenario 1: Accept Pending Booking
**Given** admin views a pending booking detail page
**When** they click the "Accept" button and confirm
**Then** the status changes to "accepted" and the guest receives an email

### Scenario 2: Race Condition Handled
**Given** another admin accepted the same booking 1 second ago
**When** this admin clicks Accept
**Then** they see an error: "Booking already processed by another admin"

### Scenario 3: Dates Now Locked
**Given** a booking is accepted with dates June 1-5
**When** a guest tries to book June 2-4
**Then** they see "Dates unavailable" error

### Scenario 4: Confirmation Email
**Given** a booking was accepted
**When** the guest checks their email
**Then** they see acceptance email with check-in info and booking ID

## Acceptance Criteria

- [ ] BookingActions component at `app/admin/bookings/components/BookingActions.tsx`
- [ ] Accept button visible when booking status = "pending"
- [ ] Clicking Accept shows confirmation modal
- [ ] Modal asks: "Accept this booking for [guest_name] [dates]?"
- [ ] PATCH `/api/bookings/[id]/accept` endpoint updates status
- [ ] Booking status updated to "accepted" in database
- [ ] EXCLUDE constraint validates no overlapping accepted/pending bookings
- [ ] BookingAcceptance email template sent via Resend
- [ ] Email includes check-in date, guest count, reference number, support contact
- [ ] UI updates optimistically while API call in progress
- [ ] Error handling: display 409 conflict if dates became unavailable
- [ ] Error handling: display 400 if booking not in pending status
- [ ] Accept action idempotent: accepting twice is safe
- [ ] Loading state shown on button during submission
- [ ] Success toast notification shown after accepting

## Technical Considerations

- **Idempotency**: Use booking ID as idempotency key; if already accepted, return success
- **Race Condition**: EXCLUDE constraint prevents conflicting bookings at DB level
- **Error Handling**:
  - 409 Conflict: dates no longer available (caught by EXCLUDE constraint)
  - 400 Bad Request: booking not in pending status
  - 401 Unauthorized: user not authenticated admin
- **Email**: BookingAcceptance template with guest name, dates, check-in instructions
- **Optimistic Update**: UI shows status="accepted" immediately, rollback on error
- **Modal**: Confirm action before submitting to prevent accidents

## Dependencies

- **Must Complete First**: 005-booking-admin-dashboard (booking detail page)
- **API Endpoint**: PATCH `/api/bookings/[id]/accept` (from foundational setup)
- **Email Template**: BookingAcceptance from src/emails/templates/
- **Server Action**: acceptBooking in app/actions/adminActions.ts
- **Database**: Bookings table with EXCLUDE constraint for overlaps

## Scope Boundaries

**Included**:
- Accept action with confirmation
- Status update to "accepted"
- Email notification to guest
- Error handling for race conditions
- Optimistic UI update

**NOT Included**:
- Scheduling check-in reminders
- Payment processing
- Admin notification to owner
- Modification of accepted bookings

## Edge Cases

1. **Double-Click Protection**: User clicks Accept twice → second click is no-op
2. **Network Latency**: Accept button disabled during submission
3. **EXCLUDE Constraint Violation**: Another admin just accepted overlapping dates → 409 error with helpful message
4. **Booking Already Denied**: Try to accept a denied booking → 400 error "Cannot accept denied booking"
5. **Email Delivery Failure**: If Resend API is down, booking still accepted; log error, alert admin
6. **Very Long Email**: Guest has 200-char email → handled correctly in email template

## UI/UX Considerations

- Accept button: green, clearly visible
- Confirmation modal: shows guest name, dates, total price
- Loading state: button shows spinner, disabled
- Success: green toast "Booking accepted"
- Error: red toast with specific error message (e.g., "Dates were just booked by another guest")
- Dates in email: human-readable format (e.g., "Thursday, June 1, 2026")
