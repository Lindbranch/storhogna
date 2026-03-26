# API Contracts - Booking Management System

**Phase 1 Output** | **Date**: 2026-03-26

## Overview

This document defines the contracts for the Booking Management System API. All endpoints follow REST conventions and return JSON with consistent error handling.

---

## Shared Response Format

### Success Response (2xx)

```typescript
{
  success: true,
  data: T,                    // Response payload
  meta?: {
    timestamp: ISO8601,
    requestId: string,
    processingTimeMs?: number
  }
}
```

### Error Response (4xx, 5xx)

```typescript
{
  success: false,
  error: {
    code: string,             // Machine-readable error code
    message: string,          // Human-readable error message
    details?: Record<string, any>,  // Field-level errors for validation
    hints?: string[]          // Suggestions for recovery
  },
  meta?: {
    timestamp: ISO8601,
    requestId: string
  }
}
```

### Common Error Codes

| Code | HTTP Status | Meaning |
|------|------------|---------|
| `VALIDATION_ERROR` | 400 | Input validation failed |
| `UNAVAILABLE_DATES` | 409 | Requested dates are not available |
| `BOOKING_NOT_FOUND` | 404 | Booking ID doesn't exist |
| `INVALID_STATUS_TRANSITION` | 400 | Can't transition booking to requested status |
| `UNAUTHORIZED` | 401 | Missing or invalid authentication |
| `FORBIDDEN` | 403 | User lacks permission for this operation |
| `CONFLICT` | 409 | Data conflict (e.g., double-booking) |
| `INTERNAL_ERROR` | 500 | Unrecoverable server error |

---

## Guest-Facing Endpoints

### 1. Get Availability Calendar

Retrieve availability for a date range (for calendar display).

**Endpoint**: `GET /api/availability?from=YYYY-MM-DD&to=YYYY-MM-DD`

**Access**: Public (no auth required)

**Query Parameters**:

| Parameter | Type | Required | Default | Notes |
|-----------|------|----------|---------|-------|
| `from` | ISO8601 date | Yes | - | Start date (inclusive) |
| `to` | ISO8601 date | Yes | - | End date (inclusive) |
| `granularity` | "day" \| "month" | No | "day" | Return aggregation level |

**Response (Success)**:

```typescript
{
  success: true,
  data: {
    dates: Array<{
      date: "2026-06-01",           // ISO8601 date
      available: boolean,            // true = can be booked
      reason?: "booked" | "blocked" // Why unavailable (if false)
    }>,
    nightly_rate_sek: 1200,         // Current nightly rate from Sanity
    property_name: "Storhogna House"
  },
  meta: { ... }
}
```

**Response (Error Examples)**:

```typescript
// Invalid date range
{
  success: false,
  error: {
    code: "VALIDATION_ERROR",
    message: "Invalid date range",
    details: {
      from: "Must be today or later",
      to: "Must be after 'from' date"
    }
  }
}

// Date range too large
{
  success: false,
  error: {
    code: "VALIDATION_ERROR",
    message: "Date range cannot exceed 12 months",
    hints: ["Split your query into smaller ranges", "Use month-level granularity"]
  }
}
```

---

### 2. Create Booking (Guest Submits Form)

Submit a new booking request.

**Endpoint**: `POST /api/bookings`

**Access**: Public (no auth required)

**Request Body**:

```typescript
{
  guest_name: string,       // 2-100 characters
  guest_email: string,      // Valid email (RFC 5322 simplified)
  phone: string,            // E.164 format: +1234567890 or 1234567890
  check_in_date: string,    // ISO8601 date (YYYY-MM-DD)
  check_out_date: string,   // ISO8601 date (YYYY-MM-DD)
  num_guests: number,       // 1-20
  source?: string           // Optional: "web", "mobile", "api", etc.
}
```

**Request Validation**:

