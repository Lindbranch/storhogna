import { NextRequest, NextResponse } from 'next/server';
import { bookingSchema, type BookingInput } from '@/lib/validation/bookingSchema';
import {
  createBooking,
  listBookings,
  checkAvailability,
} from '@/lib/supabase/bookings';
import {
  calculatePrice,
  getNightlyRate,
  checkDateRangeAvailability,
} from '@/lib/supabase/availability';
import { sendBookingConfirmationEmail } from '@/app/actions/emailActions';

// POST: Create a new booking
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validationResult = bookingSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Booking validation failed',
            details: validationResult.error.flatten().fieldErrors,
          },
        },
        { status: 400 }
      );
    }

    const bookingInput = validationResult.data;

    // Check availability (pre-check for better UX)
    const availabilityCheck = await checkDateRangeAvailability(
      bookingInput.check_in_date,
      bookingInput.check_out_date
    );

    if (!availabilityCheck.available) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'UNAVAILABLE_DATES',
            message: 'Selected dates are not available',
            details: {
              conflicts: availabilityCheck.conflicts,
            },
            hints: [
              'Try different dates',
              'View the availability calendar for latest availability',
            ],
          },
        },
        { status: 409 }
      );
    }

    // Calculate price
    const nightlyRate = await getNightlyRate();
    const totalPrice = calculatePrice(
      bookingInput.check_in_date,
      bookingInput.check_out_date,
      nightlyRate
    );

    // Create booking
    const booking = await createBooking({
      ...bookingInput,
      total_price: totalPrice,
    });

    // Calculate nights for email
    const nights = Math.floor(
      (new Date(bookingInput.check_out_date).getTime() -
        new Date(bookingInput.check_in_date).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    // Send confirmation email (fire and forget, but log errors)
    sendBookingConfirmationEmail({
      booking_id: booking.id,
      guest_email: booking.guest_email,
      guest_name: booking.guest_name,
      check_in_date: booking.check_in_date,
      check_out_date: booking.check_out_date,
      num_guests: booking.num_guests,
      num_nights: nights,
      total_price: booking.total_price,
      nightly_rate: nightlyRate,
    }).catch((error) => {
      console.error(
        `Failed to send confirmation email for booking ${booking.id}:`,
        error
      );
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          booking_id: booking.id,
          status: booking.status,
          guest_name: booking.guest_name,
          guest_email: booking.guest_email,
          check_in_date: booking.check_in_date,
          check_out_date: booking.check_out_date,
          num_guests: booking.num_guests,
          num_nights: nights,
          nightly_rate_sek: nightlyRate,
          total_price_sek: booking.total_price,
          created_at: booking.created_at,
        },
        meta: {
          message:
            'Booking received. Check your email for confirmation and next steps.',
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating booking:', error);

    // Handle EXCLUDE constraint violation
    if (error instanceof Error && error.message === 'UNAVAILABLE_DATES') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'UNAVAILABLE_DATES',
            message:
              'Selected dates are no longer available. Please try different dates.',
            hints: ['Refresh the calendar to see latest availability'],
          },
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create booking. Please try again.',
        },
      },
      { status: 500 }
    );
  }
}

// GET: List all bookings (admin only)
export async function GET(request: NextRequest) {
  try {
    // Check if user is admin (for MVP, anyone authenticated is considered admin)
    // TODO: Add proper role checking

    const searchParams = request.nextUrl.searchParams;
    const status = (searchParams.get('status') as any) || 'all';
    const search = searchParams.get('search') || undefined;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    const offset = (page - 1) * limit;

    const { bookings, total } = await listBookings(status, search, limit, offset);

    return NextResponse.json({
      success: true,
      data: {
        bookings,
        pagination: {
          total,
          page,
          limit,
          total_pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Error listing bookings:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch bookings',
        },
      },
      { status: 500 }
    );
  }
}
