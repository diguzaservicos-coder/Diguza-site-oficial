'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Eye, Pencil, Star, Trash2 } from 'lucide-react';
import { sb, errText, upload } from './client';
import Fields, { Field, toRow } from './Fields';
import { Badge, Confirm, Empty, Title, useProfile } from './ui';
import CaseStudy from '../CaseStudy';
import { KINDS, STATUS, PUBLICATION } from '@/lib/config';
import { slugify, year } from '@/lib/util';

export const VIEWS: Record<string, { title: string; kind: string; base: string }> = {
  projectos: { title: 'Projectos', kind: '', base: 'projectos' },
  audiovisual: { title: 'Produção audiovisual', kind: 'audiovisual', base: 'audiovisual' },
  roteiros: { title: 'Roteiros e direcção criativa', kind: 'roteiro', base: 'roteiros' },
  websites: { title: 'Websites e plataformas', kind: 'website', base: 'websites' },
  branding: { title: 'Branding', kind: 'branding', base: 'branding' },
};
const opts = (o: Record<string, string>) => Object.entries(o) as [string, string][];
const SEL = '*, client:clients(name), category:categories!projects_category_id_fkey(name), subcategory:categories!projects_subcategory_id_fkey(name), project_media(*)';

export function ProjectList({ view }: { view: string }) {
  const { title, kind, base } = VIEWS[view];
  const me = useProfile();
  const [rows, setRows] = useState<any[] | null>(null);
  const [q, setQ] = useState(() => (typeof location !== 'undefined' ? new URLSearchParams(location.search || location.hash.split('?')[1]).get('q') || '' : ''));
  const [pub, setPub] = useState('');
  const [del, setDel] = useState<any>(null);
  const router = useRouter();
  const load = useCallback(async () => {
    let r = sb.from('projects').select(SEL).order('sort').order('created_at', { ascending: false });
    if (kind) r = r.eq('kind', kind);
    const { data, error } = await r;
    if (error) alert(errText(error));
    setRows(data || []);
  }, [kind]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { const h = (e: any) => setQ(e.detail); addEventListener('dz-search', h); return () => removeEventListener('dz-search', h); }, []);
  const patch = async (id: string, p: any) => { const { error } = await sb.from('projects').update(p).eq('id', id); if (error) alert(errText(error)); load(); };
  async function move(i: number, d: number) {
    const a = [...rows!]; const j = i + d; if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]]; setRows(a);
    await Promise.all(a.map((p, n) => sb.from('projects').update({ sort: n }).eq('id', p.id)));
    load();
  }
  async function duplicate(p: any) {
    const { id, created_at, updated_at, created_by, views, client, category, subcategory, project_media, ...rest } = p;
    const { data, error } = await sb.from('projects').insert({ ...rest, title: `${p.title} (cópia)`, slug: `${p.slug}-copia-${Date.now().toString(36)}`, publication: 'rascunho', featured: false }).select('id').single();
    if (error) return alert(errText(error));
    if (project_media.length) await sb.from('project_media').insert(project_media.map(({ id, created_at, ...m }: any) => ({ ...m, project_id: data.id })));
    router.push(`/admin/${base}/${data.id}`);
  }
  const list = (rows || []).filter((p) => (!pub || p.publication === pub) && `${p.title} ${p.client?.name || ''}`.toLowerCase().includes(q.toLowerCase()));
  const sortable = !q && !pub;
  return (
    <>
      <Title title={title}><Link href={`/admin/${base}/novo`} className="btn btn-blue">Adicionar projecto</Link></Title>
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
        <input aria-label="Pesquisar" placeholder="Pesquisar projecto ou cliente" value={q} onChange={(e) => setQ(e.target.value)} className="input" />
        <select aria-label="Filtrar por publicação" value={pub} onChange={(e) => setPub(e.target.value)} className="input"><option value="">Todas as publicações</option>{opts(PUBLICATION).map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
      </div>
      {!rows ? <p>A carregar…</p> : !list.length ? <Empty>Sem projectos aqui. <Link className="underline" href={`/admin/${base}/novo`}>Adicionar o primeiro</Link></Empty> : (
        <ul className="divide-y rounded-xl border bg-white">
          {list.map((p, i) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 p-3">
              {p.cover_url ? <img src={p.cover_url} alt="" className="h-12 w-16 rounded object-cover" /> : <span className="grid h-12 w-16 place-items-center rounded bg-mist text-[10px] text-slate-400">sem capa</span>}
              <div className="min-w-40 flex-1"><Link href={`/admin/${base}/${p.id}`} className="font-semibold hover:text-blue">{p.title}</Link><p className="text-xs text-slate-500">{[p.origin === 'interno' ? 'Interno' : p.client?.name, KINDS[p.kind], year(p), `${p.views} visualizações`].filter(Boolean).join(' · ')}</p></div>
              <Badge tone={p.publication}>{PUBLICATION[p.publication]}</Badge><Badge tone={p.status}>{STATUS[p.status]}</Badge>
              <div className="flex flex-wrap items-center gap-1 [&_button]:cursor-pointer [&_button]:rounded [&_button]:p-2 [&_button:hover]:bg-mist [&_a]:p-2">
                <button onClick={() => patch(p.id, { publication: p.publication === 'publicado' ? 'rascunho' : 'publicado' })} className="text-xs font-semibold text-blue">{p.publication === 'publicado' ? 'Retirar' : 'Publicar'}</button>
                <button onClick={() => patch(p.id, { publication: p.publication === 'arquivado' ? 'rascunho' : 'arquivado' })} className="text-xs">{p.publication === 'arquivado' ? 'Repor' : 'Arquivar'}</button>
                <button title="Destaque" aria-label="Destaque" aria-pressed={p.featured} onClick={() => patch(p.id, { featured: !p.featured })}><Star className={`size-4 ${p.featured ? 'fill-gold text-gold' : ''}`} /></button>
                {sortable && <><button aria-label="Subir" onClick={() => move(i, -1)}><ArrowUp className="size-4" /></button><button aria-label="Descer" onClick={() => move(i, 1)}><ArrowDown className="size-4" /></button></>}
                <Link aria-label="Pré-visualizar" title="Pré-visualizar" href={`/admin/preview/${p.id}`}><Eye className="size-4" /></Link>
                <Link aria-label="Editar" title="Editar" href={`/admin/${base}/${p.id}`}><Pencil className="size-4" /></Link>
                <button aria-label="Duplicar" title="Duplicar" onClick={() => duplicate(p)}><Copy className="size-4" /></button>
                {me.role === 'admin' && <button aria-label="Eliminar" title="Eliminar" onClick={() => setDel(p)}><Trash2 className="size-4" /></button>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {del && <Confirm text={`Eliminar “${del.title}” e toda a sua galeria? Não pode ser anulado.`} onNo={() => setDel(null)} onYes={async () => { const { error } = await sb.from('projects').delete().eq('id', del.id); if (error) alert(errText(error)); setDel(null); load(); }} />}
    </>
  );
}

const TAGS: [string, string][] = [['galeria', 'Galeria'], ['captura', 'Captura de ecrã'], ['storyboard', 'Storyboard'], ['bastidores', 'Bastidores'], ['criativo', 'Criativo']];
function MediaManager({ projectId }: { projectId: string }) {
  const [rows, setRows] = useState<any[]>([]);
  const [tag, setTag] = useState('galeria');
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState('');
  const load = useCallback(async () => setRows((await sb.from('project_media').select('*').eq('project_id', projectId).order('sort').order('created_at')).data || []), [projectId]);
  useEffect(() => { load(); }, [load]);
  const add = async (url: string, type: string) => { const { error } = await sb.from('project_media').insert({ project_id: projectId, url, type, tag, sort: rows.length ? Math.max(...rows.map((r) => r.sort)) + 1 : 0 }); if (error) alert(errText(error)); };
  async function files(list: FileList) {
    let n = 0;
    for (const f of Array.from(list)) {
      setBusy(`A carregar ${++n}/${list.length}…`);
      try { await add(await upload(f), f.type.startsWith('image/') ? 'imagem' : f.type.startsWith('video/') ? 'video' : 'ficheiro'); } catch (e) { alert(`${f.name}: ${errText(e)}`); }
    }
    setBusy(''); load();
  }
  async function move(i: number, d: number) {
    const a = [...rows]; const j = i + d; if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]]; setRows(a);
    await Promise.all(a.map((m, n) => sb.from('project_media').update({ sort: n }).eq('id', m.id))); load();
  }
  return (
    <section className="card mt-6">
      <h2 className="text-lg font-bold">Fotografias, vídeos e ficheiros</h2>
      <p className="text-xs text-slate-500">Para vídeos grandes use uma ligação do YouTube ou Vimeo. Ficheiros até 50 MB.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <select aria-label="Tipo de conteúdo" value={tag} onChange={(e) => setTag(e.target.value)} className="input !w-auto">{TAGS.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
        <label className="btn btn-blue">{busy || 'Carregar ficheiros'}<input type="file" multiple disabled={!!busy} accept="image/*,video/mp4,video/webm,application/pdf" className="sr-only" onChange={(e) => e.target.files && files(e.target.files)} /></label>
        <input aria-label="Ligação de vídeo" placeholder="https://youtube.com/…" value={link} onChange={(e) => setLink(e.target.value)} className="input !w-64" />
        <button type="button" className="btn btn-line" onClick={async () => { if (!/^https?:\/\//.test(link)) return alert('Indique uma ligação https://'); await add(link, 'video'); setLink(''); load(); }}>Juntar vídeo</button>
      </div>
      <ul className="mt-4 divide-y">
        {rows.map((m, i) => (
          <li key={m.id} className="flex flex-wrap items-center gap-3 py-2">
            {m.type === 'imagem' ? <img src={m.url} alt="" className="h-12 w-16 rounded object-cover" /> : <a href={m.url} target="_blank" rel="noopener noreferrer" className="w-16 text-xs underline">{m.type}</a>}
            <input aria-label="Legenda" placeholder="Legenda" defaultValue={m.caption || ''} onBlur={(e) => sb.from('project_media').update({ caption: e.target.value || null }).eq('id', m.id).then(({ error }) => error && alert(errText(error)))} className="input !w-auto flex-1" />
            <span className="text-xs text-slate-500">{TAGS.find((t) => t[0] === m.tag)?.[1]}</span>
            <button type="button" aria-label="Subir" onClick={() => move(i, -1)} className="cursor-pointer p-1"><ArrowUp className="size-4" /></button>
            <button type="button" aria-label="Descer" onClick={() => move(i, 1)} className="cursor-pointer p-1"><ArrowDown className="size-4" /></button>
            <button type="button" aria-label="Remover" onClick={async () => { if (!confirm('Remover este ficheiro do projecto?')) return; await sb.from('project_media').delete().eq('id', m.id); load(); }} className="cursor-pointer p-1"><Trash2 className="size-4" /></button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProjectForm({ view, id }: { view: string; id: string }) {
  const { kind, base } = VIEWS[view];
  const isNew = id === 'novo';
  const me = useProfile();
  const router = useRouter();
  const [v, setV] = useState<any>(isNew ? { kind: kind || 'geral', origin: 'cliente', status: 'em_desenvolvimento', publication: 'rascunho', sort: 0, services: [] } : null);
  const [ref, setRef] = useState<any>({ clients: [], cats: [], services: [] });
  const [history, setHistory] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    Promise.all([sb.from('clients').select('id,name').order('name'), sb.from('categories').select('id,name,parent_id').order('sort'), sb.from('services').select('name').order('sort')])
      .then(([a, b, c]) => setRef({ clients: a.data || [], cats: b.data || [], services: c.data || [] }));
  }, []);
  useEffect(() => {
    if (isNew) return;
    Promise.all([sb.from('projects').select('*').eq('id', id).maybeSingle(), sb.from('project_private').select('*').eq('project_id', id).maybeSingle()])
      .then(([a, b]) => a.data ? setV({ ...a.data, script: b.data?.script, internal_notes: b.data?.internal_notes }) : setMsg('Projecto não encontrado.'));
    if (me.role === 'admin') sb.from('activity_logs').select('*').eq('entity', 'projects').eq('entity_id', id).order('created_at', { ascending: false }).limit(20).then((r) => setHistory(r.data || []));
  }, [id, isNew, me.role]);
  if (!v) return <p>{msg || 'A carregar…'}</p>;
  const set = (k: string, x: any) => setV((o: any) => ({ ...o, [k]: x, ...(k === 'title' && isNew && (!o.slug || o.slug === slugify(o.title || '')) ? { slug: slugify(x) } : {}), ...(k === 'category_id' ? { subcategory_id: '' } : {}) }));
  const groups: [string, Field[]][] = [
    ['Identificação', [
      { k: 'title', label: 'Nome do projecto', required: true }, { k: 'slug', label: 'Endereço (slug)', required: true, hint: 'Aparece no link público' },
      { k: 'origin', label: 'Origem', type: 'select', options: [['cliente', 'Projecto de cliente'], ['interno', 'Projecto interno']], required: true },
      { k: 'client_id', label: 'Cliente', type: 'select', options: ref.clients.map((c: any) => [c.id, c.name]) },
      { k: 'kind', label: 'Tipo de projecto', type: 'select', options: opts(KINDS), required: true },
      { k: 'category_id', label: 'Categoria', type: 'select', options: ref.cats.filter((c: any) => !c.parent_id).map((c: any) => [c.id, c.name]) },
      { k: 'subcategory_id', label: 'Subcategoria', type: 'select', options: ref.cats.filter((c: any) => c.parent_id && c.parent_id === v.category_id).map((c: any) => [c.id, c.name]) },
      { k: 'services', label: 'Serviços prestados', type: 'multi', options: ref.services.map((s: any) => [s.name, s.name]) },
    ]],
    ['Estudo de caso', [
      { k: 'summary', label: 'Resumo curto', type: 'textarea' }, { k: 'description', label: 'Descrição', type: 'rich' }, { k: 'objective', label: 'Objectivo', type: 'rich' },
      { k: 'challenge', label: 'Problema identificado', type: 'rich' }, { k: 'solution', label: 'Solução executada', type: 'rich' }, { k: 'process', label: 'Processo de execução', type: 'rich' },
      { k: 'results', label: 'Resultados e métricas (apenas dados documentados)', type: 'rich' }, { k: 'script_public', label: 'Roteiro público (texto que aparece no site)', type: 'rich' }, { k: 'tools', label: 'Ferramentas utilizadas', wide: true },
    ]],
    ...(v.kind === 'website' ? [['Website / plataforma', [{ k: 'platform_type', label: 'Tipo de sistema' }, { k: 'features', label: 'Funcionalidades (uma por linha)', type: 'textarea' }]] as [string, Field[]]] : []),
    ['Datas, estado e publicação', [
      { k: 'start_date', label: 'Data de início', type: 'date' }, { k: 'end_date', label: 'Data de conclusão', type: 'date' },
      { k: 'status', label: 'Estado do projecto', type: 'select', options: opts(STATUS), required: true },
      { k: 'publication', label: 'Visibilidade pública', type: 'select', options: opts(PUBLICATION), required: true },
      { k: 'featured', label: 'Projecto em destaque', type: 'check' }, { k: 'sort', label: 'Ordem', type: 'number' },
      { k: 'cover_url', label: 'Imagem de capa', type: 'image', wide: true }, { k: 'external_url', label: 'Link externo / website', type: 'url', wide: true },
    ]],
    ['SEO', [{ k: 'seo_title', label: 'Título para o Google', wide: true }, { k: 'seo_description', label: 'Descrição para o Google', type: 'textarea' }]],
  ];
  const internal: Field[] = [{ k: 'script', label: 'Roteiro / descrição técnica', type: 'textarea' }, { k: 'internal_notes', label: 'Notas internas', type: 'textarea' }];
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg('');
    const row = toRow(groups.flatMap((g) => g[1]), v);
    row.sort = row.sort ?? 0; row.slug = slugify(String(row.slug));
    const r = isNew ? await sb.from('projects').insert(row).select('id').single() : await sb.from('projects').update(row).eq('id', id).select('id').single();
    if (r.error) { setBusy(false); return setMsg(errText(r.error)); }
    const p = await sb.from('project_private').upsert({ project_id: r.data.id, ...toRow(internal, v) });
    setBusy(false);
    if (p.error) return setMsg(errText(p.error));
    if (isNew) router.replace(`/admin/${base}/${r.data.id}`); else setMsg('Guardado.');
  }
  return (
    <>
      <Title title={isNew ? 'Novo projecto' : v.title}>
        <Link href={`/admin/${base}`} className="btn btn-line">Voltar</Link>
        {!isNew && <Link href={`/admin/preview/${id}`} className="btn btn-line">Pré-visualizar</Link>}
      </Title>
      <form onSubmit={save} className="space-y-6">
        {groups.map(([t, f]) => <fieldset key={t} className="card"><legend className="px-1 text-lg font-bold">{t}</legend><Fields fields={f} value={v} set={set} /></fieldset>)}
        <fieldset className="card"><legend className="px-1 text-lg font-bold">Interno (nunca é publicado)</legend><Fields fields={internal} value={v} set={set} /></fieldset>
        <div className="sticky bottom-0 flex items-center gap-4 border-t bg-mist py-3"><button disabled={busy} className="btn btn-blue">{busy ? 'A guardar…' : 'Guardar projecto'}</button><span role="status" className="text-sm font-medium">{msg}</span></div>
      </form>
      {isNew ? <p className="mt-4 text-sm text-slate-500">Guarde o projecto para poder juntar fotografias e vídeos.</p> : <MediaManager projectId={id} />}
      {history.length > 0 && <section className="card mt-6"><h2 className="text-lg font-bold">Histórico de alterações</h2><ul className="mt-2 space-y-1 text-sm">{history.map((h) => <li key={h.id}>{new Date(h.created_at).toLocaleString('pt-PT')} — {h.user_email} — {({ INSERT: 'criou', UPDATE: 'alterou', DELETE: 'eliminou' } as any)[h.action] || h.action}
        {h.previous && <button type="button" className="ml-2 cursor-pointer text-blue underline" onClick={async () => { if (!confirm('Repor o projecto como estava antes desta alteração?')) return; const { id: _, views, created_at, updated_at, ...old } = h.previous; const { error } = await sb.from('projects').update(old).eq('id', id); if (error) alert(errText(error)); else location.reload(); }}>Repor versão anterior</button>}</li>)}</ul></section>}
    </>
  );
}

export function Preview({ id }: { id: string }) {
  const [p, setP] = useState<any>(undefined);
  useEffect(() => { sb.from('projects').select(SEL).eq('id', id).maybeSingle().then((r) => setP(r.data)); }, [id]);
  if (!p) return <p>{p === null ? 'Projecto não encontrado.' : 'A carregar…'}</p>;
  return (
    <>
      <div className="mb-4 flex items-center justify-between rounded-xl bg-gold/20 p-3 text-sm"><span>Pré-visualização · {PUBLICATION[p.publication]}</span><Link href={`/admin/projectos/${id}`} className="font-semibold underline">Editar</Link></div>
      <div className="overflow-hidden rounded-xl border bg-white"><CaseStudy p={p} /></div>
    </>
  );
}
