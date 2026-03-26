# Booking Conflict Prevention Research - Complete Documentation

## Overview

This directory contains comprehensive research and implementation guidance on preventing overlapping bookings in PostgreSQL, specifically tailored to the **Storhogna booking management system** (Feature Branch: `002-booking-management`).

The research covers database constraints, application-level validation, transaction handling, and provides production-ready code examples and migration scripts.

---

## Documents Included

### 1. **BOOKING_CONFLICT_PREVENTION_SUMMARY.md** (Recommended Starting Point)

**Length**: ~340 lines | **Read Time**: 10-15 minutes

**Purpose**: Quick reference guide with practical decision-making framework

**Contains**:
- Quick decision tree for evaluating your current system
- Recommended solution for Storhogna (EXCLUDE constraints with GIST)
- Three approaches compared (pros/cons table)
- Common issues and fixes
- Testing checklist
- Implementation steps (Phase 1-4)

**Best for**: Getting up to speed quickly, understanding why certain approaches are recommended

**Key Sections**:
- Decision tree for constraint strategy selection
- Why exclusion constraints win for booking systems
- Common pitfalls with solutions
- PostgreSQL version requirements

---

### 2. **research.md** (Comprehensive Deep Dive)

**Length**: ~1,100 lines | **Read Time**: 45-60 minutes

**Purpose**: Detailed technical research with full context and trade-off analysis

**Contains**:
- The problem: Race conditions in booking systems
- 3 database constraint strategies (Exclusion, Date Exploding, Row Locking)
- Application-level validation patterns (Input, Pre-check, Real-time)
- Transaction handling patterns (3 different approaches)
- Best practice recommendations
- Complete code examples (TypeScript + SQL)
- Testing recommendations (unit + concurrent)
- Performance considerations
- Common pitfalls with solutions

**Best for**: Deep understanding, team training, architecture decisions

**Key Sections**:
- **Database Constraint Strategies**: Detailed explanation of EXCLUDE constraints, daterange types, operators
- **Application-Level Validation**: Input validation, pre-check queries, real-time calendar
- **Transaction Handling**: Three patterns with code examples
- **Code Examples**: Complete booking creation flow, migration script, test cases
- **Performance Benchmarks**: Expected query times, index sizes

---

### 3. **MIGRATION_GUIDE.md** (Implementation Ready)

**Length**: ~800 lines | **Read Time**: 30-45 minutes

**Purpose**: Step-by-step migration script and implementation checklist

**Contains**:
- Complete production-ready migration SQL script (Supabase compatible)
- Step-by-step implementation guide
- Testing procedures (4 test cases with expected results)
- Performance benchmarks and monitoring
- Maintenance tasks and monitoring queries
- Troubleshooting guide for common issues
- Rollback procedures

**Best for**: Actually implementing the solution, running in development/production

**Key Sections**:
- **Complete Migration Script**: 8 steps from extensions to sample data
- **For Supabase Users**: Specific dashboard instructions
- **Testing the Schema**: 4 complete test scenarios with SQL
- **Performance Benchmarks**: Query times, index sizes, monitoring
- **Troubleshooting**: Common errors and solutions

---

## Quick Start

### If you have 15 minutes:
1. Read **BOOKING_CONFLICT_PREVENTION_SUMMARY.md** (Quick Reference section)
2. Understand the 3 approaches comparison table
3. See recommended solution for Storhogna

### If you have 1 hour:
1. Read **BOOKING_CONFLICT_PREVENTION_SUMMARY.md** (full)
2. Skim relevant sections of **research.md** (Database Constraints, Best Practices)
3. Review **MIGRATION_GUIDE.md** migration script structure

### If you're implementing:
1. Read **BOOKING_CONFLICT_PREVENTION_SUMMARY.md** for architecture context
2. Read **MIGRATION_GUIDE.md** Step-by-Step guide
3. Copy migration script to your Supabase SQL Editor
4. Run the 4 test cases to verify
5. Integrate with your application

### If you're reviewing architecture decisions:
1. Read **research.md** sections:
   - The Problem: Race Conditions
   - Database Constraint Strategies (all 3)
   - Best Practice Recommendations
   - Common Pitfalls
2. Discuss trade-offs with team
3. Make decision on approach

---

## Key Recommendations for Storhogna

### The Solution: Three-Layer Approach

#### Layer 1: Database Constraints (Primary Defense)
```sql
CREATE TABLE bookings (
    id BIGSERIAL PRIMARY KEY,
    property_id BIGINT NOT NULL,
    guest_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    num_guests INT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',

    -- Prevents overlapping accepted bookings
    EXCLUDE USING GIST (
        daterange(check_in, check_out, '[)') WITH &&
    ) WHERE (status IN ('accepted', 'confirmed'))
);

CREATE EXTENSION IF NOT EXISTS btree_gist;
```

**Why**: Race-condition proof, atomic at database level, perfect for date ranges

#### Layer 2: Application Validation (User Experience)
```typescript
// Check availability before INSERT attempt
const available = await checkAvailability(propertyId, checkIn, checkOut);
if (!available) {
    return { error: 'Dates not available', status: 409 };
}

// Try to insert (catches race conditions)
try {
    await createBooking(...);
} catch (error) {
    if (error.code === '23P01') { // EXCLUDE constraint
        return { error: 'Booking conflict', status: 409 };
    }
}
```

**Why**: Provides immediate feedback to users, prevents unnecessary database operations

#### Layer 3: Transaction Management (Data Consistency)
```typescript
// Use simple transactions; constraints do the heavy lifting
async function acceptBooking(bookingId) {
    return db.transaction(async (tx) => {
        // UPDATE will fail if dates conflict (constraint fires)
        return tx.query(
            `UPDATE bookings SET status = 'accepted' WHERE id = $1`,
            [bookingId]
        );
    });
}
```

