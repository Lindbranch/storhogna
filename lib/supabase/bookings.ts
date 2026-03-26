import { supabase, supabaseAdmin } from './client';
import type { BookingInput } from '@/lib/validation/bookingSchema';

export interface Booking {
  id: string;
  guest_email: string;
  guest_name: string;
  phone: string;
  check_in_date: string;
  check_out_date: string;
  num_guests: number;
  status: 'pending' | 'accepted' | 'denied';
  total_price: number;
  booking_notes?: string;
  created_at: string;
  updated_at: string;
}

// Create a new booking
export async function createBooking(data: BookingInput & { total_price: number }) {
  const { data: booking, error } = await supabase
    .from('bookings')
    .insert([
      {
        guest_email: data.guest_email,
        guest_name: data.guest_name,
        phone: data.phone,
        check_in_date: data.check_in_date,
        check_out_date: data.check_out_date,
        num_guests: data.num_guests,
        status: 'pending',
        total_price: data.total_price,
      },
    ])
    .select()
    .single();

  if (error) {
    // Check if it's an EXCLUDE constraint violation (overlapping dates)
    if (error.code === '23P01') {
      throw new Error('UNAVAILABLE_DATES');
    }
    throw error;
  }

  return booking as Booking;
}

// Get booking by ID (guest or admin)
export async function getBookingById(id: string) {
  const { data: booking, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Not found
    }
    throw error;
  }

  return booking as Booking;
}

// Get bookings by email (guest lookup)
export async function getBookingsByEmail(email: string) {
  const { data: bookings, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('guest_email', email)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return bookings as Booking[];
}

// List all bookings with filters (admin only)
export async function listBookings(
  status?: 'pending' | 'accepted' | 'denied' | 'all',
  search?: string,
  limit = 20,
  offset = 0
) {
  let query = supabaseAdmin.from('bookings').select('*', { count: 'exact' });

  // Filter by status
  if (status && status !== 'all') {
    query = query.eq('status', status);
  }

  // Search by guest name or email
  if (search) {
    query = query.or(
      `guest_name.ilike.%${search}%,guest_email.ilike.%${search}%`
    );
  }

  // Order and paginate
  query = query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) throw error;

  return {
    bookings: data as Booking[],
    total: count || 0,
  };
}

// Update booking status (admin only)
export async function updateBookingStatus(
  id: string,
  status: 'accepted' | 'denied',
  notes?: string
) {
  const { data: booking, error } = await supabaseAdmin
    .from('bookings')
    .update({
      status,
      booking_notes: notes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    // Check if it's an EXCLUDE constraint violation
    if (error.code === '23P01') {
      throw new Error('CONFLICT: Booking dates now conflict with another booking');
    }
    throw error;
  }

  return booking as Booking;
}

// Accept booking (updates status to 'accepted')
export async function acceptBooking(id: string) {
  return updateBookingStatus(id, 'accepted');
}

// Deny booking (updates status to 'denied' with optional reason)
export async function denyBooking(id: string, reason: string) {
  return updateBookingStatus(id, 'denied', reason);
}

// Check for overlapping bookings
export async function checkAvailability(
  checkInDate: string,
  checkOutDate: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('bookings')
    .select('id')
    .in('status', ['accepted', 'pending'])
    .lt('check_in_date', checkOutDate)
    .gt('check_out_date', checkInDate)
    .limit(1);

  if (error) throw error;

  return data.length === 0;
}

// Get bookings for a date range (for calendar display)
export async function getBookingsInRange(
  startDate: string,
  endDate: string
) {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .in('status', ['accepted', 'pending'])
    .lt('check_in_date', endDate)
    .gt('check_out_date', startDate);

  if (error) throw error;

  return data as Booking[];
}
