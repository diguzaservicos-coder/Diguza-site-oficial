'use client';
import { createContext, useContext } from 'react';
export type Profile = { id: string; full_name: string; email: string; role: 'admin' | 'editor'; active: boolean };
export const ProfileContext = createContext<Profile>(null as any);
export const useProfile = () => useContext(ProfileContext);
export const Title = ({ title, children }: { title: string; children?: React.ReactNode }) => <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">{title}</h1><div className="no-print flex flex-wrap gap-2">{children}</div></div>;
export const Empty = ({ children }: { children: React.ReactNode }) => <div className="rounded-xl border border-dashed bg-white p-10 text-center text-slate-500">{children}</div>;
const TONE: Record<string, string> = { publicado: 'bg-emerald-100 text-emerald-800', concluido: 'bg-emerald-100 text-emerald-800', convertido: 'bg-emerald-100 text-emerald-800', rascunho: 'bg-amber-100 text-amber-800', novo: 'bg-blue/10 text-blue', em_desenvolvimento: 'bg-blue/10 text-blue' };
export const Badge = ({ tone, children }: { tone: string; children: React.ReactNode }) => <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONE[tone] || 'bg-slate-100 text-slate-600'}`}>{children}</span>;
export function Confirm({ text, onYes, onNo }: { text: string; onYes: () => void; onNo: () => void }) {
  return <div role="alertdialog" aria-modal="true" className="fixed inset-0 z-50 grid place-items-center bg-night/60 p-4" onKeyDown={(e) => e.key === 'Escape' && onNo()}><div className="w-full max-w-sm rounded-xl bg-white p-5"><p className="font-medium">{text}</p><div className="mt-5 flex justify-end gap-2"><button autoFocus className="btn btn-line" onClick={onNo}>Cancelar</button><button className="btn bg-navy text-white" onClick={onYes}>Eliminar</button></div></div></div>;
}
export function Bars({ title, data }: { title: string; data: [string, number][] }) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  return <section className="card"><h2 className="mb-3 font-bold">{title}</h2>{data.length ? <ul className="space-y-2">{data.map(([k, n]) => <li key={k} className="text-sm"><div className="flex justify-between gap-2"><span className="truncate">{k}</span><b>{n.toLocaleString('pt-PT')}</b></div><div className="mt-1 h-2 rounded bg-mist"><div className="h-2 rounded bg-gradient-to-r from-blue to-cyan" style={{ width: `${(n / max) * 100}%` }} /></div></li>)}</ul> : <p className="text-sm text-slate-500">Sem dados.</p>}</section>;
}
