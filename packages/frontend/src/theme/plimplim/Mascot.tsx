import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MASCOTS, mascotCandidates, type MascotKey, type MascotMood } from './config';

const SIZES = {
  xs: 'h-6 w-6',
  sm: 'h-12 w-12',
  md: 'h-16 w-16 sm:h-[72px] sm:w-[72px]',
  lg: 'h-24 w-24',
} as const;

interface MascotProps {
  character: MascotKey;
  mood?: MascotMood;
  size?: keyof typeof SIZES;
  /** Classe de animação (ex.: mascot-float, mascot-cheer). */
  animate?: string;
  /** O que mostrar se nenhuma imagem existir. Padrão: marcador temporário identificado. */
  fallback?: ReactNode;
  className?: string;
}

/**
 * Personagem do tema. Tenta a imagem do humor, depois a padrão; sem nenhuma,
 * mostra um marcador temporário com o nome do personagem — fácil de achar
 * e de substituir pelo arquivo autorizado.
 */
export function Mascot({ character, mood = 'normal', size = 'md', animate, fallback, className }: MascotProps) {
  const sources = useMemo(() => mascotCandidates(character, mood), [character, mood]);
  const [idx, setIdx] = useState(0);
  useEffect(() => setIdx(0), [sources]);

  const info = MASCOTS[character];
  const box = SIZES[size];

  if (idx >= sources.length) {
    if (fallback !== undefined) return <>{fallback}</>;
    return (
      <div
        className={cn(
          'flex shrink-0 flex-col items-center justify-center rounded-full border border-dashed text-center',
          'border-[hsl(var(--gold)/0.7)] bg-[hsl(var(--gold-soft)/0.35)]',
          box,
          animate,
          className,
        )}
        title={`Imagem pendente: ${info.name} (${info.role}). Coloque o arquivo em public/tema-plimplim/${character}.webp`}
        aria-hidden="true"
        data-mascot-placeholder={character}
      >
        <Sparkles className={cn('text-gold star-twinkle', size === 'xs' ? 'h-3 w-3' : 'h-4 w-4')} />
        {size !== 'xs' && size !== 'sm' && (
          <span className="mt-0.5 px-1 text-[9px] font-semibold leading-tight text-gold">{info.name}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={sources[idx]}
      alt={`${info.name} — ${info.role}`}
      className={cn('shrink-0 select-none object-contain drop-shadow-md', box, animate, className)}
      draggable={false}
      loading="lazy"
      decoding="async"
      onError={() => setIdx((i) => i + 1)}
      onLoad={(e) => {
        // A rota coringa do site devolve o index.html para arquivo inexistente:
        // isso "carrega" mas não é imagem — largura natural 0.
        if ((e.currentTarget as HTMLImageElement).naturalWidth === 0) setIdx((i) => i + 1);
      }}
    />
  );
}
