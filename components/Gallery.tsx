'use client';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Play, X } from 'lucide-react';
import { asset, embedUrl, ytThumb } from '@/lib/util';

export type Media = { id: string; type: string; url: string; caption?: string };
function Full({ m }: { m: Media }) {
  if (m.type === 'imagem') return <img src={asset(m.url)} alt={m.caption || ''} className="max-h-[82vh] max-w-full object-contain" />;
  const e = embedUrl(m.url);
  if (e) return <iframe src={e + '?autoplay=1'} title={m.caption || 'Vídeo'} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="aspect-video w-full max-w-5xl" />;
  return <video src={asset(m.url)} controls autoPlay playsInline className="max-h-[82vh] max-w-full" />;
}
const thumb = (u: string) => ytThumb(u) || (u.startsWith('videos/') ? u.replace(/\.\w+$/, '.jpg') : null);
export default function Gallery({ items }: { items: Media[] }) {
  const [i, setI] = useState<number | null>(null);
  const move = useCallback((d: number) => setI((x) => (x === null ? x : (x + d + items.length) % items.length)), [items.length]);
  useEffect(() => {
    if (i === null) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setI(null); if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [i, move]);
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m, n) => m.type === 'ficheiro' ? (
          <a key={m.id} href={asset(m.url)} target="_blank" rel="noopener noreferrer" className="card underline">{m.caption || 'Abrir ficheiro'}</a>
        ) : (
          <button key={m.id} onClick={() => setI(n)} className="group relative aspect-video cursor-pointer overflow-hidden rounded-xl bg-night" aria-label={m.caption || (m.type === 'video' ? 'Ver vídeo' : 'Ampliar imagem')}>
            {m.type === 'imagem' || thumb(m.url) ? <img src={asset(thumb(m.url) || m.url)} alt={m.caption || ''} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
              : !embedUrl(m.url) ? <video src={asset(m.url) + '#t=3'} preload="metadata" muted className="h-full w-full object-cover" /> : null}
            <span className="absolute inset-0 grid place-items-center text-white">{m.type === 'video' ? <Play className="size-12 rounded-full bg-orange p-3" /> : <Maximize2 className="opacity-0 group-hover:opacity-100" />}</span>
            {m.caption && <span className="absolute inset-x-0 bottom-0 bg-night/70 px-3 py-1 text-left text-xs text-white">{m.caption}</span>}
          </button>
        ))}
      </div>
      {i !== null && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 grid place-items-center bg-night/95 p-4">
          <button onClick={() => setI(null)} autoFocus className="absolute right-4 top-4 text-white" aria-label="Fechar"><X className="size-8" /></button>
          <Full key={items[i].id} m={items[i]} />
          {items.length > 1 && <>
            <button onClick={() => move(-1)} className="absolute left-2 bottom-4 text-white" aria-label="Anterior"><ChevronLeft className="size-10" /></button>
            <button onClick={() => move(1)} className="absolute right-2 bottom-4 text-white" aria-label="Seguinte"><ChevronRight className="size-10" /></button>
          </>}
        </div>
      )}
    </>
  );
}
