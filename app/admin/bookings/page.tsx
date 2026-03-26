import { Suspense } from 'react';
import { BookingTable } from './components/BookingTable';
import { BookingFilters } from './components/BookingFilters';

interface AdminBookingsPageProps {
  searchParams: Promise<{
    status?: string;
    search?: string;
    page?: string;
  }>;
}

export const metadata = {
  title: 'Bookings - Admin - Storhogna',
  description: 'Manage guest bookings',
};

async function BookingsList({
  status,
  search,
  page,
}: {
  status?: string;
  search?: string;
  page?: string;
}) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const pageNum = parseInt(page || '1');
    const params = new URLSearchParams({
      status: status || 'all',
      page: String(pageNum),
      limit: '20',
      ...(search && { search }),
    });

    const response = await fetch(`${baseUrl}/api/bookings?${params}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return <div>Failed to load bookings</div>;
    }

    const data = await response.json();

    return (
      <BookingTable
        bookings={data.data.bookings}
        pagination={data.data.pagination}
        currentStatus={status || 'all'}
        currentSearch={search}
      />
    );
  } catch (error) {
    return <div>Error loading bookings</div>;
  }
}

export default async function AdminBookingsPage({
  searchParams,
}: AdminBookingsPageProps) {
  const resolvedParams = await searchParams;

  return (
    <main style={styles.main}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Manage Bookings</h1>
          <p style={styles.subtitle}>
            View and manage all guest booking requests
          </p>
        </div>

        <BookingFilters
          currentStatus={resolvedParams.status}
          currentSearch={resolvedParams.search}
        />

        <Suspense fallback={<div style={styles.loading}>Loading bookings...</div>}>
          <BookingsList
            status={resolvedParams.status}
            search={resolvedParams.search}
            page={resolvedParams.page}
          />
        </Suspense>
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
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: '16px',
    color: '#666',
    margin: 0,
  },
  loading: {
    backgroundColor: '#fff',
    padding: '24px',
    borderRadius: '8px',
    textAlign: 'center' as const,
    color: '#666',
  },
};
