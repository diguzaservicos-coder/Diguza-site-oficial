'use client';
import { useState } from 'react';
import { KINDS } from '@/lib/config';
import { year } from '@/lib/util';
import ProjectCard from './ProjectCard';

export default function Explorer({ projects, categories, initial = '' }: { projects: any[]; categories: any[]; initial?: string }) {
  const [f, setF] = useState({ q: '', category: initial, sub: '', client: '', year: '', kind: '' });
  const set = (k: string, v: string) => setF((x) => ({ ...x, [k]: v, ...(k === 'category' ? { sub: '' } : {}) }));
  const roots = categories.filter((c) => !c.parent_id);
  const root = roots.find((c) => c.slug === f.category);
  const subs = categories.filter((c) => root && c.parent_id === root.id);
  const uniq = (a: string[]) => [...new Set(a.filter(Boolean))].sort();
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const list = projects.filter((p) => (!f.category || p.category?.slug === f.category) && (!f.sub || p.subcategory?.slug === f.sub) && (!f.client || p.client?.name === f.client) && (!f.year || year(p) === f.year) && (!f.kind || p.kind === f.kind) && (!f.q || norm(`${p.title} ${p.client?.name || ''}`).includes(norm(f.q))));
  const select = (k: keyof typeof f, label: string, opts: [string, string][]) => (
    <select aria-label={label} value={f[k]} onChange={(e) => set(k, e.target.value)} className="input"><option value="">{label}</option>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
  );
  const chip = (active: boolean) => `shrink-0 rounded-full px-4 py-1.5 text-sm font-medium cursor-pointer ${active ? 'bg-navy text-white' : 'bg-mist hover:bg-slate-200'}`;
  return (
    <>
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button className={chip(!f.category)} onClick={() => set('category', '')}>Todos</button>
        {roots.map((c) => <button key={c.id} className={chip(f.category === c.slug)} onClick={() => set('category', c.slug)}>{c.name}</button>)}
      </div>
      {subs.length > 0 && <div className="flex gap-2 overflow-x-auto py-2">{subs.map((c) => <button key={c.id} className={chip(f.sub === c.slug)} onClick={() => set('sub', f.sub === c.slug ? '' : c.slug)}>{c.name}</button>)}</div>}
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input aria-label="Pesquisar por projecto ou cliente" placeholder="Pesquisar projecto ou cliente" value={f.q} onChange={(e) => set('q', e.target.value)} className="input" />
        {select('client', 'Todos os clientes', uniq(projects.map((p) => p.client?.name)).map((c) => [c, c]))}
        {select('year', 'Todos os anos', uniq(projects.map(year)).reverse().map((c) => [c, c]))}
        {select('kind', 'Todos os tipos', uniq(projects.map((p) => p.kind)).map((c) => [c, KINDS[c]]))}
      </div>
      <p className="mt-4 text-sm text-slate-500" aria-live="polite">{list.length} projecto(s)</p>
      {list.length ? <div className="mt-4 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
        : <div className="mt-6 rounded-2xl bg-mist p-10 text-center">{projects.length ? <>Sem resultados. <button className="underline cursor-pointer" onClick={() => setF({ q: '', category: '', sub: '', client: '', year: '', kind: '' })}>Limpar filtros</button></> : 'Os projectos serão publicados depois de validados pela equipa Diguza.'}</div>}
    </>
  );
}
