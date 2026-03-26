-- Migration: Create blocked_dates table for admin date blocking feature
-- Feature: Admin Pricing & Date Blocking (US6)
-- Status: Required before Phase 2

BEGIN;

-- Create blocked_dates table
CREATE TABLE IF NOT EXISTS blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL DEFAULT 'default-property'::uuid,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason VARCHAR(500),
  created_by VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_date_range CHECK (end_date >= start_date),
  CONSTRAINT no_empty_reason CHECK (reason IS NULL OR LENGTH(TRIM(reason)) > 0)
);

-- Create indexes for efficient queries
CREATE INDEX idx_blocked_dates_property_dates
  ON blocked_dates(property_id, start_date, end_date);
CREATE INDEX idx_blocked_dates_created_by
  ON blocked_dates(created_by);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_blocked_dates_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER blocked_dates_updated_at_trigger
BEFORE UPDATE ON blocked_dates
FOR EACH ROW
EXECUTE FUNCTION update_blocked_dates_timestamp();

-- Enable RLS
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Admins can view, create, update, delete blocked date periods
CREATE POLICY admin_manage_blocked_dates ON blocked_dates
  USING (auth.uid()::text = created_by OR current_setting('app.user_role', true) = 'admin')
  WITH CHECK (current_setting('app.user_role', true) = 'admin');

-- RLS Policy: Allow public (guests) to view blocked dates (for availability checking)
CREATE POLICY guests_can_view_blocked_dates ON blocked_dates
  FOR SELECT
  USING (true);

COMMIT;
