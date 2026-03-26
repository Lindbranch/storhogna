import Link from 'next/link';
import Image from 'next/image';

export const metadata = {
  title: 'Storhogna House - Luxury Swedish Holiday Rental',
  description: 'Book your stay at Storhogna House, a beautiful Scandinavian property with stunning views.',
};

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-gray-900">
            Storhogna
          </Link>
          <div className="flex gap-6">
            <Link href="/booking" className="text-gray-600 hover:text-gray-900 transition font-medium">
              Book
            </Link>
            <Link href="/booking/status" className="text-gray-600 hover:text-gray-900 transition font-medium">
              Check Booking
            </Link>
            <Link href="/admin/bookings" className="text-gray-600 hover:text-gray-900 transition font-medium">
              Admin
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative w-full h-screen flex items-center justify-center overflow-hidden">
        <Image
          src="/images/landing.jpeg"
          alt="Storhogna House"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center text-white">
          <h1 className="text-5xl sm:text-7xl font-bold mb-6 leading-tight">
            Storhogna House
          </h1>
          <p className="text-xl sm:text-2xl mb-8 text-gray-200">
            Experience luxury Scandinavian living in our beautifully designed holiday property
          </p>
          <Link
            href="/booking"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition transform hover:scale-105"
          >
            Check Availability
          </Link>
        </div>
      </section>

      {/* Overview Section */}
      <section className="py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">About Storhogna</h2>
          <p className="text-lg text-gray-700 leading-relaxed mb-6">
            Nestled in the heart of Swedish nature, Storhogna House offers an unforgettable escape from the ordinary. Our luxury property combines Scandinavian minimalism with modern comfort, providing the perfect retreat for families and groups seeking an authentic Swedish experience.
          </p>
          <p className="text-lg text-gray-700 leading-relaxed">
            With stunning views, thoughtful design, and access to pristine natural surroundings, every moment at Storhogna is designed to rejuvenate your spirit and create lasting memories.
          </p>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-20 px-4 sm:px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center">Explore Your Stay</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { src: '/images/masterbedroom.jpg', alt: 'Master Bedroom' },
              { src: '/images/kitchen.jpg', alt: 'Modern Kitchen' },
              { src: '/images/livingroom.jpg', alt: 'Living Room' },
              { src: '/images/bathroom.jpg', alt: 'Bathroom' },
              { src: '/images/sauna.jpg', alt: 'Sauna' },
              { src: '/images/portch.jpg', alt: 'Porch' },
            ].map((image, i) => (
              <div key={i} className="relative h-64 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  className="object-cover hover:scale-105 transition duration-300"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-8">Pricing</h2>
          <div className="bg-blue-50 rounded-lg p-8 border border-blue-200">
            <div className="flex items-baseline justify-center gap-2 mb-6">
              <span className="text-6xl font-bold text-gray-900">1200</span>
              <span className="text-2xl text-gray-600">SEK/night</span>
            </div>
            <p className="text-gray-600 mb-6">
              Perfect for groups and families. Minimum 2 nights. Full cancellation policy included.
            </p>
            <Link
              href="/booking"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition"
            >
              Book Now
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 bg-gray-900 text-white text-center">
        <h2 className="text-4xl font-bold mb-6">Ready for Your Swedish Adventure?</h2>
        <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
          Select your dates and start your booking journey today. We look forward to welcoming you to Storhogna House.
        </p>
        <Link
          href="/booking"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition transform hover:scale-105"
        >
          Check Availability
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300 py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-white mb-4">About</h4>
              <p className="text-sm">Storhogna House is your premier destination for luxury Swedish accommodations.</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/booking" className="hover:text-white">Book a Stay</Link></li>
                <li><Link href="/booking/status" className="hover:text-white">Check Booking</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Contact</h4>
              <p className="text-sm">hello@storhogna.se</p>
              <p className="text-sm">+46 (0)123 456 789</p>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center text-sm">
            <p>&copy; 2026 Storhogna House. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
