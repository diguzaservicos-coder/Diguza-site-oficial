'use client';
import { useEffect, useState } from 'react';
import { db } from '@/lib/data';

export default function ProjectActions({ slug, title }: { slug: string; title: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    try { if (sessionStorage.getItem('v:' + slug)) return; sessionStorage.setItem('v:' + slug, '1'); } catch {}
    db().rpc('register_view', { p_slug: slug }).then(() => {});
  }, [slug]);
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); setCopied(true); }
    } catch {}
  }
  return <button onClick={share} className="btn btn-line">{copied ? 'Ligação copiada' : 'Partilhar projecto'}</button>;
}
