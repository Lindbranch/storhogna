'use server';

import { bookingSchema, type BookingInput } from '@/lib/validation/bookingSchema';
import {
  createBooking,
  checkAvailability,
} from '@/lib/supabase/bookings';
import {
  calculatePrice,
  getNightlyRate,
} from '@/lib/supabase/availability';
import { sendBookingConfirmationEmail } from './emailActions';

interface SubmitBookingInput extends BookingInput {
  total_price?: number;
}

interface SubmitBookingResult {
  success: boolean;
  booking_id?: string;
  error?: string;
}

export async function submitBooking(
  data: SubmitBookingInput
): Promise<SubmitBookingResult> {
  try {
    // Validate input
    const validationResult = bookingSchema.safeParse(data);
    if (!validationResult.success) {
      const errors = validationResult.error.flatten().fieldErrors;
      console.error('Validation error:', errors);
      return {
        success: false,
        error: `Validation failed: ${JSON.stringify(errors)}`,
      };
    }

    const bookingInput = validationResult.data;
    console.log('Booking input valid, checking availability...');

    // Check availability
    const isAvailable = await checkAvailability(
      bookingInput.check_in_date,
      bookingInput.check_out_date
    );

    if (!isAvailable) {
      return {
        success: false,
        error: 'Selected dates are no longer available. Please select different dates.',
      };
    }

    console.log('Dates available, calculating price...');

    // Calculate price
    const nightlyRate = await getNightlyRate();
    const totalPrice = calculatePrice(
      bookingInput.check_in_date,
      bookingInput.check_out_date,
      nightlyRate
    );

    console.log('Creating booking with total price:', totalPrice);

    // Create booking
    const booking = await createBooking({
      ...bookingInput,
      total_price: totalPrice,
    });

    console.log('Booking created:', booking.id);

    // Calculate nights
    const nights = Math.floor(
      (new Date(bookingInput.check_out_date).getTime() -
        new Date(bookingInput.check_in_date).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    // Send confirmation email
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
      console.error(`Failed to send confirmation email for booking ${booking.id}:`, error);
    });

    return {
      success: true,
      booking_id: booking.id,
    };
  } catch (error) {
    console.error('Error submitting booking:', error);

    if (error instanceof Error && error.message === 'UNAVAILABLE_DATES') {
      return {
        success: false,
        error: 'Selected dates are no longer available.',
      };
    }

    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    return {
      success: false,
      error: `Failed to create booking: ${errorMsg}`,
    };
  }
}

export async function getBookingStatus(
  bookingId: string,
  email: string
): Promise<any> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/bookings/${bookingId}?email=${email}`,
      {
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.success ? data.data : null;
  } catch (error) {
    console.error('Error fetching booking status:', error);
    return null;
  }
}
