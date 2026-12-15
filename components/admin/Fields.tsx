'use client';
import { useEffect, useRef, useState } from 'react';
import { upload, errText } from './client';
import { clean } from '../CaseStudy';

export type Field = { k: string; label: string; type?: 'text' | 'textarea' | 'rich' | 'number' | 'date' | 'select' | 'check' | 'multi' | 'image' | 'url'; options?: [string, string][]; required?: boolean; wide?: boolean; hint?: string };

function Rich({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (ref.current && ref.current.innerHTML !== (value || '') && document.activeElement !== ref.current) ref.current.innerHTML = clean(value || ''); }, [value]);
  const cmd = (c: string, v?: string) => { ref.current!.focus(); document.execCommand(c, false, v); onChange(ref.current!.innerHTML); };
  const tools: [string, () => void][] = [['Título', () => cmd('formatBlock', 'h3')], ['Texto', () => cmd('formatBlock', 'p')], ['N', () => cmd('bold')], ['I', () => cmd('italic')], ['• Lista', () => cmd('insertUnorderedList')], ['1. Lista', () => cmd('insertOrderedList')], ['Ligação', () => { const u = prompt('Endereço (https://…)'); if (u) cmd('createLink', u); }]];
  return (
    <div className="rounded-lg border border-slate-300">
      <div className="flex flex-wrap gap-1 border-b bg-mist p-1">{tools.map(([t, f]) => <button type="button" key={t} onMouseDown={(e) => e.preventDefault()} onClick={f} className="cursor-pointer rounded px-2 py-1 text-xs font-semibold hover:bg-white">{t}</button>)}</div>
      <div ref={ref} contentEditable role="textbox" aria-multiline="true" aria-label={label} onInput={(e) => onChange(e.currentTarget.innerHTML)}
        onPaste={(e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }} className="rich min-h-24 px-3 text-sm outline-none" />
    </div>
  );
}
function Image({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex items-center gap-3">
      {value && <img src={value} alt="" className="h-16 w-24 rounded-lg bg-mist object-cover" />}
      <label className="btn btn-line">{busy ? 'A carregar…' : 'Carregar imagem'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; setBusy(true); try { onChange(await upload(f)); } catch (x) { alert(errText(x)); } setBusy(false); }} /></label>
      {value && <button type="button" className="cursor-pointer text-sm underline" onClick={() => onChange('')}>Remover</button>}
    </div>
  );
}
export default function Fields({ fields, value, set }: { fields: Field[]; value: any; set: (k: string, v: any) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const v = value[f.k] ?? '';
        const wide = f.wide || ['rich', 'textarea', 'multi'].includes(f.type!);
        const Tag: any = ['rich', 'multi', 'image'].includes(f.type!) ? 'div' : 'label';
        if (f.type === 'check') return <label key={f.k} className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="size-4" checked={!!value[f.k]} onChange={(e) => set(f.k, e.target.checked)} />{f.label}</label>;
        return (
          <Tag key={f.k} className={wide ? 'sm:col-span-2' : ''}>
            <span className="label">{f.label}{f.required && ' *'}</span>
            {f.type === 'rich' ? <Rich label={f.label} value={v} onChange={(x) => set(f.k, x)} />
              : f.type === 'textarea' ? <textarea className="input" rows={3} value={v} onChange={(e) => set(f.k, e.target.value)} />
              : f.type === 'select' ? <select className="input" required={f.required} value={v} onChange={(e) => set(f.k, e.target.value)}><option value="">—</option>{f.options!.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
              : f.type === 'multi' ? <div className="flex flex-wrap gap-2">{f.options!.map(([a, b]) => { const on = (value[f.k] || []).includes(a); return <button type="button" key={a} aria-pressed={on} onClick={() => set(f.k, on ? value[f.k].filter((x: string) => x !== a) : [...(value[f.k] || []), a])} className={`cursor-pointer rounded-full border px-3 py-1 text-xs ${on ? 'border-blue bg-blue text-white' : 'border-slate-300'}`}>{b}</button>; })}</div>
              : f.type === 'image' ? <Image value={v} onChange={(x) => set(f.k, x)} />
              : <input className="input" type={f.type || 'text'} required={f.required} step={f.type === 'number' ? 'any' : undefined} value={v} onChange={(e) => set(f.k, e.target.value)} />}
            {f.hint && <span className="mt-1 block text-xs text-slate-500">{f.hint}</span>}
          </Tag>
        );
      })}
    </div>
  );
}
/* Converte campos vazios em null antes de gravar */
export function toRow(fields: Field[], v: any) {
  return Object.fromEntries(fields.map((f) => [f.k, f.type === 'check' ? !!v[f.k] : f.type === 'multi' ? v[f.k] || [] : v[f.k] === '' || v[f.k] === undefined ? null : f.type === 'number' ? Number(v[f.k]) : v[f.k]]));
}
