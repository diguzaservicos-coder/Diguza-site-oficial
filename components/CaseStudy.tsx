import sanitize from 'sanitize-html';
import { KINDS, METRICS } from '@/lib/config';
import { asset, fmtDate, lines } from '@/lib/util';
import Gallery from './Gallery';

export const clean = (html: string) => sanitize(html || '', { allowedTags: ['h2', 'h3', 'p', 'div', 'br', 'b', 'strong', 'i', 'em', 'u', 'ul', 'ol', 'li', 'a', 'blockquote'], allowedAttributes: { a: ['href'] }, allowedSchemes: ['http', 'https', 'mailto'] });
export const Rich = ({ html }: { html: string }) => <div className="rich" dangerouslySetInnerHTML={{ __html: clean(html) }} />;
const has = (h?: string) => !!h && clean(h).replace(/<[^>]*>/g, '').trim() !== '';

export default function CaseStudy({ p, metrics = [] }: { p: any; metrics?: any[] }) {
  const media = [...(p.project_media || [])].sort((a, b) => a.sort - b.sort);
  const by = (t: string) => media.filter((m) => m.tag === t);
  const period = [fmtDate(p.start_date), fmtDate(p.end_date)].filter(Boolean).join(' — ');
  const facts = [['Cliente', p.origin === 'interno' ? 'Projecto interno Diguza' : p.client?.name], ['Categoria', [p.category?.name, p.subcategory?.name].filter(Boolean).join(' · ') || KINDS[p.kind]], ['Período', period], ['Tipo de sistema', p.platform_type], ['Ferramentas', p.tools]].filter((f) => f[1]);
  const sections = [['O trabalho', p.description], ['Objectivo', p.objective], ['Desafio', p.challenge], ['Solução da Diguza', p.solution], ['Processo', p.process], ['Resultados', p.results], ['Roteiro do vídeo', p.script_public]].filter((s) => has(s[1]));
  return (
    <article>
      <div className="bg-night text-white">
        <div className="wrap py-14">
          <p className="eyebrow">{p.category?.name || KINDS[p.kind]}</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-tight sm:text-6xl">{p.title}</h1>
          {p.summary && <p className="mt-4 max-w-2xl text-lg text-white/70">{p.summary}</p>}
          {p.cover_url && <img src={asset(p.cover_url)} alt={p.title} className="mt-10 max-h-[560px] w-full rounded-2xl object-cover" />}
        </div>
      </div>
      <div className="wrap grid gap-12 py-14 lg:grid-cols-[1fr_280px]">
        <div className="space-y-10">
          {sections.length === 0 && <p className="text-slate-500">[Descrição do trabalho por preencher]</p>}
          {sections.map(([t, h]) => <section key={t}><h2 className="eyebrow">{t}</h2><Rich html={h} /></section>)}
          {lines(p.features).length > 0 && <section><h2 className="eyebrow">Funcionalidades</h2><ul className="rich">{lines(p.features).map((f) => <li key={f} className="ml-5 list-disc">{f}</li>)}</ul></section>}
          {metrics.map((c) => (
            <section key={c.campaign}>
              <h2 className="eyebrow">{c.campaign}{c.platform && ` · ${c.platform}`}</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{Object.entries(c.metrics).map(([k, v]) => <div key={k} className="rounded-xl bg-mist p-4"><p className="text-2xl font-bold text-blue">{Number(v).toLocaleString('pt-PT')}</p><p className="text-xs text-slate-500">{METRICS[k]}</p></div>)}</div>
            </section>
          ))}
        </div>
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          {facts.map(([k, v]) => <div key={k} className="border-t border-slate-200 pt-3"><p className="text-xs uppercase tracking-widest text-slate-500">{k}</p><p className="font-medium">{v}</p></div>)}
          {p.services?.length > 0 && <div className="border-t border-slate-200 pt-3"><p className="text-xs uppercase tracking-widest text-slate-500">Serviços executados</p><div className="mt-2 flex flex-wrap gap-2">{p.services.map((s: string) => <span key={s} className="rounded-full bg-mist px-3 py-1 text-xs">{s}</span>)}</div></div>}
          {p.external_url && <a href={p.external_url} target="_blank" rel="noopener noreferrer" className="btn btn-blue w-full">Abrir website ↗</a>}
        </aside>
      </div>
      {[['galeria', 'Galeria'], ['captura', 'Capturas de ecrã'], ['storyboard', 'Storyboard'], ['bastidores', 'Bastidores'], ['criativo', 'Criativos']].map(([tag, title]) => by(tag).length > 0 && (
        <section key={tag} className="wrap pb-12"><h2 className="eyebrow mb-5">{title}</h2><Gallery items={by(tag)} /></section>
      ))}
    </article>
  );
}
