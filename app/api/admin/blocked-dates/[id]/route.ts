/**
 * API routes for individual blocked date management
 * Feature: US6 (Admin Pricing & Date Blocking) - Date Blocking
 *
 * GET    /api/admin/blocked-dates/[id] - Get specific blocked period
 * PUT    /api/admin/blocked-dates/[id] - Update blocked period
 * DELETE /api/admin/blocked-dates/[id] - Delete blocked period
 */

import { NextRequest, NextResponse } from 'next/server';
import { blockedDateService } from '@/lib/services/blockedDateService';
import type { UpdateBlockedDateRequest, ApiResponse, BlockedDatePeriod } from '@/lib/types/pricing';

/**
 * GET /api/admin/blocked-dates/[id]
 * Get a specific blocked period
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const period = await blockedDateService.getBlockedPeriodById(params.id);

    if (!period) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: `Blocked period with ID ${params.id} not found`,
          },
        } as ApiResponse<null>,
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: period,
    } as ApiResponse<BlockedDatePeriod>);
  } catch (error) {
    console.error('Error fetching blocked date period:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch blocked period',
        },
      } as ApiResponse<null>,
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/blocked-dates/[id]
 * Update a blocked date period
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = (await request.json()) as UpdateBlockedDateRequest;

    const period = await blockedDateService.updateBlockedPeriod(params.id, body);

    return NextResponse.json({
      success: true,
      data: period,
    } as ApiResponse<BlockedDatePeriod>);
  } catch (error) {
    console.error('Error updating blocked date period:', error);

    const errorMessage = error instanceof Error ? error.message : 'Failed to update blocked period';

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

    if (errorMessage.includes('overlaps')) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'CONFLICT',
            message: errorMessage,
          },
        } as ApiResponse<null>,
        { status: 409 }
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
 * DELETE /api/admin/blocked-dates/[id]
 * Delete a blocked date period
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await blockedDateService.deleteBlockedPeriod(params.id);

    return NextResponse.json({
      success: true,
      data: {
        id: params.id,
        message: 'Blocked period deleted successfully',
      },
    });
  } catch (error) {
    console.error('Error deleting blocked date period:', error);

    const errorMessage = error instanceof Error ? error.message : 'Failed to delete blocked period';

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
