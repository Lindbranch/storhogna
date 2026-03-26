# PostgreSQL Booking Conflict Prevention - Quick Reference

## The Answer: Layered Approach

**Database constraints** (primary) + **Application validation** (UX) + **Transaction handling** (consistency)

---

## Quick Decision Tree

```
Q: Does your system prevent double-bookings?
├─ Database level?
│  ├─ YES: Use EXCLUDE constraint ✓
│  └─ NO: Add it now (FR-016 requirement)
├─ Application level?
│  ├─ YES: Keeps UX responsive
│  └─ CONSIDER: Add pre-check queries
└─ Transaction level?
   ├─ YES: Simple transactions with constraints
   └─ NO: Implement proper transaction handling
```

---

## Recommended Solution for Storhogna

### 1. Database Constraint (PostgreSQL EXCLUDE)

**Why**: Atomic, race-condition-proof, perfect for date ranges

```sql
-- Single table, single constraint
CREATE TABLE bookings (
    id BIGSERIAL PRIMARY KEY,
    property_id BIGINT NOT NULL,
    guest_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    num_guests INT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- One constraint: no overlapping accepted bookings
    EXCLUDE USING GIST (
        daterange(check_in, check_out, '[)') WITH &&
    ) WHERE (status IN ('accepted', 'confirmed'))
);

-- Need this extension
CREATE EXTENSION IF NOT EXISTS btree_gist;
```

**How it works**:
- `daterange(check_in, check_out, '[)')` = range from check_in (inclusive) to check_out (exclusive)
- `&&` = "overlaps with" operator
- Prevents any two rows with same `property_id`, overlapping date ranges, AND both in 'accepted'/'confirmed' status
- Race-condition proof at the database level

### 2. Application-Level Checks (Before Insert)

**Why**: Gives users immediate feedback; avoids database errors

```typescript
// Check before attempting INSERT
async function checkAvailability(propertyId, checkIn, checkOut) {
  const conflicts = await db.query(`
    SELECT id, guest_name, check_in, check_out
    FROM bookings
    WHERE property_id = $1
      AND status IN ('accepted', 'confirmed')
      AND check_in < $3
      AND check_out > $2
  `, [propertyId, checkIn, checkOut]);

  return conflicts.rows.length === 0;
}

// In API route:
const available = await checkAvailability(propertyId, checkIn, checkOut);
if (!available) {
  return { error: 'Dates not available', status: 409 };
}

try {
  await createBooking(...); // INSERT attempt
} catch (error) {
  if (error.code === '23P01') { // EXCLUDE constraint
    return { error: 'Booking conflict', status: 409 };
  }
  throw error;
}
```

### 3. Transaction Management

**Why**: Ensures atomicity; database constraints handle the rest

```typescript
// Use database transactions (simple pattern)
async function createBooking(bookingData) {
  return db.transaction(async (tx) => {
    // Insert with status='pending' (doesn't conflict yet)
    const booking = await tx.query(
      `INSERT INTO bookings (
        property_id, guest_name, email, check_in, check_out, num_guests
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [...]
    );
    return booking.rows[0];
  });
}

// When admin accepts, constraint activates
async function acceptBooking(bookingId) {
  try {
    const result = await db.transaction(async (tx) => {
      return tx.query(
        `UPDATE bookings SET status = 'accepted' WHERE id = $1`,
        [bookingId]
      );
    });
    return result;
  } catch (error) {
    if (error.code === '23P01') {
      throw new Error('Dates now conflict with another booking');
    }
  }
}
```

---

## Three Approaches Compared

| Feature | Exclusion Constraint | Date Exploding | Row Locking |
|---------|---------------------|-----------------|------------|
| **Race-condition proof** | ✓ Atomic | ✓ Unique constraint | ✗ Manual |
| **Ease of use** | ✓ Simple | ~ Many rows | ✗ Complex |
| **Performance** | ✓ Fast | ~ Slower for long stays | ✗ Serializes |
| **Storage** | ✓ Minimal | ✗ High (30 rows per booking) | ✓ Minimal |
| **Complexity** | ~ GIST index | ✓ Standard | ✗ Deadlock risk |
| **Best for** | **Date ranges** | Single days | High-concurrency |
| **Storhogna** | **RECOMMENDED** | Not needed | Not needed |

---

## Why Exclusion Constraints Win for Booking Systems

1. **Declarative**: Constraint definition prevents conflicts; application doesn't need to "remember" the rule
2. **Atomic**: No race condition window between check and insert
3. **Natural fit**: Date overlaps are geometrically what GIST indexes do best
4. **Single property**: Storhogna has one property, making GIST overhead negligible
5. **Admin-friendly**: Only 'accepted'/'confirmed' bookings count (pending can pile up without issue)

---

## Common Issues & Fixes

### Issue 1: Off-by-One Errors
```sql
-- WRONG: exclusive ranges
daterange(check_in, check_out)  -- Default is [) but be explicit

