# Real-Time Availability Synchronization Research
## Comparison of Polling, SSE, and WebSockets for Next.js + Supabase Calendar Booking

**Date:** March 26, 2026
**Context:** Calendar-based booking system with real-time availability updates

---

## Executive Summary

For a Next.js + Supabase booking system, **Supabase Realtime (built on WebSockets)** is the recommended approach, complemented by a **hybrid strategy** that incorporates polling for resilience. This document compares three real-time synchronization patterns and provides implementation guidance.

---

## 1. POLLING

### Overview
Client periodically requests the server for availability updates at fixed intervals.

### Implementation Pattern
```
Client → [Request availability] → Server
         ← [Response] ←
         [Wait X seconds]
         → [Request availability] → Server
         ← [Response] ←
```

### Characteristics

| Aspect | Detail |
|--------|--------|
| **Latency** | 500ms - 60s+ (depends on interval) |
| **Complexity** | Very simple |
| **Server Load** | High - grows with number of active users |
| **Bandwidth** | Wasteful - many redundant requests |
| **Scalability** | Poor - doesn't scale to many concurrent users |
| **Cost** | Moderate to high database costs |
| **Browser Support** | 100% (works everywhere) |
| **Implementation** | `setInterval()`, React Query, TanStack Query |

### Code Example
```javascript
// Basic polling with React
import { useEffect, useState } from 'react';

export function BookingCalendar() {
  const [availability, setAvailability] = useState(null);

  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await fetch('/api/availability?date=' + selectedDate);
      const data = await res.json();
      setAvailability(data);
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [selectedDate]);

  return <div>{/* render availability */}</div>;
}
```

### Performance Implications
- **5-second intervals, 100 users:** 2,000 requests/minute (33/second)
- **5-second intervals, 1,000 users:** 20,000 requests/minute (333/second)
- Database query cost scales linearly with users

### When to Use
- Simple, low-concurrency applications
- Few simultaneous users (<50)
- Updates can tolerate 5-30 second delays
- Need maximum compatibility
- Zero infrastructure complexity

### Pros
- Simple implementation
- Works with any backend
- No special server infrastructure
- Universal browser support
- Easy to debug

### Cons
- High latency
- Server load scales poorly
- Bandwidth inefficient
- High database costs
- Poor user experience for time-sensitive bookings

---

## 2. SERVER-SENT EVENTS (SSE)

### Overview
Server maintains a persistent connection and pushes updates to clients when data changes.

### Implementation Pattern
```
Client → [Open connection] → Server
         ← [data: update 1]
         ← [data: update 2]
         ← [data: update 3]
```

### Characteristics

| Aspect | Detail |
|--------|--------|
| **Latency** | 100-500ms (server-dependent) |
| **Complexity** | Low-moderate |
| **Server Load** | Moderate (connection per client) |
| **Bandwidth** | Efficient - only sends updates |
| **Scalability** | Good up to ~10k concurrent users |
| **Cost** | Lower database costs |
| **Browser Support** | 95% (IE not supported) |
| **Implementation** | EventSource API, SvelteKit, Next.js streaming |

### Code Example
```javascript
// Server (Next.js API route)
export async function GET(req) {
  const searchParams = req.nextUrl.searchParams;
  const roomId = searchParams.get('roomId');

  // Set SSE headers
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const subscription = supabase
        .from('bookings')
        .on('*', (payload) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );
        })
        .subscribe();

      // Keep connection alive
      const keepAlive = setInterval(() => {
        controller.enqueue(encoder.encode(': keep-alive\n\n'));
      }, 30000);

      req.signal.addEventListener('abort', () => {
        clearInterval(keepAlive);
        subscription.unsubscribe();
      });
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    }
  });
}

// Client
const eventSource = new EventSource('/api/availability?roomId=' + roomId);
eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  setAvailability(data);
};
```

### Performance Implications
- **1,000 concurrent connections:** ~100MB memory overhead
- **Reduced database queries:** Only on actual changes
- **Network efficiency:** Significantly better than polling
- **CPU usage:** Low per connection

### Scalability Considerations
- Works well with horizontal scaling using Redis pub/sub
- Each server instance broadcasts to its connected clients
- Requires message broker for multi-server setup

### When to Use
- 100-5,000 concurrent users
- Server-to-client push updates
- Update frequency varies (few per minute)
- High-traffic scenarios with limited backend resources
- Applications where browser compatibility matters (IE)

