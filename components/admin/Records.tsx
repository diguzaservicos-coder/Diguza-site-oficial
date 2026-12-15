'use client';
import { useCallback, useEffect, useState } from 'react';
import { sb, errText, download } from './client';
import Fields, { Field, toRow } from './Fields';
import { Bars, Confirm, Empty, Title, useProfile } from './ui';
import { METRICS } from '@/lib/config';
import { slugify } from '@/lib/util';

type Cfg = { title: string; table: string; name: string; order: string; fields: (ref: any) => Field[]; sub?: (r: any, ref: any) => string; prep?: (row: any) => any; admin?: boolean };
const rel = (ref: any) => ({
  client: { k: 'client_id', label: 'Cliente', type: 'select', options: ref.clients.map((c: any) => [c.id, c.name]) } as Field,
  project: { k: 'project_id', label: 'Projecto associado (estudo de caso)', type: 'select', options: ref.projects.map((c: any) => [c.id, c.title]) } as Field,
});
const num = (k: string, label: string): Field => ({ k, label, type: 'number' });
const clientName = (r: any, ref: any) => ref.clients.find((c: any) => c.id === r.client_id)?.name || '';

export const CONFIG: Record<string, Cfg> = {
  'trafego-pago': { title: 'Tráfego pago', table: 'campaigns', name: 'name', order: 'created_at', sub: (r, ref) => [clientName(r, ref), r.platform, r.start_date].filter(Boolean).join(' · '),
    fields: (ref) => [{ k: 'name', label: 'Nome da campanha', required: true }, rel(ref).client, rel(ref).project, { k: 'platform', label: 'Plataforma de anúncios' }, { k: 'objective', label: 'Objectivo' },
      { k: 'start_date', label: 'Início', type: 'date' }, { k: 'end_date', label: 'Fim', type: 'date' }, num('investment', 'Investimento publicitário'), { k: 'currency', label: 'Moeda' },
      num('reach', 'Alcance'), num('impressions', 'Impressões'), num('clicks', 'Cliques'), num('messages', 'Mensagens recebidas'), num('leads', 'Leads'), num('conversions', 'Conversões'), num('cost_per_result', 'Custo por resultado'),
      { k: 'creatives', label: 'Criativos utilizados (descrição ou links)', type: 'textarea' }, { k: 'notes', label: 'Observações internas', type: 'textarea' },
      { k: 'public_metrics', label: 'Métricas visíveis no estudo de caso público', type: 'multi', options: Object.entries(METRICS) as [string, string][] }],
    prep: (r) => ({ ...r, currency: r.currency || 'AOA' }) },
  'redes-sociais': { title: 'Gestão de redes sociais', table: 'social_work', name: 'name', order: 'created_at', sub: (r, ref) => [clientName(r, ref), r.networks].filter(Boolean).join(' · '),
    fields: (ref) => [{ k: 'name', label: 'Nome do trabalho', required: true }, rel(ref).client, { ...rel(ref).project, hint: 'Imagens, vídeos e legendas entram na galeria do projecto associado (tipo “Redes sociais”).' }, { k: 'networks', label: 'Redes sociais geridas' },
      { k: 'start_date', label: 'Início', type: 'date' }, { k: 'end_date', label: 'Fim', type: 'date' }, { k: 'strategy', label: 'Estratégia utilizada', type: 'textarea' }, num('content_count', 'Conteúdos produzidos'), num('follower_growth', 'Crescimento de seguidores (se documentado)'), num('interactions', 'Interacções'), num('reach', 'Alcance'),
      { k: 'campaigns', label: 'Campanhas realizadas', type: 'textarea' }, { k: 'report', label: 'Relatório', type: 'textarea' }] },
  categorias: { title: 'Categorias', table: 'categories', name: 'name', order: 'sort', admin: true, sub: (r, ref) => [r.parent_id ? `Subcategoria de ${ref.cats.find((c: any) => c.id === r.parent_id)?.name}` : 'Categoria', r.active ? 'Activa' : 'Inactiva'].join(' · '),
    fields: (ref) => [{ k: 'name', label: 'Nome', required: true }, { k: 'parent_id', label: 'Subcategoria de', type: 'select', options: ref.cats.filter((c: any) => !c.parent_id).map((c: any) => [c.id, c.name]) }, { k: 'description', label: 'Descrição', type: 'textarea' }, { k: 'icon', label: 'Ícone (emoji)' }, num('sort', 'Ordem de apresentação'), { k: 'cover_url', label: 'Imagem de capa', type: 'image', wide: true }, { k: 'active', label: 'Activa', type: 'check' }],
    prep: (r) => ({ ...r, sort: r.sort ?? 0, slug: r.slug || `${slugify(r.name)}-${Date.now().toString(36).slice(-4)}` }) },
  servicos: { title: 'Serviços', table: 'services', name: 'name', order: 'sort', admin: true, sub: (r) => (r.active ? 'Visível' : 'Oculto'),
    fields: () => [{ k: 'name', label: 'Nome', required: true }, num('sort', 'Ordem'), { k: 'description', label: 'Descrição', type: 'textarea' }, { k: 'problem', label: 'Problema que resolve', type: 'textarea' }, { k: 'how_it_works', label: 'Como funciona', type: 'textarea' }, { k: 'benefits', label: 'Benefícios (um por linha)', type: 'textarea' }, { k: 'packages', label: 'Pacotes (por bloco: nome, 1 linha de apresentação, depois "- item"; separar pacotes com linha em branco; sem preços)', type: 'textarea' }, { k: 'active', label: 'Visível no site', type: 'check' }],
    prep: (r) => ({ ...r, sort: r.sort ?? 0, slug: r.slug || slugify(r.name) }) },
  testemunhos: { title: 'Testemunhos', table: 'testimonials', name: 'author', order: 'created_at', sub: (r) => (r.authorized && r.published ? 'Publicado' : 'Não publicado'),
    fields: (ref) => [{ k: 'author', label: 'Autor', required: true }, { k: 'role', label: 'Cargo / empresa' }, rel(ref).client, { k: 'quote', label: 'Testemunho (palavras do cliente)', type: 'textarea', required: true }, { k: 'authorized', label: 'O cliente autorizou a publicação', type: 'check' }, { k: 'published', label: 'Publicar no site', type: 'check' }] },
  parceiros: { title: 'Parceiros', table: 'partners', name: 'name', order: 'name', admin: true, sub: (r) => [({ pessoa: 'Pessoa', agencia: 'Agência', empresa: 'Empresa' } as any)[r.kind], r.role, r.phone, r.email, r.published ? 'Visível no site' : 'Só interno'].filter(Boolean).join(' · '),
    fields: () => [{ k: 'name', label: 'Nome da pessoa ou empresa', required: true }, { k: 'kind', label: 'Tipo', type: 'select', options: [['pessoa', 'Pessoa'], ['agencia', 'Agência'], ['empresa', 'Empresa']], required: true },
      { k: 'role', label: 'O que faz', wide: true }, { k: 'collaboration', label: 'Trabalho(s) que fez connosco', type: 'textarea' },
      { k: 'phone', label: 'Telefone / WhatsApp' }, { k: 'email', label: 'E-mail' }, { k: 'link', label: 'Website ou rede social (https://…)', type: 'url', wide: true },
      { k: 'logo_url', label: 'Fotografia ou logótipo', type: 'image', wide: true }, { k: 'notes', label: 'Notas internas (nunca publicadas)', type: 'textarea' },
      { k: 'published', label: 'Mostrar este parceiro no site', type: 'check' }, { k: 'show_contacts', label: 'Mostrar também os contactos (com autorização)', type: 'check' }],
    prep: (r) => ({ ...r, kind: r.kind || 'pessoa' }) },
  clientes: { title: 'Clientes', table: 'clients', name: 'name', order: 'name', sub: (r, ref) => [r.sector, `${ref.projects.filter((p: any) => p.client_id === r.id).length} projecto(s)`].filter(Boolean).join(' · '),
    fields: () => [{ k: 'name', label: 'Nome da empresa', required: true }, { k: 'sector', label: 'Sector de actividade' }, { k: 'description', label: 'Descrição', type: 'textarea' }, { k: 'logo_url', label: 'Logótipo', type: 'image', wide: true }] },
};
const PRIVATE: Field[] = [{ k: 'contact_name', label: 'Pessoa de contacto' }, { k: 'contact_phone', label: 'Telefone' }, { k: 'contact_email', label: 'E-mail' }, { k: 'contracted_services', label: 'Serviços contratados', type: 'textarea' }, { k: 'history', label: 'Histórico de trabalhos', type: 'textarea' }];

