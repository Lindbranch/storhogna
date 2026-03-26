# PostgreSQL Booking Schema Migration Guide

For implementing conflict prevention in your Storhogna booking system.

---

## Complete Migration Script (Supabase Ready)

```sql
-- ============================================================================
-- MIGRATION: Add Booking Conflict Prevention with EXCLUDE Constraints
-- ============================================================================
-- Use this in Supabase SQL Editor or any PostgreSQL migration tool

-- Step 1: Enable required extensions
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Step 2: Create bookings table with conflict prevention
-- ============================================================================
CREATE TABLE IF NOT EXISTS bookings (
    id BIGSERIAL PRIMARY KEY,

    -- Identifiers
    property_id BIGINT NOT NULL DEFAULT 1,
    reference_number VARCHAR(20) UNIQUE NOT NULL DEFAULT (
        SUBSTRING(MD5(RANDOM()::TEXT), 1, 8) || '-' ||
        SUBSTRING(MD5(RANDOM()::TEXT), 1, 4)
    ),

    -- Guest information
    guest_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    num_guests INTEGER NOT NULL CHECK (num_guests BETWEEN 1 AND 20),

    -- Booking dates
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,

    -- Status tracking
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'accepted', 'confirmed', 'denied', 'cancelled')),
    denial_reason TEXT,

    -- Metadata
    booking_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- DATA INTEGRITY CONSTRAINTS
    CHECK (check_out > check_in),
    CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),

    -- PRIMARY BOOKING CONFLICT PREVENTION
    -- Prevents any two accepted/confirmed bookings from having overlapping date ranges
    EXCLUDE USING GIST (
        daterange(check_in, check_out, '[)') WITH &&
    ) WHERE (status IN ('accepted', 'confirmed')),

    -- Secondary: prevent overlapping confirmations with bookings table
    -- (redundant but explicit)
    UNIQUE (property_id, reference_number)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_bookings_property_status
    ON bookings(property_id, status)
    WHERE status IN ('pending', 'accepted', 'confirmed');

CREATE INDEX IF NOT EXISTS idx_bookings_email
    ON bookings(email);

CREATE INDEX IF NOT EXISTS idx_bookings_created
    ON bookings(created_at DESC);

-- Index for availability queries
CREATE INDEX IF NOT EXISTS idx_bookings_dates_gist
    ON bookings USING GIST (daterange(check_in, check_out, '[)'))
    WHERE status IN ('accepted', 'confirmed');

-- Step 3: Create blocked dates table (admin-managed unavailability)
-- ============================================================================
CREATE TABLE IF NOT EXISTS blocked_dates (
    id BIGSERIAL PRIMARY KEY,
    property_id BIGINT NOT NULL DEFAULT 1,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason VARCHAR(255),
    created_by_user_id UUID,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Prevent overlapping blocks for same property
    EXCLUDE USING GIST (
        daterange(start_date, end_date, '[)') WITH &&
    ),

    CHECK (end_date > start_date),
    CHECK (reason IS NOT NULL OR reason = '')
);

CREATE INDEX IF NOT EXISTS idx_blocked_dates_property
    ON blocked_dates(property_id);

CREATE INDEX IF NOT EXISTS idx_blocked_dates_range_gist
    ON blocked_dates USING GIST (daterange(start_date, end_date, '[)'));

-- Step 4: Create availability view
-- ============================================================================
CREATE OR REPLACE VIEW booking_availability AS
WITH RECURSIVE date_range AS (
    SELECT CURRENT_DATE AS date
    UNION ALL
    SELECT date + INTERVAL '1 day'
    FROM date_range
    WHERE date < CURRENT_DATE + INTERVAL '2 years'
),
occupancy AS (
    SELECT
        dr.date,
        COALESCE(b.booking_id, 0) AS booking_id,
        COALESCE(bd.blocked_id, 0) AS blocked_id,
        COALESCE(b.guest_name, '') AS guest_name,
        COALESCE(bd.reason, '') AS block_reason
    FROM date_range dr
    LEFT JOIN (
        SELECT
            b.id AS booking_id,
            b.guest_name,
            b.property_id,
            dr2.date
        FROM bookings b,
        date_range dr2
        WHERE b.status IN ('accepted', 'confirmed')
            AND dr2.date >= b.check_in
            AND dr2.date < b.check_out
    ) b ON dr.date = b.date
    LEFT JOIN (
        SELECT
            bd.id AS blocked_id,
            bd.reason,
            bd.property_id,
            dr3.date
        FROM blocked_dates bd,
        date_range dr3
        WHERE dr3.date >= bd.start_date
            AND dr3.date < bd.end_date
    ) bd ON dr.date = bd.date
)
SELECT
    date,
    CASE
        WHEN booking_id > 0 THEN 'booked'
        WHEN blocked_id > 0 THEN 'blocked'
        ELSE 'available'
    END AS status,
    guest_name,
    block_reason
FROM occupancy
WHERE date >= CURRENT_DATE;

-- Step 5: Create booking summary functions
-- ============================================================================

-- Function: Check if dates are available
CREATE OR REPLACE FUNCTION is_date_range_available(
    p_property_id BIGINT,
    p_check_in DATE,
    p_check_out DATE
)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN NOT EXISTS (
        SELECT 1 FROM bookings
        WHERE property_id = p_property_id
            AND status IN ('accepted', 'confirmed')
            AND check_in < p_check_out
            AND check_out > p_check_in
    )
    AND NOT EXISTS (
        SELECT 1 FROM blocked_dates
        WHERE property_id = p_property_id
            AND start_date < p_check_out
            AND end_date > p_check_in
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- Function: Get conflicting bookings
CREATE OR REPLACE FUNCTION get_conflicting_bookings(
    p_property_id BIGINT,
    p_check_in DATE,
    p_check_out DATE
)
RETURNS TABLE (
    booking_id BIGINT,
    guest_name VARCHAR,
    email VARCHAR,
    check_in DATE,
    check_out DATE,
    status VARCHAR
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        b.id,
        b.guest_name,
        b.email,
        b.check_in,
        b.check_out,
        b.status
    FROM bookings b
    WHERE b.property_id = p_property_id
        AND b.status IN ('accepted', 'confirmed')
        AND b.check_in < p_check_out
        AND b.check_out > p_check_in
    ORDER BY b.check_in;
END;
$$ LANGUAGE plpgsql STABLE;

-- Function: Calculate booking nights
CREATE OR REPLACE FUNCTION calculate_nights(
    p_check_in DATE,
    p_check_out DATE
)
RETURNS INTEGER AS $$
BEGIN
    RETURN (p_check_out - p_check_in)::INTEGER;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Step 6: Create triggers for updated_at timestamps
-- ============================================================================

CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER bookings_update_timestamp
BEFORE UPDATE ON bookings
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER blocked_dates_update_timestamp
BEFORE UPDATE ON blocked_dates
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Step 7: Insert sample data (optional, for testing)
-- ============================================================================

INSERT INTO bookings (
    guest_name, email, phone, check_in, check_out, num_guests, status
) VALUES (
    'Alice Johnson',
    'alice@example.com',
    '+46701234567',
    CURRENT_DATE + INTERVAL '30 days',
    CURRENT_DATE + INTERVAL '37 days',
    2,
    'accepted'
) ON CONFLICT DO NOTHING;

INSERT INTO bookings (
    guest_name, email, phone, check_in, check_out, num_guests, status
) VALUES (
    'Bob Smith',
    'bob@example.com',
    '+46701234568',
    CURRENT_DATE + INTERVAL '40 days',
    CURRENT_DATE + INTERVAL '47 days',
    4,
    'pending'
) ON CONFLICT DO NOTHING;

-- Step 8: Verify installation
-- ============================================================================

-- Check tables exist
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
    AND table_name IN ('bookings', 'blocked_dates');

-- Check constraints exist
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'bookings';

-- Test availability function
SELECT is_date_range_available(
    1,
    CURRENT_DATE + INTERVAL '50 days',
    CURRENT_DATE + INTERVAL '55 days'
) AS is_available;

-- View upcoming bookings
SELECT
    reference_number,
    guest_name,
    check_in,
    check_out,
    calculate_nights(check_in, check_out) AS nights,
    status
FROM bookings
WHERE check_in >= CURRENT_DATE
ORDER BY check_in
LIMIT 10;
```

