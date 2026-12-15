export default {
  poweredByHeader: false,
  // os vídeos do portfólio usam caminhos relativos (videos/…), válidos também no index.html
  async rewrites() { return [{ source: '/:a+/videos/:f', destination: '/videos/:f' }]; },
  async headers() {
    return [{ source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }, { key: 'Service-Worker-Allowed', value: '/' }] }, { source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ] }];
  },
};
