/**
 * Admin validation utilities for pricing and date blocking
 * Feature: US6 (Admin Pricing & Date Blocking)
 */

import type {
  CreateBlockedDateRequest,
  CreatePricingAdjustmentRequest,
  ValidationError,
} from '@/lib/types/pricing';
import { checkDateRangeOverlap } from '@/lib/supabase/blockedDates';
import { checkBookingConflict } from '@/lib/supabase/bookings';

/**
 * Validate a blocked date request
 */
export async function validateBlockedDateRequest(
  request: CreateBlockedDateRequest
): Promise<{ valid: boolean; errors: ValidationError[] }> {
  const errors: ValidationError[] = [];

  // Validate dates
  if (!request.start_date) {
    errors.push({ field: 'start_date', message: 'Start date is required' });
  } else {
    const date = new Date(request.start_date);
    if (isNaN(date.getTime())) {
      errors.push({ field: 'start_date', message: 'Invalid date format' });
    }
  }

  if (!request.end_date) {
    errors.push({ field: 'end_date', message: 'End date is required' });
  } else {
    const date = new Date(request.end_date);
    if (isNaN(date.getTime())) {
      errors.push({ field: 'end_date', message: 'Invalid date format' });
    }
  }

  // Validate date range
  if (request.start_date && request.end_date) {
    const startDate = new Date(request.start_date);
    const endDate = new Date(request.end_date);

    if (endDate < startDate) {
      errors.push({
        field: 'end_date',
        message: 'End date must be on or after start date',
      });
    }
  }

  // Validate reason length
  if (request.reason && request.reason.length > 500) {
    errors.push({
      field: 'reason',
      message: 'Reason must be 500 characters or less',
    });
  }

  // If basic validation passes, check for conflicts
  if (errors.length === 0 && request.start_date && request.end_date) {
    // Check for overlapping blocked dates
    const overlap = await checkDateRangeOverlap(request.start_date, request.end_date);
    if (overlap) {
      errors.push({
        field: 'date_range',
        message: `Date range overlaps with existing blocked period (${overlap.start_date} to ${overlap.end_date})`,
        value: { overlapping_period: overlap },
      });
    }

    // Check for existing bookings
    const booking = await checkBookingConflict(request.start_date, request.end_date);
    if (booking) {
      errors.push({
        field: 'date_range',
        message: 'Date range contains existing bookings. Please cancel bookings first.',
        value: { booking_conflict: booking },
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Validate a pricing adjustment request
 */
export function validatePricingAdjustmentRequest(
  request: CreatePricingAdjustmentRequest
): { valid: boolean; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  // Validate dates
  if (!request.start_date) {
    errors.push({ field: 'start_date', message: 'Start date is required' });
  } else {
    const date = new Date(request.start_date);
    if (isNaN(date.getTime())) {
      errors.push({ field: 'start_date', message: 'Invalid date format' });
    }
  }

  if (!request.end_date) {
    errors.push({ field: 'end_date', message: 'End date is required' });
  } else {
    const date = new Date(request.end_date);
    if (isNaN(date.getTime())) {
      errors.push({ field: 'end_date', message: 'Invalid date format' });
    }
  }

  // Validate date range
  if (request.start_date && request.end_date) {
    const startDate = new Date(request.start_date);
    const endDate = new Date(request.end_date);

    if (endDate < startDate) {
      errors.push({
        field: 'end_date',
        message: 'End date must be on or after start date',
      });
    }
  }

  // Validate adjustment type
  if (!request.adjustment_type) {
    errors.push({ field: 'adjustment_type', message: 'Adjustment type is required' });
  } else if (!['percentage', 'fixed_price'].includes(request.adjustment_type)) {
    errors.push({
      field: 'adjustment_type',
      message: 'Adjustment type must be "percentage" or "fixed_price"',
    });
  }

  // Validate adjustment value
  if (request.adjustment_value === undefined || request.adjustment_value === null) {
    errors.push({ field: 'adjustment_value', message: 'Adjustment value is required' });
  } else if (request.adjustment_type === 'percentage') {
    if (request.adjustment_value < -100 || request.adjustment_value > 100) {
      errors.push({
        field: 'adjustment_value',
        message: 'Percentage must be between -100 and +100',
        value: request.adjustment_value,
      });
    }
  } else if (request.adjustment_type === 'fixed_price') {
    if (request.adjustment_value <= 0) {
      errors.push({
        field: 'adjustment_value',
        message: 'Fixed price must be greater than 0',
        value: request.adjustment_value,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Check if admin is authorized to manage pricing/blocking
 * (This would typically be part of auth middleware)
 */
export function isAdminUser(userRole?: string): boolean {
  return userRole === 'admin' || userRole === 'super_admin';
}

/**
 * Format error messages for API response
 */
export function formatValidationErrors(errors: ValidationError[]): Record<string, string> {
  const formatted: Record<string, string> = {};
  for (const error of errors) {
    if (!formatted[error.field]) {
      formatted[error.field] = error.message;
    }
  }
  return formatted;
}

/**
 * Validate date format (YYYY-MM-DD)
 */
export function isValidDateFormat(dateStr: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) {
    return false;
  }

  const date = new Date(dateStr);
  return date instanceof Date && !isNaN(date.getTime());
}
