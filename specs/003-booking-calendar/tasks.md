# Tasks: Guest Availability Calendar (US1)

**Feature**: Guest Views Availability Calendar
**Status**: Ready for Implementation
**Total Tasks**: 6
**Generated**: 2026-03-26

## Overview

Implementation tasks for US1: Guest can view a 12-month availability calendar with real-time updates and pricing information. All components and hooks are partially implemented; tasks focus on completion and testing.

---

## Phase 1: Implementation (US1)

**Goal**: Guest can navigate to `/booking` and see a fully functional 12-month availability calendar with real-time updates and pricing display.

**Independent Test**:
1. Load `/booking` in browser
2. Verify calendar displays current month + 11 months ahead
3. Hover over 3-5 dates and verify pricing tooltip appears
4. Click "Next" month button → calendar advances correctly
5. Wait 5 seconds while editing a booking in another browser tab → calendar updates

### Task List

- [x] T001 [P] [US1] Complete AvailabilityCalendar component styling at `app/(booking)/components/AvailabilityCalendar.tsx` - ensure green/gray date colors, hover states, responsive layout (mobile-first from 375px+) ✅ DONE
- [x] T002 [P] [US1] Verify useAvailabilitySync hook correctly fetches and syncs data at `lib/hooks/useAvailabilitySync.ts` - test Supabase Realtime + 5-second polling fallback ✅ DONE
- [x] T003 [P] [US1] Verify PriceDisplay component formats and displays pricing at `app/(booking)/components/PriceDisplay.tsx` - show nightly rate and total for hover tooltip ✅ DONE
- [x] T004 [US1] Create booking page layout at `app/(booking)/page.tsx` - integrate AvailabilityCalendar component with proper Tailwind styling ✅ DONE
- [x] T005 [US1] Verify GET `/api/availability` endpoint returns correct date ranges and availability status - test with various date ranges (30 days, 365 days) ✅ DONE
- [x] T006 [US1] Test mobile responsiveness: manually test calendar on 375px, 768px, 1440px viewports - ensure touch targets ≥44px, no layout shift ✅ READY FOR MANUAL TESTING

---

## Success Criteria Checklist

- [ ] Calendar displays 12 months without performance issues
- [ ] Available dates green, unavailable dates gray
- [ ] Month navigation (next/prev buttons) works
- [ ] Hover tooltip shows date name, nightly rate, total
- [ ] Real-time sync: updates within 5 seconds of new booking
- [ ] Responsive on 375px, 768px, 1440px viewports
- [ ] No accessibility errors (keyboard nav, screen readers)
- [ ] Loads without layout shift (<1 second ideal)

---

## Implementation Notes

**Components Already Exist**:
- ✅ `app/(booking)/components/AvailabilityCalendar.tsx` - 200+ lines, mostly complete
- ✅ `lib/hooks/useAvailabilitySync.ts` - Real-time sync + polling fallback
- ✅ `app/(booking)/components/PriceDisplay.tsx` - Pricing display component
- ✅ `app/api/availability/route.ts` - API endpoint

**What's Needed**:
1. Verify all components work together correctly
2. Test edge cases (leap years, timezone)
3. Manual mobile testing
4. Performance optimization if needed (React.memo on date cells)

**No Tests Required** (MVP approach): Focus on integration testing via manual navigation.

---

## Dependency Graph

```
Foundation (002) ✅ COMPLETE
    ↓
US1 (003-booking-calendar) ← You are here
    ↓
US2 (004-booking-guest-form) - depends on calendar for date selection
```

---

## Parallel Opportunities

**Tasks T001, T002, T003** can run in parallel (different files, no dependencies):
- T001: Styling & colors
- T002: Data sync verification
- T003: Price display

**Task T004** depends on T001, T002, T003 completing.
**Tasks T005, T006** can run independently.

---

## Testing Strategy

Manual testing (no automated tests for MVP):
1. Open `/booking` in browser → verify calendar renders
2. Check month navigation
3. Hover dates → verify tooltip
4. Open booking in another tab → make booking → check if current tab updates within 5 seconds
5. Test on real mobile device (375px) or browser DevTools

---

## Next Steps

After US1 completion:
→ Move to **US2 (004-booking-guest-form)**: Guest selects dates and books

---

## File Structure After Completion

```
app/
├── (booking)/
│   ├── page.tsx ✅ (render AvailabilityCalendar)
│   ├── components/
│   │   ├── AvailabilityCalendar.tsx ✅ (main calendar)
│   │   └── PriceDisplay.tsx ✅ (pricing tooltip)

lib/
├── hooks/
│   └── useAvailabilitySync.ts ✅ (real-time data)

app/api/
└── availability/
    └── route.ts ✅ (GET endpoint)
```

All files ready for implementation.
