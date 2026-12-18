import type { Metadata } from 'next';
import Link from 'next/link';
import { getPartners } from '@/lib/data';
import { asset } from '@/lib/util';

export const metadata: Metadata = { title: 'Parceiros', description: 'Pessoas e agências que já colaboraram com a Diguza Serviços.' };
const KIND: Record<string, string> = { pessoa: 'Profissional', agencia: 'Agência', empresa: 'Empresa' };
export default async function Partners() {
  const list = await getPartners();
  return (
    <section className="wrap py-16">
      <p className="eyebrow">Parceiros</p>
      <h1 className="h2">Quem já trabalhou connosco.</h1>
      {!list.length && <p className="mt-8 rounded-2xl bg-mist p-10 text-center">A lista de parceiros está a ser preparada.</p>}
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <article key={p.id} className="rounded-2xl border border-slate-200 p-6">
            {p.logo_url ? <img src={asset(p.logo_url)} alt="" loading="lazy" className="h-16 w-16 rounded-full object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-navy text-2xl font-bold text-white">{p.name[0]}</span>}
            <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-blue">{KIND[p.kind]}</p>
            <h2 className="text-xl font-semibold">{p.name}</h2>
            {p.role && <p className="text-slate-600">{p.role}</p>}
            {p.collaboration && <p className="mt-3 border-t pt-3 text-sm"><b>Connosco:</b> {p.collaboration}</p>}
            <p className="mt-3 flex flex-wrap gap-x-4 text-sm font-medium text-blue">
              {p.phone && <a href={`tel:${p.phone.replace(/\s/g, '')}`}>{p.phone}</a>}
              {p.email && <a href={`mailto:${p.email}`}>{p.email}</a>}
              {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer">Visitar ↗</a>}
            </p>
          </article>
        ))}
      </div>
      <Link href="/contactos" className="btn btn-primary mt-12">Quero ser parceiro</Link>
    </section>
  );
}
