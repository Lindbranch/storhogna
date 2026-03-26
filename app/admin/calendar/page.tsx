import { AdminCalendar } from './components/AdminCalendar';

export const metadata = {
  title: 'Calendar Management - Admin - Storhogna',
  description: 'Manage booking calendar and block unavailable dates',
};

export default function AdminCalendarPage() {
  return (
    <main style={styles.main}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Manage Calendar</h1>
          <p style={styles.subtitle}>
            View bookings and block dates for maintenance or personal use
          </p>
        </div>

        <div style={styles.content}>
          <AdminCalendar />
        </div>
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
  content: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
};
