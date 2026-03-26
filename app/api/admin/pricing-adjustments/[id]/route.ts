/**
 * API routes for individual pricing adjustment management
 * Feature: US6 (Admin Pricing & Date Blocking) - Dynamic Pricing
 *
 * GET    /api/admin/pricing-adjustments/[id] - Get specific adjustment
 * PUT    /api/admin/pricing-adjustments/[id] - Update adjustment
 * DELETE /api/admin/pricing-adjustments/[id] - Delete adjustment
 */

import { NextRequest, NextResponse } from 'next/server';
import { pricingAdjustmentService } from '@/lib/services/pricingAdjustmentService';
import type {
  UpdatePricingAdjustmentRequest,
  ApiResponse,
  PricingAdjustment,
} from '@/lib/types/pricing';

/**
 * GET /api/admin/pricing-adjustments/[id]
 * Get a specific pricing adjustment
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const adjustment = await pricingAdjustmentService.getAdjustmentById(params.id);

    if (!adjustment) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: `Pricing adjustment with ID ${params.id} not found`,
          },
        } as ApiResponse<null>,
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: adjustment,
    } as ApiResponse<PricingAdjustment>);
  } catch (error) {
    console.error('Error fetching pricing adjustment:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch pricing adjustment',
        },
      } as ApiResponse<null>,
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/pricing-adjustments/[id]
 * Update a pricing adjustment
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = (await request.json()) as UpdatePricingAdjustmentRequest;

    const adjustment = await pricingAdjustmentService.updateAdjustment(params.id, body);

    return NextResponse.json({
      success: true,
      data: adjustment,
    } as ApiResponse<PricingAdjustment>);
  } catch (error) {
    console.error('Error updating pricing adjustment:', error);

    const errorMessage = error instanceof Error ? error.message : 'Failed to update pricing adjustment';

    if (errorMessage.includes('not found')) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: errorMessage,
          },
        } as ApiResponse<null>,
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'UPDATE_ERROR',
          message: errorMessage,
        },
      } as ApiResponse<null>,
      { status: 400 }
    );
  }
}

/**
 * DELETE /api/admin/pricing-adjustments/[id]
 * Delete a pricing adjustment
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await pricingAdjustmentService.deleteAdjustment(params.id);

    return NextResponse.json({
      success: true,
      data: {
        id: params.id,
        message: 'Pricing adjustment deleted successfully',
      },
    });
  } catch (error) {
    console.error('Error deleting pricing adjustment:', error);

    const errorMessage = error instanceof Error ? error.message : 'Failed to delete pricing adjustment';

    if (errorMessage.includes('not found')) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: errorMessage,
          },
        } as ApiResponse<null>,
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'DELETE_ERROR',
          message: errorMessage,
        },
      } as ApiResponse<null>,
      { status: 500 }
    );
  }
}
