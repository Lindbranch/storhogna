import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Storhogna House | Luxury Villa in Jämtland, Sweden',
  description:
    'A stunning luxury villa nestled in pristine nature. Mountain views, modern amenities, perfect for families and groups seeking an unforgettable escape.',
  openGraph: {
    title: 'Storhogna House',
    description:
      'Luxury villa with breathtaking mountain views in Jämtland, Sweden',
    type: 'website',
    locale: 'en_US',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta name="theme-color" content="#FAFAF8" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className="overflow-x-hidden">
        <div className="flex flex-col min-h-screen">
          <main className="flex-1">{children}</main>
          <footer className="bg-scandinavian-dark text-scandinavian-white py-8 md:py-12">
            <div className="container-max">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Storhogna House</h3>
                  <p className="text-sm opacity-90">
                    Luxury villa in the heart of Scandinavian nature.
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-4 uppercase tracking-wide">
                    Links
                  </h4>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <a href="#" className="hover:text-scandinavian-green transition">
                        About
                      </a>
                    </li>
                    <li>
                      <a href="#" className="hover:text-scandinavian-green transition">
                        Contact
                      </a>
                    </li>
                    <li>
                      <a href="#" className="hover:text-scandinavian-green transition">
                        Privacy Policy
                      </a>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-4 uppercase tracking-wide">
                    Contact
                  </h4>
                  <p className="text-sm opacity-90">
                    Email: info@storhogna.com
                    <br />
                    Phone: +46 (0) 63 xxx xxxx
                  </p>
                </div>
              </div>
              <div className="border-t border-scandinavian-sand pt-8">
                <p className="text-sm text-center opacity-75">
                  © {new Date().getFullYear()} Storhogna House. All rights reserved.
                </p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
