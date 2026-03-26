'use client';

import { useState } from 'react';

interface BlockDateModalProps {
  startDate: Date;
  endDate: Date;
  onClose: () => void;
  onSuccess: () => void;
}

export function BlockDateModal({
  startDate,
  endDate,
  onClose,
  onSuccess,
}: BlockDateModalProps) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/blocked-dates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          reason: reason.trim() || null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();

        if (response.status === 409) {
          throw new Error('These dates overlap with existing blocks');
        }

        throw new Error(
          data.error?.message || 'Failed to block dates'
        );
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const nights = Math.floor(
    (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 style={styles.title}>Block Dates</h3>

        <div style={styles.dateInfo}>
          <div style={styles.dateRow}>
            <span style={styles.label}>Start Date:</span>
            <span style={styles.value}>
              {startDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>
          <div style={styles.dateRow}>
            <span style={styles.label}>End Date:</span>
            <span style={styles.value}>
              {endDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>
          <div style={styles.dateRow}>
            <span style={styles.label}>Number of Nights:</span>
            <span style={styles.value}>{nights}</span>
          </div>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Reason for Blocking (Optional)</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Maintenance, Personal use, Cleaning..."
            style={styles.textarea}
            rows={4}
            disabled={loading}
          />
          <p style={styles.helperText}>
            This reason is for your reference only and won't be shown to guests.
          </p>
        </div>

        {error && (
          <div style={styles.errorBox}>
            <p style={styles.errorText}>{error}</p>
          </div>
        )}

        <div style={styles.actions}>
          <button
            onClick={onClose}
            disabled={loading}
            style={{
              ...styles.button,
              ...styles.cancelButton,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              ...styles.button,
              ...styles.submitButton,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Blocking...' : 'Confirm Block'}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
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
  modal: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    padding: '24px',
    maxWidth: '500px',
    width: '90%',
    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
  },
  title: {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: '0 0 20px 0',
    color: '#1a1a1a',
  },
  dateInfo: {
    backgroundColor: '#f5f5f5',
    padding: '16px',
    borderRadius: '4px',
    marginBottom: '20px',
  },
  dateRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '8px',
    fontSize: '14px',
  },
  label: {
    fontWeight: '500',
    color: '#666',
  },
  value: {
    color: '#1a1a1a',
    fontWeight: '500',
  },
  formGroup: {
    marginBottom: '20px',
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
    marginBottom: '8px',
  },
  helperText: {
    fontSize: '12px',
    color: '#999',
    margin: 0,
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
  actions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
  },
  button: {
    padding: '10px 16px',
    fontSize: '14px',
    border: 'none',
    borderRadius: '4px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    color: '#666',
    border: '1px solid #ddd',
  },
  submitButton: {
    backgroundColor: '#ff9800',
    color: '#fff',
  },
};
