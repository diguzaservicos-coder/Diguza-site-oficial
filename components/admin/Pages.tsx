'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { sb, errText, download } from './client';
import Fields, { Field, toRow } from './Fields';
import { Badge, Bars, Confirm, Empty, Title, useProfile } from './ui';
import { KINDS, STATUS, PUBLICATION, REQUEST_STATUS } from '@/lib/config';
import { year } from '@/lib/util';

const count = (rows: any[], f: (r: any) => string): [string, number][] => Object.entries(rows.reduce((a, r) => { const k = f(r) || 'Sem indicação'; a[k] = (a[k] || 0) + 1; return a; }, {} as Record<string, number>)) as [string, number][];

export function Overview() {
  const me = useProfile();
  const [d, setD] = useState<any>(null);
  useEffect(() => {
    Promise.all([
      sb.from('projects').select('id,title,status,publication,views,start_date,end_date,created_at,updated_at,client:clients(name),category:categories!projects_category_id_fkey(name)').order('created_at', { ascending: false }),
      sb.from('clients').select('id', { count: 'exact', head: true }),
      sb.from('contact_requests').select('id,status'),
    ]).then(([p, c, r]) => setD({ p: p.data || [], clients: c.count || 0, req: r.data || [] }));
  }, []);
  if (!d) return <p>A carregar…</p>;
  const p: any[] = d.p;
  const kpis: [string, number][] = [['Projectos registados', p.length], ['Publicados', p.filter((x) => x.publication === 'publicado').length], ['Em desenvolvimento', p.filter((x) => x.status === 'em_desenvolvimento').length], ['Concluídos', p.filter((x) => x.status === 'concluido').length], ['Rascunhos', p.filter((x) => x.publication === 'rascunho').length], ['Clientes', d.clients], ['Visualizações', p.reduce((a, x) => a + x.views, 0)], ...(me.role === 'admin' ? [['Pedidos recebidos', d.req.length] as [string, number]] : [])];
  const recent = (title: string, list: any[], key: string) => <section className="card"><h2 className="mb-2 font-bold">{title}</h2><ul className="space-y-2 text-sm">{list.map((x) => <li key={x.id} className="flex justify-between gap-3"><Link className="truncate hover:text-blue" href={`/admin/projectos/${x.id}`}>{x.title}</Link><span className="shrink-0 text-slate-500">{new Date(x[key]).toLocaleDateString('pt-PT')}</span></li>)}</ul></section>;
  return (
    <>
      <Title title="Visão geral"><button className="btn btn-line" onClick={() => print()}>Relatório PDF</button></Title>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{kpis.map(([k, n]) => <div key={k} className="card"><p className="text-3xl font-bold">{n}</p><p className="text-sm text-slate-500">{k}</p></div>)}</div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Bars title="Projectos por categoria" data={count(p, (x) => x.category?.name)} />
        <Bars title="Evolução por ano" data={count(p, year).sort()} />
        <Bars title="Trabalhos por cliente" data={count(p, (x) => x.client?.name)} />
        <Bars title="Estados dos projectos" data={count(p, (x) => STATUS[x.status])} />
        {recent('Últimos projectos adicionados', p.slice(0, 6), 'created_at')}
        {recent('Últimas actualizações', [...p].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 6), 'updated_at')}
      </div>
    </>
  );
}

