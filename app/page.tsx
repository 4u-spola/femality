import { HoyView } from '@/components/HoyView';

function getNormalizedAppUrl(): string {
  const raw = (
    process.env.APP_URL ||
    process.env.RAILWAY_PUBLIC_DOMAIN ||
    ''
  ).trim();
  if (!raw) return 'http://localhost:3000';
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
}

const APP_URL = getNormalizedAppUrl();

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Femality',
  description:
    'El lugar donde colaboramos para aquellos días sean memorables',
  applicationCategory: 'HealthApplication',
  operatingSystem: 'All',
  url: APP_URL,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
};

export default function HomePage() {
  return (
    <>
      <HoyView />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