export default function Records({ section }: { section: string }) {
  const cfg = CONFIG[section];
  const me = useProfile();
  const [rows, setRows] = useState<any[] | null>(null);
  const [ref, setRef] = useState<any>({ clients: [], projects: [], cats: [] });
  const [v, setV] = useState<any>(null);
  const [del, setDel] = useState<any>(null);
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const isClient = section === 'clientes';
  const load = useCallback(async () => {
    const [r, c, p, k] = await Promise.all([sb.from(cfg.table).select('*').order(cfg.order, { ascending: cfg.order !== 'created_at' }), sb.from('clients').select('id,name').order('name'), sb.from('projects').select('id,title,client_id').order('title'), sb.from('categories').select('id,name,parent_id')]);
    setRows(r.data || []); setRef({ clients: c.data || [], projects: p.data || [], cats: k.data || [] });
  }, [cfg]);
  useEffect(() => { setV(null); setRows(null); load(); }, [load]);
  if (cfg.admin && me.role !== 'admin') return <Empty>Secção reservada ao administrador.</Empty>;
  const fields = cfg.fields(ref);
  const set = (k: string, x: any) => setV((o: any) => ({ ...o, [k]: x }));
  async function open(r: any) {
    setMsg('');
    const extra = isClient && r.id && me.role === 'admin' ? (await sb.from('client_private').select('*').eq('client_id', r.id).maybeSingle()).data : null;
    setV({ active: true, ...(section === 'parceiros' ? { kind: 'pessoa' } : {}), ...r, ...extra });
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg('');
    let row = toRow(fields, v);
    if (cfg.prep) row = cfg.prep({ ...row, slug: v.slug });
    const r = v.id ? await sb.from(cfg.table).update(row).eq('id', v.id).select('id').single() : await sb.from(cfg.table).insert(row).select('id').single();
    if (r.error) return setMsg(errText(r.error));
    if (isClient && me.role === 'admin') { const p = await sb.from('client_private').upsert({ client_id: r.data.id, ...toRow(PRIVATE, v) }); if (p.error) return setMsg(errText(p.error)); }
    setV(null); load();
  }
  function csv() {
    const esc = (x: any) => `"${String(Array.isArray(x) ? x.join('; ') : x ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    download(`${cfg.table}.csv`, '﻿' + [fields.map((f) => esc(f.label)), ...rows!.map((r) => fields.map((f) => esc(f.options && !Array.isArray(r[f.k]) ? f.options.find((o) => o[0] === r[f.k])?.[1] : r[f.k])))].map((l) => l.join(',')).join('\n'), 'text/csv');
  }
  async function importCsv(file: File) {
    const [head, ...body] = parseCsv(await file.text());
    const map = head.map((h) => fields.find((f) => f.label === h.trim() || f.k === h.trim()));
    if (!map.some((f) => f?.k === 'name')) return alert('O CSV precisa de uma coluna “Nome da campanha”. Use o ficheiro exportado como modelo.');
    const list = body.map((l) => {
      const o: any = {};
      map.forEach((f, i) => { if (!f || !l[i] || f.type === 'multi') return; o[f.k] = f.type === 'select' ? f.options!.find((x) => x[1] === l[i])?.[0] : l[i]; });
      return o.name ? cfg.prep!(toRow(fields, o)) : null;
    }).filter(Boolean);
    const { error } = await sb.from(cfg.table).insert(list);
    if (error) alert(errText(error)); else alert(`${list.length} campanha(s) importada(s).`);
    load();
  }
  const list = (rows || []).filter((r) => String(r[cfg.name]).toLowerCase().includes(q.toLowerCase()));
  const sum = (k: string): [string, number][] => (rows || []).filter((r) => r[k] > 0).map((r) => [r.name, Number(r[k])]);
  return (
    <>
      <Title title={cfg.title}>
        {section === 'trafego-pago' && <><button className="btn btn-line" onClick={csv} disabled={!rows?.length}>Exportar CSV</button><label className="btn btn-line">Importar CSV<input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) importCsv(f); e.target.value = ''; }} /></label><button className="btn btn-line" onClick={() => print()}>Relatório PDF</button></>}
        {!v && <button className="btn btn-blue" onClick={() => open({})}>Adicionar</button>}
      </Title>
      {v ? (
        <form onSubmit={save} className="card space-y-5">
          <Fields fields={fields} value={v} set={set} />
          {isClient && me.role === 'admin' && <div className="rounded-lg bg-mist p-4"><h2 className="mb-3 font-bold">Uso interno — nunca aparece no site</h2><Fields fields={PRIVATE} value={v} set={set} /></div>}
          {isClient && v.id && <div><h2 className="font-bold">Projectos associados</h2><ul className="text-sm">{ref.projects.filter((p: any) => p.client_id === v.id).map((p: any) => <li key={p.id}><a className="text-blue underline" href={`/admin/projectos/${p.id}`}>{p.title}</a></li>)}</ul></div>}
          {msg && <p role="alert" className="text-sm font-medium text-orange">{msg}</p>}
          <div className="flex gap-2"><button className="btn btn-blue">Guardar</button><button type="button" className="btn btn-line" onClick={() => setV(null)}>Cancelar</button></div>
        </form>
      ) : (
        <>
          <input aria-label="Pesquisar" placeholder="Pesquisar" value={q} onChange={(e) => setQ(e.target.value)} className="input no-print mb-4" />
          {section === 'trafego-pago' && !!rows?.length && <div className="mb-4 grid gap-4 md:grid-cols-2"><Bars title="Alcance por campanha" data={sum('reach')} /><Bars title="Cliques por campanha" data={sum('clicks')} /><Bars title="Leads por campanha" data={sum('leads')} /><Bars title="Investimento por campanha" data={sum('investment')} /></div>}
          {!rows ? <p>A carregar…</p> : !list.length ? <Empty>Ainda não há registos.</Empty> : (
            <ul className="divide-y rounded-xl border bg-white">{list.map((r) => (
              <li key={r.id} className="flex items-center gap-3 p-3"><div className="flex-1"><p className="font-semibold">{r[cfg.name]}</p><p className="text-xs text-slate-500">{cfg.sub?.(r, ref)}</p></div>
                <button className="no-print cursor-pointer text-sm font-semibold text-blue" onClick={() => open(r)}>Editar</button>
                {(me.role === 'admin') && <button className="no-print cursor-pointer text-sm" onClick={() => setDel(r)}>Eliminar</button>}
              </li>))}</ul>
          )}
        </>
      )}
      {del && <Confirm text={`Eliminar “${del[cfg.name]}”?`} onNo={() => setDel(null)} onYes={async () => { const { error } = await sb.from(cfg.table).delete().eq('id', del.id); if (error) alert(errText(error)); setDel(null); load(); }} />}
    </>
  );
}
function parseCsv(t: string) {
  const rows: string[][] = [[]]; let cell = '', q = false;
  t = t.replace(/^﻿/, '').replace(/\r/g, '');
  const sep = t.split('\n')[0].includes(';') && !t.split('\n')[0].includes('",') ? ';' : ',';
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === sep) { rows.at(-1)!.push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1)!.push(cell); cell = ''; rows.push([]); }
    else cell += c;
  }
  rows.at(-1)!.push(cell);
  return rows.filter((r) => r.some(Boolean));
}
