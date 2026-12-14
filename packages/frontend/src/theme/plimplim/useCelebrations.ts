import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { RecentSale } from '@/hooks/useDashboardMetrics';
import { burst, chime } from './celebrate';
import { motionAllowed, readPrefs } from './preferences';

/** Marcos de faturamento total (os mesmos da barra de progresso do Dashboard). */
export const REVENUE_MILESTONES = [10_000, 100_000, 500_000, 1_000_000];

interface Input {
  workspaceId: string | null | undefined;
  recentSales: RecentSale[];
  lifetimeRevenue: number;
  loading: boolean;
}

function newest(sales: RecentSale[]): RecentSale | null {
  let best: RecentSale | null = null;
  for (const s of sales) if (!best || s.sold_at > best.sold_at) best = s;
  return best;
}

function get(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function set(key: string, v: string) {
  try {
    localStorage.setItem(key, v);
  } catch {
    /* sem armazenamento */
  }
}

const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/**
 * Comemora eventos REAIS vistos pelo painel:
 * - nova venda: a mais recente da lista é mais nova que a última já comemorada;
 * - meta: o faturamento total passou um marco que ainda não tinha passado.
 *
 * O que já foi visto fica guardado neste navegador, por área: recarregar a
 * página não repete a festa, e a primeira visita só registra (não comemora o
 * histórico). Nada é gravado no servidor.
 */
export function useCelebrations({ workspaceId, recentSales, lifetimeRevenue, loading }: Input) {
  const [newSales, setNewSales] = useState(0);
  const [cheering, setCheering] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (loading || !workspaceId) return;
    const prefs = readPrefs();
    const motion = motionAllowed(prefs);

    const cheer = () => {
      setCheering(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCheering(false), 3000);
    };

    // Nova venda aprovada
    const top = newest(recentSales);
    const saleKey = `plim:lastSale:${workspaceId}`;
    if (top) {
      const seen = get(saleKey);
      const stamp = `${top.sold_at}|${top.id}`;
      if (seen === null) {
        set(saleKey, stamp);
      } else if (top.sold_at > seen.split('|')[0]) {
        const seenAt = seen.split('|')[0];
        const fresh = recentSales.filter((s) => s.sold_at > seenAt);
        set(saleKey, stamp);
        setNewSales((n) => n + fresh.length);
        cheer();
        if (motion) burst('confetti');
        if (prefs.sound) chime();
        toast.success(fresh.length > 1 ? `${fresh.length} novas vendas aprovadas! 🎉` : 'Nova venda aprovada! 🎉', {
          description: `${top.product_name || 'Venda'} · +${fmt(top.amount)}`,
        });
      }
    }

    // Meta de faturamento atingida
    const reached = REVENUE_MILESTONES.filter((m) => lifetimeRevenue >= m);
    const best = reached.length ? reached[reached.length - 1] : 0;
    const goalKey = `plim:milestone:${workspaceId}`;
    const prev = get(goalKey);
    if (prev === null) {
      set(goalKey, String(best));
    } else if (best > Number(prev)) {
      set(goalKey, String(best));
      cheer();
      if (motion) setTimeout(() => burst('stars', 3200), 400);
      if (prefs.sound) setTimeout(chime, 400);
      toast.success('Meta atingida! ✨', {
        description: `Parabéns! Seu faturamento passou de ${fmt(best)}. Que venham as próximas conquistas!`,
        duration: 8000,
      });
    }
  }, [workspaceId, recentSales, lifetimeRevenue, loading]);

  return {
    /** Vendas novas vistas nesta sessão (indicador de notificações). */
    newSales,
    clearNewSales: () => setNewSales(0),
    /** Os mascotes comemoram por alguns segundos depois de um evento. */
    cheering,
  };
}
