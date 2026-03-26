import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Storhogna House - Luxury Holiday Rental',
  description: 'Book your stay at Storhogna House, a beautiful Scandinavian property.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
