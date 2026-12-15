import Link from 'next/link';
import Header from '@/components/Header';
import { getSettings } from '@/lib/data';
import { SLOGAN } from '@/lib/config';

export const dynamic = 'force-dynamic';
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const social = ['facebook', 'instagram', 'linkedin', 'youtube', 'tiktok'].filter((k) => /^https?:\/\//.test(s[k] || ''));
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3">Saltar para o conteúdo</a>
      <Header />
      <main id="main">{children}</main>
      <footer className="bg-night text-white">
        <div className="wrap grid gap-8 py-14 sm:grid-cols-3">
          <div className="sm:col-span-2"><p className="max-w-md text-3xl font-bold">{SLOGAN}</p><p className="mt-3 text-white/60">Diguza Serviços · Angola</p></div>
          <div className="space-y-2 text-sm text-white/80">
            <p><a href={`mailto:${s.email}`}>{s.email}</a></p>
            <p><a href={`tel:+244${s.phone1}`}>{s.phone1}</a> · <a href={`tel:+244${s.phone2}`}>{s.phone2}</a></p>
            <p className="flex gap-3 capitalize">{social.length ? social.map((k) => <a key={k} href={s[k]} target="_blank" rel="noopener noreferrer" className="underline">{k}</a>) : 'Redes sociais: Diguza Serviços'}</p>
          </div>
        </div>
        <div className="wrap flex justify-between border-t border-white/10 py-4 text-xs text-white/40"><span>© {new Date().getFullYear()} Diguza Serviços</span><Link href="/admin">Área interna</Link></div>
      </footer>
      <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp" className="fixed bottom-4 right-4 z-30 grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-lg">
        <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.200 5.2 0 0 0 1.1 2.7 11.800 11.8 0 0 0 4.500 4c1.700.7 2.300.8 3.100.6.500-.1 1.500-.6 1.700-1.200s.2-1.100.2-1.200-.2-.2-.4-.3Z" /></svg>
      </a>
    </>
  );
}
