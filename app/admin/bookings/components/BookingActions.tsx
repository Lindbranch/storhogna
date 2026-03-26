'use client';

import { useState } from 'react';

interface Booking {
  id: string;
  status: string;
  guest_name: string;
  guest_email: string;
}

interface BookingActionsProps {
  booking: Booking;
}

export function BookingActions({ booking }: BookingActionsProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showDenyModal, setShowDenyModal] = useState(false);
  const [denyReason, setDenyReason] = useState('');
  const [submittingDeny, setSubmittingDeny] = useState(false);

  const isPending = booking.status === 'pending';

  const handleAccept = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/bookings/${booking.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'accept',
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to accept booking');
      }

      setSuccess('Booking accepted successfully');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDenySubmit = async () => {
    if (!denyReason.trim()) {
      setError('Please provide a reason for denial');
      return;
    }

    setSubmittingDeny(true);
    setError(null);

    try {
      const response = await fetch(`/api/bookings/${booking.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'deny',
          reason: denyReason.trim(),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to deny booking');
      }

      setSuccess('Booking denied successfully');
      setShowDenyModal(false);
      setDenyReason('');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setSubmittingDeny(false);
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Actions</h3>

      {error && (
        <div style={styles.errorBox}>
          <p style={styles.errorText}>{error}</p>
        </div>
      )}

      {success && (
        <div style={styles.successBox}>
          <p style={styles.successText}>{success}</p>
        </div>
      )}

      {isPending ? (
        <div style={styles.buttonGroup}>
          <button
            onClick={handleAccept}
            disabled={loading}
            style={{
              ...styles.button,
              ...styles.acceptButton,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Accepting...' : '✓ Accept'}
          </button>
          <button
            onClick={() => setShowDenyModal(true)}
            disabled={loading}
            style={{
              ...styles.button,
              ...styles.denyButton,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {'✗ Deny'}
          </button>
        </div>
      ) : (
        <div style={styles.statusMessage}>
          <p style={styles.statusText}>
            This booking is already{' '}
            <strong>{booking.status.toUpperCase()}</strong>
          </p>
        </div>
      )}

      {showDenyModal && (
        <div style={styles.modalOverlay} onClick={() => setShowDenyModal(false)}>
          <div
            style={styles.modalContent}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={styles.modalTitle}>Deny Booking</h3>
            <p style={styles.modalSubtitle}>
              Guest: <strong>{booking.guest_name}</strong>
            </p>

            <div style={styles.formGroup}>
              <label style={styles.label}>Reason for Denial</label>
              <textarea
                value={denyReason}
                onChange={(e) => setDenyReason(e.target.value)}
                placeholder="Explain why the booking is being denied..."
                style={styles.textarea}
                rows={4}
              />
              <p style={styles.helperText}>
                This reason will be sent to the guest via email.
              </p>
            </div>

            {error && (
              <div style={styles.errorBox}>
                <p style={styles.errorText}>{error}</p>
              </div>
            )}

            <div style={styles.modalActions}>
              <button
                onClick={() => {
                  setShowDenyModal(false);
                  setDenyReason('');
                  setError(null);
                }}
                disabled={submittingDeny}
                style={{
                  ...styles.button,
                  ...styles.cancelButton,
                  opacity: submittingDeny ? 0.7 : 1,
                  cursor: submittingDeny ? 'not-allowed' : 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDenySubmit}
                disabled={submittingDeny || !denyReason.trim()}
                style={{
                  ...styles.button,
                  ...styles.confirmDenyButton,
                  opacity:
                    submittingDeny || !denyReason.trim()
                      ? 0.7
                      : 1,
                  cursor:
                    submittingDeny || !denyReason.trim()
                      ? 'not-allowed'
                      : 'pointer',
                }}
              >
                {submittingDeny ? 'Denying...' : 'Confirm Denial'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#fff',
    padding: '24px',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  title: {
    fontSize: '16px',
    fontWeight: 'bold',
    margin: '0 0 16px 0',
    color: '#1a1a1a',
  },
  buttonGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  button: {
    padding: '12px 16px',
    fontSize: '14px',
    border: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  acceptButton: {
    backgroundColor: '#2d5a1f',
    color: '#fff',
  },
  denyButton: {
    backgroundColor: '#f5f5f5',
    color: '#666',
    border: '1px solid #ddd',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    color: '#666',
    border: '1px solid #ddd',
  },
  confirmDenyButton: {
    backgroundColor: '#b71c1c',
    color: '#fff',
  },
  statusMessage: {
    backgroundColor: '#e3f2fd',
    padding: '12px',
    borderRadius: '4px',
    textAlign: 'center' as const,
  },
  statusText: {
    margin: 0,
    fontSize: '14px',
    color: '#1565c0',
    fontWeight: '500',
  },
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
  successBox: {
    backgroundColor: '#e8f5e9',
    border: '1px solid #4caf50',
    borderRadius: '4px',
    padding: '12px',
    marginBottom: '16px',
  },
  successText: {
    color: '#2d5a1f',
    fontSize: '14px',
    margin: 0,
  },
  modalOverlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    padding: '24px',
    maxWidth: '500px',
    width: '90%',
    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
  },
  modalTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    color: '#1a1a1a',
  },
  modalSubtitle: {
    fontSize: '14px',
    color: '#666',
    margin: '0 0 20px 0',
  },
  formGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '8px',
    color: '#333',
  },
  textarea: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontFamily: 'inherit',
    resize: 'none' as const,
    boxSizing: 'border-box' as const,
  },
  helperText: {
    fontSize: '12px',
    color: '#999',
    margin: '8px 0 0 0',
  },
  modalActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
  },
};