export function Requests() {
  const me = useProfile();
  const [rows, setRows] = useState<any[] | null>(null);
  const [open, setOpen] = useState<any>(null);
  const [hist, setHist] = useState<any[]>([]);
  const [note, setNote] = useState('');
  const [filter, setFilter] = useState('');
  const [del, setDel] = useState(false);
  const load = useCallback(async () => setRows((await sb.from('contact_requests').select('*').order('created_at', { ascending: false })).data || []), []);
  useEffect(() => { load(); }, [load]);
  if (me.role !== 'admin') return <Empty>Secção reservada ao administrador.</Empty>;
  const view = async (r: any) => { setOpen(r); setNote(''); setHist((await sb.from('request_history').select('*').eq('request_id', r.id).order('created_at', { ascending: false })).data || []); };
  async function save() {
    const { error } = await sb.from('contact_requests').update({ status: open.status, follow_up: open.follow_up || null, notes: open.notes || null }).eq('id', open.id);
    if (error) return alert(errText(error));
    await sb.from('request_history').insert({ request_id: open.id, status: open.status, note: note || null, author: me.full_name || me.email });
    view(open); load();
  }
  const phone = (p: string) => { const n = p.replace(/\D/g, ''); return n.length === 9 ? '244' + n : n; };
  return (
    <>
      <Title title="Pedidos comerciais"><button className="btn btn-line" onClick={() => print()}>Relatório PDF</button></Title>
      {open ? (
        <div className="card space-y-4">
          <button className="cursor-pointer text-sm underline" onClick={() => setOpen(null)}>← Voltar à lista</button>
          <div><h2 className="text-xl font-bold">{open.name}</h2><p className="text-sm text-slate-500">{[open.company, open.service, new Date(open.created_at).toLocaleString('pt-PT')].filter(Boolean).join(' · ')}</p></div>
          <p className="whitespace-pre-wrap rounded-lg bg-mist p-3">{open.message}</p>
          <div className="flex flex-wrap gap-2">{open.phone && <a className="btn btn-blue" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${phone(open.phone)}`}>WhatsApp {open.phone}</a>}{open.email && <a className="btn btn-line" href={`mailto:${open.email}`}>{open.email}</a>}</div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="label">Estado</span><select className="input" value={open.status} onChange={(e) => setOpen({ ...open, status: e.target.value })}>{Object.entries(REQUEST_STATUS).map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select></label>
            <label><span className="label">Próximo contacto</span><input type="date" className="input" value={open.follow_up || ''} onChange={(e) => setOpen({ ...open, follow_up: e.target.value })} /></label>
            <label className="sm:col-span-2"><span className="label">Notas internas</span><textarea className="input" rows={3} value={open.notes || ''} onChange={(e) => setOpen({ ...open, notes: e.target.value })} /></label>
            <label className="sm:col-span-2"><span className="label">Registo de acompanhamento</span><input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex.: liguei, pediu proposta" /></label>
          </div>
          <div className="flex gap-2"><button className="btn btn-blue" onClick={save}>Guardar</button><button className="btn btn-line" onClick={() => setDel(true)}>Eliminar</button></div>
          <ul className="border-t pt-3 text-sm">{hist.map((h) => <li key={h.id}>{new Date(h.created_at).toLocaleString('pt-PT')} — <b>{REQUEST_STATUS[h.status]}</b> — {h.note} <span className="text-slate-400">({h.author})</span></li>)}</ul>
          {del && <Confirm text="Eliminar este pedido?" onNo={() => setDel(false)} onYes={async () => { await sb.from('contact_requests').delete().eq('id', open.id); setDel(false); setOpen(null); load(); }} />}
        </div>
      ) : (
        <>
          <select aria-label="Filtrar por estado" className="input no-print mb-4 sm:!w-64" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">Todos os estados</option>{Object.entries(REQUEST_STATUS).map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
          {!rows ? <p>A carregar…</p> : !rows.length ? <Empty>Os pedidos enviados pelo site aparecem aqui.</Empty> : (
            <ul className="divide-y rounded-xl border bg-white">{rows.filter((r) => !filter || r.status === filter).map((r) => <li key={r.id}><button onClick={() => view(r)} className="flex w-full cursor-pointer flex-wrap items-center gap-3 p-3 text-left hover:bg-mist"><span className="flex-1"><b>{r.name}</b><span className="block text-xs text-slate-500">{[r.service, r.phone, new Date(r.created_at).toLocaleDateString('pt-PT')].filter(Boolean).join(' · ')}</span></span><Badge tone={r.status}>{REQUEST_STATUS[r.status]}</Badge></button></li>)}</ul>
          )}
        </>
      )}
    </>
  );
}

export function Users() {
  const me = useProfile();
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [del, setDel] = useState<any>(null);
  const load = useCallback(async () => setRows((await sb.from('profiles').select('*').order('created_at')).data || []), []);
  useEffect(() => { load(); }, [load]);
  if (me.role !== 'admin') return <Empty>Secção reservada ao administrador.</Empty>;
  async function call(body: any) {
    setMsg('A processar…');
    const { error } = await sb.functions.invoke('admin-users', { body });
    if (error) { const b = await (error as any).context?.json?.().catch(() => null); setMsg(b?.error || error.message); return false; }
    setMsg('Feito.'); load(); return true;
  }
  return (
    <>
      <Title title="Utilizadores" />
      <form className="card mb-4 grid gap-3 sm:grid-cols-5" onSubmit={async (e) => { e.preventDefault(); const form = e.currentTarget; if (await call({ action: 'create', ...Object.fromEntries(new FormData(form)) })) form.reset(); }}>
        <input name="full_name" aria-label="Nome" placeholder="Nome" required className="input" />
        <input name="email" type="email" aria-label="E-mail" placeholder="E-mail" required className="input" />
        <input name="password" type="password" minLength={10} autoComplete="new-password" aria-label="Palavra-passe temporária" placeholder="Palavra-passe (10+)" required className="input" />
        <select name="role" aria-label="Perfil" className="input"><option value="editor">Editor</option><option value="admin">Administrador</option></select>
        <button className="btn btn-blue">Criar conta</button>
      </form>
      <p role="status" className="mb-2 text-sm">{msg}</p>
      <ul className="divide-y rounded-xl border bg-white">{rows.map((u) => (
        <li key={u.id} className="flex flex-wrap items-center gap-3 p-3"><div className="flex-1"><b>{u.full_name || u.email}</b><p className="text-xs text-slate-500">{u.email}</p></div>
          <Badge tone={u.active ? 'publicado' : 'x'}>{u.active ? 'Activo' : 'Suspenso'}</Badge>
          {u.id === me.id ? <span className="text-sm text-slate-500">A sua conta</span> : <>
            <select aria-label="Perfil" className="input !w-auto" value={u.role} onChange={(e) => call({ action: 'update', id: u.id, role: e.target.value })}><option value="editor">Editor</option><option value="admin">Administrador</option></select>
            <button className="cursor-pointer text-sm underline" onClick={() => call({ action: 'update', id: u.id, active: !u.active })}>{u.active ? 'Suspender' : 'Activar'}</button>
            <button className="cursor-pointer text-sm underline" onClick={() => setDel(u)}>Remover</button></>}
        </li>))}</ul>
      {del && <Confirm text={`Remover a conta ${del.email}?`} onNo={() => setDel(null)} onYes={() => { call({ action: 'delete', id: del.id }); setDel(null); }} />}
    </>
  );
}

const SETTINGS: Field[] = [{ k: 'hero_title', label: 'Título principal', wide: true }, { k: 'hero_text', label: 'Texto de apoio', type: 'textarea' }, { k: 'about', label: 'Sobre nós', type: 'textarea' }, { k: 'mission', label: 'Missão', type: 'textarea' }, { k: 'vision', label: 'Visão', type: 'textarea' }, { k: 'values_list', label: 'Valores (um por linha)', type: 'textarea' }, { k: 'email', label: 'E-mail', type: 'text' }, { k: 'whatsapp', label: 'WhatsApp (com 244)' }, { k: 'phone1', label: 'Telefone 1' }, { k: 'phone2', label: 'Telefone 2' }, { k: 'facebook', label: 'Facebook (link)', type: 'url' }, { k: 'instagram', label: 'Instagram (link)', type: 'url' }, { k: 'linkedin', label: 'LinkedIn (link)', type: 'url' }, { k: 'youtube', label: 'YouTube (link)', type: 'url' }, { k: 'tiktok', label: 'TikTok (link)', type: 'url' }];
// ordem de reposição respeita as relações entre tabelas
const BACKUP = ['site_settings', 'partners', 'clients', 'client_private', 'categories', 'services', 'projects', 'project_private', 'project_media', 'campaigns', 'social_work', 'testimonials', 'contact_requests', 'request_history'];
const KEY: Record<string, string> = { client_private: 'client_id', project_private: 'project_id' };

export function Settings() {
  const me = useProfile();
  const [v, setV] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  useEffect(() => { sb.from('site_settings').select('*').maybeSingle().then((r) => setV(r.data || { id: 1 })); sb.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(50).then((r) => setLogs(r.data || [])); }, []);
  if (me.role !== 'admin') return <Empty>Secção reservada ao administrador.</Empty>;
  if (!v) return <p>A carregar…</p>;
  async function backup() {
    const out: Record<string, any[]> = {};
    for (const t of BACKUP) { const { data, error } = await sb.from(t).select('*').limit(10000); if (error) return alert(errText(error)); out[t] = data; }
    download(`diguza-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(out, null, 1), 'application/json');
  }
  async function restore(f: File) {
    if (!confirm('Repor os dados deste ficheiro? Registos com o mesmo identificador são substituídos.')) return;
    try {
      const data = JSON.parse(await f.text());
      for (const t of BACKUP) {
        let rows = data[t]; if (!rows?.length) continue;
        if (t === 'categories') rows = [...rows].sort((a: any, b: any) => (a.parent_id ? 1 : 0) - (b.parent_id ? 1 : 0));
        const { error } = await sb.from(t).upsert(rows, { onConflict: KEY[t] || 'id' });
        if (error) throw new Error(`${t}: ${error.message}`);
      }
      setMsg('Dados repostos.');
    } catch (e) { setMsg(errText(e)); }
  }
  return (
    <>
      <Title title="Definições" />
      <form className="card space-y-4" onSubmit={async (e) => { e.preventDefault(); const { error } = await sb.from('site_settings').upsert({ id: 1, ...toRow(SETTINGS, v) }); setMsg(error ? errText(error) : 'Guardado. O site já mostra as alterações.'); }}>
        <Fields fields={SETTINGS} value={v} set={(k, x) => setV((o: any) => ({ ...o, [k]: x }))} />
        <button className="btn btn-blue">Guardar definições</button> <span role="status" className="text-sm">{msg}</span>
      </form>
      <section className="card mt-6"><h2 className="font-bold">Cópia de segurança</h2><p className="text-sm text-slate-500">Exporta os dados (não inclui os ficheiros de imagem e vídeo nem as contas).</p>
        <div className="mt-3 flex flex-wrap gap-2"><button className="btn btn-blue" onClick={backup}>Descarregar cópia</button><label className="btn btn-line">Repor cópia<input type="file" accept="application/json" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) restore(f); e.target.value = ''; }} /></label></div>
      </section>
      <section className="card mt-6"><h2 className="font-bold">Registo de actividades</h2><ul className="mt-2 space-y-1 text-sm">{logs.map((l) => <li key={l.id}>{new Date(l.created_at).toLocaleString('pt-PT')} — {l.user_email} — {l.action} em {l.entity} {l.label && `“${l.label}”`}</li>)}</ul></section>
    </>
  );
}
