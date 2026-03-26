/**
 * API routes for blocked date management
 * Feature: US6 (Admin Pricing & Date Blocking) - Date Blocking
 *
 * POST   /api/admin/blocked-dates         - Create blocked period
 * GET    /api/admin/blocked-dates         - List all blocked periods
 * GET    /api/admin/blocked-dates?from=X&to=Y - List blocked periods in range
 */

import { NextRequest, NextResponse } from 'next/server';
import { blockedDateService } from '@/lib/services/blockedDateService';
import type { CreateBlockedDateRequest, ApiResponse, BlockedDatePeriod } from '@/lib/types/pricing';

/**
 * GET /api/admin/blocked-dates
 * List all blocked periods or those in a specific date range
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    let periods;
    if (from && to) {
      periods = await blockedDateService.getBlockedPeriodsInRange(from, to);
    } else {
      periods = await blockedDateService.getAllBlockedPeriods();
    }

    return NextResponse.json({
      success: true,
      data: periods,
    } as ApiResponse<BlockedDatePeriod[]>);
  } catch (error) {
    console.error('Error fetching blocked dates:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_ERROR',
          message: error instanceof Error ? error.message : 'Failed to fetch blocked dates',
        },
      } as ApiResponse<null>,
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/blocked-dates
 * Create a new blocked date period
 */
export async function POST(request: NextRequest) {
  try {
    // For now, using a placeholder admin user ID
    // In production, extract from session/JWT token
    const adminUserId = 'admin-user-id';

    const body = (await request.json()) as CreateBlockedDateRequest;

    const period = await blockedDateService.createBlockedPeriod(body, adminUserId);

    return NextResponse.json(
      {
        success: true,
        data: period,
      } as ApiResponse<BlockedDatePeriod>,
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating blocked date period:', error);

    const errorMessage = error instanceof Error ? error.message : 'Failed to create blocked dates';

    // Return 409 Conflict if there's an overlap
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
          code: 'CREATE_ERROR',
          message: errorMessage,
        },
      } as ApiResponse<null>,
      { status: 400 }
    );
  }
}

/**
 * DELETE: Remove a blocked date range (handled by [id]/route.ts)
 */
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const blockId = searchParams.get('id');

    if (!blockId) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Block ID is required',
          },
        },
        { status: 400 }
      );
    }

    await blockedDateService.deleteBlockedPeriod(blockId);

    return NextResponse.json({
      success: true,
      data: {
        block_id: blockId,
        message: 'Block removed successfully',
      },
    });
  } catch (error) {
    console.error('Error deleting blocked date:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to remove block',
        },
      },
      { status: 500 }
    );
  }
}
