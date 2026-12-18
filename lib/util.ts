export const slugify = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
export const year = (p: any) => (p.end_date || p.start_date || '').slice(0, 4);
export const lines = (s?: string) => (s || '').split('\n').map((x) => x.trim()).filter(Boolean);
export function embedUrl(url: string) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return vm ? `https://player.vimeo.com/video/${vm[1]}` : null;
}
export const ytThumb = (url: string) => { const m = embedUrl(url)?.match(/embed\/([\w-]{11})/); return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : null; };
export const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString('pt-PT', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : '');
// Ficheiros locais (videos/…, partners/…) guardados com caminho relativo: no site (Next) vão para a raiz; na versão de ficheiro único mantêm-se relativos.
export const asset = (u?: string | null) => (u && /^(videos|partners)\//.test(u) && process.env.NEXT_PUBLIC_STATIC !== '1' ? '/' + u : u || '');
