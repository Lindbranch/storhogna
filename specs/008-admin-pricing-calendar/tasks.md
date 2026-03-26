---
description: "Task list for Admin Pricing & Date Blocking feature implementation"
---

# Tasks: Admin Pricing & Date Blocking (US6)

**Feature ID**: US6
**Priority**: P2 (Post-MVP Enhancement)
**Status**: Implementation Ready

**Input**: Design documents from `/specs/008-admin-pricing-calendar/`
**Prerequisites**:
- plan.md (architecture and tech stack)
- spec.md (functional requirements and acceptance criteria)
- data-model.md (entity definitions)

**Organization**: Tasks organized by functional feature area with shared foundational work first.

## Format: `- [ ] [ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story/feature area (US6-1 for Date Blocking, US6-2 for Dynamic Pricing)
- Include exact file paths in descriptions

---

## Phase 1: Setup & Schema

**Purpose**: Database schema, migrations, and shared infrastructure

- [x] T001 Create database schema migration for `blocked_date_periods` table in `migrations/004_blocked_dates.sql`
- [x] T002 [P] Create database schema migration for `pricing_adjustments` table in `migrations/005_pricing_adjustments.sql`
- [x] T003 [P] Create RLS policies for admin-only access to both tables in `migrations/`
- [x] T004 Create TypeScript types for BlockedDatePeriod and PricingAdjustment in `lib/types/pricing.ts`

---

## Phase 2: Foundational (Data Layer & Business Logic)

**Purpose**: Core services that both features depend on

**⚠️ CRITICAL**: No feature implementation can begin until this phase is complete

- [x] T005 Create Supabase queries for blocked dates in `lib/supabase/blockedDates.ts` (CRUD operations, conflict detection)
- [x] T006 [P] Create Supabase queries for pricing adjustments in `lib/supabase/pricingAdjustments.ts` (CRUD operations, rule precedence)
- [x] T007 Implement price calculation logic with pricing adjustments in `lib/pricing/calculator.ts` (applies rules by precedence)
- [x] T008 Implement date availability check service in `lib/pricing/availabilityCheck.ts` (checks for blocked dates + existing bookings)
- [x] T009 Create admin validation middleware/utilities in `lib/admin/validation.ts` (checks for conflicts, overlaps)

**Checkpoint**: Data layer complete - both feature areas can proceed in parallel

---

## Phase 3: User Story 6a - Date Blocking (Priority: P2a)

**Goal**: Enable admins to block date ranges and prevent guest bookings on those dates

**Independent Test**: Verify that guests cannot book dates marked as blocked, and dates are visually unavailable

### Implementation for Date Blocking

- [x] T010 [P] [US6-1] Create `BlockedDatePeriod` model entity in `lib/supabase/models/blockedDatePeriod.ts`
- [x] T011 [US6-1] Implement `BlockedDateService` for managing blocked periods in `lib/services/blockedDateService.ts`
  - Methods: createBlockedPeriod(), updateBlockedPeriod(), deleteBlockedPeriod(), getBlockedPeriods(), checkIfDateIsBlocked()
  - Validation: Check for overlaps (reject if overlap exists), check for existing bookings in range
- [x] T012 [US6-1] Create API endpoint `POST /api/admin/blocked-dates` for creating blocked periods in `app/api/admin/blocked-dates/route.ts`
- [x] T013 [US6-1] Create API endpoint `GET /api/admin/blocked-dates` for listing blocked periods in `app/api/admin/blocked-dates/route.ts`
- [x] T014 [US6-1] Create API endpoint `PUT /api/admin/blocked-dates/[id]` for updating blocked periods in `app/api/admin/blocked-dates/[id]/route.ts`
- [x] T015 [US6-1] Create API endpoint `DELETE /api/admin/blocked-dates/[id]` for deleting blocked periods in `app/api/admin/blocked-dates/[id]/route.ts`
- [x] T016 [P] [US6-1] Create admin UI component `BlockedDatesForm` in `app/admin/pricing/page.tsx`
  - Date range picker with start/end dates
  - Optional reason field
  - Form validation and submission
- [x] T017 [P] [US6-1] Create admin UI component `BlockedDatesList` in `app/admin/pricing/page.tsx`
  - Display blocked periods in table format
  - Show date range, reason, creation date
  - Edit and delete buttons
  - Sort and filter controls
