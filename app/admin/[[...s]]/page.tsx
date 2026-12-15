import type { Metadata } from 'next';
import Shell from '@/components/admin/Shell';
export const metadata: Metadata = { title: 'Painel', robots: { index: false, follow: false } };
export default function Admin() { return <Shell />; }
