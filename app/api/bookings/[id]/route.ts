import { NextRequest, NextResponse } from 'next/server';
import { getBookingById, acceptBooking, denyBooking } from '@/lib/supabase/bookings';
import {
  sendBookingAcceptanceEmail,
  sendBookingDenialEmail,
} from '@/app/actions/emailActions';

// GET: Get booking details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const booking = await getBookingById(resolvedParams.id);

    if (!booking) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'BOOKING_NOT_FOUND',
            message: 'Booking not found',
            hints: [
              'Check your booking ID and email address',
              'Resend confirmation email for correct details',
            ],
          },
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error('Error fetching booking:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch booking',
        },
      },
      { status: 500 }
    );
  }
}

// PATCH: Accept or deny booking
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const body = await request.json();
    const { action, reason } = body;

    if (!action || !['accept', 'deny'].includes(action)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid action. Must be "accept" or "deny"',
          },
        },
        { status: 400 }
      );
    }

    const booking = await getBookingById(resolvedParams.id);

    if (!booking) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'BOOKING_NOT_FOUND',
            message: 'Booking not found',
          },
        },
        { status: 404 }
      );
    }

    if (booking.status !== 'pending') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_STATUS_TRANSITION',
            message: `Cannot ${action} a booking that is not pending`,
            details: {
              current_status: booking.status,
            },
          },
        },
        { status: 400 }
      );
    }

    if (action === 'accept') {
      // Accept booking
      const updatedBooking = await acceptBooking(resolvedParams.id);

      // Send acceptance email (fire and forget)
      sendBookingAcceptanceEmail({
        booking_id: updatedBooking.id,
        guest_email: updatedBooking.guest_email,
        guest_name: updatedBooking.guest_name,
        check_in_date: updatedBooking.check_in_date,
        check_out_date: updatedBooking.check_out_date,
        num_guests: updatedBooking.num_guests,
        total_price: updatedBooking.total_price,
      }).catch((error) => {
        console.error(
          `Failed to send acceptance email for booking ${resolvedParams.id}:`,
          error
        );
      });

      return NextResponse.json({
        success: true,
        data: {
          booking_id: updatedBooking.id,
          status: updatedBooking.status,
          guest_name: updatedBooking.guest_name,
          check_in_date: updatedBooking.check_in_date,
          check_out_date: updatedBooking.check_out_date,
          status_changed_at: updatedBooking.updated_at,
        },
        meta: {
          message: 'Booking accepted. Confirmation email sent to guest.',
        },
      });
    } else {
      // Deny booking
      if (!reason) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Reason is required for denial',
            },
          },
          { status: 400 }
        );
      }

      const updatedBooking = await denyBooking(resolvedParams.id, reason);

      // Send denial email (fire and forget)
      sendBookingDenialEmail({
        booking_id: updatedBooking.id,
        guest_email: updatedBooking.guest_email,
        guest_name: updatedBooking.guest_name,
        check_in_date: updatedBooking.check_in_date,
        check_out_date: updatedBooking.check_out_date,
        reason,
      }).catch((error) => {
        console.error(
          `Failed to send denial email for booking ${resolvedParams.id}:`,
          error
        );
      });

      return NextResponse.json({
        success: true,
        data: {
          booking_id: updatedBooking.id,
          status: updatedBooking.status,
          guest_name: updatedBooking.guest_name,
          reason: updatedBooking.booking_notes,
          status_changed_at: updatedBooking.updated_at,
        },
        meta: {
          message: 'Booking denied. Notification email sent to guest.',
        },
      });
    }
  } catch (error) {
    console.error('Error updating booking:', error);

    // Handle EXCLUDE constraint violation
    if (
      error instanceof Error &&
      error.message.includes('CONFLICT: Booking dates now conflict')
    ) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'CONFLICT',
            message: 'Cannot accept: selected dates now conflict with another booking',
            hints: [
              'Check the calendar for other bookings',
              'Deny this booking and notify guest',
            ],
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
          message: 'Failed to update booking',
        },
      },
      { status: 500 }
    );
  }
}
