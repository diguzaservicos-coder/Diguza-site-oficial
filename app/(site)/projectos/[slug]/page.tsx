import type { Metadata } from 'next';
import { asset } from '@/lib/util';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CaseStudy from '@/components/CaseStudy';
import ProjectActions from '@/components/ProjectActions';
import { db, getProject } from '@/lib/data';

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await getProject((await params).slug);
  if (!p) return { title: 'Projecto não encontrado' };
  const title = p.seo_title || p.title, description = p.seo_description || p.summary || undefined;
  return { title, description, alternates: { canonical: `/projectos/${p.slug}` }, openGraph: { title, description, images: [asset(p.cover_url) || '/og.png'] } };
}
export default async function Project({ params }: P) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const { data } = await db().rpc('public_metrics', { p_project: p.id });
  return (
    <>
      <CaseStudy p={p} metrics={data || []} />
      <div className="wrap flex flex-wrap gap-3 pb-16"><ProjectActions slug={p.slug} title={p.title} /><Link href="/contactos#proposta" className="btn btn-primary">Quero um projecto assim</Link></div>
    </>
  );
}