| Field | Rules | Example |
|-------|-------|---------|
| `guest_name` | Non-empty, 2-100 chars | "Åsa Andersson" |
| `guest_email` | Valid email, unique (1 pending per email) | "asa@example.se" |
| `phone` | E.164 format, 7-15 digits | "+46701234567" or "0701234567" |
| `check_in_date` | Date >= today, ISO8601 | "2026-06-15" |
| `check_out_date` | Date > check_in_date, ISO8601 | "2026-06-20" |
| `num_guests` | Integer 1-20 | 4 |

**Response (Success - 201 Created)**:

```typescript
{
  success: true,
  data: {
    booking_id: "550e8400-e29b-41d4-a716-446655440000",
    status: "pending",
    guest_name: "Åsa Andersson",
    guest_email: "asa@example.se",
    check_in_date: "2026-06-15",
    check_out_date: "2026-06-20",
    num_guests: 4,
    num_nights: 5,
    nightly_rate_sek: 1200,
    total_price_sek: 6000,
    created_at: "2026-03-26T14:32:00Z"
  },
  meta: {
    timestamp: "2026-03-26T14:32:00Z",
    message: "Booking received. Check your email for confirmation."
  }
}
```

**Response (Error - 409 Conflict)**:

```typescript
// Dates no longer available (overlaps with accepted booking)
{
  success: false,
  error: {
    code: "UNAVAILABLE_DATES",
    message: "Selected dates are no longer available",
    details: {
      conflicts: [
        {
          overlapping_date_range: "2026-06-16 to 2026-06-18",
          other_booking_id: "..."
        }
      ]
    },
    hints: [
      "Try different dates",
      "View the availability calendar again for latest availability"
    ]
  }
}
```

**Response (Error - 400 Validation)**:

```typescript
{
  success: false,
  error: {
    code: "VALIDATION_ERROR",
    message: "Booking submission failed validation",
    details: {
      guest_email: "Must be a valid email address",
      check_out_date: "Must be after check-in date",
      num_guests: "Must be between 1 and 20"
    }
  }
}
```

**Side Effects**:
- Booking created with status = "pending"
- Confirmation email sent to guest immediately
- Booking appears in admin dashboard

---

### 3. Get Booking Details (Guest View)

Guest retrieves their booking confirmation details (guest-initiated lookup).

**Endpoint**: `GET /api/bookings/{bookingId}?email={email}`

**Access**: Public (email verification as weak auth)

**Query Parameters**:

| Parameter | Type | Required | Notes |
|-----------|------|----------|-------|
| `email` | string | Yes | Email must match booking email |

**Response (Success)**:

```typescript
{
  success: true,
  data: {
    booking_id: "550e8400-e29b-41d4-a716-446655440000",
    status: "pending",
    guest_name: "Åsa Andersson",
    guest_email: "asa@example.se",
    phone: "+46701234567",
    check_in_date: "2026-06-15",
    check_out_date: "2026-06-20",
    num_guests: 4,
    num_nights: 5,
    nightly_rate_sek: 1200,
    total_price_sek: 6000,
    created_at: "2026-03-26T14:32:00Z",
    status_changed_at: null  // When status last changed
  }
}
```

**Response (Error - 404 Not Found)**:

```typescript
{
  success: false,
  error: {
    code: "BOOKING_NOT_FOUND",
    message: "Booking not found",
    hints: ["Check your booking ID and email address", "Resend confirmation email for correct details"]
  }
}
```

---

## Admin-Facing Endpoints

### 4. List All Bookings (Admin Dashboard)

Retrieve paginated list of bookings with filters.

**Endpoint**: `GET /api/admin/bookings?status=pending&page=1&limit=20`

**Access**: Admin only (requires Supabase auth + admin role)

**Query Parameters**:

