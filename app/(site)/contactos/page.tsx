import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';
import { getServices, getSettings } from '@/lib/data';

export const metadata: Metadata = { title: 'Contactos', description: 'Fale com a Diguza Serviços e peça um orçamento.' };
export default async function Contact({ searchParams }: { searchParams: Promise<{ servico?: string; pacote?: string }> }) {
  const { servico, pacote } = await searchParams;
  const [s, services] = await Promise.all([getSettings(), getServices()]);
  return (
    <section className="wrap grid gap-12 py-16 lg:grid-cols-[1fr_1.4fr]">
      <div><p className="eyebrow">Contactos</p><h1 className="h2">Vamos conversar.</h1>
        <dl className="mt-8 space-y-5">
          <div><dt className="text-sm text-slate-500">Empresa</dt><dd className="text-lg font-semibold">Diguza Serviços</dd></div>
          <div><dt className="text-sm text-slate-500">E-mail</dt><dd><a className="text-lg font-semibold text-blue" href={`mailto:${s.email}`}>{s.email}</a></dd></div>
          <div><dt className="text-sm text-slate-500">Telefones</dt><dd className="text-lg font-semibold"><a href={`tel:+244${s.phone1}`}>{s.phone1}</a><br /><a href={`tel:+244${s.phone2}`}>{s.phone2}</a></dd></div>
          <div><dt className="text-sm text-slate-500">Redes sociais</dt><dd className="text-lg font-semibold">Diguza Serviços</dd></div>
        </dl>
        <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-blue mt-8">Falar no WhatsApp</a>
      </div>
      <div id="proposta" className="scroll-mt-24 rounded-2xl bg-mist p-6 sm:p-8"><h2 className="mb-5 text-2xl font-bold">Solicitar orçamento</h2><ContactForm services={services.map((x) => x.name)} initial={servico} pacote={pacote} whatsapp={s.whatsapp} /></div>
    </section>
  );
}
