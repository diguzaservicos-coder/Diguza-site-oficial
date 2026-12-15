import type { Metadata } from 'next';
import Explorer from '@/components/Explorer';
import { getCategories, getProjects } from '@/lib/data';

export const metadata: Metadata = { title: 'Projectos', description: 'Estudos de caso e trabalhos realizados pela Diguza Serviços.' };
export default async function Projects({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  const [projects, categories] = await Promise.all([getProjects(), getCategories()]);
  return <section className="wrap py-16"><p className="eyebrow">Projectos</p><h1 className="h2 mb-8">Estudos de caso</h1><Explorer projects={projects} categories={categories} initial={categoria} /></section>;
}
