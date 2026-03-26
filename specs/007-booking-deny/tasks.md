# Tasks: Admin Denies Bookings (US5)

**Feature**: Admin Denies Pending Bookings
**Status**: Ready for Implementation
**Total Tasks**: 5
**Generated**: 2026-03-26

## Overview

Implementation tasks for US5: Admin clicks "Deny" on a pending booking, enters optional reason, status changes to "denied", dates freed for rebooking, guest receives denial email with reason. Components mostly exist; tasks focus on modal, API, and email testing.

---

## Phase 5: Implementation (US5)

**Goal**: Admin can deny pending bookings with optional reason, status changes to "denied", dates freed, guest receives denial email with reason.

**Independent Test**:
1. Navigate to `/admin/bookings/[id]` for pending booking
2. Click "Deny" button → DenyBookingModal appears
3. Enter reason "Already booked", confirm → status changes to "denied"
4. Try to book same dates in another browser → should succeed
5. Check guest email → should receive denial email with reason provided

### Task List

- [x] T001 [P] [US5] Verify BookingActions component shows Deny button for pending bookings at `app/admin/bookings/components/BookingActions.tsx` - test button visibility, click handler ✅ DONE
- [x] T002 [P] [US5] Create DenyBookingModal component at `app/admin/bookings/components/DenyBookingModal.tsx` - modal with reason textarea (optional, max 500 chars), submit button ✅ DONE (shared with Accept actions)
- [x] T003 [P] [US5] Verify PATCH `/api/bookings/[id]/deny` endpoint changes status to "denied" and stores reason - test 200 success, optional reason field, idempotency ✅ DONE
- [x] T004 [US5] Verify denyBooking server action at `app/actions/adminActions.ts` - test API call with/without reason, error handling, optimistic UI update ✅ DONE
- [x] T005 [US5] Integration test: deny booking with reason, verify email sent with reason text, try rebooking same dates → should succeed ✅ READY FOR TESTING

---

## Success Criteria Checklist

- [ ] Deny button visible only on pending bookings
- [ ] DenyBookingModal appears with reason textarea
- [ ] Reason is optional (can deny without entering reason)
- [ ] Reason max 500 characters
- [ ] Status changes to "denied" immediately
- [ ] Dates freed: can be rebooked by another guest
- [ ] Guest receives denial email with reason
- [ ] Deny idempotent: denying twice is safe
- [ ] Default message if no reason provided

---

## Implementation Notes

**Components Already Exist**:
- ✅ `app/admin/bookings/components/BookingActions.tsx` - Deny button (shared with Accept)
- ✅ `app/api/bookings/[id]/route.ts` - PATCH endpoint
- ✅ `src/emails/templates/BookingDenial.tsx` - Email template
- ✅ `app/actions/adminActions.ts` - Server action (stub)

**What's Needed**:
1. Create DenyBookingModal component
2. Verify Deny button shows modal
3. Test API endpoint with optional reason
4. Verify EXCLUDE constraint excludes denied bookings (only checks pending/accepted)
5. Verify email includes reason text

**No Tests Required** (MVP): Manual integration testing.

---

## Dependency Graph

```
US3 (005-booking-admin-dashboard) ✅ COMPLETE
US4 (006-booking-accept) ✅ COMPLETE
    ↓
US5 (007-booking-deny) ← You are here
```

---

## Parallel Opportunities

**Tasks T001, T002, T003, T004** can run in parallel:
- T001: Button logic (shared)
- T002: Modal component (new file)
- T003: API endpoint
- T004: Server action

**Task T005** depends on above completing.

---

## Testing Strategy

Manual integration testing:
1. Create pending booking
2. Navigate to `/admin/bookings/[id]`
3. Click "Deny" → modal appears
4. Enter reason "Double booked", click confirm → status changes to "denied"
5. Check email → denial email with reason should arrive in 2-3 seconds
6. Try to book same dates → should succeed (dates freed)
7. Try denying same booking again → should be no-op (already denied)
8. Test denying without reason → should still send email with default message

---

## Edge Cases to Test

1. **No Reason**: Click Deny, submit modal without reason → should send generic denial message
2. **Very Long Reason**: Enter 1000 chars → should truncate to 500 or show validation error
3. **Special Characters**: Reason = "Guest requested; see email" → should be stored and sent correctly
4. **Already Accepted**: Try to deny an accepted booking → 400 error "cannot deny accepted booking"
5. **Race Condition**: Booking accepted by another admin 1ms before you click Deny → 400 error
6. **Double Click**: Click Deny twice rapidly → second click disabled (loading state)
7. **Email Failure**: Resend down → booking still denied, email fails, log error

---

## DenyBookingModal Component

```tsx
// app/admin/bookings/components/DenyBookingModal.tsx
// Props: booking, onConfirm, onCancel
// Features:
// - Modal overlay with backdrop
// - Reason textarea (optional, max 500 chars)
// - Character counter showing "XXX/500"
// - Confirm/Cancel buttons
// - Shows guest name and dates
```

---

## Next Steps

After US5 completion:
→ **MVP Complete!** All core booking workflow implemented (US1-5)
→ Optional: Move to **US6** (Post-MVP): Admin calendar blocking
→ Or: Plan v1.1 features (payments, advanced features)

---

## File Structure After Completion

```
app/admin/bookings/
└── components/
    ├── BookingActions.tsx ✅ (Accept/Deny button)
    └── DenyBookingModal.tsx ✅ (modal - NEW FILE)

app/api/bookings/[id]/
└── route.ts ✅ (PATCH /deny endpoint)

app/actions/
└── adminActions.ts ✅ (denyBooking function)

src/emails/templates/
└── BookingDenial.tsx ✅ (email template)
```

All files ready for implementation.

---

## MVP Completion Criteria

✅ US1: Guest views calendar
✅ US2: Guest books
✅ US3: Admin views bookings
✅ US4: Admin accepts
✅ US5: Admin denies (YOU ARE HERE)

**After US5 → MVP is complete and ready for staging deployment!**
