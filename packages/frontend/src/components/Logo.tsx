import { cn } from '@/lib/utils';
import { APP_NAME as THEME_APP_NAME } from '@/theme/plimplim/config';
import { Illustration } from '@/theme/plimplim/Illustration';

export const APP_NAME = THEME_APP_NAME;

// Marca do tema: mini mascote (ou estrela dourada, enquanto a imagem não
// existir) + nome. O nome vem de src/theme/plimplim/config.ts.
const SIZES = {
  sm: { box: 'h-7 w-7 rounded-md', icon: 'h-4 w-4', text: 'text-sm' },
  md: { box: 'h-8 w-8 rounded-lg', icon: 'h-5 w-5', text: 'text-base' },
  lg: { box: 'h-12 w-12 rounded-xl', icon: 'h-7 w-7', text: 'text-xl' },
};

interface LogoProps {
  size?: keyof typeof SIZES;
  showText?: boolean;
  className?: string;
}

export function Logo({ size = 'md', showText = true, className }: LogoProps) {
  const s = SIZES[size];
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div
        className={cn(
          'flex shrink-0 items-center justify-center overflow-hidden bg-[hsl(var(--rose-intense))] shadow-sm ring-1 ring-[hsl(var(--gold)/0.7)]',
          s.box,
        )}
      >
        <Illustration character="coroa" className={s.icon} />
      </div>
      {showText && (
        <span className={cn('font-semibold tracking-tight text-foreground', s.text)}>
          {APP_NAME}
        </span>
      )}
    </div>
  );
}
