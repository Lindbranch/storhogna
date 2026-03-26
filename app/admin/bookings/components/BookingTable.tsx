'use client';

import Link from 'next/link';

interface Booking {
  id: string;
  guest_name: string;
  guest_email: string;
  check_in_date: string;
  check_out_date: string;
  num_guests: number;
  status: string;
  total_price: number;
  created_at: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

interface BookingTableProps {
  bookings: Booking[];
  pagination: Pagination;
  currentStatus?: string;
  currentSearch?: string;
}

export function BookingTable({
  bookings,
  pagination,
  currentStatus = 'all',
  currentSearch = '',
}: BookingTableProps) {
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

  if (bookings.length === 0) {
    return (
      <div style={styles.emptyState}>
        <p>No bookings found</p>
        {currentSearch && <p style={styles.emptySubtext}>Try a different search term</p>}
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.headerRow}>
              <th style={{ ...styles.th, flex: '0.8' }}>ID</th>
              <th style={{ ...styles.th, flex: '1.2' }}>Guest Name</th>
              <th style={{ ...styles.th, flex: '1.2' }}>Email</th>
              <th style={{ ...styles.th, flex: '1' }}>Check-In</th>
              <th style={{ ...styles.th, flex: '1' }}>Check-Out</th>
              <th style={{ ...styles.th, flex: '0.7' }}>Guests</th>
              <th style={{ ...styles.th, flex: '0.8' }}>Status</th>
              <th style={{ ...styles.th, flex: '0.9' }}>Price</th>
              <th style={{ ...styles.th, flex: '0.6' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => {
              const statusColor = getStatusColor(booking.status);
              return (
                <tr key={booking.id} style={styles.row}>
                  <td style={styles.td}>
                    <code style={styles.code}>{booking.id.slice(0, 8)}</code>
                  </td>
                  <td style={styles.td}>{booking.guest_name}</td>
                  <td style={styles.td}>
                    <a
                      href={`mailto:${booking.guest_email}`}
                      style={styles.link}
                    >
                      {booking.guest_email}
                    </a>
                  </td>
                  <td style={styles.td}>
                    {new Date(booking.check_in_date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td style={styles.td}>
                    {new Date(booking.check_out_date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td style={styles.td}>{booking.num_guests}</td>
                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        backgroundColor: statusColor.bg,
                        color: statusColor.color,
                      }}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <strong>{booking.total_price}</strong> SEK
                  </td>
                  <td style={styles.td}>
                    <Link href={`/admin/bookings/${booking.id}`} style={styles.actionLink}>
                      View
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {pagination.total_pages > 1 && (
        <div style={styles.pagination}>
          {pagination.page > 1 && (
            <a
              href={`?status=${currentStatus}&page=${pagination.page - 1}${
                currentSearch ? `&search=${currentSearch}` : ''
              }`}
              style={styles.pageLink}
            >
              ← Previous
            </a>
          )}

          <span style={styles.pageInfo}>
            Page {pagination.page} of {pagination.total_pages}
          </span>

          {pagination.page < pagination.total_pages && (
            <a
              href={`?status=${currentStatus}&page=${pagination.page + 1}${
                currentSearch ? `&search=${currentSearch}` : ''
              }`}
              style={styles.pageLink}
            >
              Next →
            </a>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  tableWrapper: {
    overflowX: 'auto' as const,
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse' as const,
    fontSize: '14px',
  },
  headerRow: {
    backgroundColor: '#f5f5f5',
    borderBottom: '2px solid #ddd',
  },
  th: {
    padding: '12px',
    textAlign: 'left' as const,
    fontWeight: 'bold',
    color: '#333',
  },
  row: {
    borderBottom: '1px solid #eee',
  },
  td: {
    padding: '12px',
    color: '#555',
  },
  code: {
    backgroundColor: '#f5f5f5',
    padding: '2px 6px',
    borderRadius: '3px',
    fontFamily: 'monospace',
    fontSize: '12px',
  },
  link: {
    color: '#1976d2',
    textDecoration: 'none',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 'bold',
  },
  actionLink: {
    color: '#1976d2',
    textDecoration: 'none',
    fontWeight: 'bold',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '16px',
    padding: '16px',
    backgroundColor: '#f9f9f9',
    borderTop: '1px solid #eee',
  },
  pageLink: {
    color: '#1976d2',
    textDecoration: 'none',
    fontWeight: 'bold',
    padding: '8px 12px',
    borderRadius: '4px',
    backgroundColor: '#fff',
    border: '1px solid #ddd',
  },
  pageInfo: {
    color: '#666',
    fontSize: '13px',
  },
  emptyState: {
    backgroundColor: '#fff',
    padding: '40px 24px',
    textAlign: 'center' as const,
    borderRadius: '8px',
    color: '#999',
  },
  emptySubtext: {
    fontSize: '13px',
    color: '#bbb',
  },
};
