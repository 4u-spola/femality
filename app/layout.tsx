import type { Metadata, Viewport } from 'next';
import { Alegreya, Lato, Spline_Sans_Mono } from 'next/font/google';
import { FemalityProvider } from '@/components/FemalityProvider';
import './globals.css';

const alegreya = Alegreya({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-alegreya',
  display: 'swap',
});

const lato = Lato({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-lato',
  display: 'swap',
});

const splineMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-spline-mono',
  display: 'swap',
});

const APP_TITLE = 'Femality';
const APP_DESCRIPTION =
  'El lugar donde colaboramos para aquellos días sean memorables';

function getSafeMetadataBase(): URL {
  const raw = (
    process.env.APP_URL ||
    process.env.RAILWAY_PUBLIC_DOMAIN ||
    ''
  ).trim();
  const normalized = !raw
    ? 'http://localhost:3000'
    : /^https?:\/\//i.test(raw)
      ? raw
      : `https://${raw}`;
  try {
    return new URL(normalized);
  } catch {
    return new URL('http://localhost:3000');
  }
}

const APP_BASE_URL = getSafeMetadataBase();
const APP_URL = APP_BASE_URL.toString().replace(/\/$/, '');

export const viewport: Viewport = {
  themeColor: '#983E23',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: APP_BASE_URL,
  title: APP_TITLE,
  description: APP_DESCRIPTION,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    siteName: APP_TITLE,
    url: APP_URL,
    type: 'website',
    locale: 'es_ES',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 675,
        alt: 'Femality — El lugar donde colaboramos para aquellos días sean memorables',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    images: ['/og-image.jpg'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: APP_TITLE,
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${alegreya.variable} ${lato.variable} ${splineMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-surface-container-low text-on-surface font-body antialiased min-h-screen selection:bg-primary-tint selection:text-on-primary-tint"
      >
        <FemalityProvider>{children}</FemalityProvider>
      </body>
    </html>
  );
}
