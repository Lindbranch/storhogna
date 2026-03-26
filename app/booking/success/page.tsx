'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface BookingDetails {
  id: string;
  guest_name: string;
  guest_email: string;
  check_in_date: string;
  check_out_date: string;
  num_guests: number;
  total_price: number;
  status: string;
}

export default function SuccessPage() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('id');
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!bookingId) {
      setLoading(false);
      return;
    }

    // Fetch booking details
    const fetchBooking = async () => {
      try {
        const response = await fetch(`/api/bookings/${bookingId}`);
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setBooking(data.data);
          }
        }
      } catch (error) {
        console.error('Error fetching booking:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId]);

  if (!bookingId) {
    return (
      <main style={styles.main}>
        <div style={styles.container}>
          <div style={styles.errorBox}>
            <h1>Booking Not Found</h1>
            <p>No booking reference provided. Please check your email for the confirmation.</p>
            <a href="/booking" style={styles.link}>
              ← Back to Booking
            </a>
          </div>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main style={styles.main}>
        <div style={styles.container}>
          <div style={styles.loadingBox}>
            <p>Loading booking details...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={styles.main}>
      <div style={styles.container}>
        <div style={styles.successBox}>
          <div style={styles.checkmark}>✓</div>

          <h1 style={styles.title}>Booking Submitted!</h1>

          <p style={styles.message}>
            Your booking request has been received. We'll review it and send you a confirmation email shortly.
          </p>

          {booking && (
            <div style={styles.detailsBox}>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Booking Reference:</span>
                <span style={styles.detailValue}>{booking.id}</span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Guest Name:</span>
                <span style={styles.detailValue}>{booking.guest_name}</span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Email:</span>
                <span style={styles.detailValue}>{booking.guest_email}</span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Check-In:</span>
                <span style={styles.detailValue}>
                  {new Date(booking.check_in_date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Check-Out:</span>
                <span style={styles.detailValue}>
                  {new Date(booking.check_out_date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Guests:</span>
                <span style={styles.detailValue}>{booking.num_guests}</span>
              </div>

              <div style={styles.divider} />

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Total Price:</span>
                <span style={styles.priceValue}>{booking.total_price} SEK</span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Status:</span>
                <span style={styles.statusBadge}>{booking.status}</span>
              </div>
            </div>
          )}

          <div style={styles.infoBox}>
            <h3 style={styles.infoTitle}>What's Next?</h3>
            <ul style={styles.infoList}>
              <li>Check your email for a confirmation message</li>
              <li>We'll review your booking request</li>
              <li>You'll receive a confirmation email once approved</li>
              <li>Check-in instructions will be sent a few days before arrival</li>
            </ul>
          </div>

          <div style={styles.actions}>
            <a href="/booking" style={styles.primaryButton}>
              Make Another Booking
            </a>
            <a href="/" style={styles.secondaryButton}>
              Back to Home
            </a>
          </div>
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
  successBox: {
    backgroundColor: '#fff',
    padding: '40px 24px',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textAlign: 'center' as const,
  },
  checkmark: {
    width: '60px',
    height: '60px',
    backgroundColor: '#4caf50',
    color: '#fff',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '32px',
    margin: '0 auto 20px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    margin: '0 0 12px 0',
    color: '#1a1a1a',
  },
  message: {
    fontSize: '16px',
    color: '#666',
    margin: '0 0 30px 0',
    lineHeight: '1.6',
  },
  detailsBox: {
    backgroundColor: '#f9f9f9',
    padding: '20px',
    borderRadius: '6px',
    marginBottom: '30px',
    textAlign: 'left' as const,
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '12px',
    fontSize: '14px',
  },
  detailLabel: {
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    color: '#1a1a1a',
    fontWeight: 'bold',
  },
  priceValue: {
    color: '#2d5a1f',
    fontWeight: 'bold',
    fontSize: '16px',
  },
  divider: {
    height: '1px',
    backgroundColor: '#ddd',
    margin: '16px 0',
  },
  statusBadge: {
    backgroundColor: '#e3f2fd',
    color: '#1976d2',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 'bold',
  },
  infoBox: {
    backgroundColor: '#e8f5e9',
    padding: '16px',
    borderRadius: '6px',
    marginBottom: '30px',
    textAlign: 'left' as const,
  },
  infoTitle: {
    fontSize: '14px',
    fontWeight: 'bold',
    margin: '0 0 10px 0',
    color: '#2d5a1f',
  },
  infoList: {
    margin: 0,
    paddingLeft: '20px',
    color: '#555',
    fontSize: '13px',
  },
  actions: {
    display: 'flex',
    gap: '12px',
    flexDirection: 'column' as const,
  },
  primaryButton: {
    display: 'inline-block',
    padding: '12px 24px',
    backgroundColor: '#4caf50',
    color: '#fff',
    textDecoration: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
    fontSize: '14px',
  },
  secondaryButton: {
    display: 'inline-block',
    padding: '12px 24px',
    backgroundColor: '#f5f5f5',
    color: '#1a1a1a',
    textDecoration: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
    fontSize: '14px',
    border: '1px solid #ddd',
  },
  errorBox: {
    backgroundColor: '#ffebee',
    padding: '24px',
    borderRadius: '8px',
    textAlign: 'center' as const,
  },
  link: {
    color: '#1976d2',
    textDecoration: 'none',
    fontWeight: 'bold',
  },
  loadingBox: {
    backgroundColor: '#fff',
    padding: '40px',
    borderRadius: '8px',
    textAlign: 'center' as const,
    color: '#666',
  },
};
