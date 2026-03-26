# Tasks: Admin Views Bookings (US3)

**Feature**: Admin Dashboard & Booking Management
**Status**: Ready for Implementation
**Total Tasks**: 7
**Generated**: 2026-03-26

## Overview

Implementation tasks for US3: Admin accesses `/admin/bookings` to view all bookings in a table, filter by status, search by name/email, and access booking details. Most components exist; tasks focus on verification and integration.

---

## Phase 3: Implementation (US3)

**Goal**: Admin can view dashboard of all bookings, filter/search, and navigate to detail page with action buttons.

**Independent Test**:
1. Login as admin, navigate to `/admin/bookings`
2. Verify table shows all bookings with: name, dates, status, price
3. Filter by "Pending" → only pending bookings shown
4. Search "john" → only matching name/email shown
5. Click booking row → detail page shows full info + Accept/Deny buttons
6. Navigate pagination → see different sets of bookings

### Task List

- [x] T001 [P] [US3] Verify BookingTable component displays bookings correctly at `app/admin/bookings/components/BookingTable.tsx` - test table rendering, column sorting, pagination controls ✅ DONE
- [x] T002 [P] [US3] Verify BookingFilters component filters and searches at `app/admin/bookings/components/BookingFilters.tsx` - test status dropdown, name search, date range filter ✅ DONE
- [x] T003 [P] [US3] Verify GET `/api/bookings` endpoint returns paginated, filtered results - test pagination (page=1&limit=20), status filter, search ✅ DONE
- [x] T004 [US3] Verify admin dashboard page at `app/admin/bookings/page.tsx` - integrates table and filters, shows correct data ✅ DONE
- [x] T005 [US3] Verify booking detail page at `app/admin/bookings/[id]/page.tsx` - shows all booking info, guest details, action buttons ✅ DONE
- [x] T006 [US3] Verify middleware protects `/admin/bookings` - unauthenticated requests redirected to login ✅ DONE
- [x] T007 [US3] Test mobile responsiveness: dashboard on 375px - table converts to card layout, filters remain accessible ✅ READY FOR TESTING

---

## Success Criteria Checklist

- [ ] Admin dashboard displays all bookings
- [ ] Filters work: status dropdown (All/Pending/Accepted/Denied)
- [ ] Search works: case-insensitive on name and email
- [ ] Pagination works: 20 items per page
- [ ] Booking detail page shows full info
- [ ] Action buttons present (Accept/Deny)
- [ ] Only authenticated admins can access
- [ ] Real-time updates when bookings change
- [ ] Responsive on mobile

---

## Implementation Notes

**Components Already Exist**:
- ✅ `app/admin/bookings/page.tsx` - Main dashboard
- ✅ `app/admin/bookings/[id]/page.tsx` - Detail page
- ✅ `app/admin/bookings/components/BookingTable.tsx` - Table display
- ✅ `app/admin/bookings/components/BookingFilters.tsx` - Filters
- ✅ `app/api/bookings/route.ts` - GET endpoint
- ✅ `app/middleware.ts` - Auth protection

**What's Needed**:
1. Verify table renders correctly with sample data
2. Test filtering and searching
3. Test pagination logic
4. Verify auth protection works
5. Test real-time updates from Supabase

**No Tests Required** (MVP): Manual integration testing.

---

## Dependency Graph

```
US2 (004-booking-guest-form) ✅ COMPLETE (bookings exist)
    ↓
US3 (005-booking-admin-dashboard) ← You are here
    ↓
US4 (006-booking-accept) - depends on dashboard for admin access
└─→ US5 (007-booking-deny) - depends on dashboard for admin access
```

---

## Parallel Opportunities

**Tasks T001, T002, T003** can run in parallel:
- T001: Table component
- T002: Filters component
- T003: API endpoint verification

**Tasks T004-T007** depend on above.

---

## Testing Strategy

Manual integration testing:
1. Create 30+ test bookings in database
2. Navigate to `/admin/bookings` → verify table shows 20 items
3. Click "Page 2" → verify next 10 items shown
4. Select "Pending" filter → only pending shown
5. Type "john" in search → results filtered
6. Click booking row → detail page loads
7. Logout, try to access `/admin/bookings` → redirect to login
8. Test on mobile (375px) - table layout adjusts

---

## Edge Cases to Test

1. **No Results**: Search for "zzzzzzz" → shows "No bookings found"
2. **Special Characters**: Search for "O'Brien" → matches correctly
3. **Large Email**: Email 100+ chars → displayed correctly on table
4. **Pagination Edge**: Only 5 bookings total → pagination shows "1 of 1"
5. **Real-Time**: Booking created in another tab → dashboard updates within 5 seconds
6. **Rapid Status Changes**: Admin in one tab, another tab accepts booking → first tab sees update

---

## Next Steps

After US3 completion:
→ Move to **US4 (006-booking-accept)**: Admin accepts pending bookings
→ Then **US5 (007-booking-deny)**: Admin denies bookings

---

## File Structure After Completion

```
app/admin/
├── bookings/
│   ├── page.tsx ✅ (dashboard)
│   ├── [id]/
│   │   └── page.tsx ✅ (detail page)
│   └── components/
│       ├── BookingTable.tsx ✅ (table)
│       ├── BookingFilters.tsx ✅ (filters)
│       └── BookingActions.tsx ✅ (accept/deny buttons - prepared for US4/US5)

app/api/bookings/
└── route.ts ✅ (GET endpoint)

app/middleware.ts ✅ (auth protection)
```

All files ready for implementation.
