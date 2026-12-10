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

export const viewport: Viewport = {
  themeColor: '#983E23',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'Femality — Cada etapa, a tu manera',
  description:
    'Seguimiento femenino cálido y privado para cada etapa de tu vida, con calendario, registro diario y control total de lo que compartes.',
  openGraph: {
    title: 'Femality — Cada etapa, a tu manera',
    description:
      'Seguimiento femenino cálido y privado para cada etapa de tu vida, con calendario, registro diario y control total de lo que compartes.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Femality — Cada etapa, a tu manera',
    description:
      'Seguimiento femenino cálido y privado para cada etapa de tu vida, con calendario, registro diario y control total de lo que compartes.',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Femality',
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
      className={`${alegreya.variable} ${lato.variable} ${splineMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-surface text-on-surface font-body antialiased min-h-screen selection:bg-primary-tint selection:text-on-primary-tint"
      >
        <FemalityProvider>{children}</FemalityProvider>
      </body>
    </html>
  );
}