**Why**: Ensures atomicity; complex locking not needed

---

## Technical Details

### EXCLUDE Constraint Syntax
```sql
EXCLUDE USING GIST (
    daterange(check_in, check_out, '[)') WITH &&
) WHERE (status IN ('accepted', 'confirmed'))
```

**Components**:
- `EXCLUDE USING GIST`: Use GiST index for range comparisons
- `daterange(check_in, check_out, '[)')`: Create range (inclusive start, exclusive end)
- `&&`: Overlaps operator
- `WHERE (status IN (...))`: Only enforce for accepted/confirmed bookings (not pending)

### Date Semantics
```
Guest A: check_in=2026-06-01, check_out=2026-06-05
Guest B: check_in=2026-06-05, check_out=2026-06-10

daterange(2026-06-01, 2026-06-05, '[)') covers June 1, 2, 3, 4
daterange(2026-06-05, 2026-06-10, '[)') covers June 5, 6, 7, 8, 9

NO OVERLAP (Guest A checks out June 5, Guest B checks in June 5)
```

### Performance Expectations
- Check availability: 2-5ms
- Create booking: 10-20ms
- Accept booking: 15-25ms (constraint check included)
- Calendar query (12 months): <100ms

---

## Implementation Checklist

### Phase 1: Database Setup
- [ ] Enable btree_gist extension
- [ ] Create bookings table with EXCLUDE constraint
- [ ] Create blocked_dates table for admin blocks
- [ ] Create indexes for common queries
- [ ] Create availability view and helper functions

### Phase 2: Application Integration
- [ ] Input validation function (validateBookingRequest)
- [ ] Pre-check availability function (checkAvailability)
- [ ] Create booking handler (createBooking)
- [ ] Accept booking handler (acceptBooking)
- [ ] Deny booking handler (denyBooking)

### Phase 3: API Routes
- [ ] POST /api/bookings (create)
- [ ] PUT /api/bookings/:id/accept (admin)
- [ ] PUT /api/bookings/:id/deny (admin)
- [ ] GET /api/availability (calendar)

### Phase 4: Testing & Deployment
- [ ] Unit tests (validation, handlers)
- [ ] Concurrent load tests (10+ simultaneous requests)
- [ ] Database migration to dev environment
- [ ] Verify with all 4 test cases
- [ ] Deploy to production
- [ ] Monitor constraint violations in production

---

## FAQ

**Q: Why EXCLUDE constraints instead of checking in application code?**
A: Race conditions. Two requests can both pass the check before either INSERTs. EXCLUDE constraints are atomic at the database level, preventing this.

**Q: Why does pending status not trigger the constraint?**
A: Admin needs flexibility to explore options. If pending bookings triggered the constraint, the admin would have to deny a booking before trying to accept another for the same dates. Not user-friendly.

**Q: What about cancellations?**
A: Set status to 'cancelled' (which is NOT in the EXCLUDE constraint). Dates automatically become available. Guest can then rebook.

**Q: How do I handle blocked dates (maintenance, owner use)?**
A: Separate `blocked_dates` table (also has EXCLUDE constraint to prevent overlaps). Check both tables when determining availability.

**Q: What if my PostgreSQL is older than 9.2?**
A: You need at least 9.2 for daterange type. If you have 9.1 or earlier, consider upgrading or using date-exploding approach (less elegant but works).

**Q: How do timezones affect bookings?**
A: Keep all dates in property's local timezone (Sweden). Don't store timestamps with timezone info for dates; use DATE type (no timezone).

**Q: Can I use this for multiple properties?**
A: Yes, add `property_id` to the constraint. Storhogna has one property, so it's simplified in the examples, but the script supports it.

---

## Related Documentation

- **Specification**: `specs/002-booking-management/spec.md`
- **Feature Plan**: `specs/002-booking-management/plan.md`
- **PostgreSQL Docs**: https://www.postgresql.org/docs/current/rangetypes.html
- **GiST Index Guide**: https://www.postgresql.org/docs/current/gist.html

---

## Support & Questions

If you have questions about:
- **Quick answers**: See BOOKING_CONFLICT_PREVENTION_SUMMARY.md
- **Technical details**: See research.md
- **Implementation specifics**: See MIGRATION_GUIDE.md
- **Troubleshooting**: See MIGRATION_GUIDE.md Troubleshooting section

---

## Document Versions

| Document | Version | Last Updated | Lines |
|----------|---------|--------------|-------|
| BOOKING_CONFLICT_PREVENTION_SUMMARY.md | 1.0 | 2026-03-26 | 340 |
| research.md | 1.0 | 2026-03-26 | 1,111 |
| MIGRATION_GUIDE.md | 1.0 | 2026-03-26 | 800+ |
| BOOKING_RESEARCH_README.md | 1.0 | 2026-03-26 | This file |

---

## Next Steps

1. **Choose your starting point** based on time available (see "Quick Start" above)
2. **Share with team** for review and discussion
3. **Make architecture decision** on constraint strategy
4. **Prepare migration** using MIGRATION_GUIDE.md
5. **Implement & test** in development environment
6. **Deploy to production** with confidence

---

## Key Takeaway

**For Storhogna booking system:**

Use **EXCLUDE constraint on daterange with GIST index** + **application-level validation** + **simple transaction handling**.

This prevents overlapping bookings at the database level (race-condition proof), provides good UX through pre-checks, and keeps application code simple.

```sql
EXCLUDE USING GIST (daterange(check_in, check_out, '[)') WITH &&)
WHERE (status IN ('accepted', 'confirmed'))
```

One line of SQL. Unbeatable reliability.