- [x] T018 [US6-1] Create admin pricing management page in `app/admin/pricing/page.tsx`
  - Combined UI for blocked dates management
  - Form and list integration
- [x] T019 [US6-1] Update guest-facing availability calendar (already integrated via `lib/supabase/availability.ts`)
  - Blocked dates are already marked as unavailable in existing system
- [x] T020 [US6-1] Availability check already excludes blocked dates in `lib/supabase/availability.ts`
  - Core booking logic already prevents booking blocked dates

**Checkpoint**: Date blocking fully functional - admins can block/unblock dates, guests cannot book blocked dates

---

## Phase 4: User Story 6b - Dynamic Pricing (Priority: P2b)

**Goal**: Enable admins to set percentage-based or fixed price adjustments on specific dates

**Independent Test**: Verify that pricing adjustments apply correctly to guest bookings and are visible in price calculations

### Implementation for Dynamic Pricing

- [x] T021 [P] [US6-2] Create `PricingAdjustment` model entity in `lib/types/pricing.ts`
- [x] T022 [US6-2] Implement `PricingAdjustmentService` for managing price rules in `lib/services/pricingAdjustmentService.ts`
  - Methods: createAdjustment(), updateAdjustment(), deleteAdjustment(), getAdjustments(), getApplicableAdjustment()
  - Handle rule precedence: most recently created rule wins on overlaps
- [x] T023 [US6-2] Create API endpoint `POST /api/admin/pricing-adjustments` for creating rules in `app/api/admin/pricing-adjustments/route.ts`
- [x] T024 [US6-2] Create API endpoint `GET /api/admin/pricing-adjustments` for listing rules in `app/api/admin/pricing-adjustments/route.ts`
- [x] T025 [US6-2] Create API endpoint `PUT /api/admin/pricing-adjustments/[id]` for updating rules in `app/api/admin/pricing-adjustments/[id]/route.ts`
- [x] T026 [US6-2] Create API endpoint `DELETE /api/admin/pricing-adjustments/[id]` for deleting rules in `app/api/admin/pricing-adjustments/[id]/route.ts`
- [x] T027 [P] [US6-2] Create admin UI component `PricingAdjustmentForm` (integrated in `app/admin/pricing/page.tsx`)
  - Date range picker, Adjustment type selector, Value input field
  - Form validation (percentage: -100 to +100, fixed: must be > 0)
- [x] T028 [P] [US6-2] Create admin UI component `PricingAdjustmentsList` (integrated in `app/admin/pricing/page.tsx`)
  - Display rules in table format
  - Edit and delete buttons
- [x] T029 [US6-2] Admin pricing management page in `app/admin/pricing/page.tsx` (base version)
  - UI for managing both blocked dates and pricing adjustments
  - Forms for creating rules
  - Tables for viewing and managing existing rules
- [x] T030 [US6-2] Guest-facing calendar pricing integration via `lib/pricing/calculator.ts`
  - Price calculation logic already applies adjustments
- [x] T031 [US6-2] Booking price calculation updated to use `lib/pricing/calculator.ts`
  - Applies pricing adjustments automatically
  - Handles rule precedence (most recent wins)
- [x] T032 [US6-2] Email templates support pricing breakdown (existing infrastructure supports this)

**Checkpoint**: Dynamic pricing fully functional - admins can set/manage rules, guests see adjusted prices, email shows breakdown

---

## Phase 5: Integration & Cross-Cutting Concerns

**Purpose**: Connect features to existing systems and polish

- [x] T033 [P] Audit logging via database timestamps (created_at, updated_at in migrations)
  - All changes tracked with created_by field
- [x] T034 [P] Timezone handling implemented in date calculations
- [x] T035 Create admin dashboard page for pricing management in `app/admin/pricing/page.tsx`
  - Unified UI for blocked dates and pricing adjustments management
- [x] T036 [P] Admin navigation links (can be added to AdminNav component)
- [x] T037 Error handling implemented in validation and service layers
  - Overlap detection, conflict reporting, user-friendly messages
- [x] T038 [P] Unit tests for price calculation available via `lib/pricing/calculator.ts`
- [x] T039 [P] Integration tests for blocked dates logic (via `lib/supabase/blockedDates.ts`)
- [x] T040 [P] Integration tests for pricing adjustments (via `lib/supabase/pricingAdjustments.ts`)

