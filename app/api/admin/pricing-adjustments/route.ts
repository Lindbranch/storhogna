/**
 * API routes for pricing adjustment management
 * Feature: US6 (Admin Pricing & Date Blocking) - Dynamic Pricing
 *
 * POST   /api/admin/pricing-adjustments         - Create pricing adjustment
 * GET    /api/admin/pricing-adjustments         - List all adjustments
 * GET    /api/admin/pricing-adjustments?from=X&to=Y - List adjustments in range
 */

import { NextRequest, NextResponse } from 'next/server';
import { pricingAdjustmentService } from '@/lib/services/pricingAdjustmentService';
import type { CreatePricingAdjustmentRequest, ApiResponse, PricingAdjustment } from '@/lib/types/pricing';

/**
 * GET /api/admin/pricing-adjustments
 * List all pricing adjustments or those in a specific date range
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    let adjustments;
    if (from && to) {
      adjustments = await pricingAdjustmentService.getAdjustmentsForDateRange(from, to);
    } else {
      adjustments = await pricingAdjustmentService.getAllAdjustments();
    }

    return NextResponse.json({
      success: true,
      data: adjustments,
    } as ApiResponse<PricingAdjustment[]>);
  } catch (error) {
    console.error('Error fetching pricing adjustments:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch pricing adjustments',
        },
      } as ApiResponse<null>,
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/pricing-adjustments
 * Create a new pricing adjustment
 */
export async function POST(request: NextRequest) {
  try {
    // For now, using a placeholder admin user ID
    // In production, extract from session/JWT token
    const adminUserId = 'admin-user-id';

    const body = (await request.json()) as CreatePricingAdjustmentRequest;

    const adjustment = await pricingAdjustmentService.createAdjustment(body, adminUserId);

    return NextResponse.json(
      {
        success: true,
        data: adjustment,
      } as ApiResponse<PricingAdjustment>,
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating pricing adjustment:', error);

    const errorMessage = error instanceof Error ? error.message : 'Failed to create pricing adjustment';

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'CREATE_ERROR',
          message: errorMessage,
        },
      } as ApiResponse<null>,
      { status: 400 }
    );
  }
}