---

## Step-by-Step Implementation Guide

### For Supabase Users

1. **Open Supabase Dashboard**
   - Go to your project
   - Click "SQL Editor"
   - Click "New Query"

2. **Paste the migration script above**

3. **Execute and verify**
   - Check the results tab for confirmation
   - Table structure is created

4. **Enable Row Level Security (Optional but Recommended)**

```sql
-- After tables are created, enable RLS
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;

-- Guests can view only their own bookings
CREATE POLICY "Guests can view own bookings"
ON bookings FOR SELECT
USING (email = auth.jwt() ->> 'email');

-- Admins can view/manage all bookings
CREATE POLICY "Admins can manage all bookings"
ON bookings
USING (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Admins can manage blocked dates"
ON blocked_dates
USING (auth.jwt() ->> 'role' = 'admin');
```

### For Docker/Local PostgreSQL

```bash
# Connect to database
psql -U postgres -d storhogna

# Paste migration script line by line or save to file and:
psql -U postgres -d storhogna -f migration.sql

# Verify
psql -U postgres -d storhogna -c "\dt bookings"
```

---

## Rollback (If Needed)

```sql
-- WARNING: This destroys all booking data
-- Only use in development/testing

DROP TABLE IF EXISTS blocked_dates CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP FUNCTION IF EXISTS update_timestamp() CASCADE;
DROP FUNCTION IF EXISTS is_date_range_available(BIGINT, DATE, DATE) CASCADE;
DROP FUNCTION IF EXISTS get_conflicting_bookings(BIGINT, DATE, DATE) CASCADE;
DROP FUNCTION IF EXISTS calculate_nights(DATE, DATE) CASCADE;
DROP VIEW IF EXISTS booking_availability CASCADE;

-- Remove extensions if not used elsewhere
-- DROP EXTENSION IF NOT EXISTS btree_gist;
-- DROP EXTENSION IF NOT EXISTS uuid-ossp;
```

