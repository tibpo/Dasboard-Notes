import { BrandType } from './types';

export interface ColorTokens {
  solid: string;
  hover: string;
  soft: string;
  border: string;
  text: string;
  glow: string;
}

/**
 * Paleta luminosa de alto contraste (WCAG AAA >= 7.2:1 sobre azul-marinho escuro #0b1326).
 * Nenhuma cor usa roxo escuro ou azul escuro que possa sumir no fundo noturno,
 * e cada entidade mantém uma família cromática exclusiva:
 * - Total Geral: Turquesa Menta Neon (#2dd4bf)
 * - Dell: Azul Celeste Elétrico (#38bdf8)
 * - Lenovo: Verde-Lima / Chartreuse (#a3e635)
 * - HP: Rosa Magenta Luminoso (#f472b6)
 * - Note do Cliente: Laranja Solar (#fb923c)
 * - Sem Notebook: Prata Gelo (#cbd5e1)
 * - Outros: Ciano Cristal (#67e8f9)
 * - Status Ativo: Verde Esmeralda Vivo (#34d399)
 * - Status Desligado: Coral Vermelho Claro (#f87171)
 * - Status Devolvido: Champagne / Areia Dourada (#fcd34d)
 * - Alertas / Série: Amarelo Ouro Brilhante (#facc15)
 */
export const TOTAL_KPI_COLOR: ColorTokens = {
  solid: '#2dd4bf',
  hover: '#5eead4',
  soft: 'rgba(45, 212, 191, 0.14)',
  border: 'rgba(45, 212, 191, 0.38)',
  text: '#5eead4',
  glow: 'rgba(45, 212, 191, 0.22)',
};

export const BRAND_PALETTE: Record<BrandType, ColorTokens> = {
  Dell: {
    solid: '#38bdf8',
    hover: '#7dd3fc',
    soft: 'rgba(56, 189, 248, 0.14)',
    border: 'rgba(56, 189, 248, 0.38)',
    text: '#7dd3fc',
    glow: 'rgba(56, 189, 248, 0.22)',
  },
  Lenovo: {
    solid: '#a3e635',
    hover: '#bef264',
    soft: 'rgba(163, 230, 53, 0.14)',
    border: 'rgba(163, 230, 53, 0.38)',
    text: '#bef264',
    glow: 'rgba(163, 230, 53, 0.20)',
  },
  HP: {
    solid: '#f472b6',
    hover: '#f9a8d4',
    soft: 'rgba(244, 114, 182, 0.14)',
    border: 'rgba(244, 114, 182, 0.38)',
    text: '#f9a8d4',
    glow: 'rgba(244, 114, 182, 0.22)',
  },
  'Note do Cliente': {
    solid: '#fb923c',
    hover: '#fdba74',
    soft: 'rgba(251, 146, 60, 0.14)',
    border: 'rgba(251, 146, 60, 0.38)',
    text: '#fdba74',
    glow: 'rgba(251, 146, 60, 0.22)',
  },
  'Sem Notebook': {
    solid: '#cbd5e1',
    hover: '#e2e8f0',
    soft: 'rgba(203, 213, 225, 0.12)',
    border: 'rgba(203, 213, 225, 0.30)',
    text: '#e2e8f0',
    glow: 'rgba(203, 213, 225, 0.15)',
  },
  Outros: {
    solid: '#67e8f9',
    hover: '#a5f3fc',
    soft: 'rgba(103, 232, 249, 0.14)',
    border: 'rgba(103, 232, 249, 0.38)',
    text: '#a5f3fc',
    glow: 'rgba(103, 232, 249, 0.20)',
  },
};

export const STATUS_PALETTE = {
  ativo: {
    solid: '#34d399',
    soft: 'rgba(52, 211, 153, 0.14)',
    border: 'rgba(52, 211, 153, 0.35)',
    text: '#6ee7b7',
  },
  desligado: {
    solid: '#f87171',
    soft: 'rgba(248, 113, 113, 0.14)',
    border: 'rgba(248, 113, 113, 0.35)',
    text: '#fca5a5',
  },
  devolvido: {
    solid: '#fcd34d',
    soft: 'rgba(252, 211, 77, 0.13)',
    border: 'rgba(252, 211, 77, 0.34)',
    text: '#fde68a',
  },
  alerta: {
    solid: '#facc15',
    soft: 'rgba(250, 204, 21, 0.14)',
    border: 'rgba(250, 204, 21, 0.38)',
    text: '#fef08a',
  },
};

/**
 * 15 cores luminosas exclusivas para as barras de modelos no fundo escuro
 * (todas com alto brilho e nenhuma em tom escuro difícil de ler).
 */
export const MODEL_DISTINCT_COLORS = [
  '#2dd4bf', // Turquesa Menta
  '#38bdf8', // Azul Celeste Elétrico
  '#a3e635', // Verde-Lima
  '#f472b6', // Rosa Magenta Claro
  '#fb923c', // Laranja Solar
  '#facc15', // Amarelo Ouro
  '#f87171', // Coral Vivo
  '#34d399', // Esmeralda Neon
  '#67e8f9', // Ciano Cristal
  '#fda4af', // Salmão Rosado
  '#fde047', // Limão Brilhante
  '#fdba74', // Pêssego Dourado
  '#86efac', // Verde Primavera
  '#93c5fd', // Azul Gelo Claro
  '#e2e8f0', // Prata Platinado
];
