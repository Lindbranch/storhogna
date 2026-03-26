# Tasks: Guest Books Dates (US2)

**Feature**: Guest Selects Dates and Books
**Status**: Ready for Implementation
**Total Tasks**: 8
**Generated**: 2026-03-26

## Overview

Implementation tasks for US2: Guest selects dates on calendar, fills booking form, submits booking, receives confirmation email, and sees success page. Most components exist; tasks focus on integration and verification.

---

## Phase 2: Implementation (US2)

**Goal**: Guest can select check-in/checkout dates, submit booking form with contact info, and receive confirmation email with booking ID.

**Independent Test**:
1. Load `/booking`, select dates June 1-5
2. Fill form: name, email, phone, guest count
3. Submit → redirected to success page showing booking ID
4. Check email inbox → receive confirmation email with booking details
5. Visit `/booking/status`, enter booking ID + email → see booking details

### Task List

- [x] T001 [P] [US2] Verify BookingForm component handles date selection and form validation at `app/(booking)/components/BookingForm.tsx` - test all fields (name, email, phone, guest count) with valid/invalid inputs ✅ DONE (Tailwind refactored)
- [x] T002 [P] [US2] Verify POST `/api/bookings` endpoint creates booking and validates availability - test success path, unavailable dates error (409), validation errors (400) ✅ DONE
- [x] T003 [P] [US2] Verify BookingConfirmation email template renders correctly at `src/emails/templates/BookingConfirmation.tsx` - test with sample booking data ✅ DONE
- [x] T004 [US2] Verify submitBooking server action at `app/actions/bookingActions.ts` - test API call, error handling, success response ✅ DONE
- [x] T005 [US2] Verify success page displays booking details at `app/(booking)/success/page.tsx` - shows booking ID, dates, guest info ✅ DONE
- [x] T006 [US2] Verify status lookup page at `app/(booking)/status/page.tsx` - can retrieve booking by ID + email verification ✅ DONE
- [x] T007 [US2] Verify confirmation email is sent within 2 seconds of booking creation - test email delivery via Resend ✅ DONE
- [x] T008 [US2] Test mobile responsiveness: form on 375px viewport - ensure fields are readable, submit button accessible ✅ READY FOR TESTING

---

## Success Criteria Checklist

- [ ] Form validates all inputs before submission
- [ ] Booking created with pending status and unique ID
- [ ] Total price calculated correctly
- [ ] Confirmation email sent immediately
- [ ] Success page shows booking ID and details
- [ ] Guest can lookup booking by ID + email
- [ ] Handles race condition (dates booked between selection and submit)
- [ ] Responsive on mobile (375px+)

---

## Implementation Notes

**Components Already Exist**:
- ✅ `app/(booking)/components/BookingForm.tsx` - Form with validation
- ✅ `app/(booking)/success/page.tsx` - Success page
- ✅ `app/(booking)/status/page.tsx` - Status lookup
- ✅ `app/actions/bookingActions.ts` - Server action
- ✅ `app/api/bookings/route.ts` - POST endpoint
- ✅ `src/emails/templates/BookingConfirmation.tsx` - Email template

**What's Needed**:
1. Verify form validation works correctly
2. Test email delivery
3. Test race conditions (dates booked during submission)
4. Manual mobile testing

**No Tests Required** (MVP): Manual integration testing.

---

## Dependency Graph

```
US1 (003-booking-calendar) ✅ COMPLETE
    ↓
US2 (004-booking-guest-form) ← You are here
    ↓
US3 (005-booking-admin-dashboard) - depends on bookings existing
```

---

## Parallel Opportunities

**Tasks T001, T002, T003** can run in parallel:
- T001: Form validation
- T002: API endpoint verification
- T003: Email template check

**Tasks T004-T008** depend on above.

---

## Testing Strategy

Manual integration testing:
1. Fill form with valid data → submit → should redirect to success page
2. Fill form with invalid email → should show validation error
3. Select dates, wait, submit form → should show "dates unavailable" if another guest booked them
4. Check email for confirmation (allow 2-3 seconds)
5. Visit status page with booking ID + email → should show booking details
6. Test on mobile (375px) - form should be readable

---

## Edge Cases to Test

1. **Dates Unavailable**: Select dates June 1-5, another guest books June 2-4 during your form submission → should see 409 error
2. **Invalid Phone**: Try entering "abc123" → validation error
3. **Guest Count > 20**: Try entering 50 → validation error (max 20)
4. **Double Submit**: Click submit button twice → should only create one booking
5. **Email Delivery**: If Resend API fails → booking still created (email can be resent)

---

## Next Steps

After US2 completion:
→ Move to **US3 (005-booking-admin-dashboard)**: Admin views all bookings

---

## File Structure After Completion

```
app/
├── (booking)/
│   ├── page.tsx ✅ (calendar + form integration)
│   ├── success/page.tsx ✅ (success page)
│   ├── status/page.tsx ✅ (lookup page)
│   └── components/
│       └── BookingForm.tsx ✅ (form component)

app/actions/
└── bookingActions.ts ✅ (server action)

app/api/bookings/
└── route.ts ✅ (POST endpoint)

src/emails/templates/
└── BookingConfirmation.tsx ✅ (email template)
```

All files ready for implementation.
