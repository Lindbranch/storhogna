'use client';

import { useState } from 'react';
import { AvailabilityCalendar } from './components/AvailabilityCalendar';
import { BookingForm } from './components/BookingForm';

export default function BookingPage() {
  const [selectedDates, setSelectedDates] = useState<{
    checkIn: string;
    checkOut: string;
  } | null>(null);

  const handleDatesSelected = (checkIn: string, checkOut: string) => {
    setSelectedDates({ checkIn, checkOut });
    console.log('Dates selected:', checkIn, checkOut);
  };

  return (
    <main className="min-h-screen bg-white">
      {/* Header section */}
      <div className="bg-gradient-to-br from-gray-50 to-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-3">Book Your Stay</h1>
          <p className="text-xl text-gray-600">
            Select your check-in and check-out dates to reserve your time at Storhogna House
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        {/* Calendar section */}
        <section className="mb-12">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Availability Calendar</h2>
            <p className="text-gray-600">
              <span className="inline-block w-3 h-3 bg-green-100 border border-green-300 rounded mr-2 align-middle" />
              Green dates are available •
              <span className="inline-block w-3 h-3 bg-gray-100 border border-gray-300 rounded mr-2 ml-2 align-middle" />
              Gray dates are unavailable
            </p>
          </div>
          <AvailabilityCalendar
            onDatesSelected={handleDatesSelected}
            nightlyRate={1200}
          />
        </section>

        {/* Booking Form section - shown when dates are selected */}
        {selectedDates && (
          <section className="mb-12 border-t border-gray-200 pt-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Your Details</h2>
            <BookingForm
              checkInDate={selectedDates.checkIn}
              checkOutDate={selectedDates.checkOut}
              nightlyRate={1200}
            />
          </section>
        )}

        {/* How it works section */}
        <section className="mb-12 bg-gray-50 rounded-lg p-6 sm:p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">How it works</h3>
          <ol className="space-y-4">
            {[
              'Select your check-in date from the calendar above',
              'Select your check-out date',
              'Fill in your information on the next page',
              'Submit your booking request',
              "We'll review and confirm your reservation via email",
            ].map((step, index) => (
              <li key={index} className="flex items-start">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white font-semibold text-sm mr-4 flex-shrink-0">
                  {index + 1}
                </span>
                <span className="text-gray-700 text-lg pt-1">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Pricing section */}
        <section className="border-t border-gray-200 pt-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Pricing</h3>
          <div className="bg-blue-50 rounded-lg p-6 sm:p-8 border border-blue-200">
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-5xl font-bold text-gray-900">1200</span>
              <span className="text-xl text-gray-600">SEK per night</span>
            </div>
            <p className="text-gray-600 text-sm">
              Final price includes your stay. Cancellation policies may apply. You'll receive detailed terms when your booking is confirmed.
            </p>
          </div>
        </section>

        {/* FAQ section */}
        <section className="mt-12 border-t border-gray-200 pt-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Questions?</h3>
          <p className="text-gray-600 mb-4">
            For questions about your booking or to check on a pending request, please visit our{' '}
            <a href="/booking/status" className="text-blue-600 hover:text-blue-700 underline">
              booking status page
            </a>
            .
          </p>
          <p className="text-gray-600">
            Email us at{' '}
            <a href="mailto:hello@storhogna.se" className="text-blue-600 hover:text-blue-700 underline">
              hello@storhogna.se
            </a>
            {' '}with any other questions.
          </p>
        </section>
      </div>
    </main>
  );
}
