'use server';

export async function acceptBooking(bookingId: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/bookings/${bookingId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'accept',
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      return {
        success: false,
        error: data.error?.message || 'Failed to accept booking',
      };
    }

    const data = await response.json();
    return {
      success: true,
      data: data.data,
    };
  } catch (error) {
    console.error('Error accepting booking:', error);
    return {
      success: false,
      error: 'An error occurred while accepting the booking',
    };
  }
}

export async function denyBooking(bookingId: string, reason: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/bookings/${bookingId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'deny',
        reason,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      return {
        success: false,
        error: data.error?.message || 'Failed to deny booking',
      };
    }

    const data = await response.json();
    return {
      success: true,
      data: data.data,
    };
  } catch (error) {
    console.error('Error denying booking:', error);
    return {
      success: false,
      error: 'An error occurred while denying the booking',
    };
  }
}

export async function blockDates(
  startDate: string,
  endDate: string,
  reason?: string
) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/admin/blocked-dates`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        start_date: startDate,
        end_date: endDate,
        reason: reason || null,
      }),
    });

    if (!response.ok) {
      const data = await response.json();

      if (response.status === 409) {
        return {
          success: false,
          error: 'These dates overlap with existing blocks',
        };
      }

      return {
        success: false,
        error: data.error?.message || 'Failed to block dates',
      };
    }

    const data = await response.json();
    return {
      success: true,
      data: data.data,
    };
  } catch (error) {
    console.error('Error blocking dates:', error);
    return {
      success: false,
      error: 'An error occurred while blocking the dates',
    };
  }
}