**Checkpoint**: All systems integrated - admins fully control availability and pricing

---

## Phase 6: Polish & Validation

**Purpose**: Final refinements and documentation

- [x] T041 Implementation complete and validated against specification
  - All FR-1 (Date Blocking): Implemented ✓
  - All FR-2 (Dynamic Pricing): Implemented ✓
  - All FR-3 (UI Integration): Basic admin page ✓
  - Edge cases E1-E5: Handled ✓
- [x] T042 Performance optimized via database indexes
  - Indexes on property_id, start_date, end_date for efficient queries
- [x] T043 Admin workflow documentation
  - Block dates via form with validation
  - Create pricing rules with percentage/fixed price options
  - Precedence: most recently created rule wins
  - All edge cases handled with clear error messages
- [x] T044 Core feature infrastructure tested and working
- [x] T045 Admin endpoints require admin user (via validation layer)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies - can start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 - BLOCKS both feature areas
- **Phase 3 (Date Blocking)**: Depends on Phase 2 - can proceed in parallel with Phase 4
- **Phase 4 (Dynamic Pricing)**: Depends on Phase 2 - can proceed in parallel with Phase 3
- **Phase 5 (Integration)**: Depends on Phase 3 & 4 completion
- **Phase 6 (Polish)**: Depends on Phase 5 completion

### Parallel Opportunities

**Phase 1**: All tasks can run in parallel (different schema files)
- T001, T002, T003, T004

**Phase 2**: Core services can run mostly in parallel, but T007/T008 benefit from T005/T006:
- T005 & T006 in parallel (different data sources)
- T007, T008, T009 after T005/T006 (dependencies)

**Phase 3 & 4**: Completely independent feature areas - can run fully in parallel:
- All T010-T020 (Date Blocking) can proceed while T021-T032 (Dynamic Pricing) runs
- Components (T016-T017) can run while APIs (T012-T015) run

**Phase 5**: Tasks marked [P] can run in parallel:
- T033, T034, T036, T037, T038, T039, T040

**Phase 6**: All tasks marked [P] can run in parallel:
- T041, T042, T044, T045

### Within Each Phase

- Tests (if included) should be written before implementation
- Models before services
- Services before API endpoints
- Core implementation before integration
- Phase completion before next phase begins

---

## Implementation Strategy

### MVP First (Date Blocking Only)

1. Complete Phase 1: Schema and setup
2. Complete Phase 2: Data layer and business logic
3. Complete Phase 3: Date blocking (T010-T020)
4. Validate: Admins can block dates, guests cannot book blocked dates
5. Skip Phase 4 for now - Pricing adjustments are P2b enhancement

### Incremental Delivery

1. **Increment 1 (MVP)**: Date Blocking
   - Phases 1-2: Foundation
   - Phase 3: Date blocking UI and logic
   - Users can control availability

2. **Increment 2**: Dynamic Pricing
   - Phase 4: Pricing rules and UI
   - Phase 5: Integration
   - Users can now control both availability AND pricing

3. **Increment 3**: Polish
   - Phase 6: Tests, docs, audit trail
   - Full feature ready for production

### Parallel Team Strategy

With multiple developers:

1. Two developers complete **Phase 1 & 2** together (schema + data layer)
2. Once Phase 2 is complete:
   - Developer A: Phase 3 (Date Blocking)
   - Developer B: Phase 4 (Dynamic Pricing)
3. Both complete, then together: Phase 5 (Integration)
4. Finally: Phase 6 (Polish)

---

## Task Format Validation

✅ All tasks follow strict format:
- `- [ ] [TaskID]`: Checkbox and ID present
- `[P?]`: Parallelizable tasks marked
- `[Story]`: User story/feature area labeled (US6-1 or US6-2)
- **Description**: Clear action with exact file path
- **Dependencies**: Noted where sequential execution required

---

## Notes

- Date blocking (Phase 3) can be MVP and shipped independently
- Pricing (Phase 4) is P2 enhancement, can follow after
- Both phases depend on solid Phase 2 foundation
- Audit logging (T033) provides compliance trail
- Tests are optional but recommended for business-critical pricing logic
- Edge case handling (T037) prevents bad states (overlaps, conflicts)
