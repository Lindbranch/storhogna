/**
 * Type definitions for Admin Pricing & Date Blocking feature
 * Feature: US6 (Admin Pricing & Date Blocking)
 */

/**
 * Type for adjustment operations
 */
export type AdjustmentType = 'percentage' | 'fixed_price';

/**
 * Represents a blocked date period - dates when property is unavailable
 */
export interface BlockedDatePeriod {
  id: string;
  property_id: string;
  start_date: string; // ISO 8601 date format: YYYY-MM-DD
  end_date: string; // ISO 8601 date format: YYYY-MM-DD
  reason?: string; // Optional internal note for admin
  created_by: string; // Admin user ID
  created_at: string; // ISO 8601 timestamp
  updated_at: string; // ISO 8601 timestamp
}

/**
 * Represents a dynamic pricing adjustment for specific dates
 */
export interface PricingAdjustment {
  id: string;
  property_id: string;
  start_date: string; // ISO 8601 date format: YYYY-MM-DD
  end_date: string; // ISO 8601 date format: YYYY-MM-DD
  adjustment_type: AdjustmentType;
  adjustment_value: number;
  // For percentage: -100 to +100 (e.g., -10 for 10% discount, +20 for 20% surcharge)
  // For fixed_price: price in SEK (must be positive)
  applied_nights: number; // Calculated: count of nights this adjustment affects
  created_by: string; // Admin user ID
  created_at: string; // ISO 8601 timestamp
  updated_at: string; // ISO 8601 timestamp
}

/**
 * Result of checking if a date range can be booked
 */
export interface AvailabilityCheckResult {
  available: boolean;
  reason?: string; // Explanation if unavailable (e.g., "Dates blocked for maintenance")
  blocked_date_period?: BlockedDatePeriod; // If blocked, reference to the blocking
}

/**
 * Price breakdown for a booking showing calculation details
 */
export interface PriceBreakdown {
  base_price: number; // Original price per night × nights
  adjustments: {
    type: AdjustmentType;
    value: number;
    description: string; // e.g., "+20% peak season", "Fixed 800 SEK/night"
    amount: number; // Absolute amount added/subtracted
  }[];
  total_adjustments: number; // Sum of all adjustments
  final_price: number; // base_price + total_adjustments
  breakdown_by_night?: {
    date: string;
    rate: number;
    adjustment?: number;
    night_total: number;
  }[];
}

/**
 * Request to create a blocked date period
 */
export interface CreateBlockedDateRequest {
  start_date: string;
  end_date: string;
  reason?: string;
}

/**
 * Request to update a blocked date period
 */
export interface UpdateBlockedDateRequest {
  start_date?: string;
  end_date?: string;
  reason?: string;
}

/**
 * Request to create a pricing adjustment
 */
export interface CreatePricingAdjustmentRequest {
  start_date: string;
  end_date: string;
  adjustment_type: AdjustmentType;
  adjustment_value: number;
}

/**
 * Request to update a pricing adjustment
 */
export interface UpdatePricingAdjustmentRequest {
  start_date?: string;
  end_date?: string;
  adjustment_type?: AdjustmentType;
  adjustment_value?: number;
}

/**
 * API Response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

/**
 * Validation error details
 */
export interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}
