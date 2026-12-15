'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV = [['/', 'Início'], ['/sobre', 'Sobre nós'], ['/servicos', 'Serviços'], ['/portfolio', 'Portfólio'], ['/projectos', 'Projectos'], ['/parceiros', 'Parceiros'], ['/contactos', 'Contactos']];
export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/95 backdrop-blur">
      <div className="wrap flex h-18 items-center justify-between">
        <Link href="/" aria-label="Diguza Serviços — início"><img src="/logo.png" alt="Diguza Serviços" className="h-11 w-auto" /></Link>
        <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        <nav className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-18 flex-col gap-1 border-b bg-white p-5 lg:static lg:flex lg:flex-row lg:items-center lg:gap-6 lg:border-0 lg:p-0`}>
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className={`py-2 text-sm font-medium hover:text-blue ${(href === '/' ? path === '/' : path.startsWith(href)) ? 'text-blue' : ''}`}>{label}</Link>
          ))}
          <Link href="/contactos#proposta" onClick={() => setOpen(false)} className="btn btn-primary">Pedir proposta</Link>
        </nav>
      </div>
    </header>
  );
}
