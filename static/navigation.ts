import { useSyncExternalStore } from 'react';
export const route = () => {
  const h = location.hash;
  if (/access_token=|error_code=/.test(h)) return { path: '/admin', query: {} as Record<string, string>, anchor: '' };
  const [full, anchor = ''] = (h.startsWith('#/') ? h.slice(1) : '/').split('#');
  const [path, q = ''] = full.split('?');
  return { path: path.replace(/\/+$/, '') || '/', query: Object.fromEntries(new URLSearchParams(q)), anchor };
};
const sub = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
export const useHash = () => useSyncExternalStore(sub, () => location.hash);
export const usePathname = () => { useHash(); return route().path; };
export const useRouter = () => ({ push: (u: string) => { location.hash = u; }, replace: (u: string) => location.replace('#' + u) });
export const notFound = (): never => { throw new Error('NOT_FOUND'); };
