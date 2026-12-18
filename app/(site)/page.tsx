import Link from 'next/link';
import { asset } from '@/lib/util';
import { ArrowRight } from 'lucide-react';
import ProjectCard from '@/components/ProjectCard';
import { db, getProjects, getServices, getSettings } from '@/lib/data';

export default async function Home() {
  const [s, projects, services, t] = await Promise.all([getSettings(), getProjects(), getServices(), db().from('testimonials').select('*').limit(6)]);
  const featured = projects.filter((p) => p.featured);
  const show = (featured.length ? featured : projects).slice(0, 6);
  const covers = show.filter((p) => p.cover_url).slice(0, 3);
  return (
    <>
      <section className="relative overflow-hidden bg-night text-white">
        <div className="absolute -right-40 -top-40 size-[600px] rounded-full bg-blue/30 blur-[120px]" />
        <div className="wrap relative grid items-center gap-12 py-16 lg:grid-cols-[1.25fr_1fr] lg:py-28">
          <div className="rise">
            <p className="eyebrow">Marca forte. Sistema eficiente. Resultados reais.</p>
            <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">{s.hero_title}</h1>
            <p className="mt-6 max-w-xl text-lg text-white/70">{s.hero_text}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/contactos#proposta" className="btn btn-primary">Solicite uma proposta</Link>
              <Link href="/projectos" className="btn btn-line">Conheça os nossos projectos</Link>
              <Link href="/servicos" className="btn btn-line">Explore os nossos serviços</Link>
            </div>
          </div>
          {covers.length ? (
            <div className="grid grid-cols-2 gap-3">{covers.map((p, i) => <Link key={p.id} href={`/projectos/${p.slug}`} className={`overflow-hidden rounded-2xl ${i === 0 ? 'col-span-2 aspect-video' : 'aspect-square'}`}><img src={asset(p.cover_url)} alt={p.title} className="h-full w-full object-cover transition duration-500 hover:scale-105" /></Link>)}</div>
          ) : (
            <div className="hidden aspect-square place-items-center rounded-full border border-white/10 lg:grid"><div className="grid size-3/4 place-items-center rounded-full bg-white shadow-2xl"><img src="/mark.png" alt="" className="w-3/5" /></div></div>
          )}
        </div>
      </section>
      <section className="wrap py-20">
        <p className="eyebrow">O que fazemos</p>
        <h2 className="h2">Estratégia, criatividade e tecnologia.</h2>
        <ul className="mt-10 grid border-t border-slate-200 md:grid-cols-2 md:gap-x-10">
          {services.map((x, i) => <li key={x.id} className="border-b border-slate-200"><Link href={`/servicos/${x.slug}`} className="group flex items-center gap-4 py-4"><span className="w-7 text-sm text-orange">{String(i + 1).padStart(2, '0')}</span><span className="flex-1 text-lg font-medium group-hover:text-blue">{x.name}</span><ArrowRight className="size-4 transition group-hover:translate-x-1" /></Link></li>)}
        </ul>
      </section>
      <section className="bg-mist py-20">
        <div className="wrap">
          <p className="eyebrow">Trabalho</p>
          <h2 className="h2">Projectos seleccionados</h2>
          {show.length ? <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{show.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
            : <p className="mt-6 text-slate-600">Os estudos de caso estão a ser preparados e validados pela equipa.</p>}
          <Link href="/portfolio" className="btn btn-blue mt-10">Ver portfólio</Link>
        </div>
      </section>
      {!!t.data?.length && <section className="wrap py-20"><p className="eyebrow">Testemunhos</p><div className="mt-8 grid gap-6 md:grid-cols-3">{t.data.map((q) => <figure key={q.id} className="card"><blockquote>“{q.quote}”</blockquote><figcaption className="mt-4 text-sm font-semibold">{q.author}<span className="block font-normal text-slate-500">{q.role}</span></figcaption></figure>)}</div></section>}
      <section className="wrap py-20 text-center">
        <h2 className="h2">Tem um projecto em mente?</h2>
        <p className="mx-auto mt-3 max-w-lg text-slate-600">Conte-nos o que precisa. Preparamos uma proposta à medida.</p>
        <Link href="/contactos#proposta" className="btn btn-primary mt-7">Solicite uma proposta</Link>
      </section>
    </>
  );
}
