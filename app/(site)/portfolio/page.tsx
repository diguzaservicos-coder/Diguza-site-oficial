import type { Metadata } from 'next';
import { asset } from '@/lib/util';
import Link from 'next/link';
import Gallery from '@/components/Gallery';
import { Placeholder } from '@/components/ProjectCard';
import { getCategories, getProjects } from '@/lib/data';

export const metadata: Metadata = { title: 'Portfólio', description: 'Produção audiovisual, design, web, campanhas e estratégia da Diguza.' };
export default async function Portfolio() {
  const [cats, projects] = await Promise.all([getCategories(), getProjects()]);
  const videos = projects.filter((p) => ['audiovisual', 'roteiro'].includes(p.kind)).flatMap((p) => p.project_media.filter((m: any) => m.type === 'video').map((m: any) => ({ ...m, caption: m.caption || p.title })));
  return (
    <>
      <section className="wrap py-16"><p className="eyebrow">Portfólio</p><h1 className="h2">O nosso trabalho, por área.</h1>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cats.filter((c) => !c.parent_id).map((c) => {
            const n = projects.filter((p) => p.category_id === c.id).length;
            return <Link key={c.id} href={`/projectos?categoria=${c.slug}`} className="group relative aspect-[4/3] overflow-hidden rounded-2xl text-white">
              {c.cover_url ? <img src={asset(c.cover_url)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <Placeholder label="" />}
              <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-night/90 p-5"><span className="text-xl font-bold">{c.icon} {c.name}</span><span className="text-sm text-white/70">{c.description}</span><span className="mt-1 text-xs text-gold">{n ? `${n} projecto(s)` : 'Em preparação'}</span></span>
            </Link>;
          })}
        </div>
      </section>
      <section className="bg-mist py-16"><div className="wrap"><p className="eyebrow mb-6">Galeria audiovisual</p>{videos.length ? <Gallery items={videos} /> : <p className="text-slate-500">[Vídeos por publicar]</p>}</div></section>
    </>
  );
}
