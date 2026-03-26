/**
 * Supabase operations for blocked date periods
 * Feature: US6 (Admin Pricing & Date Blocking)
 */

import { supabase } from './client';
import type { BlockedDatePeriod, CreateBlockedDateRequest, UpdateBlockedDateRequest } from '@/lib/types/pricing';

/**
 * Check if a date falls within any blocked period
 */
export async function isDateBlocked(date: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('blocked_date_periods')
    .select('id')
    .lte('start_date', date)
    .gte('end_date', date)
    .limit(1);

  if (error) {
    console.error('Error checking if date is blocked:', error);
    return false;
  }

  return (data?.length ?? 0) > 0;
}

/**
 * Check if a date range overlaps with any blocked period
 */
export async function checkDateRangeOverlap(
  startDate: string,
  endDate: string
): Promise<BlockedDatePeriod | null> {
  const { data, error } = await supabase
    .from('blocked_date_periods')
    .select('*')
    .or(`and(lte(start_date,${endDate}),gte(end_date,${startDate}))`)
    .limit(1);

  if (error) {
    console.error('Error checking date range overlap:', error);
    return null;
  }

  return (data?.[0] as BlockedDatePeriod) || null;
}

/**
 * Get all blocked date periods
 */
export async function getBlockedDatePeriods(): Promise<BlockedDatePeriod[]> {
  const { data, error } = await supabase
    .from('blocked_date_periods')
    .select('*')
    .order('start_date', { ascending: true });

  if (error) {
    console.error('Error fetching blocked date periods:', error);
    return [];
  }

  return (data as BlockedDatePeriod[]) || [];
}

/**
 * Get blocked date periods in a specific date range
 */
export async function getBlockedDatePeriodsInRange(
  startDate: string,
  endDate: string
): Promise<BlockedDatePeriod[]> {
  const { data, error } = await supabase
    .from('blocked_date_periods')
    .select('*')
    .or(`and(lte(start_date,${endDate}),gte(end_date,${startDate}))`)
    .order('start_date', { ascending: true });

  if (error) {
    console.error('Error fetching blocked date periods in range:', error);
    return [];
  }

  return (data as BlockedDatePeriod[]) || [];
}

/**
 * Create a new blocked date period
 */
export async function createBlockedDatePeriod(
  request: CreateBlockedDateRequest,
  adminUserId: string
): Promise<BlockedDatePeriod | null> {
  const { data, error } = await supabase
    .from('blocked_date_periods')
    .insert({
      start_date: request.start_date,
      end_date: request.end_date,
      reason: request.reason || null,
      created_by: adminUserId,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating blocked date period:', error);
    throw new Error(`Failed to create blocked dates: ${error.message}`);
  }

  return data as BlockedDatePeriod;
}

/**
 * Update a blocked date period
 */
export async function updateBlockedDatePeriod(
  id: string,
  request: UpdateBlockedDateRequest
): Promise<BlockedDatePeriod | null> {
  const { data, error } = await supabase
    .from('blocked_date_periods')
    .update({
      start_date: request.start_date,
      end_date: request.end_date,
      reason: request.reason,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating blocked date period:', error);
    throw new Error(`Failed to update blocked dates: ${error.message}`);
  }

  return data as BlockedDatePeriod;
}

/**
 * Delete a blocked date period
 */
export async function deleteBlockedDatePeriod(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('blocked_date_periods')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting blocked date period:', error);
    throw new Error(`Failed to delete blocked dates: ${error.message}`);
  }

  return true;
}

/**
 * Get a specific blocked date period by ID
 */
export async function getBlockedDatePeriodById(id: string): Promise<BlockedDatePeriod | null> {
  const { data, error } = await supabase
    .from('blocked_date_periods')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Not found
    }
    console.error('Error fetching blocked date period:', error);
    return null;
  }

  return data as BlockedDatePeriod;
}

/**
 * Check if any dates in a range are blocked, excluding a specific booking
 */
export async function checkBookingConflictWithBlockedDates(
  startDate: string,
  endDate: string
): Promise<BlockedDatePeriod | null> {
  // Check if any date in the range falls within a blocked period
  const { data, error } = await supabase
    .from('blocked_date_periods')
    .select('*')
    .lte('start_date', endDate)
    .gte('end_date', startDate)
    .limit(1);

  if (error) {
    console.error('Error checking booking conflict with blocked dates:', error);
    return null;
  }

  return (data?.[0] as BlockedDatePeriod) || null;
}
