-- Migration: Create pricing_adjustments table for dynamic pricing feature
-- Feature: Admin Pricing & Date Blocking (US6)
-- Status: Required before Phase 2

BEGIN;

-- Create enum for adjustment types
CREATE TYPE adjustment_type AS ENUM ('percentage', 'fixed_price');

-- Create pricing_adjustments table
CREATE TABLE IF NOT EXISTS pricing_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL DEFAULT 'default-property'::uuid,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  adjustment_type adjustment_type NOT NULL,
  adjustment_value DECIMAL(10, 2) NOT NULL,
  applied_nights INT GENERATED ALWAYS AS (
    CASE
      WHEN end_date >= start_date THEN (end_date - start_date + 1)
      ELSE 0
    END
  ) STORED,
  created_by VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_date_range CHECK (end_date >= start_date),
  CONSTRAINT valid_percentage CHECK (
    adjustment_type = 'fixed_price' OR
    (adjustment_type = 'percentage' AND adjustment_value >= -100 AND adjustment_value <= 100)
  ),
  CONSTRAINT valid_fixed_price CHECK (
    adjustment_type = 'percentage' OR
    (adjustment_type = 'fixed_price' AND adjustment_value > 0)
  )
);

-- Create indexes for efficient queries
CREATE INDEX idx_pricing_adjustments_property_dates
  ON pricing_adjustments(property_id, start_date, end_date);
CREATE INDEX idx_pricing_adjustments_created_at
  ON pricing_adjustments(created_at DESC);
CREATE INDEX idx_pricing_adjustments_created_by
  ON pricing_adjustments(created_by);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_pricing_adjustments_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER pricing_adjustments_updated_at_trigger
BEFORE UPDATE ON pricing_adjustments
FOR EACH ROW
EXECUTE FUNCTION update_pricing_adjustments_timestamp();

-- Enable RLS
ALTER TABLE pricing_adjustments ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Admins can view, create, update, delete pricing adjustments
CREATE POLICY admin_manage_pricing_adjustments ON pricing_adjustments
  USING (auth.uid()::text = created_by OR current_setting('app.user_role', true) = 'admin')
  WITH CHECK (current_setting('app.user_role', true) = 'admin');

-- RLS Policy: Allow public (guests) to view pricing adjustments (for price display)
CREATE POLICY guests_can_view_pricing_adjustments ON pricing_adjustments
  FOR SELECT
  USING (true);

COMMIT;