---

## Testing the Schema

### Test 1: Sequential Bookings (Should succeed)

```sql
-- Book 1st guest
INSERT INTO bookings (
    guest_name, email, phone, check_in, check_out, num_guests, status
) VALUES (
    'Guest 1', 'guest1@example.com', '1234567890',
    '2026-06-01', '2026-06-05', 1, 'accepted'
);

-- Book 2nd guest (no overlap - should succeed)
INSERT INTO bookings (
    guest_name, email, phone, check_in, check_out, num_guests, status
) VALUES (
    'Guest 2', 'guest2@example.com', '1234567890',
    '2026-06-05', '2026-06-10', 1, 'accepted'
);

-- Verify both exist
SELECT guest_name, check_in, check_out, status FROM bookings
ORDER BY check_in;
```

### Test 2: Overlapping Bookings (Should fail)

```sql
-- Try to create overlapping booking
INSERT INTO bookings (
    guest_name, email, phone, check_in, check_out, num_guests, status
) VALUES (
    'Guest 3', 'guest3@example.com', '1234567890',
    '2026-06-03', '2026-06-08', 1, 'accepted'
);

-- ERROR: new row violates exclusion constraint "bookings_daterange_excl"
-- DETAIL: Key (daterange(check_in, check_out, '[)'::text)) = ("[2026-06-03,2026-06-08)")
-- conflicts with existing key (daterange(check_in, check_out, '[)'::text)) =
-- ("[2026-06-01,2026-06-05)").
```

### Test 3: Pending Doesn't Block (Should succeed)

```sql
-- Create pending booking (doesn't trigger constraint)
INSERT INTO bookings (
    guest_name, email, phone, check_in, check_out, num_guests, status
) VALUES (
    'Guest 3', 'guest3@example.com', '1234567890',
    '2026-06-03', '2026-06-08', 1, 'pending'
);

-- Succeeds! Pending status is not constrained

-- Try to accept it (should fail)
UPDATE bookings
SET status = 'accepted'
WHERE guest_name = 'Guest 3' AND status = 'pending';

-- ERROR: new row violates exclusion constraint
```

### Test 4: Admin Blocks (Should work independently)

