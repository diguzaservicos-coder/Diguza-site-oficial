import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Diguza Serviços',
    short_name: 'Diguza',
    description: 'Marca forte. Sistema eficiente. Resultados reais.',
    lang: 'pt-AO',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#0b1b3f',
    theme_color: '#0b1b3f',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Pedir proposta', url: '/contactos#proposta' },
      { name: 'Painel', url: '/admin' },
    ],
  };
}
