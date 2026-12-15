import '@fontsource-variable/outfit';
import './globals.css';
import type { Metadata } from 'next';
import { SITE_URL, SLOGAN } from '@/lib/config';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Diguza Serviços — Marketing, branding e soluções digitais em Angola', template: '%s | Diguza Serviços' },
  description: `Marketing, branding, comunicação, produção audiovisual e soluções digitais. ${SLOGAN}`,
  openGraph: { siteName: 'Diguza Serviços', locale: 'pt_AO', type: 'website', images: ['/og.png'] },
};
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="pt-AO"><body>{children}</body></html>;
}
