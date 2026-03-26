/**
 * Date availability checking service
 * Checks for blocked dates and existing bookings
 * Feature: US6 (Admin Pricing & Date Blocking)
 */

import type { AvailabilityCheckResult, BlockedDatePeriod } from '@/lib/types/pricing';
import { checkBookingConflictWithBlockedDates } from '@/lib/supabase/blockedDates';
import { checkBookingConflict } from '@/lib/supabase/bookings';

/**
 * Check if a date range is available for booking
 * Verifies that:
 * 1. No dates are blocked
 * 2. No existing bookings overlap with the range
 */
export async function checkDateRangeAvailability(
  checkInDate: string,
  checkOutDate: string
): Promise<AvailabilityCheckResult> {
  try {
    // Check for blocked dates
    const blockedPeriod = await checkBookingConflictWithBlockedDates(checkInDate, checkOutDate);
    if (blockedPeriod) {
      return {
        available: false,
        reason: `Dates blocked: ${blockedPeriod.start_date} to ${blockedPeriod.end_date}${blockedPeriod.reason ? ` (${blockedPeriod.reason})` : ''}`,
        blocked_date_period: blockedPeriod,
      };
    }

    // Check for existing bookings
    const bookingConflict = await checkBookingConflict(checkInDate, checkOutDate);
    if (!bookingConflict) {
      return {
        available: true,
      };
    }

    return {
      available: false,
      reason: 'Dates already booked',
    };
  } catch (error) {
    console.error('Error checking date range availability:', error);
    // Default to unavailable on error
    return {
      available: false,
      reason: 'Error checking availability',
    };
  }
}

/**
 * Check if a single date is available
 */
export async function checkDateAvailability(date: string): Promise<AvailabilityCheckResult> {
  try {
    // Check if date is blocked
    const blockedPeriod = await checkBookingConflictWithBlockedDates(date, date);
    if (blockedPeriod) {
      return {
        available: false,
        reason: `Date blocked: ${blockedPeriod.reason || 'Not available'}`,
        blocked_date_period: blockedPeriod,
      };
    }

    // Check if date has existing booking
    const bookingConflict = await checkBookingConflict(date, date);
    if (!bookingConflict) {
      return {
        available: true,
      };
    }

    return {
      available: false,
      reason: 'Date already booked',
    };
  } catch (error) {
    console.error('Error checking date availability:', error);
    return {
      available: false,
      reason: 'Error checking availability',
    };
  }
}

/**
 * Check availability and provide detailed reason for UI display
 */
export async function checkAvailabilityWithDetails(
  checkInDate: string,
  checkOutDate: string
): Promise<{
  available: boolean;
  userMessage: string;
  details?: {
    blockedPeriod?: BlockedDatePeriod;
    reason: string;
  };
}> {
  const result = await checkDateRangeAvailability(checkInDate, checkOutDate);

  if (result.available) {
    return {
      available: true,
      userMessage: 'Dates are available for booking',
    };
  }

  const details = {
    blockedPeriod: result.blocked_date_period,
    reason: result.reason || 'Dates are not available',
  };

  // Different message if blocked vs booked
  let userMessage = 'These dates are not available. Please select different dates.';
  if (result.blocked_date_period) {
    userMessage = `These dates are blocked${result.blocked_date_period.reason ? ` (${result.blocked_date_period.reason})` : ''}. Please select different dates.`;
  }

  return {
    available: false,
    userMessage,
    details,
  };
}

/**
 * Validate a booking's date range for availability
 * Used before creating a booking
 */
export async function validateBookingDates(
  checkInDate: string,
  checkOutDate: string
): Promise<{ valid: boolean; error?: string }> {
  // Basic date validation
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);

  if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
    return { valid: false, error: 'Invalid date format' };
  }

  if (checkOut <= checkIn) {
    return { valid: false, error: 'Check-out date must be after check-in date' };
  }

  // Check availability
  const availability = await checkDateRangeAvailability(checkInDate, checkOutDate);
  if (!availability.available) {
    return { valid: false, error: availability.reason };
  }

  return { valid: true };
}
