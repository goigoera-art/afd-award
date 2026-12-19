import type { Metadata, Viewport } from 'next';
import { Oswald, Onest } from 'next/font/google';
import './globals.css';
import { SvgDefs } from '@/components/Art';

const oswald = Oswald({ subsets: ['cyrillic', 'latin'], variable: '--font-oswald', weight: ['500', '600', '700'], display: 'swap' });
const onest = Onest({ subsets: ['cyrillic', 'latin'], variable: '--font-onest', display: 'swap' });

const site = process.env.SITE_URL ?? 'http://localhost:3000';
const desc = 'Ежегодная премия сообщества AFD. Выбери легенд своего сообщества: 10 номинаций, один голос в каждой.';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: 'AFD Премия — голосование', template: '%s · AFD Премия' },
  description: desc,
  openGraph: { title: 'AFD Премия', description: desc, type: 'website', locale: 'ru_RU', siteName: 'AFD Премия' },
  twitter: { card: 'summary_large_image', title: 'AFD Премия', description: desc },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: '#0c0c0f', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${oswald.variable} ${onest.variable}`}>
      <body className="min-h-dvh">
        <SvgDefs />
        {children}
      </body>
    </html>
  );
}
