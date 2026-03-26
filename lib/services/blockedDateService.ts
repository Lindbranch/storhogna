/**
 * Service for managing blocked date periods
 * Feature: US6 (Admin Pricing & Date Blocking) - Date Blocking
 */

import type {
  BlockedDatePeriod,
  CreateBlockedDateRequest,
  UpdateBlockedDateRequest,
} from '@/lib/types/pricing';
import * as blockedDatesDb from '@/lib/supabase/blockedDates';
import * as validation from '@/lib/admin/validation';

/**
 * Blocked Date Service
 * Handles business logic for blocked date management
 */
export const blockedDateService = {
  /**
   * Check if a date is blocked
   */
  async isDateBlocked(date: string): Promise<boolean> {
    return blockedDatesDb.isDateBlocked(date);
  },

  /**
   * Check if a date range is available (not blocked, no bookings)
   */
  async checkAvailability(startDate: string, endDate: string): Promise<boolean> {
    const blockedPeriod = await blockedDatesDb.checkDateRangeOverlap(startDate, endDate);
    return !blockedPeriod;
  },

  /**
   * Get all blocked date periods
   */
  async getAllBlockedPeriods(): Promise<BlockedDatePeriod[]> {
    return blockedDatesDb.getBlockedDatePeriods();
  },

  /**
   * Get blocked date periods in a specific range
   */
  async getBlockedPeriodsInRange(startDate: string, endDate: string): Promise<BlockedDatePeriod[]> {
    return blockedDatesDb.getBlockedDatePeriodsInRange(startDate, endDate);
  },

  /**
   * Get a specific blocked period by ID
   */
  async getBlockedPeriodById(id: string): Promise<BlockedDatePeriod | null> {
    return blockedDatesDb.getBlockedDatePeriodById(id);
  },

  /**
   * Create a new blocked date period with validation
   */
  async createBlockedPeriod(
    request: CreateBlockedDateRequest,
    adminUserId: string
  ): Promise<BlockedDatePeriod> {
    // Validate request
    const validationResult = await validation.validateBlockedDateRequest(request);
    if (!validationResult.valid) {
      const errorMessages = validation.formatValidationErrors(validationResult.errors);
      throw new Error(
        `Validation failed: ${Object.entries(errorMessages)
          .map(([field, msg]) => `${field}: ${msg}`)
          .join('; ')}`
      );
    }

    // Create the blocked period
    const created = await blockedDatesDb.createBlockedDatePeriod(request, adminUserId);
    if (!created) {
      throw new Error('Failed to create blocked date period');
    }

    return created;
  },

  /**
   * Update a blocked date period with validation
   */
  async updateBlockedPeriod(
    id: string,
    request: UpdateBlockedDateRequest
  ): Promise<BlockedDatePeriod> {
    // Check that period exists
    const existing = await blockedDatesDb.getBlockedDatePeriodById(id);
    if (!existing) {
      throw new Error(`Blocked date period with ID ${id} not found`);
    }

    // Merge with existing data for validation
    const mergedRequest: CreateBlockedDateRequest = {
      start_date: request.start_date || existing.start_date,
      end_date: request.end_date || existing.end_date,
      reason: request.reason !== undefined ? request.reason : existing.reason,
    };

    // Validate merged request
    const validationResult = await validation.validateBlockedDateRequest(mergedRequest);
    if (!validationResult.valid) {
      const errorMessages = validation.formatValidationErrors(validationResult.errors);
      throw new Error(
        `Validation failed: ${Object.entries(errorMessages)
          .map(([field, msg]) => `${field}: ${msg}`)
          .join('; ')}`
      );
    }

    // Update the period
    const updated = await blockedDatesDb.updateBlockedDatePeriod(id, request);
    if (!updated) {
      throw new Error('Failed to update blocked date period');
    }

    return updated;
  },

  /**
   * Delete a blocked date period
   */
  async deleteBlockedPeriod(id: string): Promise<boolean> {
    // Check that period exists
    const existing = await blockedDatesDb.getBlockedDatePeriodById(id);
    if (!existing) {
      throw new Error(`Blocked date period with ID ${id} not found`);
    }

    return blockedDatesDb.deleteBlockedDatePeriod(id);
  },

  /**
   * Get blocking conflict details for a date range
   */
  async getBlockingConflict(startDate: string, endDate: string): Promise<BlockedDatePeriod | null> {
    return blockedDatesDb.checkDateRangeOverlap(startDate, endDate);
  },

  /**
   * Check if a date range overlaps with blocked dates
   */
  async hasBlockedDates(startDate: string, endDate: string): Promise<boolean> {
    const conflict = await blockedDatesDb.checkDateRangeOverlap(startDate, endDate);
    return !!conflict;
  },
};
