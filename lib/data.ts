import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from './config';

export const db = () => createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false },
  global: { fetch: (u, o) => fetch(u, { ...o, cache: 'no-store', signal: AbortSignal.timeout(8000) }) },
});
const SELECT = '*, client:clients(name,logo_url), category:categories!projects_category_id_fkey(name,slug), subcategory:categories!projects_subcategory_id_fkey(name,slug), project_media(*)';

export async function getProjects() {
  const { data } = await db().from('projects').select(SELECT).eq('publication', 'publicado').order('sort').order('created_at', { ascending: false });
  return data || [];
}
export async function getProject(slug: string) {
  const { data } = await db().from('projects').select(SELECT).eq('slug', slug).eq('publication', 'publicado').maybeSingle();
  return data;
}
export async function getServices() {
  const { data } = await db().from('services').select('*').eq('active', true).order('sort');
  return data || [];
}
export async function getCategories() {
  const { data } = await db().from('categories').select('*').eq('active', true).order('sort');
  return data || [];
}
export async function getPartners(): Promise<any[]> {
  const { data } = await db().rpc('public_partners');
  return data || [];
}
const FALLBACK = {
  hero_title: 'Transformamos ideias em marcas, experiências e resultados.',
  hero_text: 'Somos uma empresa de marketing, branding, comunicação e soluções digitais. Desenvolvemos estratégias e experiências que ajudam empresas, marcas e organizações a crescer.',
  about: 'A Diguza Serviços é uma empresa angolana que combina estratégia, criatividade, tecnologia e execução para desenvolver soluções empresariais.',
  mission: 'Transformar empresas e marcas através de estratégias de marketing, branding e soluções digitais que geram crescimento sustentável e resultados mensuráveis.',
  vision: 'Ser uma referência em Angola e África no desenvolvimento de marcas, marketing, tecnologia e soluções empresariais.',
  values_list: 'Lealdade\nProfissionalismo\nEficiência\nInovação\nCrescimento contínuo\nTransparência\nFoco em resultados\nMelhoria constante',
  email: 'diguzaservicos@gmail.com', phone1: '928363025', phone2: '945031030', whatsapp: '244945031030',
};
export async function getSettings(): Promise<any> {
  const { data } = await db().from('site_settings').select('*').maybeSingle();
  return { ...FALLBACK, ...(data || {}) };
}
