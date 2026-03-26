import { z } from 'zod';

export const bookingSchema = z.object({
  guest_name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  guest_email: z
    .string()
    .email('Please enter a valid email address'),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number (E.164 format)'),
  check_in_date: z
    .string()
    .refine(
      (date) => new Date(date) >= new Date(new Date().toDateString()),
      'Check-in date must be today or later'
    ),
  check_out_date: z
    .string(),
  num_guests: z
    .number()
    .int()
    .min(1, 'At least 1 guest required')
    .max(20, 'Maximum 20 guests allowed'),
}).refine(
  (data) => new Date(data.check_out_date) > new Date(data.check_in_date),
  {
    message: 'Check-out date must be after check-in date',
    path: ['check_out_date'],
  }
).refine(
  (data) => {
    const nights = Math.floor((new Date(data.check_out_date).getTime() - new Date(data.check_in_date).getTime()) / (1000 * 60 * 60 * 24));
    return nights <= 90;
  },
  {
    message: 'Bookings cannot exceed 90 days',
    path: ['check_out_date'],
  }
);

export type BookingInput = z.infer<typeof bookingSchema>;

// Schema for admin blocking dates
export const blockDatesSchema = z.object({
  start_date: z.string().date('Invalid date format'),
  end_date: z.string().date('Invalid date format'),
  reason: z.string().optional(),
}).refine(
  (data) => new Date(data.end_date) > new Date(data.start_date),
  {
    message: 'End date must be after start date',
    path: ['end_date'],
  }
);

export type BlockDatesInput = z.infer<typeof blockDatesSchema>;
