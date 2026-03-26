/**
 * Price calculation logic with pricing adjustments
 * Feature: US6 (Admin Pricing & Date Blocking)
 */

import type { PricingAdjustment, PriceBreakdown } from '@/lib/types/pricing';
import { getPricingAdjustmentsForDateRange, getApplicablePricingAdjustmentForDate } from '@/lib/supabase/pricingAdjustments';

/**
 * Calculate the number of nights between two dates (exclusive of checkout date)
 */
function calculateNights(checkInDate: string, checkOutDate: string): number {
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  const diffTime = checkOut.getTime() - checkIn.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

/**
 * Generate array of dates from start to end (exclusive of end)
 */
function generateDateRange(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const current = new Date(startDate);
  const end = new Date(endDate);

  while (current < end) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }

  return dates;
}

/**
 * Apply a single pricing adjustment to a base amount
 */
function applyAdjustment(baseAmount: number, adjustment: PricingAdjustment): number {
  if (adjustment.adjustment_type === 'percentage') {
    return baseAmount * (1 + adjustment.adjustment_value / 100);
  }
  // fixed_price - completely replace the base
  return adjustment.adjustment_value;
}

/**
 * Calculate final price with per-night breakdown considering all applicable adjustments
 * Most recently created rule takes precedence when there are overlaps
 */
export async function calculatePriceWithAdjustments(
  checkInDate: string,
  checkOutDate: string,
  nightlyRate: number
): Promise<PriceBreakdown> {
  const nights = calculateNights(checkInDate, checkOutDate);

  if (nights <= 0) {
    return {
      base_price: 0,
      adjustments: [],
      total_adjustments: 0,
      final_price: 0,
      breakdown_by_night: [],
    };
  }

  // Get all applicable adjustments for the date range
  const adjustments = await getPricingAdjustmentsForDateRange(checkInDate, checkOutDate);

  // Generate breakdown by night
  const dateRange = generateDateRange(checkInDate, checkOutDate);
  const breakdownByNight: PriceBreakdown['breakdown_by_night'] = [];
  let totalPrice = 0;

  for (const date of dateRange) {
    // Get the most recent (highest precedence) adjustment for this date
    const applicableAdjustment = adjustments.find(
      (adj) => new Date(adj.start_date) <= new Date(date) && new Date(date) <= new Date(adj.end_date)
    );

    let nightPrice = nightlyRate;
    if (applicableAdjustment) {
      nightPrice = applyAdjustment(nightlyRate, applicableAdjustment);
    }

    breakdownByNight.push({
      date,
      rate: nightlyRate,
      adjustment: nightPrice !== nightlyRate ? nightPrice - nightlyRate : undefined,
      night_total: nightPrice,
    });

    totalPrice += nightPrice;
  }

  // Calculate base price (without adjustments)
  const basePrice = nightlyRate * nights;

  // Calculate total adjustments
  const totalAdjustments = totalPrice - basePrice;

  // Group adjustments by type for summary
  const uniqueAdjustments: { [key: string]: PricingAdjustment } = {};
  for (const adj of adjustments) {
    const key = `${adj.id}_${adj.adjustment_type}_${adj.adjustment_value}`;
    if (!uniqueAdjustments[key]) {
      uniqueAdjustments[key] = adj;
    }
  }

  const adjustmentsSummary = Object.values(uniqueAdjustments).map((adj) => {
    let description: string;
    let amount: number;

    if (adj.adjustment_type === 'percentage') {
      const sign = adj.adjustment_value >= 0 ? '+' : '';
      description = `${sign}${adj.adjustment_value}% adjustment`;
      // For percentage, calculate the amount on base price
      amount = (basePrice * adj.adjustment_value) / 100;
    } else {
      // For fixed price, the "adjustment" is the difference from base
      description = `Fixed price: ${adj.adjustment_value} SEK/night`;
      amount = adj.adjustment_value * nights - basePrice;
    }

    return {
      type: adj.adjustment_type,
      value: adj.adjustment_value,
      description,
      amount,
    };
  });

  return {
    base_price: basePrice,
    adjustments: adjustmentsSummary,
    total_adjustments: totalAdjustments,
    final_price: totalPrice,
    breakdown_by_night: breakdownByNight,
  };
}

/**
 * Simple calculation without database lookups (for quick estimates)
 * Use this for displaying prices in UI before adjustments are fetched
 */
export function calculateSimplePrice(
  checkInDate: string,
  checkOutDate: string,
  nightlyRate: number
): number {
  const nights = calculateNights(checkInDate, checkOutDate);
  return Math.max(0, nights * nightlyRate);
}

/**
 * Calculate adjusted price for a single night
 */
export async function calculateNightPrice(date: string, nightlyRate: number): Promise<number> {
  const adjustment = await getApplicablePricingAdjustmentForDate(date);

  if (!adjustment) {
    return nightlyRate;
  }

  if (adjustment.adjustment_type === 'percentage') {
    return nightlyRate * (1 + adjustment.adjustment_value / 100);
  }

  return adjustment.adjustment_value;
}
