'use client';

import { useEffect, useState } from 'react';
import { BlockDateModal } from './BlockDateModal';

interface BookedDate {
  date: string;
  booking_id: string;
  guest_name: string;
}

interface BlockedDate {
  id: string;
  start_date: string;
  end_date: string;
  reason?: string;
}

export function AdminCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 2)); // March 2026
  const [bookedDates, setBookedDates] = useState<BookedDate[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRange, setSelectedRange] = useState<{
    start: Date | null;
    end: Date | null;
  }>({ start: null, end: null });
  const [showBlockModal, setShowBlockModal] = useState(false);

  useEffect(() => {
    fetchCalendarData();
  }, [currentDate]);

  const fetchCalendarData = async () => {
    setLoading(true);
    setError(null);

    try {
      const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 2, 0);

      // Fetch bookings for this month and next
      const bookingsResponse = await fetch(
        `/api/bookings?status=accepted&limit=100`,
        { cache: 'no-store' }
      );

      if (bookingsResponse.ok) {
        const bookingsData = await bookingsResponse.json();
        const booked: BookedDate[] = [];

        // Extract individual dates from bookings
        bookingsData.data.bookings.forEach(
          (booking: {
            id: string;
            check_in_date: string;
            check_out_date: string;
            guest_name: string;
          }) => {
            const checkIn = new Date(booking.check_in_date);
            const checkOut = new Date(booking.check_out_date);

            for (
              let date = new Date(checkIn);
              date < checkOut;
              date.setDate(date.getDate() + 1)
            ) {
              booked.push({
                date: date.toISOString().split('T')[0],
                booking_id: booking.id,
                guest_name: booking.guest_name,
              });
            }
          }
        );

        setBookedDates(booked);
      }

      // Fetch blocked dates
      const blockedResponse = await fetch(`/api/admin/blocked-dates`, {
        cache: 'no-store',
      });

      if (blockedResponse.ok) {
        const blockedData = await blockedResponse.json();
        setBlockedDates(blockedData.data || []);
      }
    } catch (err) {
      setError('Failed to load calendar data');
      console.error('Error fetching calendar:', err);
    } finally {
      setLoading(false);
    }
  };

  const isDateBooked = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return bookedDates.some((d) => d.date === dateStr);
  };

  const isDateBlocked = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return blockedDates.some((block) => {
      const start = new Date(block.start_date).toISOString().split('T')[0];
      const end = new Date(block.end_date).toISOString().split('T')[0];
      return dateStr >= start && dateStr < end;
    });
  };

  const isDateInSelection = (date: Date) => {
    if (!selectedRange.start) return false;
    if (!selectedRange.end) return date >= selectedRange.start;
    return date >= selectedRange.start && date <= selectedRange.end;
  };

  const handleDateClick = (date: Date) => {
    if (isDateBooked(date) || isDateBlocked(date)) return;

    if (!selectedRange.start) {
      setSelectedRange({ start: date, end: null });
    } else if (!selectedRange.end) {
      if (date < selectedRange.start) {
        setSelectedRange({ start: date, end: selectedRange.start });
      } else {
        setSelectedRange({ start: selectedRange.start, end: date });
      }
    } else {
      setSelectedRange({ start: date, end: null });
    }
  };

  const handleClearSelection = () => {
    setSelectedRange({ start: null, end: null });
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const monthName = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const days = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i));
  }

  return (
    <div>
      {error && (
        <div style={styles.errorBox}>
          <p style={styles.errorText}>{error}</p>
        </div>
      )}

      <div style={styles.calendarSection}>
        <div style={styles.monthHeader}>
          <button onClick={previousMonth} style={styles.navButton}>
            ← Previous
          </button>
          <h2 style={styles.monthTitle}>{monthName}</h2>
          <button onClick={nextMonth} style={styles.navButton}>
            Next →
          </button>
        </div>

        {loading ? (
          <div style={styles.loading}>Loading calendar...</div>
        ) : (
          <>
            <div style={styles.legend}>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendColor, backgroundColor: '#e8f5e9' }} />
                <span>Available</span>
              </div>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendColor, backgroundColor: '#ffebee' }} />
                <span>Booked</span>
              </div>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendColor, backgroundColor: '#fff3e0' }} />
                <span>Blocked</span>
              </div>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendColor, backgroundColor: '#e3f2fd' }} />
                <span>Selected</span>
              </div>
            </div>

            <div style={styles.calendar}>
              <div style={styles.weekdaysHeader}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} style={styles.weekday}>
                    {day}
                  </div>
                ))}
              </div>

              <div style={styles.daysGrid}>
                {days.map((date, index) => {
                  if (!date) {
                    return <div key={`empty-${index}`} style={styles.emptyDay} />;
                  }

                  const booked = isDateBooked(date);
                  const blocked = isDateBlocked(date);
                  const selected = isDateInSelection(date);

                  let backgroundColor = '#e8f5e9'; // Available
                  if (booked) backgroundColor = '#ffebee'; // Booked
                  else if (blocked) backgroundColor = '#fff3e0'; // Blocked
                  else if (selected) backgroundColor = '#e3f2fd'; // Selected

                  return (
                    <button
                      key={date.toISOString()}
                      onClick={() => handleDateClick(date)}
                      disabled={booked || blocked}
                      style={{
                        ...styles.day,
                        backgroundColor,
                        cursor: booked || blocked ? 'not-allowed' : 'pointer',
                        opacity: booked || blocked ? 0.6 : 1,
                      }}
                      title={
                        booked
                          ? 'Booked'
                          : blocked
                            ? 'Blocked'
                            : 'Click to select date range'
                      }
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedRange.start && (
              <div style={styles.selectionInfo}>
                <p style={styles.selectionText}>
                  {selectedRange.end
                    ? `Selected: ${selectedRange.start.toLocaleDateString()} to ${selectedRange.end.toLocaleDateString()}`
                    : `Start date: ${selectedRange.start.toLocaleDateString()} (click to select end date)`}
                </p>
                {selectedRange.start && selectedRange.end && (
                  <>
                    <button
                      onClick={() => setShowBlockModal(true)}
                      style={styles.blockButton}
                    >
                      Block These Dates
                    </button>
                    <button
                      onClick={handleClearSelection}
                      style={styles.clearButton}
                    >
                      Clear Selection
                    </button>
                  </>
                )}
                {selectedRange.start && !selectedRange.end && (
                  <button
                    onClick={handleClearSelection}
                    style={styles.clearButton}
                  >
                    Clear Selection
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {showBlockModal && selectedRange.start && selectedRange.end && (
        <BlockDateModal
          startDate={selectedRange.start}
          endDate={selectedRange.end}
          onClose={() => {
            setShowBlockModal(false);
            setSelectedRange({ start: null, end: null });
          }}
          onSuccess={() => {
            fetchCalendarData();
            setSelectedRange({ start: null, end: null });
            setShowBlockModal(false);
          }}
        />
      )}
    </div>
  );
}

const styles = {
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
  calendarSection: {
    // Calendar container
  },
  monthHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  navButton: {
    padding: '8px 16px',
    backgroundColor: '#2d5a1f',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
  },
  monthTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: 0,
    color: '#1a1a1a',
  },
  legend: {
    display: 'flex',
    gap: '24px',
    marginBottom: '24px',
    flexWrap: 'wrap' as const,
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#666',
  },
  legendColor: {
    width: '20px',
    height: '20px',
    borderRadius: '4px',
    border: '1px solid #ddd',
  },
  loading: {
    textAlign: 'center' as const,
    padding: '40px 20px',
    color: '#999',
    fontSize: '16px',
  },
  calendar: {
    marginBottom: '24px',
  },
  weekdaysHeader: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '4px',
    marginBottom: '8px',
  },
  weekday: {
    fontWeight: 'bold',
    textAlign: 'center' as const,
    fontSize: '12px',
    color: '#666',
    paddingBottom: '8px',
  },
  daysGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '4px',
  },
  day: {
    aspectRatio: '1',
    padding: '8px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  emptyDay: {
    // Empty grid cell
  },
  selectionInfo: {
    backgroundColor: '#f5f5f5',
    padding: '16px',
    borderRadius: '4px',
    marginTop: '16px',
  },
  selectionText: {
    margin: '0 0 12px 0',
    fontSize: '14px',
    color: '#666',
  },
  blockButton: {
    padding: '10px 16px',
    backgroundColor: '#ff9800',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
    marginRight: '8px',
  },
  clearButton: {
    padding: '10px 16px',
    backgroundColor: '#f5f5f5',
    color: '#666',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
  },
};
