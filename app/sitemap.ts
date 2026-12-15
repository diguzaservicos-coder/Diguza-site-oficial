import type { MetadataRoute } from 'next';
import { getProjects, getServices } from '@/lib/data';
import { SITE_URL } from '@/lib/config';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [p, s] = await Promise.all([getProjects(), getServices()]);
  return [...['', '/sobre', '/servicos', '/portfolio', '/projectos', '/parceiros', '/contactos'].map((u) => ({ url: SITE_URL + u })), ...s.map((x) => ({ url: `${SITE_URL}/servicos/${x.slug}` })), ...p.map((x) => ({ url: `${SITE_URL}/projectos/${x.slug}`, lastModified: x.updated_at }))];
}
