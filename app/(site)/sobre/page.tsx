import type { Metadata } from 'next';
import { getSettings } from '@/lib/data';
import { lines } from '@/lib/util';

export const metadata: Metadata = { title: 'Sobre nós', description: 'Empresa angolana de estratégia, criatividade, tecnologia e execução.' };
export default async function About() {
  const s = await getSettings();
  return (
    <>
      <section className="wrap py-16 sm:py-24"><p className="eyebrow">Sobre nós</p><h1 className="mt-6 max-w-4xl text-3xl font-bold leading-tight sm:text-5xl">{s.about}</h1></section>
      <section className="bg-night py-16 text-white"><div className="wrap grid gap-10 md:grid-cols-2">
        {[['Missão', s.mission], ['Visão', s.vision]].map(([t, v]) => <div key={t}><h2 className="eyebrow">{t}</h2><p className="mt-5 text-2xl leading-snug">{v}</p></div>)}
      </div></section>
      <section className="wrap py-20"><p className="eyebrow">Valores</p>
        <ul className="mt-8 grid gap-px overflow-hidden rounded-2xl bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">{lines(s.values_list).map((v, i) => <li key={v} className="bg-white p-6"><span className="text-sm text-blue">0{i + 1}</span><p className="mt-6 text-xl font-semibold">{v}</p></li>)}</ul>
      </section>
    </>
  );
}
