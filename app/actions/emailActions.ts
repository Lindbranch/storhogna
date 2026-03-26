'use server';

import { emailService } from '@/lib/email/resend';

interface BookingData {
  booking_id: string;
  guest_email: string;
  guest_name: string;
  check_in_date: string;
  check_out_date: string;
  num_guests: number;
  num_nights: number;
  total_price: number;
  nightly_rate: number;
}

interface AcceptanceData {
  booking_id: string;
  guest_email: string;
  guest_name: string;
  check_in_date: string;
  check_out_date: string;
  num_guests: number;
  total_price: number;
}

interface DenialData {
  booking_id: string;
  guest_email: string;
  guest_name: string;
  check_in_date: string;
  check_out_date: string;
  reason: string;
}

export async function sendBookingConfirmationEmail(bookingData: BookingData) {
  try {
    const result = await emailService.sendBookingConfirmation(
      { to: bookingData.guest_email },
      {
        booking_id: bookingData.booking_id,
        guest_name: bookingData.guest_name,
        check_in_date: bookingData.check_in_date,
        check_out_date: bookingData.check_out_date,
        num_guests: bookingData.num_guests,
        num_nights: bookingData.num_nights,
        total_price: bookingData.total_price,
        nightly_rate: bookingData.nightly_rate,
      }
    );
    return { success: true, id: result.id };
  } catch (error) {
    console.error('Failed to send booking confirmation:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function sendBookingAcceptanceEmail(data: AcceptanceData) {
  try {
    const result = await emailService.sendBookingAcceptance(
      { to: data.guest_email },
      {
        booking_id: data.booking_id,
        guest_name: data.guest_name,
        check_in_date: data.check_in_date,
        check_out_date: data.check_out_date,
        num_guests: data.num_guests,
        total_price: data.total_price,
      }
    );
    return { success: true, id: result.id };
  } catch (error) {
    console.error('Failed to send booking acceptance:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function sendBookingDenialEmail(data: DenialData) {
  try {
    const result = await emailService.sendBookingDenial(
      { to: data.guest_email },
      {
        booking_id: data.booking_id,
        guest_name: data.guest_name,
        check_in_date: data.check_in_date,
        check_out_date: data.check_out_date,
        reason: data.reason,
      }
    );
    return { success: true, id: result.id };
  } catch (error) {
    console.error('Failed to send booking denial:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
