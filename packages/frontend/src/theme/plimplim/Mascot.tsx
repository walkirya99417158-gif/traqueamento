import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { MASCOTS, USE_IMAGE_FILES, mascotCandidates, type MascotKey, type MascotMood } from './config';
import { Illustration } from './Illustration';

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
  /** O que mostrar se nenhuma imagem existir. Padrão: a ilustração própria do tema. */
  fallback?: ReactNode;
  className?: string;
}

/**
 * Imagem do indicador. Tenta um arquivo em public/tema-plimplim (humor, depois
 * padrão); sem arquivo, usa a ilustração própria do tema (SVG rosa e dourado).
 */
export function Mascot({ character, mood = 'normal', size = 'md', animate, fallback, className }: MascotProps) {
  const sources = useMemo(
    () => (USE_IMAGE_FILES ? mascotCandidates(character, mood) : []),
    [character, mood],
  );
  const [idx, setIdx] = useState(0);
  useEffect(() => setIdx(0), [sources]);

  const info = MASCOTS[character];
  const box = SIZES[size];

  if (idx >= sources.length) {
    if (fallback !== undefined) return <>{fallback}</>;
    return (
      <Illustration
        character={character}
        mood={mood}
        title={info.role}
        className={cn('shrink-0 select-none drop-shadow-md', box, animate, className)}
      />
    );
  }

  return (
    <img
      src={sources[idx]}
      alt={info.role}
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