| Parameter | Type | Default | Notes |
|-----------|------|---------|-------|
| `status` | "pending" \| "accepted" \| "denied" \| "all" | "all" | Filter by status |
| `search` | string | - | Search by guest name or email |
| `from_date` | ISO8601 | - | Filter bookings starting after |
| `to_date` | ISO8601 | - | Filter bookings starting before |
| `page` | number | 1 | Pagination page |
| `limit` | number | 20 | Results per page (max 100) |
| `sort` | string | "-created_at" | Sort field (- = descending) |

**Response (Success)**:

```typescript
{
  success: true,
  data: {
    bookings: [
      {
        booking_id: "550e8400-e29b-41d4-a716-446655440000",
        status: "pending",
        guest_name: "Åsa Andersson",
        guest_email: "asa@example.se",
        check_in_date: "2026-06-15",
        check_out_date: "2026-06-20",
        num_guests: 4,
        total_price_sek: 6000,
        created_at: "2026-03-26T14:32:00Z"
      }
      // ... more bookings
    ],
    pagination: {
      total: 47,
      page: 1,
      limit: 20,
      total_pages: 3
    }
  }
}
```

---

### 5. Accept Booking (Admin Action)

Admin approves a pending booking.

**Endpoint**: `PATCH /api/admin/bookings/{bookingId}/accept`

**Access**: Admin only

**Request Body**: (empty)

**Response (Success - 200 OK)**:

```typescript
{
  success: true,
  data: {
    booking_id: "550e8400-e29b-41d4-a716-446655440000",
    status: "accepted",
    guest_name: "Åsa Andersson",
    check_in_date: "2026-06-15",
    check_out_date: "2026-06-20",
    status_changed_at: "2026-03-26T14:45:00Z"
  },
  meta: {
    message: "Booking accepted. Confirmation email sent to guest."
  }
}
```

**Response (Error - 409 Conflict)**:

```typescript
// Dates became unavailable (another admin accepted overlapping booking)
{
  success: false,
  error: {
    code: "CONFLICT",
    message: "Cannot accept: selected dates now conflict with another booking",
    hints: ["Check the calendar for other bookings", "Deny this booking and notify guest"]
  }
}
```

**Response (Error - 400 Invalid State)**:

```typescript
{
  success: false,
  error: {
    code: "INVALID_STATUS_TRANSITION",
    message: "Cannot accept a booking that is not pending",
    details: {
      current_status: "already_accepted"
    }
  }
}
```

**Side Effects**:
- Booking status changed to "accepted"
- Dates locked (EXCLUDE constraint prevents other accepted bookings)
- Confirmation email sent to guest

---

### 6. Deny Booking (Admin Action)

Admin rejects a pending booking.

**Endpoint**: `PATCH /api/admin/bookings/{bookingId}/deny`

**Access**: Admin only

**Request Body**:

```typescript
{
  reason: string  // Reason for denial (shown to guest, 1-500 chars)
}
```

**Response (Success - 200 OK)**:

```typescript
{
  success: true,
  data: {
    booking_id: "550e8400-e29b-41d4-a716-446655440000",
    status: "denied",
    guest_name: "Åsa Andersson",
    reason: "Property owner needs to use dates",
    status_changed_at: "2026-03-26T14:50:00Z"
  },
  meta: {
    message: "Booking denied. Notification email sent to guest."
  }
}
```

**Side Effects**:
- Booking status changed to "denied"
- Dates become available again
- Denial notification email sent to guest

---

### 7. Block Dates (Admin Calendar Management)

Admin prevents bookings for specific date range.

**Endpoint**: `POST /api/admin/blocked-dates`

**Access**: Admin only

**Request Body**:

```typescript
{
  start_date: string,  // ISO8601 (YYYY-MM-DD)
  end_date: string,    // ISO8601 (YYYY-MM-DD)
  reason: string       // Optional: "maintenance", "owner use", etc.
}
```

**Response (Success - 201 Created)**:

```typescript
{
  success: true,
  data: {
    block_id: "550e8400-e29b-41d4-a716-446655440001",
    start_date: "2026-07-01",
    end_date: "2026-07-10",
    reason: "Annual maintenance",
    created_at: "2026-03-26T15:00:00Z"
  }
}
```

