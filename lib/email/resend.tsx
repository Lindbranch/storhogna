import { Resend } from 'resend';
import { BookingConfirmation } from '@/src/emails/templates/BookingConfirmation';
import { BookingDenial } from '@/src/emails/templates/BookingDenial';
import { BookingAcceptance } from '@/src/emails/templates/BookingAcceptance';

if (!process.env.RESEND_API_KEY) {
  throw new Error('Missing RESEND_API_KEY environment variable');
}

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.RESEND_FROM_EMAIL || 'noreply@storhogna.se';

export interface SendEmailOptions {
  to: string;
  from?: string;
  replyTo?: string;
}

export const emailService = {
  async sendBookingConfirmation(
    email: SendEmailOptions,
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
    try {
      const result = await resend.emails.send({
        from: email.from || fromEmail,
        to: email.to,
        subject: `Booking Confirmation - Reference ${data.booking_id}`,
        react: (
          <BookingConfirmation
            {...data}
            confirmation_url={`${process.env.NEXT_PUBLIC_APP_URL}/booking/status?id=${data.booking_id}&email=${email.to}`}
          />
        ),
      });

      if (result.error) {
        throw new Error(`Failed to send booking confirmation: ${result.error.message}`);
      }

      console.log(`Booking confirmation email sent to ${email.to}:`, result.data?.id);
      return { success: true, id: result.data?.id };
    } catch (error) {
      console.error('Error sending booking confirmation email:', error);
      throw error;
    }
  },

  async sendBookingAcceptance(
    email: SendEmailOptions,
    data: {
      booking_id: string;
      guest_name: string;
      check_in_date: string;
      check_out_date: string;
      num_guests: number;
      total_price: number;
    }
  ) {
    try {
      const result = await resend.emails.send({
        from: email.from || fromEmail,
        to: email.to,
        subject: `Your Booking is Confirmed - ${data.booking_id}`,
        react: (
          <BookingAcceptance
            {...data}
            booking_url={`${process.env.NEXT_PUBLIC_APP_URL}/booking/status?id=${data.booking_id}&email=${email.to}`}
          />
        ),
      });

      if (result.error) {
        throw new Error(`Failed to send booking acceptance: ${result.error.message}`);
      }

      console.log(`Booking acceptance email sent to ${email.to}:`, result.data?.id);
      return { success: true, id: result.data?.id };
    } catch (error) {
      console.error('Error sending booking acceptance email:', error);
      throw error;
    }
  },

  async sendBookingDenial(
    email: SendEmailOptions,
    data: {
      booking_id: string;
      guest_name: string;
      check_in_date: string;
      check_out_date: string;
      reason: string;
    }
  ) {
    try {
      const result = await resend.emails.send({
        from: email.from || fromEmail,
        to: email.to,
        subject: `Booking Request Update - ${data.booking_id}`,
        react: (
          <BookingDenial
            {...data}
            rebook_url={`${process.env.NEXT_PUBLIC_APP_URL}/booking`}
          />
        ),
      });

      if (result.error) {
        throw new Error(`Failed to send booking denial: ${result.error.message}`);
      }

      console.log(`Booking denial email sent to ${email.to}:`, result.data?.id);
      return { success: true, id: result.data?.id };
    } catch (error) {
      console.error('Error sending booking denial email:', error);
      throw error;
    }
  },
};
