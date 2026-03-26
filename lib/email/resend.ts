import { Resend } from 'resend';
import { BookingConfirmation } from '@/src/emails/templates/BookingConfirmation';
import { BookingAcceptance } from '@/src/emails/templates/BookingAcceptance';
import { BookingDenial } from '@/src/emails/templates/BookingDenial';

const apiKey = process.env.RESEND_API_KEY || 'placeholder-api-key';
const resend = new Resend(apiKey);
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
// Mock emails if: using Resend testing email OR not production
const shouldMockEmails = RESEND_FROM_EMAIL === 'onboarding@resend.dev' || process.env.NODE_ENV !== 'production';

// Runtime validation to warn if RESEND_API_KEY is not configured
if (typeof window === 'undefined' && apiKey === 'placeholder-api-key') {
  console.warn('⚠️  EMAIL MOCKING ENABLED: Emails will be logged to console instead of sent.');
}

interface SendOptions {
  to: string;
}

export const emailService = {
  async sendBookingConfirmation(
    options: SendOptions,
    data: {
      booking_id: string;
      guest_name: string;
      check_in_date: string;
      check_out_date: string;
      num_guests: number;
      num_nights: number;
      total_price: number;
      nightly_rate: number;
    }
  ) {
    // Mock email if using testing email or not in production
    if (shouldMockEmails) {
      console.log('\n📧 BOOKING CONFIRMATION EMAIL (MOCKED)');
      console.log('━'.repeat(50));
      console.log(`To: ${options.to}`);
      console.log(`From: ${RESEND_FROM_EMAIL}`);
      console.log(`Subject: Booking Confirmation - ${data.booking_id}`);
      console.log('━'.repeat(50));
      console.log(`Hi ${data.guest_name},`);
      console.log(`\nYour booking has been confirmed!`);
      console.log(`\nBooking Details:`);
      console.log(`  ID: ${data.booking_id}`);
      console.log(`  Check-in: ${data.check_in_date}`);
      console.log(`  Check-out: ${data.check_out_date}`);
      console.log(`  Guests: ${data.num_guests}`);
      console.log(`  Nights: ${data.num_nights}`);
      console.log(`  Price per night: ${data.nightly_rate} SEK`);
      console.log(`  Total: ${data.total_price} SEK`);
      console.log(`\nStatus: ${APP_URL}/booking/status?id=${data.booking_id}`);
      console.log('━'.repeat(50) + '\n');
      return { id: data.booking_id };
    }

    const response = await resend.emails.send({
      from: RESEND_FROM_EMAIL,
      to: options.to,
      subject: `Booking Confirmation - ${data.booking_id}`,
      react: BookingConfirmation({
        ...data,
        confirmation_url: `${APP_URL}/booking/status?id=${data.booking_id}`,
      }),
    });

    if (response.error) {
      throw new Error(`Failed to send confirmation email: ${response.error.message}`);
    }

    return response.data;
  },

  async sendBookingAcceptance(
    options: SendOptions,
    data: {
      booking_id: string;
      guest_name: string;
      check_in_date: string;
      check_out_date: string;
      num_guests: number;
      total_price: number;
    }
  ) {
    // Mock email if using testing email or not in production
    if (shouldMockEmails) {
      console.log('\n✅ BOOKING ACCEPTANCE EMAIL (MOCKED)');
      console.log('━'.repeat(50));
      console.log(`To: ${options.to}`);
      console.log(`From: ${RESEND_FROM_EMAIL}`);
      console.log(`Subject: Booking Accepted - ${data.booking_id}`);
      console.log('━'.repeat(50));
      console.log(`Hi ${data.guest_name},`);
      console.log(`\nYour booking has been accepted!`);
      console.log(`\nBooking Details:`);
      console.log(`  ID: ${data.booking_id}`);
      console.log(`  Check-in: ${data.check_in_date}`);
      console.log(`  Check-out: ${data.check_out_date}`);
      console.log(`  Guests: ${data.num_guests}`);
      console.log(`  Total: ${data.total_price} SEK`);
      console.log('━'.repeat(50) + '\n');
      return { id: data.booking_id };
    }

    const response = await resend.emails.send({
      from: RESEND_FROM_EMAIL,
      to: options.to,
      subject: `Booking Accepted - ${data.booking_id}`,
      react: BookingAcceptance({
        ...data,
        booking_url: `${APP_URL}/booking/status?id=${data.booking_id}`,
      }),
    });

    if (response.error) {
      throw new Error(`Failed to send acceptance email: ${response.error.message}`);
    }

    return response.data;
  },

  async sendBookingDenial(
    options: SendOptions,
    data: {
      booking_id: string;
      guest_name: string;
      check_in_date: string;
      check_out_date: string;
      reason: string;
    }
  ) {
    // Mock email if using testing email or not in production
    if (shouldMockEmails) {
      console.log('\n❌ BOOKING DENIAL EMAIL (MOCKED)');
      console.log('━'.repeat(50));
      console.log(`To: ${options.to}`);
      console.log(`From: ${RESEND_FROM_EMAIL}`);
      console.log(`Subject: Booking Update - ${data.booking_id}`);
      console.log('━'.repeat(50));
      console.log(`Hi ${data.guest_name},`);
      console.log(`\nUnfortunately, your booking has been denied.`);
      console.log(`\nReason: ${data.reason || 'No reason provided'}`);
      console.log(`\nBooking Details:`);
      console.log(`  ID: ${data.booking_id}`);
      console.log(`  Requested dates: ${data.check_in_date} to ${data.check_out_date}`);
      console.log(`\nPlease feel free to try booking different dates.`);
      console.log('━'.repeat(50) + '\n');
      return { id: data.booking_id };
    }

    const response = await resend.emails.send({
      from: RESEND_FROM_EMAIL,
      to: options.to,
      subject: `Booking Update - ${data.booking_id}`,
      react: BookingDenial({
        ...data,
        rebook_url: `${APP_URL}/booking`,
      }),
    });

    if (response.error) {
      throw new Error(`Failed to send denial email: ${response.error.message}`);
    }

    return response.data;
  },
};
