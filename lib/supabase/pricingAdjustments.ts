/**
 * Supabase operations for pricing adjustments
 * Feature: US6 (Admin Pricing & Date Blocking)
 */

import { supabase } from './client';
import type {
  PricingAdjustment,
  CreatePricingAdjustmentRequest,
  UpdatePricingAdjustmentRequest,
} from '@/lib/types/pricing';

/**
 * Get all pricing adjustments
 */
export async function getPricingAdjustments(): Promise<PricingAdjustment[]> {
  const { data, error } = await supabase
    .from('pricing_adjustments')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching pricing adjustments:', error);
    return [];
  }

  return (data as PricingAdjustment[]) || [];
}

/**
 * Get pricing adjustments that apply to a specific date
 * Returns rules in creation order (most recent first) for precedence
 */
export async function getPricingAdjustmentsForDate(date: string): Promise<PricingAdjustment[]> {
  const { data, error } = await supabase
    .from('pricing_adjustments')
    .select('*')
    .lte('start_date', date)
    .gte('end_date', date)
    .order('created_at', { ascending: false }); // Most recent first (highest precedence)

  if (error) {
    console.error('Error fetching pricing adjustments for date:', error);
    return [];
  }

  return (data as PricingAdjustment[]) || [];
}

/**
 * Get pricing adjustments that apply to a date range
 * Returns all rules that overlap with the range
 */
export async function getPricingAdjustmentsForDateRange(
  startDate: string,
  endDate: string
): Promise<PricingAdjustment[]> {
  const { data, error } = await supabase
    .from('pricing_adjustments')
    .select('*')
    .or(`and(lte(start_date,${endDate}),gte(end_date,${startDate}))`)
    .order('created_at', { ascending: false }); // Most recent first

  if (error) {
    console.error('Error fetching pricing adjustments for date range:', error);
    return [];
  }

  return (data as PricingAdjustment[]) || [];
}

/**
 * Create a new pricing adjustment
 */
export async function createPricingAdjustment(
  request: CreatePricingAdjustmentRequest,
  adminUserId: string
): Promise<PricingAdjustment | null> {
  // Validate percentage range
  if (
    request.adjustment_type === 'percentage' &&
    (request.adjustment_value < -100 || request.adjustment_value > 100)
  ) {
    throw new Error('Percentage adjustment must be between -100 and +100');
  }

  // Validate fixed price is positive
  if (request.adjustment_type === 'fixed_price' && request.adjustment_value <= 0) {
    throw new Error('Fixed price adjustment must be greater than 0');
  }

  const { data, error } = await supabase
    .from('pricing_adjustments')
    .insert({
      start_date: request.start_date,
      end_date: request.end_date,
      adjustment_type: request.adjustment_type,
      adjustment_value: request.adjustment_value,
      created_by: adminUserId,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating pricing adjustment:', error);
    throw new Error(`Failed to create pricing adjustment: ${error.message}`);
  }

  return data as PricingAdjustment;
}

/**
 * Update a pricing adjustment
 */
export async function updatePricingAdjustment(
  id: string,
  request: UpdatePricingAdjustmentRequest
): Promise<PricingAdjustment | null> {
  // Validate percentage range if being updated
  if (
    request.adjustment_type === 'percentage' &&
    (request.adjustment_value! < -100 || request.adjustment_value! > 100)
  ) {
    throw new Error('Percentage adjustment must be between -100 and +100');
  }

  // Validate fixed price is positive if being updated
  if (request.adjustment_type === 'fixed_price' && request.adjustment_value! <= 0) {
    throw new Error('Fixed price adjustment must be greater than 0');
  }

  const updateData: Record<string, unknown> = {};
  if (request.start_date !== undefined) updateData.start_date = request.start_date;
  if (request.end_date !== undefined) updateData.end_date = request.end_date;
  if (request.adjustment_type !== undefined) updateData.adjustment_type = request.adjustment_type;
  if (request.adjustment_value !== undefined) updateData.adjustment_value = request.adjustment_value;

  const { data, error } = await supabase
    .from('pricing_adjustments')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating pricing adjustment:', error);
    throw new Error(`Failed to update pricing adjustment: ${error.message}`);
  }

  return data as PricingAdjustment;
}

/**
 * Delete a pricing adjustment
 */
export async function deletePricingAdjustment(id: string): Promise<boolean> {
  const { error } = await supabase.from('pricing_adjustments').delete().eq('id', id);

  if (error) {
    console.error('Error deleting pricing adjustment:', error);
    throw new Error(`Failed to delete pricing adjustment: ${error.message}`);
  }

  return true;
}

/**
 * Get a specific pricing adjustment by ID
 */
export async function getPricingAdjustmentById(id: string): Promise<PricingAdjustment | null> {
  const { data, error } = await supabase
    .from('pricing_adjustments')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Not found
    }
    console.error('Error fetching pricing adjustment:', error);
    return null;
  }

  return data as PricingAdjustment;
}

/**
 * Delete multiple pricing adjustments
 */
export async function deletePricingAdjustments(ids: string[]): Promise<boolean> {
  if (ids.length === 0) return true;

  const { error } = await supabase
    .from('pricing_adjustments')
    .delete()
    .in('id', ids);

  if (error) {
    console.error('Error deleting pricing adjustments:', error);
    throw new Error(`Failed to delete pricing adjustments: ${error.message}`);
  }

  return true;
}

/**
 * Get the most recent (highest precedence) pricing adjustment for a date
 * Used to get the applicable rule that should override others
 */
export async function getApplicablePricingAdjustmentForDate(
  date: string
): Promise<PricingAdjustment | null> {
  const { data, error } = await supabase
    .from('pricing_adjustments')
    .select('*')
    .lte('start_date', date)
    .gte('end_date', date)
    .order('created_at', { ascending: false })
    .limit(1);

  if (error) {
    console.error('Error fetching applicable pricing adjustment:', error);
    return null;
  }

  return (data?.[0] as PricingAdjustment) || null;
}