### Pros
- Simple implementation
- Efficient bandwidth usage
- Lower server load than polling
- Automatic reconnection with EventSource API
- Good performance/complexity ratio
- Works through standard HTTP

### Cons
- One-directional (server → client only)
- Connection limits on older browsers
- Doesn't work with some proxies/load balancers
- No binary data support
- Requires active management of reconnections
- IE not supported

---

## 3. WEBSOCKETS

### Overview
Full-duplex persistent connection allowing bidirectional real-time communication.

### Implementation Pattern
```
Client ←→ [Bidirectional connection] ←→ Server
  ↑ send messages, receive messages ↓
```

### Characteristics

| Aspect | Detail |
|--------|--------|
| **Latency** | 50-200ms (minimal overhead) |
| **Complexity** | Moderate-high |
| **Server Load** | Moderate (scales with message frequency) |
| **Bandwidth** | Very efficient |
| **Scalability** | Excellent (10k+ concurrent connections) |
| **Cost** | Lowest database costs |
| **Browser Support** | 98% modern browsers |
| **Implementation** | Socket.IO, ws, Supabase Realtime |

### Code Example - Supabase Realtime

```javascript
// Server setup - Supabase handles WebSocket infrastructure
// Just use PostgreSQL NOTIFY for real-time events

// Client
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Subscribe to booking changes
const subscription = supabase
  .from('bookings')
  .on('INSERT', (payload) => {
    console.log('New booking:', payload.new);
    // Update availability
    updateAvailability(payload.new);
  })
  .on('UPDATE', (payload) => {
    console.log('Booking updated:', payload.new);
    updateAvailability(payload.new);
  })
  .subscribe();

// Cleanup
return () => {
  supabase.removeSubscription(subscription);
};
```

### Advanced WebSocket Example - Socket.IO

```javascript
// Server (Node.js/Express)
import { Server } from 'socket.io';

const io = new Server(server);

io.on('connection', (socket) => {
  // Join room for specific calendar/booking
  socket.on('join-calendar', (calendarId) => {
    socket.join(`calendar-${calendarId}`);
    // Send current availability
    socket.emit('availability', getCurrentAvailability(calendarId));
  });

  // Listen for booking requests
  socket.on('request-booking', async (data) => {
    const booking = await createBooking(data);
    // Broadcast to all users watching this calendar
    io.to(`calendar-${data.calendarId}`).emit('booking-created', booking);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// Client
import { io } from 'socket.io-client';

const socket = io();

socket.emit('join-calendar', calendarId);

socket.on('availability', (data) => {
  setAvailability(data);
});

socket.on('booking-created', (booking) => {
  updateUI(booking);
});
```

### Performance Implications
- **10,000 concurrent connections:** ~200-400MB memory
- **Sub-100ms latency:** Possible
- **Binary support:** For optimized data transfer
- **Message compression:** Reduces bandwidth by 80%+

### Scalability Considerations
- **Single server:** Handles 10,000+ connections
- **Scaled across servers:** Requires Redis adapter for cross-server communication
- **Database cost:** Minimal (only on actual bookings)

### When to Use
- High-concurrency scenarios (1,000+ concurrent users)
- Real-time bidirectional communication needed
- Low-latency requirements (<200ms)
- Complex interactions (live conflict detection, etc.)
- Browser support for modern clients

### Pros
- Full-duplex communication
- Lowest latency
- Most scalable
- Binary data support
- Header overhead only on initial connection
- Excellent for interactive features
- Supabase provides managed solution

### Cons
- More complex to implement
- Requires WebSocket server
- Stateful connections (harder to scale without Redis)
- Higher memory per connection
- Needs fallback for older browsers
- More debugging complexity

---

## COMPARISON TABLE

| Criteria | Polling | SSE | WebSockets |
|----------|---------|-----|-----------|
| **Latency** | 500ms-60s | 100-500ms | 50-200ms |
| **Scalability** | Poor | Good | Excellent |
| **Server Load** | High | Moderate | Moderate |
| **Database Cost** | High | Moderate | Low |
| **Implementation** | Trivial | Simple | Moderate |
| **Bandwidth** | Wasteful | Efficient | Very Efficient |
| **Browser Support** | 100% | 95% | 98% |
| **Complexity** | Low | Low-Moderate | Moderate |
| **Best for <100 users** | Yes | No | No |
| **Best for 100-1k users** | No | Yes | Yes |
| **Best for 1k+ users** | No | No | Yes |
| **Real-time feel** | Poor | Good | Excellent |

