# Feature Specification: Admin Views Bookings (US3)

**Feature ID**: 005-booking-admin-dashboard
**Priority**: P1 (MVP)
**Status**: Ready for Implementation
**Related**: 004-booking-guest-form (depends on)

## Overview

Admin users can access `/admin/bookings` and see a dashboard with all bookings. They can filter by status (pending, accepted, denied), search by guest name or email, and view detailed information for each booking. This is the hub for managing all booking requests.

## Success Criteria

- Admin dashboard displays all bookings in a searchable, filterable table
- Filters by status: All, Pending, Accepted, Denied
- Search by guest name or email (case-insensitive)
- Table shows: guest name, email, check-in, check-out, status, total price, created date
- Click on a booking row to view full details
- Detail page shows all booking info plus action buttons (Accept/Deny)
- Pagination works for 50+ bookings (20 per page default)
- Mobile responsive: table collapses to card view on small screens
- Only authenticated admins can access (middleware protection)
- Real-time updates when bookings are accepted/denied by another admin

## User Scenarios

### Scenario 1: View Pending Bookings
**Given** admin is logged in and navigates to `/admin/bookings`
**When** the page loads
**Then** they see a table of all pending bookings sorted by most recent

### Scenario 2: Filter by Status
**Given** the admin dashboard is open
**When** they select "Pending" from the status filter
**Then** only pending bookings are displayed

### Scenario 3: Search by Name
**Given** the admin dashboard is open
**When** they type "john" in the search box
**Then** bookings with "john" in guest name or email are shown

### Scenario 4: View Booking Details
**Given** the booking table is displayed
**When** they click on a booking row
**Then** a detail page shows full booking info and action buttons

### Scenario 5: Pagination
**Given** there are 100 bookings
**When** they navigate to page 2
**Then** they see bookings 21-40

## Acceptance Criteria

- [ ] Dashboard page at `app/admin/bookings/page.tsx`
- [ ] BookingTable component shows: name, email, dates, status, price, actions
- [ ] BookingFilters component with: status dropdown, search input, date range picker
- [ ] GET `/api/bookings` returns paginated, filtered list
- [ ] Search is case-insensitive, matches name and email fields
- [ ] Status filter options: All, Pending, Accepted, Denied
- [ ] Table sorts by created_at DESC (newest first)
- [ ] Pagination: 20 items per page, shows total count
- [ ] Detail page at `app/admin/bookings/[id]/page.tsx`
- [ ] Detail page includes: booking ID, guest info, dates, status, notes
- [ ] Detail page has action buttons: Accept, Deny
- [ ] Mobile view: table converts to card layout on <768px screens
- [ ] Loading states for filter/search actions
- [ ] Middleware protects `/admin/*` routes - requires authenticated user
- [ ] Real-time updates via Supabase Realtime or 5-second poll

## Technical Considerations

- **Authentication**: Middleware checks `supabase.auth.getSession()`
- **Filtering**: GET `/api/bookings?status=pending&search=john&page=1&limit=20`
- **Database Query**: Admin client uses service_role key to bypass RLS
- **Components**:
  - `app/admin/bookings/page.tsx` - main dashboard
  - `app/admin/bookings/components/BookingTable.tsx` - table display
  - `app/admin/bookings/components/BookingFilters.tsx` - filter controls
  - `app/admin/bookings/[id]/page.tsx` - detail view
- **State**: Form state managed in components, real-time sync via hook
- **Loading**: Show skeleton loaders while fetching

## Dependencies

- **Must Complete First**: 004-booking-guest-form (bookings exist to view)
- **API Endpoint**: GET `/api/bookings` (from foundational setup)
- **Middleware**: `app/middleware.ts` protects admin routes
- **Real-Time**: Supabase channel subscription to bookings table changes

## Scope Boundaries

**Included**:
- Viewing all bookings
- Filtering and searching
- Pagination
- Detail view
- Real-time updates

**NOT Included**:
- Accepting/denying bookings (that's US4 and US5)
- Exporting booking data
- Analytics or reports
- Guest communication outside of system

## Edge Cases

1. **No Results**: Search returns 0 bookings → show "No bookings found" message
2. **Special Characters**: Search for "O'Brien" → matches correctly with apostrophe
3. **Very Long Names**: Display truncated with ellipsis on mobile
4. **Simultaneous Updates**: Another admin denies a booking while viewing it → refresh data
5. **Large Date Range**: Admin filters by 2-year date range → query still fast (<500ms)
6. **Unicode in Email**: Guest with unicode domain → displayed correctly
7. **Missing Email**: If email field is null → show placeholder or handle gracefully

## UI/UX Considerations

- Use consistent status badge colors: Pending (yellow), Accepted (green), Denied (red)
- Table headers are sortable (at minimum: date, status)
- Mobile: swipe to see action buttons or use menu
- Loading state: skeleton loaders, not spinners
- Search debounce: wait 300ms after typing before querying
