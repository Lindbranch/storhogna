'use client';

interface PriceDisplayProps {
  checkInDate?: string;
  checkOutDate?: string;
  nightlyRate?: number;
}

export function PriceDisplay({
  checkInDate,
  checkOutDate,
  nightlyRate = 1200,
}: PriceDisplayProps) {
  if (!checkInDate || !checkOutDate) {
    return (
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <p className="text-gray-500 text-center m-0">Select dates to see price</p>
      </div>
    );
  }

  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  const nights = Math.floor(
    (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
  );
  const totalPrice = nights * nightlyRate;

  return (
    <div className="bg-green-50 rounded-lg p-4 sm:p-6 border border-green-200">
      <div className="flex justify-between mb-2 text-sm sm:text-base">
        <span className="text-gray-700">Nights:</span>
        <span className="font-medium text-gray-900">{nights}</span>
      </div>
      <div className="flex justify-between mb-4 text-sm sm:text-base">
        <span className="text-gray-700">Rate per night:</span>
        <span className="font-medium text-gray-900">{nightlyRate} SEK</span>
      </div>
      <div className="h-px bg-green-300 my-4" />
      <div className="flex justify-between text-base sm:text-lg font-bold text-green-700">
        <span>Total:</span>
        <span>{totalPrice} SEK</span>
      </div>
    </div>
  );
}
