import Link from 'next/link';
import { KINDS } from '@/lib/config';
import { asset, year } from '@/lib/util';

export function Placeholder({ label = 'Imagem por adicionar' }) {
  return <div className="grid h-full w-full place-items-center bg-gradient-to-br from-navy to-night text-center"><div><img src="/mark.png" alt="" className="mx-auto h-12 opacity-30" /><span className="mt-2 block text-[11px] uppercase tracking-widest text-white/50">{label}</span></div></div>;
}
export default function ProjectCard({ p }: { p: any }) {
  return (
    <Link href={`/projectos/${p.slug}`} className="group block">
      <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-mist">
        {p.cover_url ? <img src={asset(p.cover_url)} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <Placeholder />}
      </div>
      <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-blue">{p.category?.name || KINDS[p.kind]}{year(p) && ` · ${year(p)}`}</p>
      <h3 className="text-xl font-semibold group-hover:text-blue">{p.title}</h3>
      <p className="text-sm text-slate-500">{p.origin === 'interno' ? 'Projecto interno' : p.client?.name}</p>
    </Link>
  );
}
