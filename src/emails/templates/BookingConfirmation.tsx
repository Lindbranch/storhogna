export const BookingConfirmation = ({
  booking_id,
  guest_name,
  check_in_date,
  check_out_date,
  num_guests,
  num_nights,
  total_price,
  nightly_rate,
  confirmation_url,
}: {
  booking_id: string;
  guest_name: string;
  check_in_date: string;
  check_out_date: string;
  num_guests: number;
  num_nights: number;
  total_price: number;
  nightly_rate: number;
  confirmation_url?: string;
}) => {
  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', backgroundColor: '#f5f5f5' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto', backgroundColor: '#fff', padding: '20px' }}>
        <h1>Booking Confirmation</h1>
        <p>Hi {guest_name},</p>
        <p>Thank you for your booking request at Storhogna House!</p>

        <h2>Booking Details</h2>
        <ul>
          <li><strong>Booking ID:</strong> {booking_id}</li>
          <li><strong>Check-in:</strong> {check_in_date}</li>
          <li><strong>Check-out:</strong> {check_out_date}</li>
          <li><strong>Number of Guests:</strong> {num_guests}</li>
          <li><strong>Number of Nights:</strong> {num_nights}</li>
          <li><strong>Price per Night:</strong> {nightly_rate} SEK</li>
          <li><strong>Total Price:</strong> {total_price} SEK</li>
        </ul>

        <p>We will review your booking and get back to you within 24 hours.</p>

        {confirmation_url && (
          <a href={confirmation_url} style={{
            display: 'inline-block',
            marginTop: '20px',
            padding: '10px 20px',
            backgroundColor: '#0066cc',
            color: '#fff',
            textDecoration: 'none',
            borderRadius: '5px'
          }}>
            View Booking Status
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
