'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { AvailabilityData } from '@/lib/supabase/availability';

interface UseAvailabilitySyncResult {
  dates: AvailabilityData[];
  loading: boolean;
  error: string | null;
  connected: boolean;
  refetch: () => Promise<void>;
}

export function useAvailabilitySync(
  startDate?: Date,
  endDate?: Date
): UseAvailabilitySyncResult {
  const [dates, setDates] = useState<AvailabilityData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [lastFetch, setLastFetch] = useState<number>(0);

  const fetchAvailability = useCallback(async () => {
    try {
      setError(null);

      // Calculate date range for 12 months from today
      const start = startDate || new Date();
      const end = endDate || new Date(start.getFullYear() + 1, start.getMonth());

      const params = new URLSearchParams({
        from: start.toISOString().split('T')[0],
        to: end.toISOString().split('T')[0],
      });

      const response = await fetch(`/api/availability?${params}`, {
        cache: 'no-store',
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Availability API error:', {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
        });
        throw new Error(`Failed to fetch availability (${response.status}): ${errorText}`);
      }

      const data = await response.json();

      if (data.success && data.data?.dates) {
        setDates(data.data.dates);
      }

      setLastFetch(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load availability');
      console.error('Error fetching availability:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  useEffect(() => {
    // Only set up subscriptions once
    let isMounted = true;

    // Subscribe to real-time updates from bookings table
    const bookingsSubscription = supabase
      .channel('bookings-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
        },
        () => {
          if (isMounted) {
            setConnected(true);
            fetchAvailability();
          }
        }
      )
      .subscribe((status) => {
        if (isMounted) setConnected(status === 'SUBSCRIBED');
      });

    // Subscribe to real-time updates from blocked_dates table
    const blockedSubscription = supabase
      .channel('blocked-dates-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'blocked_dates',
        },
        () => {
          if (isMounted) {
            setConnected(true);
            fetchAvailability();
          }
        }
      )
      .subscribe((status) => {
        if (isMounted) setConnected(status === 'SUBSCRIBED');
      });

    // Fallback polling only if realtime not connected
    const pollInterval = setInterval(() => {
      if (isMounted && !connected && Date.now() - lastFetch > 30000) {
        fetchAvailability();
      }
    }, 30000); // Poll every 30 seconds instead of 5

    return () => {
      isMounted = false;
      supabase.removeChannel(bookingsSubscription);
      supabase.removeChannel(blockedSubscription);
      clearInterval(pollInterval);
    };
  }, []);

  return {
    dates,
    loading,
    error,
    connected,
    refetch: fetchAvailability,
  };
}
