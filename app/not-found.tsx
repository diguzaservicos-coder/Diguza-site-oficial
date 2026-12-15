import Link from 'next/link';
export default function NotFound() { return <div className="grid min-h-screen place-items-center p-6 text-center"><div><img src="/logo.png" alt="Diguza" className="mx-auto w-56" /><h1 className="mt-6 text-2xl font-bold">Página não encontrada</h1><Link href="/" className="btn btn-blue mt-6">Voltar ao início</Link></div></div>; }
