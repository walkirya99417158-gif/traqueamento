/**
 * Tema "Plim Plim · Magic Rose Gold" — configuração central.
 *
 * As imagens dos personagens NÃO vêm com o projeto: são de propriedade dos
 * seus titulares e precisam ser arquivos autorizados. Coloque-as em
 * `public/tema-plimplim/` com os nomes abaixo (veja o LEIA-ME.txt dessa pasta).
 * Enquanto um arquivo não existir, o card mostra um marcador temporário.
 */

export const APP_NAME = 'Dash Walkíria';

/** Pasta pública das imagens do tema. */
export const MASCOT_DIR = '/tema-plimplim';

/**
 * Procurar imagens em MASCOT_DIR antes de usar as ilustrações próprias?
 * Deixe false enquanto a pasta não tiver imagens (evita pedidos à toa);
 * mude para true quando colocar os arquivos.
 */
export const USE_IMAGE_FILES = false;

export type MascotKey = 'plimplim' | 'acuarella' | 'nesho' | 'bam' | 'hoggie' | 'meili';

/** Humor do personagem; cada um pode ter um arquivo próprio (ex.: nesho-feliz.webp). */
export type MascotMood = 'normal' | 'feliz' | 'triste' | 'preocupada';

export interface MascotInfo {
  /** Nome exibido no marcador temporário e no texto alternativo. */
  name: string;
  /** O que o personagem representa no painel. */
  role: string;
}

export const MASCOTS: Record<MascotKey, MascotInfo> = {
  plimplim: { name: 'Plim Plim', role: 'Faturamento — abundância e crescimento' },
  acuarella: { name: 'Acuarella', role: 'Gasto com Ads — investimento em publicidade' },
  nesho: { name: 'Nesho', role: 'Lucro — prosperidade' },
  hoggie: { name: 'Hoggie', role: 'Vendas aprovadas — cada nova venda' },
  meili: { name: 'Mei-Li', role: 'ROAS — estratégia e eficiência' },
  bam: { name: 'Bam', role: 'CPA — custo por venda' },
};

/** Arquivos tentados, em ordem, para um personagem num humor. */
export function mascotCandidates(key: MascotKey, mood: MascotMood): string[] {
  const moods = mood === 'normal' ? [] : [`${key}-${mood}.webp`, `${key}-${mood}.png`];
  return [...moods, `${key}.webp`, `${key}.png`].map((f) => `${MASCOT_DIR}/${f}`);
}

/** Cores dos confetes: rosas e dourados da paleta. */
export const CONFETTI_COLORS = ['#C76B98', '#DDA0B5', '#F9D5E5', '#D4AF37', '#F5E4B8', '#86465D'];
