'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bell, Menu } from 'lucide-react';
import { sb, errText } from './client';
import { ProfileContext, Profile } from './ui';
import { ProjectList, ProjectForm, Preview, VIEWS } from './Projects';
import Records, { CONFIG } from './Records';
import { Overview, Requests, Users, Settings } from './Pages';

const NAV: [string, string, boolean?][] = [['', 'Visão geral'], ['projectos', 'Projectos'], ['audiovisual', 'Audiovisual'], ['roteiros', 'Roteiros'], ['websites', 'Websites e plataformas'], ['trafego-pago', 'Tráfego pago'], ['redes-sociais', 'Redes sociais'], ['branding', 'Branding'], ['clientes', 'Clientes'], ['parceiros', 'Parceiros', true], ['categorias', 'Categorias', true], ['servicos', 'Serviços', true], ['testemunhos', 'Testemunhos'], ['pedidos', 'Pedidos comerciais', true], ['utilizadores', 'Utilizadores', true], ['definicoes', 'Definições', true]];

function Auth({ recovering, done }: { recovering: boolean; done: () => void }) {
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg('');
    const f = Object.fromEntries(new FormData(e.currentTarget)) as any;
    if (recovering) { const { error } = await sb.auth.updateUser({ password: f.password }); if (error) setMsg(errText(error)); else done(); }
    else if (mode === 'forgot') { await sb.auth.resetPasswordForEmail(f.email, { redirectTo: `${location.origin}/admin` }); setMsg('Se a conta existir, receberá um e-mail com as instruções.'); }
    else { const { error } = await sb.auth.signInWithPassword(f); if (error) setMsg('E-mail ou palavra-passe incorrectos.'); }
    setBusy(false);
  }
  return (
    <div className="grid min-h-screen place-items-center bg-night p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8">
        <img src="/logo.png" alt="Diguza Serviços" className="mx-auto h-16" />
        <h1 className="text-center text-lg font-bold">{recovering ? 'Nova palavra-passe' : mode === 'forgot' ? 'Recuperar palavra-passe' : 'Área administrativa'}</h1>
        {!recovering && <label className="block"><span className="label">E-mail</span><input name="email" type="email" required autoComplete="username" className="input" /></label>}
        {(recovering || mode === 'login') && <label className="block"><span className="label">Palavra-passe</span><input name="password" type="password" required minLength={recovering ? 10 : 1} autoComplete={recovering ? 'new-password' : 'current-password'} className="input" /></label>}
        {msg && <p role="alert" className="text-sm text-orange">{msg}</p>}
        <button disabled={busy} className="btn btn-blue w-full">{recovering ? 'Guardar' : mode === 'forgot' ? 'Enviar instruções' : 'Entrar'}</button>
        {!recovering && <button type="button" className="w-full cursor-pointer text-sm underline" onClick={() => { setMode(mode === 'login' ? 'forgot' : 'login'); setMsg(''); }}>{mode === 'login' ? 'Esqueci a palavra-passe' : 'Voltar'}</button>}
      </form>
    </div>
  );
}

export default function Shell() {
  const path = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<Profile | null | undefined>(undefined);
  const [uid, setUid] = useState<string | null | undefined>(undefined);
  const [recovering, setRecovering] = useState(false);
  const [open, setOpen] = useState(false);
  const [news, setNews] = useState(0);
  useEffect(() => {
    const { data } = sb.auth.onAuthStateChange((ev, s) => { if (ev === 'PASSWORD_RECOVERY') setRecovering(true); setUid(s?.user.id ?? null); });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (uid === undefined) return;
    if (!uid) { setMe(null); return; }
    sb.from('profiles').select('*').eq('id', uid).maybeSingle().then((r) => setMe(r.data));
  }, [uid]);
  useEffect(() => { if (me?.role === 'admin') sb.from('contact_requests').select('id', { count: 'exact', head: true }).eq('status', 'novo').then((r) => setNews(r.count || 0)); setOpen(false); }, [me, path]);

  if (uid === undefined || (uid && me === undefined)) return <p className="p-8">A carregar…</p>;
  if (!uid || recovering) return <Auth recovering={recovering} done={() => setRecovering(false)} />;
  if (!me?.active) return <div className="grid min-h-screen place-items-center p-6 text-center"><div><p>Esta conta não tem acesso activo ao painel.</p><button className="btn btn-blue mt-4" onClick={() => sb.auth.signOut()}>Sair</button></div></div>;

  const [, , section = '', id] = path.split('/');
  let body: React.ReactNode;
  if (!section) body = <Overview />;
  else if (section === 'preview' && id) body = <Preview id={id} />;
  else if (VIEWS[section]) body = id ? <ProjectForm key={id} view={section} id={id} /> : <ProjectList key={section} view={section} />;
  else if (CONFIG[section]) body = <Records key={section} section={section} />;
  else if (section === 'pedidos') body = <Requests />;
  else if (section === 'utilizadores') body = <Users />;
  else if (section === 'definicoes') body = <Settings />;
  else body = <p>Página não encontrada.</p>;

  return (
    <ProfileContext.Provider value={me}>
      <div className="min-h-screen bg-mist lg:grid lg:grid-cols-[250px_1fr]">
        <aside className={`${open ? 'block' : 'hidden'} fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto bg-night p-4 text-white lg:sticky lg:top-0 lg:block lg:h-screen lg:w-auto`}>
          <Link href="/admin" className="mb-6 flex items-center gap-2"><span className="grid size-10 place-items-center rounded-lg bg-white"><img src="/mark.png" alt="" className="w-7" /></span><b className="tracking-wide">DIGUZA</b></Link>
          <nav className="space-y-0.5">{NAV.filter((n) => !n[2] || me.role === 'admin').map(([k, label]) => <Link key={k} href={`/admin${k && '/' + k}`} className={`block rounded-lg px-3 py-2 text-sm ${section === k ? 'bg-blue font-semibold' : 'text-white/70 hover:bg-white/10'}`}>{label}</Link>)}</nav>
        </aside>
        {open && <div className="fixed inset-0 z-30 bg-night/50 lg:hidden" onClick={() => setOpen(false)} />}
        <div className="min-w-0">
          <header className="sticky top-0 z-20 flex items-center gap-3 border-b bg-white px-4 py-3">
            <button className="lg:hidden" aria-label="Menu" onClick={() => setOpen(true)}><Menu /></button>
            <form className="flex-1" onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get('q') as string; router.push(`/admin/projectos?q=${encodeURIComponent(q)}`); dispatchEvent(new CustomEvent('dz-search', { detail: q })); }}><input name="q" aria-label="Pesquisa global de projectos" placeholder="Pesquisar projectos…" className="input max-w-sm" /></form>
            {me.role === 'admin' && <Link href="/admin/pedidos" className="relative" aria-label={`${news} pedidos novos`}><Bell />{news > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-orange px-1.5 text-[11px] font-bold text-white">{news}</span>}</Link>}
            <Link href="/" target="_blank" className="hidden text-sm underline sm:block">Ver site</Link>
            <div className="hidden text-right text-xs sm:block"><b>{me.full_name || me.email}</b><br />{me.role === 'admin' ? 'Administrador' : 'Editor'}</div>
            <button className="cursor-pointer text-sm font-semibold text-blue" onClick={() => sb.auth.signOut()}>Sair</button>
          </header>
          <main className="p-4 sm:p-6">{body}</main>
        </div>
      </div>
    </ProfileContext.Provider>
  );
}
