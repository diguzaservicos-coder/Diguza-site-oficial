# Diguza Serviços — site institucional e painel administrativo

Next.js + TypeScript + Tailwind + Supabase (projecto `diguza-servicos`, ref `lcthevigwdcgaxlepfdr`).
A base de dados, as permissões (RLS), o armazenamento e a função `admin-users` já estão instalados no Supabase.

## Vídeos
A pasta `videos/` tem de ficar ao lado do `index.html`. Vídeos novos: carregar no painel ou usar ligação do YouTube/Vimeo.

## Versão num só ficheiro
`index.html` contém o site e o painel (`index.html#/admin`). Abre directamente no navegador e pode ser alojado em qualquer serviço de páginas estáticas. Gerar de novo: `node static/build.mjs`.
Tem menos SEO do que a versão Next.js (sem sitemap nem pré-visualização por projecto ao partilhar).

## Publicar (Vercel)
1. Enviar este código para um repositório GitHub.
2. Vercel → Add New → Project → importar o repositório → Deploy. Não são necessárias variáveis de ambiente.
3. Com domínio próprio, definir `NEXT_PUBLIC_SITE_URL=https://o-seu-dominio` (sitemap e partilhas).

## Primeiro administrador
1. Supabase → Authentication → Users → Add user: `diguzaservicos@gmail.com`, palavra-passe forte, "Auto Confirm User".
2. Supabase → SQL Editor:

       update public.profiles set role='admin', active=true where email='diguzaservicos@gmail.com';

3. Supabase → Authentication → Sign In / Providers: desligar "Allow new users to sign up".
4. Authentication → URL Configuration: Site URL = endereço do site; Redirect URLs = `https://o-seu-site/admin` (recuperação de palavra-passe).

As restantes contas criam-se no painel, em **Utilizadores**. Painel: `/admin`.

## Notas
- Só o que está **Publicado** aparece no site. Os 6 projectos iniciais estão em rascunho.
- Editor: gere projectos, clientes e portfólio; não elimina projectos nem vê pedidos comerciais ou contactos de clientes.
- Ficheiros até 50 MB (o plano Supabase pode limitar o espaço total). Vídeos grandes: ligação YouTube/Vimeo.
- A cópia de segurança (Definições) inclui os dados, não os ficheiros nem as contas.
- Relatórios PDF: botão "Relatório PDF" → "Guardar como PDF".

## Desenvolvimento
`npm install && npm run dev`
