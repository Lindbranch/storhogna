'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface BookingFiltersProps {
  currentStatus?: string;
  currentSearch?: string;
}

export function BookingFilters({
  currentStatus = 'all',
  currentSearch = '',
}: BookingFiltersProps) {
  const router = useRouter();
  const [search, setSearch] = useState(currentSearch);
  const [status, setStatus] = useState(currentStatus);

  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus);
    const params = new URLSearchParams({
      status: newStatus,
      ...(search && { search }),
    });
    router.push(`/admin/bookings?${params}`);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      status,
      ...(search && { search }),
    });
    router.push(`/admin/bookings?${params}`);
  };

  const handleClear = () => {
    setSearch('');
    setStatus('all');
    router.push('/admin/bookings');
  };

  return (
    <div style={styles.container}>
      <div style={styles.filterGroup}>
        <label htmlFor="status-filter" style={styles.label}>
          Status:
        </label>
        <select
          id="status-filter"
          value={status}
          onChange={(e) => handleStatusChange(e.target.value)}
          style={styles.select}
        >
          <option value="all">All Bookings</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="denied">Denied</option>
        </select>
      </div>

      <form onSubmit={handleSearchSubmit} style={styles.filterGroup}>
        <label htmlFor="search" style={styles.label}>
          Search:
        </label>
        <input
          type="text"
          id="search"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Guest name or email..."
          style={styles.input}
        />
        <button type="submit" style={styles.searchButton}>
          Search
        </button>
      </form>

      {(search || status !== 'all') && (
        <button onClick={handleClear} style={styles.clearButton}>
          Clear Filters
        </button>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    gap: '16px',
    alignItems: 'flex-end',
    marginBottom: '24px',
    flexWrap: 'wrap' as const,
  },
  filterGroup: {
    display: 'flex',
    gap: '8px',
    alignItems: 'flex-end',
  },
  label: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#333',
    whiteSpace: 'nowrap' as const,
  },
  select: {
    padding: '8px 12px',
    fontSize: '14px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    backgroundColor: '#fff',
    cursor: 'pointer',
  },
  input: {
    padding: '8px 12px',
    fontSize: '14px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    minWidth: '200px',
  },
  searchButton: {
    padding: '8px 16px',
    fontSize: '14px',
    backgroundColor: '#4caf50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  clearButton: {
    padding: '8px 16px',
    fontSize: '14px',
    backgroundColor: '#f5f5f5',
    color: '#666',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
};
