import { supabase } from './client';

export interface AvailabilityData {
  date: string;
  available: boolean;
  reason?: 'booked' | 'blocked';
}

export interface AvailabilityResponse {
  dates: AvailabilityData[];
  nightly_rate_sek: number;
  property_name: string;
}

// Get available dates for a date range
export async function getAvailableDates(
  startDate: string,
  endDate: string
): Promise<AvailabilityResponse> {
  // Get booked dates
  const { data: bookedData, error: bookedError } = await supabase
    .from('bookings')
    .select('check_in_date, check_out_date')
    .in('status', ['accepted', 'pending'])
    .lt('check_in_date', endDate)
    .gt('check_out_date', startDate);

  if (bookedError) throw bookedError;

  // Get blocked dates
  const { data: blockedData, error: blockedError } = await supabase
    .from('blocked_dates')
    .select('start_date, end_date')
    .lt('start_date', endDate)
    .gt('end_date', startDate);

  if (blockedError) throw blockedError;

  // Build a set of unavailable dates
  const unavailableDates = new Set<string>();

  // Add booked dates
  bookedData?.forEach((booking) => {
    let current = new Date(booking.check_in_date);
    const end = new Date(booking.check_out_date);
    while (current < end) {
      unavailableDates.add(current.toISOString().split('T')[0]);
      current.setDate(current.getDate() + 1);
    }
  });

  // Add blocked dates (with reason 'blocked')
  blockedData?.forEach((block) => {
    let current = new Date(block.start_date);
    const end = new Date(block.end_date);
    while (current < end) {
      unavailableDates.add(`${current.toISOString().split('T')[0]}:blocked`);
      current.setDate(current.getDate() + 1);
    }
  });

  // Generate date range
  const dates: AvailabilityData[] = [];
  let current = new Date(startDate);
  const end = new Date(endDate);

  while (current <= end) {
    const dateStr = current.toISOString().split('T')[0];
    const isBlocked = unavailableDates.has(`${dateStr}:blocked`);
    const isBooked = unavailableDates.has(dateStr);

    dates.push({
      date: dateStr,
      available: !isBlocked && !isBooked,
      reason: isBlocked ? 'blocked' : isBooked ? 'booked' : undefined,
    });

    current.setDate(current.getDate() + 1);
  }

  return {
    dates,
    nightly_rate_sek: 1200, // TODO: Fetch from Sanity CMS
    property_name: 'Storhogna House',
  };
}

// Check if a specific date range is available
export async function checkDateRangeAvailability(
  startDate: string,
  endDate: string
): Promise<{ available: boolean; conflicts?: any[] }> {
  // Check bookings
  const { data: bookings, error: bookingError } = await supabase
    .from('bookings')
    .select('id, check_in_date, check_out_date, guest_name')
    .in('status', ['accepted', 'pending'])
    .lt('check_in_date', endDate)
    .gt('check_out_date', startDate);

  if (bookingError) throw bookingError;

  // Check blocked dates
  const { data: blocked, error: blockedError } = await supabase
    .from('blocked_dates')
    .select('id, start_date, end_date, reason')
    .lt('start_date', endDate)
    .gt('end_date', startDate);

  if (blockedError) throw blockedError;

  const conflicts = [...(bookings || []), ...(blocked || [])];

  return {
    available: conflicts.length === 0,
    conflicts: conflicts.length > 0 ? conflicts : undefined,
  };
}

// Get blocked dates
export async function getBlockedDates(startDate: string, endDate: string) {
  const { data, error } = await supabase
    .from('blocked_dates')
    .select('*')
    .lt('start_date', endDate)
    .gt('end_date', startDate);

  if (error) throw error;

  return data;
}

// Calculate nightly rate from Sanity (TODO: integrate with Sanity CMS)
export async function getNightlyRate(): Promise<number> {
  // This will be replaced with actual Sanity CMS integration
  return 1200; // SEK
}

// Calculate booking price
export function calculatePrice(
  checkInDate: string,
  checkOutDate: string,
  nightlyRate: number
): number {
  const start = new Date(checkInDate);
  const end = new Date(checkOutDate);
  const nights = Math.floor(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  return nights * nightlyRate;
}
