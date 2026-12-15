import '@fontsource-variable/outfit';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import PWA from '@/components/PWA';
import { SITE_URL, SLOGAN } from '@/lib/config';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Diguza Serviços — Marketing, branding e soluções digitais em Angola', template: '%s | Diguza Serviços' },
  description: `Marketing, branding, comunicação, produção audiovisual e soluções digitais. ${SLOGAN}`,
  appleWebApp: { capable: true, title: 'Diguza', statusBarStyle: 'black-translucent' },
  icons: { icon: '/icon-192.png', apple: '/icon-180.png' },
  openGraph: { siteName: 'Diguza Serviços', locale: 'pt_AO', type: 'website', images: ['/og.png'] },
};
export const viewport: Viewport = { themeColor: '#0b1b3f' };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="pt-AO"><body>{children}<PWA /></body></html>;
}
