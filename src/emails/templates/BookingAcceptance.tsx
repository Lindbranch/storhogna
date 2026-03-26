export const BookingAcceptance = ({
  booking_id,
  guest_name,
  check_in_date,
  check_out_date,
  num_guests,
  total_price,
  booking_url,
}: {
  booking_id: string;
  guest_name: string;
  check_in_date: string;
  check_out_date: string;
  num_guests: number;
  total_price: number;
  booking_url?: string;
}) => {
  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', backgroundColor: '#f5f5f5' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto', backgroundColor: '#fff', padding: '20px' }}>
        <h1>Booking Confirmed!</h1>
        <p>Hi {guest_name},</p>
        <p>Great news! Your booking at Storhogna House has been confirmed.</p>

        <h2>Booking Details</h2>
        <ul>
          <li><strong>Booking ID:</strong> {booking_id}</li>
          <li><strong>Check-in:</strong> {check_in_date}</li>
          <li><strong>Check-out:</strong> {check_out_date}</li>
          <li><strong>Number of Guests:</strong> {num_guests}</li>
          <li><strong>Total Price:</strong> {total_price} SEK</li>
        </ul>

        <h2>Check-in Instructions</h2>
        <p>You will receive detailed check-in instructions 48 hours before your arrival.</p>

        {booking_url && (
          <a href={booking_url} style={{
            display: 'inline-block',
            marginTop: '20px',
            padding: '10px 20px',
            backgroundColor: '#0066cc',
            color: '#fff',
            textDecoration: 'none',
            borderRadius: '5px'
          }}>
            View Your Booking
          </a>
        )}

        <p style={{ marginTop: '40px', fontSize: '12px', color: '#666' }}>
          We look forward to welcoming you!<br />
          Storhogna House Team
        </p>
      </div>
    </div>
  );
};