-- RIGHT: explicit inclusive/exclusive
daterange(check_in, check_out, '[)')  -- Check-in inclusive, check-out exclusive

-- Why? Guest checks in on June 1, checks out on June 5
-- They occupy: June 1, 2, 3, 4 (NOT June 5)
-- So daterange(2026-06-01, 2026-06-05, '[)') covers June 1-4 only
```

### Issue 2: Pending Bookings Blocking Everything
```sql
-- WRONG: constraint includes pending
EXCLUDE USING GIST (daterange(...) WITH &&)

-- RIGHT: only accepted/confirmed count
EXCLUDE USING GIST (daterange(...) WITH &&)
    WHERE (status IN ('accepted', 'confirmed'))

-- Why? Pending bookings shouldn't hold "reservations"
-- Admin needs to try different dates, not wait for rejection
```

### Issue 3: Forgetting Admin Blocks
```sql
-- Separate table for admin-blocked dates
CREATE TABLE blocked_dates (
    id BIGSERIAL PRIMARY KEY,
    property_id BIGINT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason VARCHAR(255),

    EXCLUDE USING GIST (
        daterange(start_date, end_date, '[)') WITH &&
    )
);

-- When checking availability, query BOTH tables:
SELECT 1 FROM bookings WHERE ... AND status='accepted'
UNION
SELECT 1 FROM blocked_dates WHERE ...
```

### Issue 4: Email Validation Bounces
```sql
-- Add email validation at database level
ALTER TABLE bookings ADD CHECK (
    email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
);

-- Plus application-level validation for immediate feedback
if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
    return { error: 'Invalid email', status: 400 };
}
```

---

## Testing Checklist

- [ ] Sequential bookings work (2026-06-01 to 2026-06-05, then 2026-06-05 to 2026-06-10)
- [ ] Overlapping bookings rejected (2026-06-01 to 2026-06-05, then 2026-06-03 to 2026-06-08)
- [ ] Pending bookings don't block others (pending 2026-06-01 to 2026-06-05, then accept another for same dates)
- [ ] Concurrent requests prevent double-booking (10 simultaneous requests for same dates = only 1 succeeds)
- [ ] Edge dates work (checkout date not included in next booking's range)
- [ ] Admin can block dates separately
- [ ] Email validation prevents bounces
- [ ] Confirmation emails send successfully

---

## Implementation Steps

### Phase 1: Database Schema
```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE bookings (
    id BIGSERIAL PRIMARY KEY,
    property_id BIGINT NOT NULL,
    guest_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    num_guests INT NOT NULL CHECK (num_guests > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'accepted', 'denied')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    EXCLUDE USING GIST (
        daterange(check_in, check_out, '[)') WITH &&
    ) WHERE (status IN ('accepted')),

    CHECK (check_out > check_in),
    CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

CREATE TABLE blocked_dates (
    id BIGSERIAL PRIMARY KEY,
    property_id BIGINT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    EXCLUDE USING GIST (
        daterange(start_date, end_date, '[)') WITH &&
    ),
    CHECK (end_date > start_date)
);

CREATE INDEX idx_bookings_property_status ON bookings(property_id, status);
CREATE INDEX idx_blocked_dates_property ON blocked_dates(property_id);
```

### Phase 2: Application Handlers
- Input validation (validateBookingRequest)
- Pre-check availability (checkAvailability)
- Create booking (createBooking with transaction)
- Accept booking (acceptBooking, constraint fires here)
- Deny booking (denyBooking)

### Phase 3: API Integration
- POST /api/bookings (create)
- PUT /api/bookings/:id/accept (admin)
- PUT /api/bookings/:id/deny (admin)
- GET /api/availability (calendar)

### Phase 4: Testing & Deployment
- Unit tests for validation
- Concurrent load tests
- Database migration for prod
- Monitor constraint violations

---

## PostgreSQL Version Requirements

| Feature | Min Version |
|---------|------------|
| EXCLUDE constraint | 9.1+ |
| GiST indexes | 7.4+ |
| daterange type | 9.2+ |
| Row-level security | 9.5+ |

**Storhogna requirement**: Any modern PostgreSQL (9.6+) works fine.

---

## Further Learning

- **Ranges & Operators**: PostgreSQL Range Types documentation
- **Constraints**: PostgreSQL Constraint Reference
- **Indexes**: GiST Index Implementation
- **Transactions**: PostgreSQL Transaction Isolation Levels

---

## Final Recommendation

**Use EXCLUSION CONSTRAINTS with GIST index on daterange.**

Benefits:
- Single line of SQL
- Race-condition proof
- Perfect for date ranges
- Admin-friendly (pending status independence)
- Minimal storage
- Clear error messages

This is the industry standard for booking systems. Implement alongside application-level validation for UX, and you have a robust booking system.

