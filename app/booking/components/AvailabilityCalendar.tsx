'use client';

import React, { useState } from 'react';
import { useAvailabilitySync } from '@/lib/hooks/useAvailabilitySync';
import type { AvailabilityData } from '@/lib/supabase/availability';

interface CalendarDate extends AvailabilityData {
  dayOfMonth: number;
  isCurrentMonth: boolean;
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface AvailabilityCalendarProps {
  onDatesSelected?: (checkInDate: string, checkOutDate: string) => void;
  nightlyRate?: number;
}

const DateCell = React.memo(function DateCell({
  day,
  isAvailable,
  isCurrentMonth,
  isSelected,
  isInRange,
  onHover,
  onClick,
}: {
  day: number;
  isAvailable: boolean;
  isCurrentMonth: boolean;
  isSelected: boolean;
  isInRange: boolean;
  onHover: (isHovered: boolean) => void;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      disabled={!isAvailable && isCurrentMonth}
      className={`
        w-full aspect-square rounded font-medium text-sm transition-all
        flex items-center justify-center min-h-11
        ${!isCurrentMonth ? 'text-gray-300 bg-transparent' : ''}
        ${(!isAvailable || !isCurrentMonth) && isCurrentMonth ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : ''}
        ${isAvailable && isCurrentMonth && !isSelected && !isInRange ? 'bg-green-100 text-gray-900 hover:bg-green-200 cursor-pointer' : ''}
        ${isSelected ? 'bg-blue-600 text-white font-bold shadow-md' : ''}
        ${isInRange && !isSelected ? 'bg-blue-50 text-gray-900' : ''}
      `}
      aria-label={`${day}`}
    >
      {day}
    </button>
  );
});

export function AvailabilityCalendar({
  onDatesSelected,
  nightlyRate = 1200,
}: AvailabilityCalendarProps) {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedCheckIn, setSelectedCheckIn] = useState<string | null>(null);
  const [selectedCheckOut, setSelectedCheckOut] = useState<string | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  // Calculate date range for 12 months from today
  const startOfRange = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfRange = new Date(today.getFullYear(), today.getMonth() + 12, 0);

  const { dates, loading, connected } = useAvailabilitySync(startOfRange, endOfRange);

  // Build availability map for quick lookup
  const availabilityMap = new Map<string, AvailabilityData>();
  dates.forEach((date) => {
    availabilityMap.set(date.date, date);
  });

  // Fallback: If no availability data, make all future dates available for testing
  if (dates.length === 0) {
    for (let i = 0; i < 365; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      if (!availabilityMap.has(dateStr)) {
        availabilityMap.set(dateStr, { date: dateStr, available: true });
      }
    }
  }

