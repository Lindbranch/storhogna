export const BookingDenial = ({
  booking_id,
  guest_name,
  check_in_date,
  check_out_date,
  reason,
  rebook_url,
}: {
  booking_id: string;
  guest_name: string;
  check_in_date: string;
  check_out_date: string;
  reason: string;
  rebook_url?: string;
}) => {
  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', backgroundColor: '#f5f5f5' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto', backgroundColor: '#fff', padding: '20px' }}>
        <h1>Booking Update</h1>
        <p>Hi {guest_name},</p>
        <p>Thank you for your interest in Storhogna House. Unfortunately, we are unable to confirm your booking for the requested dates.</p>

        <h2>Booking Details</h2>
        <ul>
          <li><strong>Booking ID:</strong> {booking_id}</li>
          <li><strong>Requested Check-in:</strong> {check_in_date}</li>
          <li><strong>Requested Check-out:</strong> {check_out_date}</li>
        </ul>

        {reason && (
          <div>
            <h2>Reason</h2>
            <p>{reason}</p>
          </div>
        )}

        <p>We would love to have you stay with us at another time. Please check our availability and feel free to make another booking.</p>

        {rebook_url && (
          <a href={rebook_url} style={{
            display: 'inline-block',
            marginTop: '20px',
            padding: '10px 20px',
            backgroundColor: '#0066cc',
            color: '#fff',
            textDecoration: 'none',
            borderRadius: '5px'
          }}>
            View Availability
          </a>
        )}

        <p style={{ marginTop: '40px', fontSize: '12px', color: '#666' }}>
          Best regards,<br />
          Storhogna House Team
        </p>
      </div>
    </div>
  );
};
