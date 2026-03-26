/**
 * Service for managing pricing adjustments
 * Feature: US6 (Admin Pricing & Date Blocking) - Dynamic Pricing
 */

import type {
  PricingAdjustment,
  CreatePricingAdjustmentRequest,
  UpdatePricingAdjustmentRequest,
} from '@/lib/types/pricing';
import * as pricingDb from '@/lib/supabase/pricingAdjustments';
import * as validation from '@/lib/admin/validation';

/**
 * Pricing Adjustment Service
 * Handles business logic for pricing rule management
 */
export const pricingAdjustmentService = {
  /**
   * Get all pricing adjustments
   */
  async getAllAdjustments(): Promise<PricingAdjustment[]> {
    return pricingDb.getPricingAdjustments();
  },

  /**
   * Get pricing adjustments for a specific date
   */
  async getAdjustmentsForDate(date: string): Promise<PricingAdjustment[]> {
    return pricingDb.getPricingAdjustmentsForDate(date);
  },

  /**
   * Get pricing adjustments for a date range
   */
  async getAdjustmentsForDateRange(startDate: string, endDate: string): Promise<PricingAdjustment[]> {
    return pricingDb.getPricingAdjustmentsForDateRange(startDate, endDate);
  },

  /**
   * Get the applicable (most recent) adjustment for a specific date
   */
  async getApplicableAdjustmentForDate(date: string): Promise<PricingAdjustment | null> {
    return pricingDb.getApplicablePricingAdjustmentForDate(date);
  },

  /**
   * Get a specific adjustment by ID
   */
  async getAdjustmentById(id: string): Promise<PricingAdjustment | null> {
    return pricingDb.getPricingAdjustmentById(id);
  },

  /**
   * Create a new pricing adjustment with validation
   */
  async createAdjustment(
    request: CreatePricingAdjustmentRequest,
    adminUserId: string
  ): Promise<PricingAdjustment> {
    // Validate request
    const validationResult = validation.validatePricingAdjustmentRequest(request);
    if (!validationResult.valid) {
      const errorMessages = validation.formatValidationErrors(validationResult.errors);
      throw new Error(
        `Validation failed: ${Object.entries(errorMessages)
          .map(([field, msg]) => `${field}: ${msg}`)
          .join('; ')}`
      );
    }

    // Create the adjustment
    const created = await pricingDb.createPricingAdjustment(request, adminUserId);
    if (!created) {
      throw new Error('Failed to create pricing adjustment');
    }

    return created;
  },

  /**
   * Update a pricing adjustment with validation
   */
  async updateAdjustment(
    id: string,
    request: UpdatePricingAdjustmentRequest
  ): Promise<PricingAdjustment> {
    // Check that adjustment exists
    const existing = await pricingDb.getPricingAdjustmentById(id);
    if (!existing) {
      throw new Error(`Pricing adjustment with ID ${id} not found`);
    }

    // Update the adjustment
    const updated = await pricingDb.updatePricingAdjustment(id, request);
    if (!updated) {
      throw new Error('Failed to update pricing adjustment');
    }

    return updated;
  },

  /**
   * Delete a pricing adjustment
   */
  async deleteAdjustment(id: string): Promise<boolean> {
    // Check that adjustment exists
    const existing = await pricingDb.getPricingAdjustmentById(id);
    if (!existing) {
      throw new Error(`Pricing adjustment with ID ${id} not found`);
    }

    return pricingDb.deletePricingAdjustment(id);
  },

  /**
   * Delete multiple pricing adjustments (bulk delete)
   */
  async deleteAdjustments(ids: string[]): Promise<boolean> {
    if (ids.length === 0) return true;
    return pricingDb.deletePricingAdjustments(ids);
  },
};
