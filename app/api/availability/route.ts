import { NextRequest, NextResponse } from 'next/server';
import { getAvailableDates } from '@/lib/supabase/availability';

// GET: Get availability for a date range
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    // Validate parameters
    if (!from || !to) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required parameters',
            details: {
              from: !from ? 'Start date (YYYY-MM-DD) is required' : undefined,
              to: !to ? 'End date (YYYY-MM-DD) is required' : undefined,
            },
          },
        },
        { status: 400 }
      );
    }

    // Validate date format
    const fromDate = new Date(from);
    const toDate = new Date(to);

    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid date format. Use YYYY-MM-DD',
          },
        },
        { status: 400 }
      );
    }

    // Validate date range
    if (fromDate >= toDate) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'End date must be after start date',
          },
        },
        { status: 400 }
      );
    }

    // Limit date range to 12 months
    const monthsDiff = (toDate.getFullYear() - fromDate.getFullYear()) * 12 +
      (toDate.getMonth() - fromDate.getMonth());

    if (monthsDiff > 12) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Date range cannot exceed 12 months',
            hints: [
              'Split your query into smaller ranges',
              'Use month-level granularity',
            ],
          },
        },
        { status: 400 }
      );
    }

    // Get availability
    const availability = await getAvailableDates(from, to);

    return NextResponse.json(
      {
        success: true,
        data: availability,
      },
      {
        headers: {
          'Cache-Control': 'max-age=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching availability:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch availability',
        },
      },
      { status: 500 }
    );
  }
}
