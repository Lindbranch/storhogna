# Phase 1: Data Model - Booking Management System

**Created**: 2026-03-26 | **Status**: Design phase

## Entity Relationship Diagram

```
┌─────────────────┐
│    bookings     │
├─────────────────┤
│ id (UUID)       │ PK
│ guest_email     │
│ guest_name      │
│ phone           │
│ check_in_date   │ ← daterange() for EXCLUDE constraint
│ check_out_date  │
│ num_guests      │
│ status          │ (pending|accepted|denied)
│ total_price     │ (calculated from nightly_rate * days)
│ created_at      │
│ updated_at      │
└─────────────────┘
        │
        │ 1:1 references
        ↓
┌──────────────────┐
│   blocked_dates  │
├──────────────────┤
│ id (UUID)        │ PK
│ start_date       │ ← daterange() for EXCLUDE constraint
│ end_date         │
│ reason           │
│ created_at       │
└──────────────────┘
```

---

## Core Entities

### 1. Bookings Table

**Purpose**: Stores all guest booking requests and their lifecycle (pending → accepted/denied)

**Fields**:

| Field | Type | Constraints | Notes |
|-------|------|-----------|-------|
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique booking identifier |
| `guest_email` | VARCHAR(255) | NOT NULL, UNIQUE per pending | Guest email address |
| `guest_name` | VARCHAR(255) | NOT NULL, MIN 2 chars | Guest full name |
| `phone` | VARCHAR(20) | NOT NULL | Guest phone number (E.164 format) |
| `check_in_date` | DATE | NOT NULL | Check-in date (inclusive) |
| `check_out_date` | DATE | NOT NULL | Check-out date (exclusive, `[)` semantics) |
| `num_guests` | INTEGER | NOT NULL, CHECK (1-20) | Number of guests staying |
| `status` | VARCHAR(20) | DEFAULT 'pending', IN ('pending','accepted','denied') | Booking state |
| `total_price` | DECIMAL(10,2) | COMPUTED from nightly_rate * nights | Total booking price (SEK) |
| `booking_notes` | TEXT | NULLABLE | Admin notes for denial reason |
| `created_at` | TIMESTAMPTZ | DEFAULT CURRENT_TIMESTAMP | Booking submission time |
| `updated_at` | TIMESTAMPTZ | DEFAULT CURRENT_TIMESTAMP | Last modification time |

**Indexes**:
- `idx_bookings_email` on `guest_email` (for guest lookups)
- `idx_bookings_status` on `status` (for filtering pending/accepted)
- `idx_bookings_dates` on `check_in_date, check_out_date` (for range queries)

**EXCLUDE Constraint** (prevents overlapping bookings):
```sql
EXCLUDE USING GIST (
  daterange(check_in_date, check_out_date, '[)') WITH &&
) WHERE (status IN ('accepted', 'pending'))
```

This constraint uses PostgreSQL's range overlap operator (`&&`) to prevent:
- Two "accepted" bookings from overlapping
- An "accepted" and a "pending" booking from overlapping
- Pending bookings can overlap (allows admin flexibility to select which to accept)

**State Transitions**:
```
pending ──[admin_accept]──> accepted ──[implicit]──> (dates locked)
   ↓
   └──[admin_deny]──────> denied (dates become available again)
```

---

### 2. Blocked Dates Table

**Purpose**: Admin can block date ranges (maintenance, personal use, etc.) to prevent guest bookings

**Fields**:

| Field | Type | Constraints | Notes |
|-------|------|-----------|-------|
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique block identifier |
| `start_date` | DATE | NOT NULL | Block start date (inclusive) |
| `end_date` | DATE | NOT NULL | Block end date (exclusive) |
| `reason` | VARCHAR(255) | NULLABLE | Admin notes (maintenance, owner use, etc.) |
| `created_at` | TIMESTAMPTZ | DEFAULT CURRENT_TIMESTAMP | When block was created |
| `created_by_user_id` | UUID | NULLABLE | Admin user ID who created block |

**EXCLUDE Constraint** (prevents overlapping blocks):
```sql
EXCLUDE USING GIST (
  daterange(start_date, end_date, '[)') WITH &&
)
```

**Index**:
- `idx_blocked_dates_range` using GIST on `daterange(start_date, end_date)`

---

### 3. Availability View (Query Helper)

**Purpose**: Provides ready-computed availability for a date range

**Definition**:
```sql
CREATE OR REPLACE VIEW property_availability AS
WITH date_series AS (
  SELECT generate_series(
    CURRENT_DATE,
    CURRENT_DATE + INTERVAL '365 days',
    '1 day'::INTERVAL
  )::DATE AS calendar_date
)
SELECT
  ds.calendar_date,
  NOT EXISTS (
    SELECT 1 FROM bookings
    WHERE status IN ('accepted', 'pending')
      AND check_in_date <= ds.calendar_date
      AND check_out_date > ds.calendar_date
  ) AND NOT EXISTS (
    SELECT 1 FROM blocked_dates
    WHERE start_date <= ds.calendar_date
      AND end_date > ds.calendar_date
  ) AS is_available
FROM date_series
WHERE calendar_date > CURRENT_DATE
ORDER BY calendar_date;
```

---

## Data Validation Rules

### Booking Creation Rules

1. **Email**: Must be valid email format (RFC 5322 simplified)
   - Constraint: CHECK email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'

2. **Guest Name**: 2-100 characters, non-empty
   - Validation: `guestName.length >= 2 && guestName.length <= 100`

3. **Phone**: E.164 format (7-15 digits)
   - Validation: `/^\+?[1-9]\d{1,14}$/`

4. **Dates**:
   - Check-out must be after check-in: `check_out_date > check_in_date`
   - Minimum 1 night stay (no same-day bookings)
   - Maximum 90 days (Assumption: no extended stays in MVP)
   - Check-in must be today or future (not past)

