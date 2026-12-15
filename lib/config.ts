// Chaves públicas (seguras no navegador). A protecção dos dados é feita por Row Level Security.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://lcthevigwdcgaxlepfdr.supabase.co';
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY || 'sb_publishable_rV-3wCv1WQDBOpE1fdGtDg_QJzzKp5V';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
export const SLOGAN = 'Marca forte. Sistema eficiente. Resultados reais.';
export const KINDS: Record<string, string> = { geral: 'Geral', audiovisual: 'Audiovisual', roteiro: 'Roteiro e direcção criativa', website: 'Website / plataforma', trafego: 'Tráfego pago', social: 'Redes sociais', branding: 'Branding', consultoria: 'Consultoria' };
export const STATUS: Record<string, string> = { planeado: 'Planeado', em_desenvolvimento: 'Em desenvolvimento', concluido: 'Concluído', suspenso: 'Suspenso' };
export const PUBLICATION: Record<string, string> = { rascunho: 'Rascunho', publicado: 'Publicado', arquivado: 'Arquivado' };
export const REQUEST_STATUS: Record<string, string> = { novo: 'Novo pedido', analise: 'Em análise', contactado: 'Contactado', proposta: 'Proposta enviada', negociacao: 'Em negociação', convertido: 'Convertido', nao_concretizado: 'Não concretizado' };
export const METRICS: Record<string, string> = { investment: 'Investimento', reach: 'Alcance', impressions: 'Impressões', clicks: 'Cliques', messages: 'Mensagens', leads: 'Leads', conversions: 'Conversões', cost_per_result: 'Custo por resultado' };