  // Get calendar days for current month
  const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const prevMonthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);

  const calendarDays: CalendarDate[] = [];

  // Previous month's days
  const startDay = monthStart.getDay();
  for (let i = startDay - 1; i >= 0; i--) {
    const day = prevMonthEnd.getDate() - i;
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, day);
    const dateStr = date.toISOString().split('T')[0];
    const availability = availabilityMap.get(dateStr);

    calendarDays.push({
      date: dateStr,
      dayOfMonth: day,
      isCurrentMonth: false,
      available: availability?.available || false,
      reason: availability?.reason,
    });
  }

  // Current month's days
  for (let day = 1; day <= monthEnd.getDate(); day++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateStr = date.toISOString().split('T')[0];
    const availability = availabilityMap.get(dateStr);

    calendarDays.push({
      date: dateStr,
      dayOfMonth: day,
      isCurrentMonth: true,
      available: availability?.available || false,
      reason: availability?.reason,
    });
  }

  // Next month's days
  const remainingDays = 42 - calendarDays.length; // 6 rows × 7 days
  for (let day = 1; day <= remainingDays; day++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, day);
    const dateStr = date.toISOString().split('T')[0];
    const availability = availabilityMap.get(dateStr);

    calendarDays.push({
      date: dateStr,
      dayOfMonth: day,
      isCurrentMonth: false,
      available: availability?.available || false,
      reason: availability?.reason,
    });
  }

  const handleDateClick = (dateStr: string, isAvailable: boolean, isPast: boolean) => {
    if (!isAvailable || isPast) return;

    if (!selectedCheckIn) {
      setSelectedCheckIn(dateStr);
    } else if (!selectedCheckOut && dateStr > selectedCheckIn) {
      setSelectedCheckOut(dateStr);
      onDatesSelected?.(selectedCheckIn, dateStr);
    } else {
      // Reset and start over
      setSelectedCheckIn(dateStr);
      setSelectedCheckOut(null);
    }
  };

  const monthName = currentDate.toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });

  const isInRange = (date: string) => {
    if (!selectedCheckIn || !selectedCheckOut) return false;
    return date > selectedCheckIn && date < selectedCheckOut;
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 sm:px-6">
      {/* Header with month navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={prevMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Previous month"
        >
          <span className="text-2xl">←</span>
        </button>
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">{monthName}</h2>
        <button
          onClick={nextMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Next month"
        >
          <span className="text-2xl">→</span>
        </button>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="p-4 bg-blue-50 text-blue-700 rounded-lg text-center">
          Loading calendar...
        </div>
      )}

      {/* Connection status */}
      {!connected && !loading && (
        <div className="p-3 bg-amber-50 text-amber-700 text-sm rounded-lg mb-4">
          Syncing availability (offline mode active)
        </div>
      )}

      {/* Selection status */}
      {(selectedCheckIn || selectedCheckOut) && (
        <div className="p-3 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg mb-4">
          {selectedCheckIn && !selectedCheckOut && (
            <>Check-in selected: <strong>{selectedCheckIn}</strong> — Now click checkout date</>
          )}
          {selectedCheckIn && selectedCheckOut && (
            <>
              ✓ Check-in: <strong>{selectedCheckIn}</strong> • Check-out: <strong>{selectedCheckOut}</strong>
            </>
          )}
        </div>
      )}

      {/* Calendar grid */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-2 mb-4 sm:mb-6">
          {DAYS_OF_WEEK.map((day) => (
            <div key={day} className="text-center font-semibold text-gray-600 text-xs sm:text-sm">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days grid */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((day) => {
            const isCheckIn = day.date === selectedCheckIn;
            const isCheckOut = day.date === selectedCheckOut;
            const isInSelectionRange = isInRange(day.date);
            const isPast = day.date < today.toISOString().split('T')[0];

            return (
              <div
                key={day.date}
                className="relative group"
                onMouseEnter={() => setHoveredDate(day.date)}
                onMouseLeave={() => setHoveredDate(null)}
              >
                <DateCell
                  day={day.dayOfMonth}
                  isAvailable={day.available && !isPast}
                  isCurrentMonth={day.isCurrentMonth}
                  isSelected={isCheckIn || isCheckOut}
                  isInRange={isInSelectionRange}
                  onHover={() => {}}
                  onClick={() => handleDateClick(day.date, day.available, isPast)}
                />

                {/* Hover tooltip */}
                {hoveredDate === day.date && day.isCurrentMonth && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded shadow-lg whitespace-nowrap z-10">
                    {day.available ? `${nightlyRate} SEK/night` : 'Unavailable'}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selection info */}
      {(selectedCheckIn || selectedCheckOut) && (
        <div className="mt-6 p-4 sm:p-6 bg-blue-50 rounded-lg border border-blue-200">
          <div className="space-y-2 text-sm sm:text-base">
            <div>
              <span className="font-semibold text-gray-700">Check-in:</span>{' '}
              <span className="text-gray-900">
                {selectedCheckIn ? new Date(selectedCheckIn).toLocaleDateString() : 'Select'}
              </span>
            </div>
            <div>
              <span className="font-semibold text-gray-700">Check-out:</span>{' '}
              <span className="text-gray-900">
                {selectedCheckOut ? new Date(selectedCheckOut).toLocaleDateString() : 'Select'}
              </span>
            </div>
            {selectedCheckIn && selectedCheckOut && (
              <button
                onClick={() => {
                  setSelectedCheckIn(null);
                  setSelectedCheckOut(null);
                }}
                className="mt-3 w-full px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-900 rounded-lg font-medium transition-colors"
              >
                Clear Selection
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