5. **Num Guests**: 1-20 people
   - Constraint: CHECK (num_guests BETWEEN 1 AND 20)

6. **Availability**:
   - No overlap with accepted/pending bookings
   - No overlap with blocked dates
   - Enforced via EXCLUDE constraint + app-level validation

### Price Calculation

**Formula**: `total_price = nightly_rate * number_of_nights`

Where:
- `nightly_rate`: Fixed rate per night (SEK) from Sanity configuration
- `number_of_nights`: `(check_out_date - check_in_date) in days`
- Currency: SEK (Swedish Krona)

**Example**:
- Check-in: 2026-06-01
- Check-out: 2026-06-05
- Nights: 4 days
- Rate: 1200 SEK/night
- Total: 4800 SEK

---

## Status State Machine

### Booking Status Values

```
PENDING: Submitted by guest, awaiting admin review
├── [Admin clicks "Accept"] → ACCEPTED
└── [Admin clicks "Deny"] → DENIED

ACCEPTED: Confirmed by admin, dates are locked
└── [Implicit - stays booked] → (checkout date passes) → (historical record)

DENIED: Rejected by admin, dates available again
└── [Historical - guest can rebook] → (stays for audit trail)
```

### Constraints by Status

| Operation | Pending | Accepted | Denied |
|-----------|---------|----------|--------|
| Can be accepted | ✓ | ✗ | ✗ |
| Can be denied | ✓ | ✗ | ✗ |
| Locks dates | ✗ | ✓ | ✗ |
| Appears in calendar | ✗ | ✓ | ✗ |
| Guest can re-request dates | ✓ after deny | ✗ (locked) | ✓ |

---

## Guest Information

**No separate "guests" table**: Guest data is embedded in the booking record to simplify MVP.

Guest fields in bookings:
- `guest_name` (VARCHAR 255)
- `guest_email` (VARCHAR 255, searchable)
- `phone` (VARCHAR 20)

**Future extension** (out of scope for MVP):
- Separate `guests` table with guest profile, past bookings, notes
- Loyalty program or guest preferences
- Cancellation policy & refund history

---

## Price Management

**Source**: Nightly rate from Sanity CMS (`storhogna.pricing.nightly_rate_sek`)

**No dynamic pricing in MVP**:
- Single fixed rate per night
- No seasonal rates
- No discounts or fees
- Calculated at booking submission time and stored

**Storage**: `total_price` is denormalized in bookings table for:
- Historical accuracy (rate might change later, but booking shows original price)
- Fast queries without JOIN to CMS
- Clear audit trail

**Rate update process**:
1. Admin updates rate in Sanity Studio
2. Existing bookings keep their original calculated price
3. New bookings use new rate

---

## Admin Access & Authorization

**Admin Table** (external, via Supabase Auth):
- Uses Supabase built-in auth system
- Admin roles managed via custom claims or separate table
- RLS (Row-Level Security) policies restrict booking visibility

**RLS Policies**:
```sql
-- Guests can only see their own bookings
CREATE POLICY "guests_view_own_bookings"
ON bookings FOR SELECT
USING (auth.uid()::text = guest_email);

-- Admins can view/manage all bookings
CREATE POLICY "admins_manage_all_bookings"
ON bookings
USING (auth.uid()::text IN (SELECT user_id FROM admin_users));
```

---

## Relationships Summary

### Booking Relationships

| Relation | To | Type | Constraint |
|----------|----|----|-----------|
| Email lookup | Supabase auth.users | 1:N | Email matches for confirmation |
| Dates conflict check | blocked_dates | 1:N | Dates must not overlap |
| Dates conflict check | other bookings | N:N | EXCLUDE prevents overlaps |

### No Foreign Keys (MVP design choice)

- No explicit FK to `users` table (Supabase auth is external)
- No FK to `properties` table (single property, hardcoded assumption)
- Simplifies migration and testing
- Trade-off: Less referential integrity, but acceptable for MVP

---

## Database Creation Script

See migration in `/specs/002-booking-management/migrations/001-create-booking-system.sql` (to be created in Phase 2 implementation).

Key features:
- EXCLUDE constraint with GIST index for overlap prevention
- Range type for date handling
- Soft-delete via status (no deletion, just "denied")
- Timestamps for audit trail
- Email validation constraint
- Check constraints for data integrity

---

## Scalability Considerations

### Current Design Handles

- **Single property**: Storhogna House
- **12+ months of availability**: Calendar queries optimized with indexes
- **Concurrent bookings**: EXCLUDE constraint handles race conditions
- **100-1000 concurrent users**: Supabase Postgres handles this easily

### Future Scaling (out of scope)

- **Multi-property**: Add `property_id` to bookings/blocked_dates, refactor EXCLUDE
- **Payment integration**: Add `payment_status`, `payment_reference` fields
- **Cancellation policy**: Add `cancellation_allowed_until`, `refund_amount` fields
- **Guest history**: Separate guests table with booking count, preferences
- **Dynamic pricing**: Add `nightly_rate` as denormalized field (vs. calculating from Sanity)
- **Minimum stay rules**: Add `minimum_nights` constraint
- **Maximum occupancy**: Add `max_guests` property config

---

## Data Retention & Privacy

### What We Keep

- All bookings (pending, accepted, denied) for audit trail
- Guest email for confirmation communications
- Contact info for customer service

### What We Don't Store (MVP)

- Payment info (out of scope)
- Guest preferences or notes (future phase)
- Booking cancellations (guest just denied, not deleted)

### GDPR Compliance (Future)

- Right to be forgotten: Need data deletion policy
- Guest data export: Store booking export capability
- Consent tracking: Email opt-in/out (future)

---
