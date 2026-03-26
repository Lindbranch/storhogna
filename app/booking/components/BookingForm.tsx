'use client';

import { useState } from 'react';
import { bookingSchema } from '@/lib/validation/bookingSchema';
import { submitBooking } from '@/app/actions/bookingActions';
import { PriceDisplay } from './PriceDisplay';

interface BookingFormProps {
  checkInDate: string;
  checkOutDate: string;
  nightlyRate: number;
}

interface FormErrors {
  [key: string]: string;
}

export function BookingForm({
  checkInDate,
  checkOutDate,
  nightlyRate,
}: BookingFormProps) {
  const [formData, setFormData] = useState({
    guest_name: '',
    guest_email: '',
    phone: '',
    num_guests: '1',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitError(null);

    console.log('Form submission started...');

    // Validate form
    const validationResult = bookingSchema.safeParse({
      ...formData,
      check_in_date: checkInDate,
      check_out_date: checkOutDate,
      num_guests: parseInt(formData.num_guests),
    });

    if (!validationResult.success) {
      console.error('Validation failed:', validationResult.error);
      const fieldErrors: FormErrors = {};
      Object.entries(
        validationResult.error.flatten().fieldErrors
      ).forEach(([field, messages]) => {
        if (messages && messages.length > 0) {
          fieldErrors[field] = messages[0];
        }
      });
      setErrors(fieldErrors);
      setSubmitError('Please fix the errors above');
      return;
    }

    setIsSubmitting(true);
    try {
      console.log('Calling submitBooking...');
      const result = await submitBooking({
        ...formData,
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        num_guests: parseInt(formData.num_guests),
      });

      console.log('submitBooking result:', result);

      if (result.success) {
        // Redirect to success page
        console.log('Booking successful, redirecting...');
        window.location.href = `/booking/success?id=${result.booking_id}`;
      } else {
        const errorMsg = result.error || 'An error occurred during booking';
        console.error('Booking failed:', errorMsg);
        setSubmitError(errorMsg);
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'An error occurred';
      console.error('Submission error:', error);
      setSubmitError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-4 sm:p-6 md:p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Complete Your Booking</h2>

      <PriceDisplay
        checkInDate={checkInDate}
        checkOutDate={checkOutDate}
        nightlyRate={nightlyRate}
      />

      {submitError && (
        <div className="bg-red-50 border border-red-300 rounded-lg p-4 mb-6">
          <p className="text-red-700 text-sm">{submitError}</p>
        </div>
      )}

      {/* Full Name */}
      <div className="mb-4">
        <label htmlFor="guest_name" className="block text-sm font-medium text-gray-700 mb-1">
          Full Name *
        </label>
        <input
          type="text"
          id="guest_name"
          name="guest_name"
          value={formData.guest_name}
          onChange={handleChange}
          placeholder="John Doe"
          className={`w-full px-3 py-2 border rounded-lg font-medium transition-colors ${
            errors.guest_name
              ? 'border-red-500 bg-red-50 text-red-900'
              : 'border-gray-300 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500'
          }`}
          disabled={isSubmitting}
        />
        {errors.guest_name && (
          <span className="block text-red-600 text-xs mt-1">{errors.guest_name}</span>
        )}
      </div>

      {/* Email */}
      <div className="mb-4">
        <label htmlFor="guest_email" className="block text-sm font-medium text-gray-700 mb-1">
          Email Address *
        </label>
        <input
          type="email"
          id="guest_email"
          name="guest_email"
          value={formData.guest_email}
          onChange={handleChange}
          placeholder="john@example.com"
          className={`w-full px-3 py-2 border rounded-lg font-medium transition-colors ${
            errors.guest_email
              ? 'border-red-500 bg-red-50 text-red-900'
              : 'border-gray-300 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500'
          }`}
          disabled={isSubmitting}
        />
        {errors.guest_email && (
          <span className="block text-red-600 text-xs mt-1">{errors.guest_email}</span>
        )}
      </div>

      {/* Phone */}
      <div className="mb-4">
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
          Phone Number *
        </label>
        <input
          type="tel"
          id="phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="+46701234567"
          className={`w-full px-3 py-2 border rounded-lg font-medium transition-colors ${
            errors.phone
              ? 'border-red-500 bg-red-50 text-red-900'
              : 'border-gray-300 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500'
          }`}
          disabled={isSubmitting}
        />
        {errors.phone && (
          <span className="block text-red-600 text-xs mt-1">{errors.phone}</span>
        )}
      </div>

      {/* Guest Count */}
      <div className="mb-6">
        <label htmlFor="num_guests" className="block text-sm font-medium text-gray-700 mb-1">
          Number of Guests *
        </label>
        <select
          id="num_guests"
          name="num_guests"
          value={formData.num_guests}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg font-medium transition-colors ${
            errors.num_guests
              ? 'border-red-500 bg-red-50 text-red-900'
              : 'border-gray-300 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500'
          }`}
          disabled={isSubmitting}
        >
          {Array.from({ length: 20 }, (_, i) => i + 1).map((num) => (
            <option key={num} value={num}>
              {num} {num === 1 ? 'guest' : 'guests'}
            </option>
          ))}
        </select>
        {errors.num_guests && (
          <span className="block text-red-600 text-xs mt-1">{errors.num_guests}</span>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition-colors min-h-12"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Booking Request'}
      </button>

      <p className="text-xs text-gray-500 text-center mt-4">
        * Required fields. We'll send a confirmation email to your address.
      </p>
    </form>
  );
}