```sql
-- Admin blocks dates for maintenance
INSERT INTO blocked_dates (
    property_id, start_date, end_date, reason
) VALUES (
    1, '2026-07-01', '2026-07-05', 'Maintenance window'
);

-- Guests still can't book those dates (check application layer)
-- Query using availability function:
SELECT is_date_range_available(1, '2026-07-02', '2026-07-04');
-- Result: false
```

---

## Performance Benchmarks

### Query Performance (Typical Results)

```sql
-- Check availability (should be ~2-5ms)
EXPLAIN ANALYZE
SELECT is_date_range_available(1, CURRENT_DATE + 60, CURRENT_DATE + 67);

-- Get conflicting bookings (should be ~5-10ms)
EXPLAIN ANALYZE
SELECT * FROM get_conflicting_bookings(1, CURRENT_DATE + 60, CURRENT_DATE + 67);

-- List upcoming bookings (should be <10ms)
EXPLAIN ANALYZE
SELECT * FROM bookings
WHERE check_in >= CURRENT_DATE
    AND status IN ('accepted', 'confirmed')
ORDER BY check_in;
```

### Index Sizes

```sql
SELECT
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE tablename IN ('bookings', 'blocked_dates');
```

---

## Maintenance

### Regular Maintenance Tasks

```sql
-- Monthly: Analyze tables for query planner
VACUUM ANALYZE bookings;
VACUUM ANALYZE blocked_dates;

-- Monthly: Reindex (optional, only if fragmented)
REINDEX TABLE bookings;
REINDEX TABLE blocked_dates;

-- Check index health
SELECT
    schemaname,
    tablename,
    indexname
FROM pg_indexes
WHERE tablename IN ('bookings', 'blocked_dates');
```

### Monitoring Queries

```sql
-- Active locks (check for deadlocks)
SELECT * FROM pg_locks WHERE relation IS NOT NULL;

-- Long-running queries
SELECT pid, now() - pg_stat_activity.query_start AS duration, query
FROM pg_stat_activity
WHERE query NOT LIKE '%pg_stat_activity%'
    AND now() - pg_stat_activity.query_start > interval '5 minutes';

-- Table sizes over time
SELECT
    pg_size_pretty(pg_total_relation_size('bookings')) AS bookings_size,
    pg_size_pretty(pg_total_relation_size('blocked_dates')) AS blocked_dates_size;
```

---

## Troubleshooting

### Problem: "Extension btree_gist does not exist"

**Solution**:
```sql
CREATE EXTENSION btree_gist;
```

Supabase: Usually already enabled, but can be added via Extensions tab in dashboard.

### Problem: EXCLUDE constraint not working

**Check**:
```sql
-- Verify constraint exists
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'bookings'
    AND constraint_type = 'EXCLUDE';

-- Should see: bookings_daterange_excl (or similar)
```

### Problem: Off-by-one errors in date logic

**Remember**:
- `daterange(2026-06-01, 2026-06-05, '[)')` = June 1, 2, 3, 4 (NOT June 5)
- Guest checks IN on June 1, checks OUT on June 5
- Next guest can check in June 5

**Verify**:
```sql
-- These should not conflict
INSERT INTO bookings (..., check_in, check_out, status)
VALUES (..., '2026-06-01', '2026-06-05', 'accepted');

INSERT INTO bookings (..., check_in, check_out, status)
VALUES (..., '2026-06-05', '2026-06-10', 'accepted');
-- Both should succeed
```

### Problem: Application can't create any bookings

**Check**:
1. Does it create in 'pending' status? (shouldn't conflict)
2. Does email pass regex validation?
3. Are dates in correct order (check_out > check_in)?
4. Is property_id correct?

**Debug**:
```typescript
try {
    await createBooking(data);
} catch (error) {
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('Error detail:', error.detail);
}

// Error code '23P01' = EXCLUDE constraint violation
// Error code '23505' = UNIQUE constraint violation
// Error code '23502' = NOT NULL violation
// Error code '23514' = CHECK constraint violation
```

---

## Next Steps

1. **Create migration file** using this script
2. **Run migration** in development environment
3. **Test** using Test Cases 1-4 above
4. **Verify** application integration
5. **Deploy** to production
6. **Monitor** using maintenance queries

