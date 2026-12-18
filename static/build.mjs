// Gera um único index.html (site + painel) a partir do mesmo código.  Uso: node static/build.mjs
import * as esbuild from 'esbuild';
import postcss from 'postcss';
import tailwind from '@tailwindcss/postcss';
import fs from 'node:fs';
const uri = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const out = process.argv[2] || 'index.html';
const r = await esbuild.build({
  entryPoints: ['static/entry.tsx'], bundle: true, minify: true, write: false, outdir: 'x', jsx: 'automatic', format: 'iife', charset: 'utf8', logLevel: 'warning',
  alias: { 'next/link': './static/link.tsx', 'next/navigation': './static/navigation.ts' }, loader: { '.woff2': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_SUPABASE_URL': JSON.stringify(process.env.SUPABASE_URL || ''), 'process.env.NEXT_PUBLIC_SUPABASE_KEY': '""', 'process.env.NEXT_PUBLIC_STATIC': '"1"', 'process.env.NEXT_PUBLIC_SITE_URL': '""', 'process.env.VERCEL_PROJECT_PRODUCTION_URL': '""' },
});
let js = r.outputFiles.find((f) => f.path.endsWith('.js')).text;
for (const n of ['logo', 'mark']) js = js.replaceAll(`"/${n}.png"`, `window.__${n}`);
js = js.replaceAll('`${location.origin}/admin`', 'location.href.split("#")[0]').replace(/\$\{location\.origin\}\/admin/g, '${location.href.split("#")[0]}');
const fonts = r.outputFiles.find((f) => f.path.endsWith('.css'))?.text || '';
const css = (await postcss([tailwind({ optimize: true })]).process(fs.readFileSync('app/globals.css', 'utf8'), { from: 'app/globals.css' })).css;
const safe = (s) => s.replace(/<\/(script)/gi, '<\\/$1');
fs.writeFileSync(out, `<!doctype html>
<html lang="pt-AO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Diguza Serviços — Marketing, branding e soluções digitais em Angola</title>
<meta name="description" content="Marketing, branding, comunicação, produção audiovisual e soluções digitais. Marca forte. Sistema eficiente. Resultados reais.">
<meta property="og:title" content="Diguza Serviços"><meta property="og:type" content="website">
<link rel="icon" href="${uri('app/icon.png')}">
<style>${fonts}${css}</style></head><body><div id="app"></div>
<script>window.__logo="${uri('static/logo-small.png')}";window.__mark="${uri('static/mark-small.png')}";</script>
<script>${safe(js)}</script></body></html>`);
console.log(out, Math.round(fs.statSync(out).size / 1024) + ' KB');
