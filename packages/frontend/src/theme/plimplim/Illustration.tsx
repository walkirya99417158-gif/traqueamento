import { useId, type ReactNode } from 'react';
import type { MascotKey, MascotMood } from './config';

/**
 * Ilustrações próprias do tema (SVG, sem arquivos): cada indicador tem um
 * símbolo em rosa e dourado. Usadas quando não há imagem em public/tema-plimplim.
 *
 *   plimplim  -> saco de dinheiro (Faturamento)
 *   acuarella -> megafone (Gasto com Ads)
 *   nesho     -> cofrinho com moeda (Lucro)
 *   hoggie    -> caixas de presente (Vendas Aprovadas)
 *   meili     -> gráfico subindo com estrela (ROAS)
 *   bam       -> etiqueta de preço (CPA)
 *   coroa     -> marca do painel (cabeçalho)
 */
export type IllustrationKey = MascotKey | 'coroa';

const C = {
  rose1: '#F9D5E5',
  rose2: '#DDA0B5',
  rose3: '#C76B98',
  roseDark: '#86465D',
  gold1: '#F5E4B8',
  gold2: '#D4AF37',
  gold3: '#A8841F',
  pearl: '#FFF8F5',
  alert: '#D9534F',
};

function Star({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  const pts = Array.from({ length: 8 }, (_, i) => {
    const rad = i % 2 === 0 ? r : r * 0.38;
    const a = (Math.PI / 4) * i - Math.PI / 2;
    return `${x + Math.cos(a) * rad},${y + Math.sin(a) * rad}`;
  }).join(' ');
  return <polygon points={pts} fill={fill} />;
}

function MoodLayer({ mood, gold }: { mood: MascotMood; gold: string }) {
  if (mood === 'feliz') {
    return (
      <g className="star-twinkle" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <Star x={55} y={10} r={5} fill={gold} />
        <Star x={8} y={18} r={3.2} fill={gold} />
      </g>
    );
  }
  if (mood === 'preocupada') {
    return (
      <g>
        <circle cx={53} cy={11} r={7.5} fill={C.alert} stroke={C.pearl} strokeWidth={1.5} />
        <rect x={52} y={6} width={2} height={6.5} rx={1} fill={C.pearl} />
        <circle cx={53} cy={15.2} r={1.2} fill={C.pearl} />
      </g>
    );
  }
  if (mood === 'triste') {
    return <path d="M54 5 C50 11 50 14 54 15 C58 14 58 11 54 5 Z" fill="#8FB7E0" stroke={C.pearl} strokeWidth={1} />;
  }
  return null;
}

interface Props {
  character: IllustrationKey;
  mood?: MascotMood;
  className?: string;
  title?: string;
}

export function Illustration({ character, mood = 'normal', className, title }: Props) {
  const uid = useId().replace(/:/g, '');
  const gold = `url(#g${uid})`;
  const rose = `url(#r${uid})`;
  const roseSoft = `url(#s${uid})`;

  let body: ReactNode;
  switch (character) {
    case 'plimplim': // saco de dinheiro
      body = (
        <>
          <ellipse cx={46} cy={56} rx={8} ry={2.6} fill={C.gold3} />
          <ellipse cx={46} cy={53.5} rx={8} ry={2.6} fill={gold} />
          <ellipse cx={46} cy={51} rx={8} ry={2.6} fill={gold} stroke={C.gold3} strokeWidth={0.6} />
          <path d="M24 13 C26 9 38 9 40 13 L36 21 H28 Z" fill={rose} stroke={C.roseDark} strokeWidth={1} />
          <path d="M28 21 C13 27 9 43 15 51 C19 57 41 57 45 51 C51 43 47 27 36 21 Z" fill={rose} stroke={C.roseDark} strokeWidth={1} />
          <rect x={25.5} y={19} width={13} height={4.5} rx={2.2} fill={gold} stroke={C.gold3} strokeWidth={0.6} />
          <circle cx={30} cy={40} r={9.5} fill={gold} stroke={C.gold3} strokeWidth={0.8} />
          <text x={30} y={43.6} textAnchor="middle" fontSize={9.5} fontWeight={800} fill={C.roseDark} fontFamily="Inter, sans-serif">R$</text>
          <path d="M18 30 C20 26 24 24 27 24" stroke={C.pearl} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.7} />
        </>
      );
      break;
    case 'acuarella': // megafone
      body = (
        <>
          <rect x={9} y={28} width={7} height={11} rx={2.5} fill={C.roseDark} />
          <path d="M16 27 L40 15 V49 L16 37 Z" fill={rose} stroke={C.roseDark} strokeWidth={1} />
          <ellipse cx={40} cy={32} rx={5} ry={17} fill={gold} stroke={C.gold3} strokeWidth={0.8} />
          <ellipse cx={40} cy={32} rx={2.2} ry={10} fill={C.gold3} opacity={0.5} />
          <path d="M22 38 L25 50 H30 L27 40 Z" fill={C.roseDark} />
          <path d="M49 24 C53 28 53 36 49 40" stroke={gold} strokeWidth={2.6} strokeLinecap="round" fill="none" />
          <path d="M54 19 C61 26 61 38 54 45" stroke={gold} strokeWidth={2.6} strokeLinecap="round" fill="none" opacity={0.8} />
          <path d="M20 26 L34 19.5" stroke={C.pearl} strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
        </>
      );
      break;
    case 'nesho': // cofrinho com moeda
      body = (
        <>
          <circle cx={31} cy={12} r={6.5} fill={gold} stroke={C.gold3} strokeWidth={0.8} />
          <text x={31} y={15.3} textAnchor="middle" fontSize={8.5} fontWeight={800} fill={C.roseDark} fontFamily="Inter, sans-serif">$</text>
          <rect x={20} y={49} width={6} height={8} rx={2} fill={C.roseDark} />
          <rect x={38} y={49} width={6} height={8} rx={2} fill={C.roseDark} />
          <path d="M39 26 L42 16 L48 26 Z" fill={rose} stroke={C.roseDark} strokeWidth={1} />
          <ellipse cx={31} cy={38} rx={20} ry={15} fill={rose} stroke={C.roseDark} strokeWidth={1} />
          <ellipse cx={51} cy={38} rx={5} ry={4.5} fill={roseSoft} stroke={C.roseDark} strokeWidth={1} />
          <circle cx={49.6} cy={37.4} r={0.9} fill={C.roseDark} />
          <circle cx={52.4} cy={37.4} r={0.9} fill={C.roseDark} />
          <circle cx={44} cy={32} r={1.8} fill={C.roseDark} />
          <rect x={25} y={23.5} width={12} height={2.6} rx={1.3} fill={C.roseDark} />
          <path d="M11 36 C7 34 7 30 10 29" stroke={C.roseDark} strokeWidth={1.6} fill="none" strokeLinecap="round" />
          <path d="M18 33 C20 28 25 25.5 30 25" stroke={C.pearl} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.7} />
        </>
      );
      break;
    case 'hoggie': // caixas de presente
      body = (
        <>
          <rect x={10} y={30} width={28} height={24} rx={2.5} fill={rose} stroke={C.roseDark} strokeWidth={1} />
          <rect x={8} y={25} width={32} height={7} rx={2} fill={rose} stroke={C.roseDark} strokeWidth={1} />
          <rect x={21.5} y={25} width={5} height={29} fill={gold} />
          <path d="M24 25 C16 14 9 20 16 24 Z" fill={gold} stroke={C.gold3} strokeWidth={0.8} />
          <path d="M24 25 C32 14 39 20 32 24 Z" fill={gold} stroke={C.gold3} strokeWidth={0.8} />
          <rect x={38} y={38} width={18} height={16} rx={2} fill={`url(#c${uid})`} stroke={C.gold3} strokeWidth={0.8} />
          <rect x={45.5} y={38} width={3.5} height={16} fill={C.rose3} />
          <rect x={38} y={44.2} width={18} height={3.5} fill={C.rose3} />
          <path d="M47 38 C42 31 37 35 42 37.5 Z" fill={C.rose3} />
          <path d="M47 38 C52 31 57 35 52 37.5 Z" fill={C.rose3} />
          <path d="M13 34 V46" stroke={C.pearl} strokeWidth={1.6} strokeLinecap="round" opacity={0.6} />
        </>
      );
      break;
    case 'meili': // gráfico subindo
      body = (
        <>
          <rect x={8} y={55} width={48} height={2.4} rx={1.2} fill={C.roseDark} />
          <rect x={11} y={40} width={9} height={15} rx={2} fill={roseSoft} stroke={C.roseDark} strokeWidth={0.8} />
          <rect x={24} y={32} width={9} height={23} rx={2} fill={rose} stroke={C.roseDark} strokeWidth={0.8} />
          <rect x={37} y={22} width={9} height={33} rx={2} fill={rose} stroke={C.roseDark} strokeWidth={0.8} />
          <polyline points="12,34 25,26 34,29 50,13" fill="none" stroke={gold} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="50,13 43.5,13.5 49.5,19.5" fill={gold} />
          <Star x={51} y={12} r={4} fill={gold} />
        </>
      );
      break;
    case 'bam': // etiqueta de preço
      body = (
        <>
          <path d="M33 8 H52 a4 4 0 0 1 4 4 V31 L30 57 a4 4 0 0 1 -5.6 0 L7 39.6 a4 4 0 0 1 0 -5.6 Z" fill={rose} stroke={C.roseDark} strokeWidth={1} />
          <circle cx={46} cy={18} r={4.2} fill={C.pearl} stroke={gold} strokeWidth={2} />
          <path d="M46 14 C46 6 38 3 34 6" stroke={gold} strokeWidth={1.8} fill="none" strokeLinecap="round" />
          <text x={30} y={40} textAnchor="middle" fontSize={11} fontWeight={800} fill={C.pearl} fontFamily="Inter, sans-serif" transform="rotate(-45 30 36)">R$</text>
          <path d="M15 34 L29 20" stroke={C.pearl} strokeWidth={1.6} strokeLinecap="round" opacity={0.6} />
        </>
      );
      break;
    case 'coroa': // marca do painel
    default:
      body = (
        <>
          <path d="M10 46 L8 20 L22 32 L32 12 L42 32 L56 20 L54 46 Z" fill={gold} stroke={C.gold3} strokeWidth={1} strokeLinejoin="round" />
          <rect x={10} y={46} width={44} height={8} rx={2.5} fill={gold} stroke={C.gold3} strokeWidth={1} />
          <circle cx={8} cy={19} r={3.4} fill={C.rose3} />
          <circle cx={32} cy={11} r={3.8} fill={C.rose3} />
          <circle cx={56} cy={19} r={3.4} fill={C.rose3} />
          <circle cx={32} cy={38} r={4.5} fill={rose} stroke={C.pearl} strokeWidth={1} />
          <circle cx={20} cy={50} r={2} fill={C.rose3} />
          <circle cx={32} cy={50} r={2} fill={C.rose3} />
          <circle cx={44} cy={50} r={2} fill={C.rose3} />
        </>
      );
  }

  return (
    <svg viewBox="0 0 64 64" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.gold1} />
          <stop offset="0.55" stopColor={C.gold2} />
          <stop offset="1" stopColor={C.gold3} />
        </linearGradient>
        <linearGradient id={`r${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.rose2} />
          <stop offset="1" stopColor={C.rose3} />
        </linearGradient>
        <linearGradient id={`s${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.rose1} />
          <stop offset="1" stopColor={C.rose2} />
        </linearGradient>
        <linearGradient id={`c${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.pearl} />
          <stop offset="1" stopColor={C.gold1} />
        </linearGradient>
      </defs>
      {body}
      {character !== 'coroa' && <MoodLayer mood={mood} gold={gold} />}
    </svg>
  );
}
