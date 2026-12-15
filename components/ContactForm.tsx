'use client';
import { useState } from 'react';
import { db } from '@/lib/data';

export default function ContactForm({ services, initial = '', pacote = '', whatsapp }: { services: string[]; initial?: string; pacote?: string; whatsapp: string }) {
  const [state, setState] = useState<{ busy?: boolean; ok?: boolean; error?: string; wa?: string }>({});
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!f.email && !f.phone) return setState({ error: 'Indique um e-mail ou telefone.' });
    setState({ busy: true });
    const { error } = await db().rpc('submit_contact', { p_name: f.name, p_email: f.email, p_phone: f.phone, p_company: f.company, p_service: f.service, p_message: f.message, p_website: f.website });
    const wa = `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Olá Diguza, sou ${f.name}. ${f.service ? `Serviço: ${f.service}. ` : ''}${f.message}`)}`;
    setState(error ? { error: error.code === 'P0001' ? error.message : 'Não foi possível enviar. Contacte-nos pelo WhatsApp.', wa } : { ok: true, wa });
  }
  if (state.ok) return (
    <div role="status" className="card"><h3 className="text-xl font-bold">Pedido recebido.</h3><p className="mt-2 text-slate-600">A equipa Diguza vai entrar em contacto.</p><a href={state.wa} target="_blank" rel="noopener noreferrer" className="btn btn-blue mt-4">Continuar no WhatsApp</a></div>
  );
  return (
    <form onSubmit={send} className="grid gap-4 sm:grid-cols-2">
      <label><span className="label">Nome *</span><input name="name" required minLength={2} maxLength={120} autoComplete="name" className="input" /></label>
      <label><span className="label">Empresa</span><input name="company" maxLength={160} autoComplete="organization" className="input" /></label>
      <label><span className="label">E-mail</span><input name="email" type="email" maxLength={160} autoComplete="email" className="input" /></label>
      <label><span className="label">Telefone / WhatsApp</span><input name="phone" type="tel" maxLength={40} autoComplete="tel" className="input" /></label>
      <label className="sm:col-span-2"><span className="label">Serviço pretendido</span><select name="service" defaultValue={initial} className="input"><option value="">Ainda não sei</option>{services.map((s) => <option key={s}>{s}</option>)}</select></label>
      <label className="sm:col-span-2"><span className="label">Descrição do projecto *</span><textarea name="message" required minLength={10} maxLength={4000} rows={5} defaultValue={pacote ? `Tenho interesse no ${pacote}. ` : ""} className="input" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
      {state.error && <p role="alert" className="text-sm font-medium text-orange sm:col-span-2">{state.error}</p>}
      <div className="flex flex-wrap gap-3 sm:col-span-2"><button disabled={state.busy} className="btn btn-primary">{state.busy ? 'A enviar…' : 'Enviar pedido'}</button>{state.wa && <a href={state.wa} target="_blank" rel="noopener noreferrer" className="btn btn-line">Enviar por WhatsApp</a>}</div>
    </form>
  );
}
