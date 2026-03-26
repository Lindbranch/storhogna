-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Bookings table with EXCLUDE constraint for overlap prevention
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

  -- Prevent overlapping bookings using EXCLUDE constraint
  -- Prevents any booking from having overlapping dates with other accepted/pending bookings
  EXCLUDE USING GIST (
    daterange(check_in_date, check_out_date, '[)') WITH &&
  ) WHERE (status IN ('accepted', 'pending')),

  -- Sanity checks
  CHECK (check_out_date > check_in_date),
  CHECK (guest_email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Blocked dates table for admin to prevent bookings during maintenance
CREATE TABLE blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  -- Prevent overlapping blocks
  EXCLUDE USING GIST (
    daterange(start_date, end_date, '[)') WITH &&
  ),

  CHECK (end_date > start_date)
);

-- Indexes for common queries
CREATE INDEX idx_bookings_email ON bookings(guest_email);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_dates ON bookings(check_in_date, check_out_date)
  WHERE status IN ('accepted', 'pending');

CREATE INDEX idx_blocked_dates_range ON blocked_dates
  USING GIST (daterange(start_date, end_date, '[)'));

-- Enable Row Level Security
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Allow public read for availability checking
CREATE POLICY "public_can_view_availability"
ON bookings FOR SELECT
USING (true);

-- Note: Admin policies will be created in migration 002 after auth setup
