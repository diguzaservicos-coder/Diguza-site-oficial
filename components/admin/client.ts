'use client';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/config';
export const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

export function errText(e: any) {
  if (!e) return '';
  if (e.code === '23505') return 'Já existe um registo com esse endereço (slug). Escolha outro.';
  if (e.code === '42501') return 'Não tem permissão para esta acção.';
  return e.message || 'Ocorreu um erro.';
}
export async function upload(file: File) {
  const name = `${new Date().getFullYear()}/${crypto.randomUUID()}.${(file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  let blob: Blob = file;
  if (/image\/(jpeg|png|webp)/.test(file.type) && file.size > 400_000) {
    const img = await createImageBitmap(file);
    const k = Math.min(1, 2000 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = img.width * k; c.height = img.height * k;
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/webp', 0.85));
  }
  const { error } = await sb.storage.from('media').upload(blob === file ? name : name.replace(/\w+$/, 'webp'), blob, { contentType: blob.type || file.type });
  if (error) throw error;
  return sb.storage.from('media').getPublicUrl(blob === file ? name : name.replace(/\w+$/, 'webp')).data.publicUrl;
}
export function download(name: string, text: string, type: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}
