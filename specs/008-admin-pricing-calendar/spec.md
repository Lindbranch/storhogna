# Specification: Admin Pricing & Date Blocking

**Feature Name**: Admin Pricing & Date Blocking
**Feature ID**: US6
**Priority**: P2 (Post-MVP Enhancement)
**Status**: Specification Phase
**Last Updated**: 2026-03-26

---

## Overview

Property administrators need the ability to control both availability and pricing on a per-date basis. This feature enables admins to:
1. **Block dates** - Prevent guests from booking specific dates (maintenance, private use, etc.)
2. **Set dynamic pricing** - Apply percentage-based discounts/surcharges on specific nights (5%, 10%, 20%)

This gives property owners fine-grained control over inventory and revenue management.

---

## User Value Proposition

**As an admin**, I want to:
- Block out dates when the property is unavailable (maintenance, cleaning, private events)
- Adjust pricing for specific dates or periods (seasonal pricing, discounts, surge pricing)
- Manage both features from a centralized admin calendar interface

**Business Value**:
- Maximize revenue through dynamic pricing
- Prevent double-bookings and conflicts
- Reduce manual coordination and errors

---

## Functional Requirements

### 1. Date Blocking

**FR-1.1**: Admin can select a date range and mark it as "blocked" (unavailable for booking)
- Blocked dates appear distinctly on the guest-facing calendar
- Guests cannot select blocked dates for check-in or check-out
- Admin can provide a reason for blocking (optional, for internal notes)

**FR-1.2**: Admin can view all blocked date periods
- Displays as a list with date ranges, reasons, and creation date
- Can sort by date range or creation date
- Can search/filter by reason

**FR-1.3**: Admin can unblock dates
- Can remove a blocked period entirely
- Can edit a blocked period to change dates or reason
- Cannot unblock a date if a conflicting booking exists

### 2. Dynamic Pricing

**FR-2.1**: Admin can set price adjustments on specific dates
- Select a date or date range
- Choose an adjustment type: **Fixed Price** or **Percentage Discount/Surcharge**
- For percentage: enter value (5%, 10%, 20%, or any custom %)
- Adjustments can be positive (surcharge) or negative (discount)

**FR-2.2**: Pricing hierarchy and precedence
- If multiple pricing rules overlap, the most specific (single day) takes precedence
- Price adjustments display on both admin calendar and guest-facing calendar
- Shows original price + adjusted price to admin

**FR-2.3**: Admin can view and manage all pricing rules
- List view of all active price adjustments
- Shows: date range, adjustment type, percentage/amount, and affected nights
- Can sort by date, adjustment type, or impact
- Can bulk-edit or bulk-delete pricing rules

**FR-2.4**: Price calculations
- System automatically calculates guest's total price based on selected dates
- Guest sees breakdown: nightly rate × nights + adjustments = total
- Adjustments apply correctly when spanning multiple rate types

### 3. User Interface Integration

**FR-3.1**: Admin Calendar View
- Visual calendar showing:
  - Blocked date periods (distinct color, e.g., red/gray)
  - Date ranges with price adjustments (color-coded by adjustment type)
  - Existing bookings (for reference)
- Click on date to view or edit blocking/pricing rules
- Ability to bulk-select date ranges for quick blocking/pricing

**FR-3.2**: Modal/Form for Date Management
- Form to create/edit blocked date periods
- Form to create/edit pricing adjustments
- Clear labeling and validation of inputs
- Confirmation before applying changes

---

## User Scenarios

### Scenario 1: Blocking Maintenance Period
**Goal**: Admin blocks dates for annual maintenance
**Flow**:
1. Admin opens admin calendar
2. Selects date range (e.g., Sept 1-15)
3. Clicks "Block Dates"
4. Enters reason: "Annual maintenance"
5. Confirms
6. Dates now show as blocked on guest calendar

**Verification**: Guest tries to book overlapping dates → gets "dates unavailable" message

---

### Scenario 2: Seasonal Price Increase
**Goal**: Admin increases prices for peak season (summer)
**Flow**:
1. Admin opens admin calendar
2. Selects date range (e.g., June 1 - Aug 31)
3. Clicks "Set Pricing"
4. Chooses "Percentage Increase"
5. Enters: +20%
6. Confirms
7. Guest sees increased price when selecting those dates

**Verification**: Guest books summer dates → total price reflects 20% increase

---

### Scenario 3: Weekend Surcharge with Weekday Discount
**Goal**: Admin sets +15% on weekends, -10% on weekdays
**Flow**:
1. Admin creates recurring weekly pricing rules:
   - Fridays & Saturdays: +15%
   - Mondays-Thursdays: -10%
2. Guest books mixed weekday/weekend stay
3. System calculates prices correctly per night

**Verification**: Booking spanning Wed-Sun shows correct per-night breakdown

---

## Success Criteria

### Functional Success

