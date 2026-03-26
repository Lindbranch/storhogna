# Quickstart: Booking Management System Implementation

**Phase 1 Design Output** | **Date**: 2026-03-26

## Project Setup (5 minutes)

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ (via Supabase)
- Supabase project created
- Resend API key configured
- Next.js 15+ project (already set up)

### Environment Variables

Create `.env.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_DB_URL=postgresql://postgres:password@db.supabase.co:5432/postgres

# Resend
RESEND_API_KEY=re_xxx
RESEND_FROM_EMAIL=noreply@storhogna.se

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Install Dependencies

```bash
npm install @supabase/supabase-js resend zod @react-email/components
npm install -D @testing-library/react @testing-library/jest-dom node-mocks-http
```

---

## Database Setup (10 minutes)

### 1. Run Migration

Execute the SQL migration in Supabase:

**File**: `migrations/001-create-booking-system.sql`

```sql
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_email VARCHAR(255) NOT NULL,
  guest_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  num_guests INTEGER NOT NULL CHECK (num_guests BETWEEN 1 AND 20),
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'denied')),
  total_price DECIMAL(10, 2) NOT NULL,
  booking_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  -- Prevent overlapping bookings
  EXCLUDE USING GIST (
    daterange(check_in_date, check_out_date, '[)') WITH &&
  ) WHERE (status IN ('accepted', 'pending')),

  CHECK (check_out_date > check_in_date),
  CHECK (guest_email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Blocked dates table
CREATE TABLE blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  EXCLUDE USING GIST (
    daterange(start_date, end_date, '[)') WITH &&
  ),

  CHECK (end_date > start_date)
);

-- Indexes
CREATE INDEX idx_bookings_email ON bookings(guest_email);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_dates ON bookings(check_in_date, check_out_date);
```

### 2. Enable RLS (Row-Level Security)

```sql
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;

-- Allow public reads for availability
CREATE POLICY "public_can_view_availability"
ON bookings FOR SELECT
USING (true);

-- Admins can manage all bookings
CREATE POLICY "admins_manage_bookings"
ON bookings USING (
  auth.uid() IN (SELECT user_id FROM admin_users)
);
```

---

## File Structure

Create this directory structure:

```
app/
├── (booking)/                       # Guest booking flow
│   ├── page.tsx                     # Calendar & booking form
│   ├── success/page.tsx             # Confirmation page
│   └── components/
│       ├── AvailabilityCalendar.tsx
│       ├── BookingForm.tsx
│       └── PriceDisplay.tsx
│
├── admin/                           # Admin dashboard (protected)
│   ├── bookings/
│   │   ├── page.tsx                 # Booking list
│   │   ├── [id]/page.tsx            # Booking detail
│   │   └── components/
│   │       ├── BookingTable.tsx
│   │       ├── BookingFilters.tsx
│   │       └── BookingActions.tsx
│   │
│   └── calendar/
│       ├── page.tsx                 # Calendar management
│       └── components/
│           ├── AdminCalendar.tsx
│           └── BlockDateModal.tsx
│
├── api/
│   ├── bookings/
│   │   ├── route.ts                 # POST: Create, GET: List (admin)
│   │   └── [id]/route.ts            # PATCH: Accept/Deny
│   │
│   └── availability/
│       └── route.ts                 # GET: Calendar availability
│
└── middleware.ts                    # Auth for /admin routes

lib/
├── supabase/
│   ├── client.ts                    # Client initialization
│   ├── bookings.ts                  # Booking queries
│   └── availability.ts              # Availability queries
│
├── email/
│   ├── templates.ts                 # React Email components
│   └── resend.ts                    # Resend service
│
└── validation/
    └── bookingSchema.ts             # Zod schemas

tests/
├── unit/
│   ├── validation.test.ts
│   └── dates.test.ts
│
└── integration/
    └── bookings.test.ts
```

---

## Implementation Steps

### Step 1: Validation Schema (30 minutes)

**File**: `lib/validation/bookingSchema.ts`

```typescript
import { z } from 'zod';

export const bookingSchema = z.object({
  guest_name: z.string().min(2).max(100),
  guest_email: z.string().email(),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/),
  check_in_date: z.string().date(),
  check_out_date: z.string().date(),
  num_guests: z.number().int().min(1).max(20),
}).refine(
  (data) => new Date(data.check_out_date) > new Date(data.check_in_date),
  { message: "Check-out must be after check-in", path: ["check_out_date"] }
);

