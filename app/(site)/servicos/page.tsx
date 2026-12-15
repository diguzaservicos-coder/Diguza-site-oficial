import type { Metadata } from 'next';
import Link from 'next/link';
import { getServices } from '@/lib/data';

export const metadata: Metadata = { title: 'Serviços', description: 'Marketing, redes sociais, tráfego pago, audiovisual, branding, websites, SEO, automação e IA.' };
export default async function Services() {
  const services = await getServices();
  return (
    <section className="wrap py-16"><p className="eyebrow">Serviços</p><h1 className="h2">Soluções para fazer a sua marca crescer.</h1>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s, i) => <Link key={s.id} href={`/servicos/${s.slug}`} className="group rounded-2xl border border-slate-200 p-6 transition hover:-translate-y-1 hover:border-blue hover:shadow-xl"><span className="text-sm font-semibold text-orange">{String(i + 1).padStart(2, '0')}</span><h2 className="mt-8 text-xl font-semibold">{s.name}</h2><p className="mt-2 text-sm text-slate-600">{s.description}</p><span className="mt-4 inline-block text-sm font-semibold text-blue">Saber mais →</span></Link>)}
      </div>
    </section>
  );
}