- **SC-1**: Admin can block a single date or date range in <30 seconds
- **SC-2**: Blocked dates prevent guest booking attempts (guests see "unavailable")
- **SC-3**: Admin can set percentage pricing adjustments (5%, 10%, 20%, custom) in <30 seconds
- **SC-4**: Guest-facing calendar shows blocked dates and pricing clearly
- **SC-5**: Total booking price auto-calculates correctly with adjustments
- **SC-6**: Admin can view/edit all blocked dates and pricing rules in centralized interface

### User Experience

- **SC-7**: Admin calendar interface is intuitive (no training required)
- **SC-8**: Price adjustment logic is transparent (admin sees calculation breakdown)
- **SC-9**: Bulk operations work (selecting multiple dates, applying rules at once)

### Data Integrity

- **SC-10**: System prevents conflicting rules (e.g., blocking and pricing same date requires clear precedence)
- **SC-11**: Changes propagate to guest-facing interface instantly
- **SC-12**: Audit trail shows who created/edited blocking/pricing rules and when

---

## Key Entities

### BlockedDatePeriod
- `id`: UUID (primary key)
- `start_date`: DATE
- `end_date`: DATE
- `reason`: VARCHAR (optional)
- `created_by`: VARCHAR (admin user ID)
- `created_at`: TIMESTAMP
- `updated_at`: TIMESTAMP

### PricingAdjustment
- `id`: UUID (primary key)
- `start_date`: DATE
- `end_date`: DATE
- `adjustment_type`: ENUM ('percentage', 'fixed_price')
- `adjustment_value`: DECIMAL (for percentage: -100 to +100; for fixed: actual price in SEK)
- `applied_nights`: INT (calculated field: count of nights this adjustment affects)
- `created_by`: VARCHAR (admin user ID)
- `created_at`: TIMESTAMP
- `updated_at`: TIMESTAMP

---

## Acceptance Scenarios & Edge Cases

### Edge Case 1: Overlapping Blocked Dates
**Scenario**: Admin tries to block Sept 1-10, then Sept 5-15
**Expected Behavior**:
- System rejects the second block with clear error message: "Date range overlaps with existing blocked period (Sept 1-10). Please modify your selection."
- Admin must adjust their requested dates or delete the existing block first
- Prevents accidental duplicate/overlapping blocks and confusion

### Edge Case 2: Blocked Date with Existing Booking
**Scenario**: Guest has confirmed booking Sept 1-5, admin tries to block Sept 1-10
**Expected Behavior**:
- System prevents blocking and shows error: "Cannot block Sept 1-10: Existing bookings conflict (Booking #12345 Sept 1-5, Booking #12346 Sept 3-7). Please cancel bookings first."
- Admin must manually cancel conflicting bookings before blocking dates
- Prevents accidental guest disruptions and ensures admin intent is clear

### Edge Case 3: Conflicting Pricing Rules
**Scenario**: Admin sets +20% for June 1-30 at 9:00am AND +10% for June 15-20 at 10:00am
**Expected Behavior**:
- Most recently created rule takes precedence (June 15-20 shows +10% because it was created later)
- June 1-14 shows +20%; June 15-20 shows +10%; June 21-30 shows +20%
- System displays rule creation timestamps in list view for clarity
- Allows admins to override pricing with newer rules without manual deletion

### Edge Case 4: Negative Pricing (Free/Discounted Nights)
**Scenario**: Admin sets -100% (free night) or -50% (half price)
**Expected Behavior**:
- System allows negative adjustments down to 0 SEK/night (no negative prices to guest)
- Shows "Free night" or discount prominently

### Edge Case 5: Pricing on Blocked Dates
**Scenario**: Date is both blocked AND has pricing rule
**Expected Behavior**: Blocked dates cannot be booked, so pricing rule is irrelevant (but can coexist without conflict)

---

## Assumptions

1. **Authentication**: Admin is already authenticated (auth system exists via other specs)
2. **Base Pricing**: A default nightly rate exists (currently 1200 SEK, set in existing system)
3. **Calendar Display**: Guest calendar already exists (from US1); pricing display reuses existing calendar
4. **No Recurring Rules**: Initial implementation handles individual date ranges, not recurring patterns (e.g., "every weekend")
5. **Currency**: All prices in SEK; no multi-currency support
6. **Timezone**: All dates in property's local timezone (no timezone conversion)
7. **Refund Policy**: Blocked dates don't automatically refund existing bookings; admin must handle manually
8. **Audit**: Basic audit trail required (who/when); not real-time change tracking

---

## Out of Scope (Not Included)

- Multi-property management (assumes single property)
- Recurring pricing rules ("every weekend")
- Dynamic pricing based on demand/occupancy algorithms
- Email notifications to guests when prices change
- Bulk import/export of blocking/pricing rules
- Mobile app admin interface (web admin only)

---

## Dependencies

- **Depends On**:
  - US1 (003-booking-calendar): Guest-facing calendar already exists
  - US3 (005-booking-admin-dashboard): Admin dashboard and auth exist

- **Enables**:
  - Future revenue management reporting
  - Automated pricing optimization tools (P3 feature)

---

## Document History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-03-26 | Initial specification |
