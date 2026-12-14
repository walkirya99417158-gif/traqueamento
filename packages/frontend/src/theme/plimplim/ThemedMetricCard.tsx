import { memo, type ReactNode } from 'react';
import { Coins } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Mascot } from './Mascot';
import type { MascotKey, MascotMood } from './config';

export interface ThemedMetricCardProps {
  title: string;
  value: string;
  prefix?: string;
  suffix?: string;
  loading?: boolean;
  valueColor?: string;
  subtitle?: ReactNode;
  /** Classe aplicada ao valor e ao subtítulo (modo privacidade). */
  blurClass?: string;
  character: MascotKey;
  mood?: MascotMood;
  /** Destaque dourado (card de Lucro). */
  highlight?: boolean;
  /** Moedinhas douradas animadas (lucro positivo). */
  coins?: boolean;
  /** Alerta discreto abaixo do valor. */
  alert?: ReactNode;
  motion?: boolean;
  cheering?: boolean;
}

/**
 * Card de indicador do tema: nome em cima à esquerda, valor grande,
 * informação complementar embaixo e o personagem à direita.
 * Só aparência: o valor chega pronto de quem chama.
 */
export const ThemedMetricCard = memo(function ThemedMetricCard({
  title,
  value,
  prefix,
  suffix,
  loading,
  valueColor,
  subtitle,
  blurClass,
  character,
  mood = 'normal',
  highlight,
  coins,
  alert,
  motion = true,
  cheering,
}: ThemedMetricCardProps) {
  return (
    <Card className={cn('h-full', highlight && 'card-gold', highlight && motion && 'gold-sheen')}>
      <CardContent className="flex h-full min-h-[118px] items-center gap-3 p-4 sm:p-5">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
          {loading ? (
            <div className="shimmer-gold h-9 w-32 rounded-md" aria-label="Carregando" />
          ) : (
            <p
              className={cn('metric-number truncate text-foreground', blurClass)}
              style={valueColor ? { color: valueColor } : undefined}
            >
              {prefix}
              {value}
              {suffix}
            </p>
          )}
          {!loading && subtitle && (
            <p className={cn('pt-0.5 text-xs leading-snug text-muted-foreground', blurClass)}>{subtitle}</p>
          )}
          {!loading && alert}
        </div>
        <div className="relative shrink-0">
          <Mascot
            character={character}
            mood={mood}
            animate={motion ? (cheering ? 'mascot-cheer' : 'mascot-float') : undefined}
          />
          {coins && !loading && (
            <Coins
              className={cn('absolute -left-2 -top-1 h-4 w-4 text-gold', motion && 'coin-pop')}
              aria-hidden="true"
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
});
