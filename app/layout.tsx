import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AuthProvider } from '@/components/auth/auth-provider'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL('https://www.meetula.com'),
  title: {
    default: 'Meetula | Africa Connects Here',
    template: '%s | Meetula',
  },
  description: 'Meetula is Africa’s community platform for conversations, questions, and shared stories. Discover communities and connect with people across Africa.',
  applicationName: 'Meetula',
  keywords: ['African communities', 'Uganda community', 'Africa social platform', 'discussions', 'questions and answers'],
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [
      { url: '/icon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'en_UG',
    url: 'https://www.meetula.com',
    siteName: 'Meetula',
    title: 'Meetula | Africa Connects Here',
    description: 'Discover communities, share ideas, and connect with people across Africa.',
    images: [{ url: '/logo.png', width: 1280, height: 1280, alt: 'Meetula logo' }],
  },
  twitter: {
    card: 'summary',
    title: 'Meetula | Africa Connects Here',
    description: 'Discover communities, share ideas, and connect with people across Africa.',
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'Meetula',
              url: 'https://www.meetula.com',
              description: 'An African community platform for conversations, questions, and shared stories.',
            }),
          }}
        />
        <AuthProvider>{children}</AuthProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
