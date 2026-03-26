import { BookingActions } from '../components/BookingActions';

interface BookingDetailProps {
  params: Promise<{
    id: string;
  }>;
}

async function getBookingDetails(id: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/bookings/${id}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.success ? data.data : null;
  } catch (error) {
    console.error('Error fetching booking:', error);
    return null;
  }
}

export const metadata = {
  title: 'Booking Detail - Admin - Storhogna',
};

export default async function BookingDetailPage({ params }: BookingDetailProps) {
  const resolvedParams = await params;
  const booking = await getBookingDetails(resolvedParams.id);

  if (!booking) {
    return (
      <main style={styles.main}>
        <div style={styles.container}>
          <div style={styles.errorBox}>
            <h1>Booking Not Found</h1>
            <p>Unable to find booking {resolvedParams.id}</p>
            <a href="/admin/bookings" style={styles.backLink}>
              ← Back to Bookings
            </a>
          </div>
        </div>
      </main>
    );
  }

  const nights = Math.floor(
    (new Date(booking.check_out_date).getTime() -
      new Date(booking.check_in_date).getTime()) /
      (1000 * 60 * 60 * 24)
  );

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

  const statusColor = getStatusColor(booking.status);

  return (
    <main style={styles.main}>
      <div style={styles.container}>
        <div style={styles.header}>
          <a href="/admin/bookings" style={styles.backLink}>
            ← Back to Bookings
          </a>
          <h1 style={styles.title}>Booking Details</h1>
        </div>

        <div style={styles.grid}>
          {/* Main content */}
          <div style={styles.mainContent}>
            {/* Status section */}
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Status</h2>
              <div
                style={{
                  ...styles.statusBadge,
                  backgroundColor: statusColor.bg,
                  color: statusColor.color,
                }}
              >
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </div>
            </section>

            {/* Guest information */}
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Guest Information</h2>
              <div style={styles.detailsGrid}>
                <div>
                  <p style={styles.label}>Name</p>
                  <p style={styles.value}>{booking.guest_name}</p>
                </div>
                <div>
                  <p style={styles.label}>Email</p>
                  <a href={`mailto:${booking.guest_email}`} style={styles.link}>
                    {booking.guest_email}
                  </a>
                </div>
                <div>
                  <p style={styles.label}>Phone</p>
                  <p style={styles.value}>{booking.phone}</p>
                </div>
                <div>
                  <p style={styles.label}>Number of Guests</p>
                  <p style={styles.value}>{booking.num_guests}</p>
                </div>
              </div>
            </section>

            {/* Booking details */}
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Booking Details</h2>
              <div style={styles.detailsGrid}>
                <div>
                  <p style={styles.label}>Booking ID</p>
                  <code style={styles.code}>{booking.id}</code>
                </div>
                <div>
                  <p style={styles.label}>Check-In</p>
                  <p style={styles.value}>
                    {new Date(booking.check_in_date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p style={styles.label}>Check-Out</p>
                  <p style={styles.value}>
                    {new Date(booking.check_out_date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p style={styles.label}>Number of Nights</p>
                  <p style={styles.value}>{nights}</p>
                </div>
              </div>
            </section>

            {/* Pricing details */}
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Pricing</h2>
              <div style={styles.pricingTable}>
                <div style={styles.pricingRow}>
                  <span>Nightly Rate:</span>
                  <span>1200 SEK</span>
                </div>
                <div style={styles.pricingRow}>
                  <span>Number of Nights:</span>
                  <span>{nights}</span>
                </div>
                <div style={{ ...styles.pricingRow, ...styles.totalRow }}>
                  <span>Total Price:</span>
                  <span>{booking.total_price} SEK</span>
                </div>
              </div>
            </section>

            {booking.booking_notes && booking.status === 'denied' && (
              <section style={styles.section}>
                <h2 style={styles.sectionTitle}>Denial Reason</h2>
                <p style={styles.value}>{booking.booking_notes}</p>
              </section>
            )}
          </div>

          {/* Sidebar with actions */}
          <aside style={styles.sidebar}>
            <BookingActions booking={booking} />
          </aside>
        </div>
      </div>
    </main>
  );
}

const styles = {
  main: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    padding: '24px',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    marginBottom: '32px',
  },
  backLink: {
    color: '#1976d2',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '14px',
    marginBottom: '12px',
    display: 'inline-block',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    margin: '12px 0 0 0',
    color: '#1a1a1a',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 300px',
    gap: '24px',
  },
  mainContent: {
    // Grid main content
  },
  sidebar: {
    // Grid sidebar
  },
  section: {
    backgroundColor: '#fff',
    padding: '24px',
    borderRadius: '8px',
    marginBottom: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: '0 0 16px 0',
    color: '#1a1a1a',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '8px 16px',
    borderRadius: '20px',
    fontWeight: 'bold',
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  label: {
    fontSize: '12px',
    color: '#999',
    fontWeight: 'bold',
    textTransform: 'uppercase' as const,
    margin: '0 0 4px 0',
  },
  value: {
    fontSize: '15px',
    color: '#1a1a1a',
    margin: 0,
    fontWeight: '500',
  },
  link: {
    color: '#1976d2',
    textDecoration: 'none',
  },
  code: {
    backgroundColor: '#f5f5f5',
    padding: '6px 8px',
    borderRadius: '4px',
    fontFamily: 'monospace',
    fontSize: '13px',
  },
  pricingTable: {
    // Pricing table
  },
  pricingRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '10px 0',
    borderBottom: '1px solid #eee',
    fontSize: '14px',
  },
  totalRow: {
    fontWeight: 'bold' as const,
    fontSize: '15px',
    color: '#2d5a1f',
    borderBottom: 'none',
  },
  errorBox: {
    backgroundColor: '#ffebee',
    padding: '24px',
    borderRadius: '8px',
    textAlign: 'center' as const,
  },
};
