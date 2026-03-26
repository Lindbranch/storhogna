'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface BookingDetails {
  id: string;
  guest_name: string;
  guest_email: string;
  phone: string;
  check_in_date: string;
  check_out_date: string;
  num_guests: number;
  total_price: number;
  status: 'pending' | 'accepted' | 'denied';
  created_at: string;
  booking_notes?: string;
}

export default function BookingStatusPage() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('id');
  const email = searchParams.get('email');

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchForm, setSearchForm] = useState({
    id: bookingId || '',
    email: email || '',
  });

  useEffect(() => {
    if (bookingId && email) {
      fetchBooking(bookingId, email);
    } else {
      setLoading(false);
    }
  }, [bookingId, email]);

  const fetchBooking = async (id: string, guestEmail: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/bookings/${id}`);

      if (!response.ok) {
        if (response.status === 404) {
          setError('Booking not found. Please check your booking ID and email.');
        } else {
          setError('Failed to fetch booking. Please try again.');
        }
        setBooking(null);
        return;
      }

      const data = await response.json();
      if (data.success && data.data.guest_email === guestEmail) {
        setBooking(data.data);
      } else {
        setError('Booking email does not match. Please verify your details.');
        setBooking(null);
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error('Error fetching booking:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchForm.id && searchForm.email) {
      fetchBooking(searchForm.id, searchForm.email);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return { bg: '#e8f5e9', color: '#2d5a1f' };
      case 'denied':
        return { bg: '#ffebee', color: '#b71c1c' };
      case 'pending':
      default:
        return { bg: '#e3f2fd', color: '#1565c0' };
    }
  };

  const statusColor = booking ? getStatusColor(booking.status) : null;

  return (
    <main style={styles.main}>
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.title}>Check Your Booking</h1>

          <form onSubmit={handleSearch} style={styles.searchForm}>
            <div style={styles.formGroup}>
              <label htmlFor="id" style={styles.label}>
                Booking ID
              </label>
              <input
                type="text"
                id="id"
                value={searchForm.id}
                onChange={(e) =>
                  setSearchForm((prev) => ({ ...prev, id: e.target.value }))
                }
                placeholder="Your booking reference number"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label htmlFor="email" style={styles.label}>
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={searchForm.email}
                onChange={(e) =>
                  setSearchForm((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder="Your email address"
                style={styles.input}
              />
            </div>

            <button type="submit" style={styles.searchButton} disabled={loading}>
              {loading ? 'Searching...' : 'Look Up Booking'}
            </button>
          </form>

          {error && (
            <div style={styles.errorBox}>
              <p style={styles.errorText}>{error}</p>
            </div>
          )}

          {booking && (
            <div style={styles.bookingDetails}>
              <div style={styles.statusSection}>
                <h2 style={styles.sectionTitle}>Booking Status</h2>
                <div
                  style={{
                    ...styles.statusBadge,
                    backgroundColor: statusColor?.bg,
                    color: statusColor?.color,
                  }}
                >
                  {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </div>
              </div>

              <div style={styles.detailsGrid}>
                <div style={styles.detailItem}>
                  <span style={styles.label}>Booking ID</span>
                  <span style={styles.value}>{booking.id}</span>
                </div>

                <div style={styles.detailItem}>
                  <span style={styles.label}>Guest Name</span>
                  <span style={styles.value}>{booking.guest_name}</span>
                </div>

                <div style={styles.detailItem}>
                  <span style={styles.label}>Email</span>
                  <span style={styles.value}>{booking.guest_email}</span>
                </div>

                <div style={styles.detailItem}>
                  <span style={styles.label}>Phone</span>
                  <span style={styles.value}>{booking.phone}</span>
                </div>

                <div style={styles.detailItem}>
                  <span style={styles.label}>Check-In</span>
                  <span style={styles.value}>
                    {new Date(booking.check_in_date).toLocaleDateString()}
                  </span>
                </div>

                <div style={styles.detailItem}>
                  <span style={styles.label}>Check-Out</span>
                  <span style={styles.value}>
                    {new Date(booking.check_out_date).toLocaleDateString()}
                  </span>
                </div>

                <div style={styles.detailItem}>
                  <span style={styles.label}>Guests</span>
                  <span style={styles.value}>{booking.num_guests}</span>
                </div>

                <div style={styles.detailItem}>
                  <span style={styles.label}>Total Price</span>
                  <span style={{ ...styles.value, color: '#2d5a1f', fontWeight: 'bold' }}>
                    {booking.total_price} SEK
                  </span>
                </div>
              </div>

              {booking.status === 'denied' && booking.booking_notes && (
                <div style={styles.notesBox}>
                  <h3 style={styles.notesTitle}>Reason for Denial</h3>
                  <p style={styles.notesText}>{booking.booking_notes}</p>
                </div>
              )}

              <div style={styles.actions}>
                <a href="/booking" style={styles.primaryButton}>
                  Make Another Booking
                </a>
              </div>
            </div>
          )}

          {!booking && !error && !loading && (
            <div style={styles.emptyState}>
              <p>Enter your booking ID and email address above to check your booking status.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

const styles = {
  main: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    padding: '40px 20px',
  },
  container: {
    maxWidth: '600px',
    margin: '0 auto',
  },
  card: {
    backgroundColor: '#fff',
    padding: '32px 24px',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    margin: '0 0 24px 0',
    color: '#1a1a1a',
  },
  searchForm: {
    marginBottom: '24px',
  },
  formGroup: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '6px',
    color: '#333',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontFamily: 'inherit',
    boxSizing: 'border-box' as const,
  },
  searchButton: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#4caf50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  errorBox: {
    backgroundColor: '#ffebee',
    border: '1px solid #f44336',
    borderRadius: '4px',
    padding: '12px',
    marginBottom: '16px',
  },
  errorText: {
    color: '#b71c1c',
    fontSize: '14px',
    margin: 0,
  },
  bookingDetails: {
    marginTop: '24px',
  },
  statusSection: {
    marginBottom: '24px',
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 'bold',
    margin: '0 0 12px 0',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '8px 16px',
    borderRadius: '20px',
    fontWeight: 'bold',
    fontSize: '14px',
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginBottom: '24px',
  },
  detailItem: {
    display: 'flex',
    flexDirection: 'column' as const,
    backgroundColor: '#f5f5f5',
    padding: '12px',
    borderRadius: '4px',
  },
  value: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: '4px',
  },
  notesBox: {
    backgroundColor: '#fff3e0',
    border: '1px solid #ffb74d',
    borderRadius: '4px',
    padding: '16px',
    marginBottom: '24px',
  },
  notesTitle: {
    fontSize: '14px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    color: '#e65100',
  },
  notesText: {
    fontSize: '14px',
    color: '#bf360c',
    margin: 0,
  },
  actions: {
    display: 'flex',
    gap: '12px',
  },
  primaryButton: {
    flex: 1,
    display: 'block',
    padding: '12px 24px',
    backgroundColor: '#4caf50',
    color: '#fff',
    textDecoration: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
    fontSize: '14px',
    textAlign: 'center' as const,
  },
  emptyState: {
    textAlign: 'center' as const,
    color: '#999',
    padding: '20px',
  },
};