---

## RECOMMENDATION: NEXT.JS + SUPABASE HYBRID STRATEGY

### Best Approach: Supabase Realtime with Polling Fallback

For your specific stack, use **Supabase Realtime** (WebSocket-based) as the primary mechanism with intelligent polling fallback.

### Why This Strategy?

1. **Supabase Realtime is production-ready:** Managed infrastructure, automatic scaling
2. **No custom WebSocket server:** Reduces operational complexity
3. **PostgreSQL native:** Events come from database changes directly
4. **Polling fallback:** Ensures data consistency if connection drops
5. **Cost-effective:** Lower database load than pure polling
6. **Performance:** Sub-second updates in normal conditions
7. **Resilience:** Graceful degradation if WebSocket fails

### Implementation Architecture

```javascript
// hooks/useAvailability.ts
import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export function useAvailability(calendarId: string) {
  const [availability, setAvailability] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);

  // Fallback polling mechanism
  const pollAvailability = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/availability?calendarId=${calendarId}`
      );
      const data = await response.json();
      setAvailability(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, [calendarId]);

  useEffect(() => {
    // Start with immediate poll to get current state
    pollAvailability();

    // Set up Realtime subscription
    const subscription = supabase
      .from('bookings')
      .on(
        '*',
        (payload) => {
          console.log('Real-time update received');
          setIsConnected(true);
          // Update optimistically
          updateAvailabilityFromPayload(payload);
        }
      )
      .on('error', () => {
        console.warn('Realtime connection error, falling back to polling');
        setIsConnected(false);
        // Fall back to polling every 5 seconds
        const interval = setInterval(pollAvailability, 5000);
        return () => clearInterval(interval);
      })
      .subscribe(
        (status) => {
          if (status === 'SUBSCRIBED') {
            setIsConnected(true);
          } else if (status === 'CHANNEL_ERROR') {
            setIsConnected(false);
          }
        }
      );

    // Verify data periodically (background sync)
    const verifyInterval = setInterval(() => {
      if (isConnected) {
        // Only verify every 30 seconds if connected to realtime
        pollAvailability();
      }
    }, 30000);

    return () => {
      subscription.unsubscribe();
      clearInterval(verifyInterval);
    };
  }, [calendarId, pollAvailability, isConnected]);

  return {
    availability,
    isConnected,
    error,
    refresh: pollAvailability, // Allow manual refresh
  };
}
```

### Database Schema for Realtime

```sql
-- Enable Supabase Realtime on bookings table
ALTER TABLE bookings REPLICA IDENTITY FULL;

-- Create trigger for more efficient realtime events
CREATE TRIGGER bookings_realtime_trigger
  AFTER INSERT OR UPDATE OR DELETE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_realtime_bookings();

-- Create function to broadcast relevant changes only
CREATE FUNCTION public.trigger_realtime_bookings()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM pg_notify(
    'bookings:' || COALESCE(NEW.calendar_id, OLD.calendar_id),
    json_build_object(
      'event', TG_OP,
      'data', CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(NEW) END
    )::text
  );
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;
```

### Component Usage

```javascript
// pages/calendar/[id].tsx
import { useAvailability } from '@/hooks/useAvailability';

