import '@fontsource-variable/outfit';
import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import { route, useHash } from './navigation';
import SiteLayout from '../app/(site)/layout';
import Home from '../app/(site)/page';
import About from '../app/(site)/sobre/page';
import Services from '../app/(site)/servicos/page';
import Service from '../app/(site)/servicos/[slug]/page';
import Portfolio from '../app/(site)/portfolio/page';
import Projects from '../app/(site)/projectos/page';
import Project from '../app/(site)/projectos/[slug]/page';
import Contact from '../app/(site)/contactos/page';
import Partners from '../app/(site)/parceiros/page';
import NotFound from '../app/not-found';
import Shell from '../components/admin/Shell';

const P = (v: any) => Promise.resolve(v);
function view(path: string, query: any): [string, () => any] {
  const [, a = '', b] = path.split('/');
  if (!a) return ['Início', () => Home()];
  if (a === 'sobre') return ['Sobre nós', () => About()];
  if (a === 'servicos') return ['Serviços', () => (b ? Service({ params: P({ slug: b }) }) : Services())];
  if (a === 'portfolio') return ['Portfólio', () => Portfolio()];
  if (a === 'projectos') return ['Projectos', () => (b ? Project({ params: P({ slug: b }) }) : Projects({ searchParams: P(query) }))];
  if (a === 'parceiros') return ['Parceiros', () => Partners()];
  if (a === 'contactos') return ['Contactos', () => Contact({ searchParams: P(query) })];
  return ['Página não encontrada', async () => <NotFound />];
}
function Site() {
  const hash = useHash();
  const [page, setPage] = useState<any>(null);
  useEffect(() => {
    let live = true;
    const { path, query, anchor } = route();
    const [title, load] = view(path, query);
    (async () => {
      let body;
      try { body = await load(); } catch (e: any) { body = e.message === 'NOT_FOUND' ? <NotFound /> : <p className="wrap py-20">Não foi possível carregar. Verifique a ligação à internet.</p>; }
      const layout = await SiteLayout({ children: <div key={path + JSON.stringify(query)}>{body}</div> });
      if (!live) return;
      setPage(layout);
      document.title = `${title} | Diguza Serviços`;
      setTimeout(() => (anchor ? document.getElementById(anchor)?.scrollIntoView() : scrollTo(0, 0)), 30);
    })();
    return () => { live = false; };
  }, [hash]);
  return page || <div className="grid min-h-screen place-items-center"><img src="/mark.png" alt="A carregar" className="h-20 animate-pulse" /></div>;
}
function App() {
  useHash();
  return route().path.startsWith('/admin') ? <Shell /> : <Site />;
}
// ligações internas e âncoras funcionam mesmo abrindo o ficheiro directamente
addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest?.('a');
  const h = a?.getAttribute('href');
  if (!h) return;
  if (h.startsWith('/')) { e.preventDefault(); if (a!.target === '_blank') open(location.href.split('#')[0] + '#' + h); else location.hash = h; }
  else if (h.startsWith('#') && !h.startsWith('#/')) { e.preventDefault(); document.getElementById(h.slice(1))?.scrollIntoView(); }
});
createRoot(document.getElementById('app')!).render(<App />);