**Response (Error - 409 Conflict)**:

```typescript
{
  success: false,
  error: {
    code: "CONFLICT",
    message: "Date range overlaps with existing block",
    details: {
      overlapping_block_id: "...",
      overlapping_range: "2026-07-05 to 2026-07-15"
    }
  }
}
```

---

## Webhook Events (Future Phase)

**Not implemented in MVP but reserved for:**

- `booking.submitted` - New booking created
- `booking.accepted` - Admin accepted booking
- `booking.denied` - Admin denied booking
- `availability.changed` - Dates became available/unavailable

---

## Request/Response Examples

### Example 1: Guest Creates Booking

**Request**:
```bash
curl -X POST https://api.example.com/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "guest_name": "Åsa Andersson",
    "guest_email": "asa@example.se",
    "phone": "0701234567",
    "check_in_date": "2026-06-15",
    "check_out_date": "2026-06-20",
    "num_guests": 4
  }'
```

**Response (201)**:
```json
{
  "success": true,
  "data": {
    "booking_id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "pending",
    "guest_name": "Åsa Andersson",
    "total_price_sek": 6000,
    "created_at": "2026-03-26T14:32:00Z"
  }
}
```

---

### Example 2: Admin Lists Pending Bookings

**Request**:
```bash
curl -X GET "https://api.example.com/api/admin/bookings?status=pending&limit=10" \
  -H "Authorization: Bearer <admin_jwt_token>"
```

**Response (200)**:
```json
{
  "success": true,
  "data": {
    "bookings": [
      {
        "booking_id": "550e8400-e29b-41d4-a716-446655440000",
        "guest_name": "Åsa Andersson",
        "check_in_date": "2026-06-15",
        "check_out_date": "2026-06-20",
        "status": "pending"
      }
    ],
    "pagination": {
      "total": 3,
      "page": 1,
      "limit": 10,
      "total_pages": 1
    }
  }
}
```

---

### Example 3: Admin Accepts Booking

**Request**:
```bash
curl -X PATCH https://api.example.com/api/admin/bookings/550e8400-e29b-41d4-a716-446655440000/accept \
  -H "Authorization: Bearer <admin_jwt_token>"
```

**Response (200)**:
```json
{
  "success": true,
  "data": {
    "booking_id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "accepted",
    "status_changed_at": "2026-03-26T14:45:00Z"
  }
}
```

---

## Error Handling Patterns

### Input Validation Errors

When multiple fields fail validation:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Booking submission failed validation",
    "details": {
      "guest_email": "Must be a valid email",
      "num_guests": "Must be between 1 and 20"
    }
  }
}
```

### Business Logic Errors (Availability)

When dates become unavailable between check and insert:

```json
{
  "success": false,
  "error": {
    "code": "UNAVAILABLE_DATES",
    "message": "Selected dates are no longer available",
    "details": {
      "reason": "Overlaps with accepted booking",
      "conflicting_booking_id": "..."
    },
    "hints": ["Try different dates", "View the calendar for latest availability"]
  }
}
```

### Authentication/Authorization Errors

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "You don't have permission to access this endpoint"
  }
}
```

---

## API Design Principles

1. **Consistent Response Format**: All responses follow success/error structure
2. **Semantic HTTP Status Codes**: 201 for creation, 409 for conflicts, 400 for validation
3. **Detailed Error Messages**: Include code, message, details, and hints for recovery
4. **Pagination for Lists**: Large datasets use offset/limit pagination
5. **ISO8601 Dates**: All dates in YYYY-MM-DD format for consistency
6. **Idempotent Operations**: Accept/deny operations safe to retry
7. **Rate Limiting**: Plan for 100 requests/minute per IP (future)
8. **CORS Headers**: Allow origin from Storhogna domain

---
