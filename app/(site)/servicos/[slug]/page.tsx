import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Watermark from '@/components/Watermark';
import ProjectCard from '@/components/ProjectCard';
import { getProjects, getServices } from '@/lib/data';
import { lines } from '@/lib/util';

// packages: blocos separados por linha em branco; 1.ª linha = nome do pacote, 2.ª (opcional, sem "-") = para quem, restantes "- item"
const parsePackages = (t?: string) => (t || '').split(/\n\s*\n/).map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean)).filter((b) => b.length).map((b) => ({ name: b[0], intro: b[1] && !b[1].startsWith('-') ? b[1] : '', items: b.filter((l, i) => i > 0 && l.startsWith('-')).map((l) => l.replace(/^-\s*/, '')) }));

type P = { params: Promise<{ slug: string }> };
const find = async (p: P) => { const { slug } = await p.params; return (await getServices()).find((s) => s.slug === slug); };
export async function generateMetadata(p: P): Promise<Metadata> { const s = await find(p); return { title: s?.name, description: s?.description }; }
export default async function Service(p: P) {
  const s = await find(p);
  if (!s) notFound();
  const related = (await getProjects()).filter((x) => x.services?.includes(s.name)).slice(0, 6);
  const packs = parsePackages(s.packages);
  return (
    <>
      <section className="relative overflow-hidden bg-night py-16 text-white"><Watermark className="-right-16 -top-10 w-[28rem] max-w-none opacity-[0.08] invert" /><div className="wrap relative"><p className="eyebrow">Serviço</p><h1 className="h2 max-w-3xl">{s.name}</h1><p className="mt-4 max-w-2xl text-lg text-white/70">{s.description}</p><Link href={`/contactos?servico=${encodeURIComponent(s.name)}#proposta`} className="btn btn-primary mt-8">Solicitar orçamento</Link></div></section>
      <div className="relative overflow-hidden"><Watermark className="-left-24 top-10 w-[30rem] max-w-none" /><section className="wrap relative grid gap-10 py-16 md:grid-cols-3">
        <div><h2 className="eyebrow">Problema que resolve</h2><p className="mt-4 text-lg">{s.problem}</p></div>
        <div><h2 className="eyebrow">Como funciona</h2><p className="mt-4 text-lg">{s.how_it_works}</p></div>
        <div><h2 className="eyebrow">Benefícios</h2><ul className="mt-4 space-y-2 text-lg">{lines(s.benefits).map((b) => <li key={b}>✓ {b}</li>)}</ul></div>
      </section></div>
      {packs.length > 0 && <section className="bg-mist pb-20"><div className="wrap"><h2 className="eyebrow">Pacotes</h2><p className="mt-2 max-w-2xl text-slate-600">Escolha o ponto de partida. O âmbito e o valor final são confirmados em proposta, depois de percebermos o seu negócio.</p><div className="mt-8 grid gap-6 md:grid-cols-3">{packs.map((k) => <div key={k.name} className="card flex flex-col"><h3 className="text-xl font-bold">{k.name}</h3>{k.intro && <p className="mt-1 text-sm text-slate-600">{k.intro}</p>}<ul className="mt-4 flex-1 space-y-2">{k.items.map((i) => <li key={i}>✓ {i}</li>)}</ul><Link href={`/contactos?servico=${encodeURIComponent(s.name)}&pacote=${encodeURIComponent(`${k.name} (${s.name})`)}#proposta`} className="btn btn-blue mt-6">Pedir este pacote</Link></div>)}</div></div></section>}
      <section className="wrap pb-20 pt-14"><h2 className="eyebrow mb-6">Trabalhos relacionados</h2>{related.length ? <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{related.map((x) => <ProjectCard key={x.id} p={x} />)}</div> : <p className="text-slate-500">Ainda não há trabalhos publicados para este serviço.</p>}</section>
    </>
  );
}
