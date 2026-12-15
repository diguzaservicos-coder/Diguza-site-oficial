'use client';
import { useEffect, useState } from 'react';

// Regista o service worker e mostra o botão "Instalar aplicação" quando o navegador o permite.
export default function PWA() {
  const [ev, setEv] = useState<any>(null);
  useEffect(() => {
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
    const on = (e: Event) => { e.preventDefault(); setEv(e); };
    window.addEventListener('beforeinstallprompt', on);
    window.addEventListener('appinstalled', () => setEv(null));
    return () => window.removeEventListener('beforeinstallprompt', on);
  }, []);
  if (!ev) return null;
  return <button onClick={async () => { ev.prompt(); await ev.userChoice; setEv(null); }} className="btn btn-primary fixed bottom-4 right-4 z-50 shadow-lg">Instalar aplicação</button>;
}
