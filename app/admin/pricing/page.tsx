'use client';

import React, { useState, useEffect } from 'react';
import type { BlockedDatePeriod } from '@/lib/types/pricing';

export default function PricingManagementPage() {
  const [blockedDates, setBlockedDates] = useState<BlockedDatePeriod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    reason: '',
  });

  useEffect(() => {
    fetchBlockedDates();
  }, []);

  async function fetchBlockedDates() {
    try {
      const response = await fetch('/api/admin/blocked-dates');
      const data = await response.json();
      if (data.success) {
        setBlockedDates(data.data || []);
      } else {
        setError(data.error?.message || 'Failed to fetch blocked dates');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateBlock(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      const response = await fetch('/api/admin/blocked-dates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (data.success) {
        setFormData({ start_date: '', end_date: '', reason: '' });
        await fetchBlockedDates();
      } else {
        setError(data.error?.message || 'Failed to create blocked dates');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  }

  async function handleDeleteBlock(id: string) {
    if (!confirm('Are you sure you want to delete this blocked date period?')) return;

    try {
      const response = await fetch(`/api/admin/blocked-dates/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      if (data.success) {
        await fetchBlockedDates();
      } else {
        setError(data.error?.message || 'Failed to delete blocked dates');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Admin Pricing & Availability Management</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-1 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Block Dates</h2>
          <form onSubmit={handleCreateBlock} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason (Optional)
              </label>
              <input
                type="text"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="e.g., Maintenance, Private event"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                maxLength={500}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white font-medium py-2 px-4 rounded-md hover:bg-blue-700"
            >
              Block Dates
            </button>
          </form>
        </div>

        {/* List Section */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Blocked Dates</h2>

          {loading ? (
            <p className="text-gray-500">Loading...</p>
          ) : blockedDates.length === 0 ? (
            <p className="text-gray-500">No blocked dates</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium">Start Date</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">End Date</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Reason</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {blockedDates.map((period) => (
                    <tr key={period.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm">{period.start_date}</td>
                      <td className="px-4 py-2 text-sm">{period.end_date}</td>
                      <td className="px-4 py-2 text-sm">{period.reason || '—'}</td>
                      <td className="px-4 py-2 text-sm">
                        <button
                          onClick={() => handleDeleteBlock(period.id)}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="font-bold mb-2">Coming Soon</h3>
        <ul className="text-sm space-y-1 text-gray-700">
          <li>✓ Blocked dates prevent guests from booking</li>
          <li>⏳ Dynamic pricing adjustments (percentage & fixed price)</li>
          <li>⏳ Advanced calendar visualization</li>
          <li>⏳ Audit logging for all changes</li>
        </ul>
      </div>
    </div>
  );
}