export type BookingInput = z.infer<typeof bookingSchema>;
```

### Step 2: Supabase Client (15 minutes)

**File**: `lib/supabase/client.ts`

```typescript
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
```

### Step 3: Email Templates (1 hour)

**File**: `lib/email/templates.ts`

Implement React Email components for:
- BookingConfirmation
- BookingDenial
- BaseLayout

See `contracts/api-contracts.md` for required fields.

### Step 4: API Routes (2-3 hours)

**File**: `app/api/bookings/route.ts`

```typescript
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const booking = bookingSchema.parse(body);

    // Check availability
    const availability = await checkAvailability(
      booking.check_in_date,
      booking.check_out_date
    );

    if (!availability) {
      return Response.json({
        success: false,
        error: { code: 'UNAVAILABLE_DATES', message: 'Dates not available' }
      }, { status: 409 });
    }

    // Create booking
    const result = await supabase
      .from('bookings')
      .insert([booking])
      .select()
      .single();

    // Send confirmation email
    await sendConfirmationEmail(result);

    return Response.json({ success: true, data: result }, { status: 201 });
  } catch (error) {
    // Handle validation & database errors
    if (error.code === '23P01') { // EXCLUDE constraint
      return Response.json({
        success: false,
        error: { code: 'CONFLICT', message: 'Dates no longer available' }
      }, { status: 409 });
    }
    throw error;
  }
}
```

### Step 5: Frontend Components (3-4 hours)

**Calendar Component**:
- Display 12 months of availability
- Handle real-time sync via Supabase Realtime
- Mobile-responsive date selection

**Booking Form**:
- Guest info input
- Date picker (from calendar)
- Price display
- Validation feedback
- Submit with loading state

### Step 6: Admin Dashboard (3-4 hours)

**Booking List**:
- Table with filters (status, date range, search)
- Pagination
- Accept/Deny action buttons

**Booking Detail**:
- Full booking information
- Guest contact info
- Action buttons (Accept/Deny)
- Notes/history

**Calendar Management**:
- Block/unblock date ranges
- View bookings overlay
- Admin-only access

---

## Key Implementation Notes

### Availability Checking

**Always check availability before insertion**:
1. Frontend: Show calendar with real-time status
2. API: Re-check before INSERT (dates may change during form fill)
3. Database: EXCLUDE constraint prevents race conditions

```typescript
async function checkAvailability(checkIn: Date, checkOut: Date) {
  const { data: conflicts } = await supabase
    .from('bookings')
    .select('*')
    .in('status', ['accepted', 'pending'])
    .or(`and(check_in_date.lte.${checkOut},check_out_date.gt.${checkIn})`);

  return conflicts.length === 0;
}
```

### Email Sending

Use Server Actions for immediate feedback:

```typescript
'use server';

export async function sendConfirmationEmail(booking: Booking) {
  return await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: booking.guest_email,
    subject: `Booking Confirmation - ${booking.id}`,
    react: <BookingConfirmation booking={booking} />
  });
}
```

### Real-Time Sync

Use Supabase Realtime for calendar updates:

```typescript
useEffect(() => {
  const subscription = supabase
    .channel('availability')
    .on('postgres_changes',
      { event: '*', schema: 'public', table: 'bookings' },
      () => refetchAvailability()
    )
    .subscribe();

  return () => subscription.unsubscribe();
}, []);
```

### Admin Authentication

Protect admin routes with middleware:

```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // Check Supabase auth + admin role
    const user = await auth.getUser();
    if (!user?.app_metadata?.is_admin) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }
}
```

---

## Testing Strategy

### Unit Tests

```typescript
// tests/unit/bookingSchema.test.ts
describe('Booking Validation', () => {
  it('accepts valid booking data', () => {
    const valid = {
      guest_name: 'John Doe',
      guest_email: 'john@example.com',
      phone: '+46701234567',
      check_in_date: '2026-06-15',
      check_out_date: '2026-06-20',
      num_guests: 2
    };
    expect(() => bookingSchema.parse(valid)).not.toThrow();
  });

  it('rejects invalid email', () => {
    // ... test invalid email
  });
});
```

### Integration Tests

```typescript
// tests/integration/bookings.test.ts
describe('Booking API', () => {
  it('creates booking and prevents double-booking', async () => {
    // Create first booking
    const res1 = await fetch('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(validBooking)
    });
    expect(res1.status).toBe(201);

    // Accept it
    const booking1 = await res1.json();
    await acceptBooking(booking1.id);

    // Try to overlap - should fail
    const res2 = await fetch('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({ ...validBooking, guest_email: 'other@example.com' })
    });
    expect(res2.status).toBe(409);
  });
});
```

---

## Next Steps (Phase 2: Implementation)

1. Create database migration + RLS policies
2. Implement Zod validation schemas
3. Build API routes (bookings, availability, admin)
4. Create React Email templates
5. Develop frontend components (calendar, form, admin dashboard)
6. Set up testing framework + write tests
7. Configure Resend integration
8. Integrate Supabase Realtime for availability
9. Deploy to Vercel
10. Monitor Core Web Vitals

---

## Documentation & References

- **Data Model**: See `data-model.md` for entity definitions
- **API Contracts**: See `contracts/api-contracts.md` for endpoint specs
- **Research Findings**: See `research.md` for technical decisions
- **Feature Spec**: See `spec.md` for user stories & acceptance criteria

---

## Troubleshooting

### EXCLUDE Constraint Violations

If you see error `23P01` when creating a booking:
- Dates overlap with an accepted booking
- Check `data-model.md` for constraint semantics
- Verify status is 'accepted' (pending bookings don't trigger constraint)

### Email Not Sending

- Verify `RESEND_API_KEY` is set correctly
- Check Resend dashboard for failed sends
- Test email with Resend preview feature first

### Availability Not Updating

- Enable Supabase Realtime in project settings
- Check WebSocket connection in browser DevTools
- Fall back to polling if Realtime unavailable

---