export default function CalendarPage({ params }) {
  const { availability, isConnected, error, refresh } = useAvailability(
    params.id
  );

  return (
    <div>
      {isConnected ? (
        <div className="status-connected">
          Live updates enabled
        </div>
      ) : (
        <div className="status-polling">
          Connection lost, using fallback polling
        </div>
      )}

      {error && <div className="error">{error}</div>}

      <AvailabilityGrid
        availability={availability}
        onManualRefresh={refresh}
      />
    </div>
  );
}
```

---

## PERFORMANCE & COST ANALYSIS

### Scenario: 500 Concurrent Users, 100 Bookings/Hour

#### Polling (5-second interval)
- **Server requests/hour:** 500 users × 12 req/min × 60 = 360,000 requests
- **Database queries/hour:** 360,000
- **Bandwidth:** ~36MB/hour (100 bytes/response)
- **Estimated cost:** $100-300/month (Supabase)

#### SSE
- **Server connections:** 500 concurrent
- **Server requests/hour:** ~100 (only on changes)
- **Database queries/hour:** ~100
- **Bandwidth:** ~1MB/hour
- **Estimated cost:** $20-50/month (Supabase)

#### WebSockets (Supabase Realtime)
- **Server connections:** 500 concurrent
- **Server requests/hour:** ~100 (only on changes)
- **Database queries/hour:** ~100
- **Bandwidth:** ~500KB/hour (binary optimized)
- **Estimated cost:** $20-50/month (Supabase)
- **Memory overhead:** ~50MB total

### Latency Comparison (500 concurrent users)
| Operation | Polling | SSE | WebSockets |
|-----------|---------|-----|-----------|
| Slot becomes available | 5-10s | 500ms-2s | 100-500ms |
| Booking confirmed | 5-10s | 500ms-2s | 100-500ms |
| Conflict detection | Delayed | Real-time | Real-time |
| User sees update | ~7.5s avg | ~1.25s avg | ~300ms avg |

---

## IMPLEMENTATION DECISION MATRIX

Use this to choose between approaches:

```
START

Is this a simple prototype or MVP?
├─ YES → Use POLLING (fastest to market)
└─ NO ↓

Do you expect <100 concurrent users?
├─ YES → Use POLLING
└─ NO ↓

Do you expect 100-1000 concurrent users?
├─ YES → Use SUPABASE REALTIME (WebSockets)
└─ NO ↓

Do you expect 1000+ concurrent users?
├─ YES → Use SUPABASE REALTIME with Redis adapter
└─ Consider custom WebSocket infrastructure

Is low latency <500ms critical?
├─ YES → Use WEBSOCKETS
└─ SSE acceptable

Does browser support matter (IE users)?
├─ YES (IE needed) → Use POLLING or SSE
└─ NO → Use WEBSOCKETS
```

---

## SUPABASE REALTIME SETUP GUIDE

### Prerequisites
```bash
npm install @supabase/supabase-js
```

### Configuration
```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Enable Realtime on Your Tables

1. In Supabase Dashboard → Database → Replication
2. Enable row-level security (RLS) on `bookings` table
3. Create policy allowing users to see relevant bookings

```sql
-- Allow users to see bookings for calendars they manage
CREATE POLICY "Users can see bookings for their calendars" ON bookings
  FOR SELECT
  USING (calendar_id IN (
    SELECT id FROM calendars WHERE user_id = auth.uid()
  ));

-- Allow users to insert bookings
CREATE POLICY "Users can create bookings" ON bookings
  FOR INSERT
  WITH CHECK (true);
```

4. Enable Realtime in Supabase settings:
   - Database → Replication → Turn on for bookings table

### Production Considerations

**Connection Management**
```javascript
// Limit concurrent connections per user
const MAX_SUBSCRIPTIONS_PER_USER = 5;

// Implement exponential backoff on errors
const backoffDelays = [1000, 2000, 4000, 8000, 16000];
let attemptCount = 0;
```

**Memory Optimization**
```javascript
// Subscribe only to relevant calendars
const subscription = supabase
  .from(`bookings:calendar_id=eq.${calendarId}`)
  .on('*', handleUpdate)
  .subscribe();
```

**Error Handling**
```javascript
subscription.on('error', (error) => {
  console.error('Realtime error:', error);
  // Fallback to polling
  enablePollingFallback();
});
```

---

## MIGRATION PATH

If starting with polling:

1. **Phase 1:** Polling with 30-second intervals (MVP)
2. **Phase 2:** Add Supabase Realtime with polling fallback
3. **Phase 3:** Optimize payload filtering
4. **Phase 4:** Add offline support with service workers
5. **Phase 5:** Consider custom WebSocket infrastructure if needed

---

## CONCLUSION

**For Next.js + Supabase with 100-10,000 concurrent users:**

- **Use:** Supabase Realtime (WebSockets) as primary
- **Fallback:** Polling for resilience and data verification
- **Cost:** $20-50/month vs $100-300/month with polling alone
- **Latency:** 100-500ms vs 5-10s with polling
- **Complexity:** Moderate (Supabase handles infrastructure)
- **Scalability:** Production-ready for most use cases

This hybrid approach gives you the best of both worlds: real-time responsiveness with fallback reliability, all without running custom WebSocket infrastructure.

