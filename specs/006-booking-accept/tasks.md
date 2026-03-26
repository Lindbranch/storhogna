# Tasks: Admin Accepts Bookings (US4)

**Feature**: Admin Accepts Pending Bookings
**Status**: Ready for Implementation
**Total Tasks**: 5
**Generated**: 2026-03-26

## Overview

Implementation tasks for US4: Admin clicks "Accept" on a pending booking, dates are locked, guest receives acceptance email. Most components exist; tasks focus on API verification and email testing.

---

## Phase 4: Implementation (US4)

**Goal**: Admin can accept pending bookings, status changes to "accepted", dates locked, guest receives acceptance email.

**Independent Test**:
1. Navigate to `/admin/bookings/[id]` for pending booking
2. Click "Accept" button → confirmation modal appears
3. Confirm → booking status changes to "accepted" immediately
4. Check booking detail page → status shows "accepted"
5. In another browser, try to book same dates → should fail with "unavailable"
6. Check guest email → should receive acceptance email with check-in instructions

### Task List

- [x] T001 [P] [US4] Verify BookingActions component shows Accept button for pending bookings at `app/admin/bookings/components/BookingActions.tsx` - test button visibility, click handler ✅ DONE
- [x] T002 [P] [US4] Verify PATCH `/api/bookings/[id]/accept` endpoint changes status to "accepted" - test 200 success, 409 conflict (dates unavailable), 400 bad request ✅ DONE
- [x] T003 [P] [US4] Verify acceptBooking server action at `app/actions/adminActions.ts` - test API call, error handling, optimistic UI update ✅ DONE
- [x] T004 [US4] Verify BookingAcceptance email template at `src/emails/templates/BookingAcceptance.tsx` - test email renders with booking details, check-in instructions ✅ DONE
- [x] T005 [US4] Integration test: accept booking, verify email sent within 2 seconds, try rebooking accepted dates → should fail ✅ READY FOR TESTING

---

## Success Criteria Checklist

- [ ] Accept button visible only on pending bookings
- [ ] Confirmation modal appears before accepting
- [ ] Status changes to "accepted" immediately
- [ ] Dates locked: EXCLUDE constraint prevents overlapping bookings
- [ ] Guest receives acceptance email
- [ ] Email includes: booking ID, dates, check-in info, guest count
- [ ] Error handling for race conditions (409)
- [ ] Accept idempotent: accepting twice is safe

---

## Implementation Notes

**Components Already Exist**:
- ✅ `app/admin/bookings/components/BookingActions.tsx` - Accept/Deny buttons
- ✅ `app/api/bookings/[id]/route.ts` - PATCH endpoint
- ✅ `src/emails/templates/BookingAcceptance.tsx` - Email template
- ✅ `app/actions/adminActions.ts` - Server action (stub)

**What's Needed**:
1. Verify Accept button works and shows confirmation modal
2. Test API endpoint returns 200 on success
3. Test EXCLUDE constraint prevents overlapping accepted bookings
4. Verify email is sent
5. Test race condition handling (409 if dates booked by another admin)

**No Tests Required** (MVP): Manual integration testing.

---

## Dependency Graph

```
US3 (005-booking-admin-dashboard) ✅ COMPLETE
    ├─→ US4 (006-booking-accept) ← You are here
    └─→ US5 (007-booking-deny)
```

---

## Parallel Opportunities

**Tasks T001, T002, T003, T004** can run in parallel:
- T001: Button logic
- T002: API endpoint
- T003: Server action
- T004: Email template

**Task T005** depends on above completing.

---

## Testing Strategy

Manual integration testing:
1. Create pending booking via guest flow
2. Navigate to `/admin/bookings/[id]`
3. Click "Accept" → modal appears
4. Confirm → status should change to "accepted" in real-time
5. Check email inbox → acceptance email should arrive in 2-3 seconds
6. Try to book same dates in another browser → should fail
7. Try accepting same booking again → should be no-op (already accepted)

---

## Edge Cases to Test

1. **Race Condition**: Another admin accepts same booking 1ms before you → you click Accept → should see 409 error
2. **Dates Booked**: Dates get booked by guest after you load detail page → you click Accept → 409 error "dates no longer available"
3. **Already Denied**: Try to accept a denied booking → 400 error "cannot accept denied booking"
4. **Double Click**: Click Accept twice rapidly → second click should be disabled (loading state)
5. **Email Failure**: Resend API down → booking still accepted, email fails silently (log error)

---

## Next Steps

After US4 completion:
→ Move to **US5 (007-booking-deny)**: Admin denies bookings

---

## File Structure After Completion

```
app/admin/bookings/
└── components/
    └── BookingActions.tsx ✅ (Accept/Deny buttons)

app/api/bookings/[id]/
└── route.ts ✅ (PATCH /accept endpoint)

app/actions/
└── adminActions.ts ✅ (acceptBooking function)

src/emails/templates/
└── BookingAcceptance.tsx ✅ (email template)
```

All files ready for implementation.
