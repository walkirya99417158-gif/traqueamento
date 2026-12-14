import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';

vi.mock('sonner', () => ({ toast: { success: vi.fn() } }));
vi.mock('../celebrate', () => ({ burst: vi.fn(), chime: vi.fn() }));

import { toast } from 'sonner';
import { useCelebrations } from '../useCelebrations';
import { mascotCandidates } from '../config';

// Armazenamento em memória (o ambiente de teste nem sempre traz localStorage).
const store = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
});

const sale = (id: string, sold_at: string) => ({ id, sold_at, amount: 100, product_name: 'Curso' });

describe('useCelebrations', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(toast.success).mockClear();
  });

  it('primeira visita só registra; venda nova comemora uma vez; recarregar não repete', () => {
    const base = { workspaceId: 'w1', lifetimeRevenue: 0, loading: false };
    const first = [sale('a', '2026-12-14T10:00:00Z')];

    const { rerender, result } = renderHook((p) => useCelebrations(p), {
      initialProps: { ...base, recentSales: first },
    });
    expect(toast.success).not.toHaveBeenCalled();

    const withNew = [sale('b', '2026-12-14T11:00:00Z'), ...first];
    rerender({ ...base, recentSales: withNew });
    expect(toast.success).toHaveBeenCalledTimes(1);
    expect(result.current.newSales).toBe(1);

    // "Recarregar": um hook novo com os mesmos dados não comemora de novo.
    renderHook(() => useCelebrations({ ...base, recentSales: withNew }));
    expect(toast.success).toHaveBeenCalledTimes(1);
  });

  it('meta: comemora só ao passar um marco novo', () => {
    const p = { workspaceId: 'w2', recentSales: [], loading: false };
    const { rerender } = renderHook((q) => useCelebrations(q), { initialProps: { ...p, lifetimeRevenue: 5_000 } });
    rerender({ ...p, lifetimeRevenue: 9_000 });
    expect(toast.success).not.toHaveBeenCalled();
    rerender({ ...p, lifetimeRevenue: 12_000 });
    expect(toast.success).toHaveBeenCalledTimes(1);
    rerender({ ...p, lifetimeRevenue: 15_000 });
    expect(toast.success).toHaveBeenCalledTimes(1);
  });

  it('não faz nada enquanto carrega', () => {
    renderHook(() =>
      useCelebrations({ workspaceId: 'w3', recentSales: [sale('x', '2026-12-14T10:00:00Z')], lifetimeRevenue: 0, loading: true }),
    );
    expect(localStorage.getItem('plim:lastSale:w3')).toBeNull();
  });
});

describe('mascotCandidates', () => {
  it('tenta o humor antes da imagem padrão', () => {
    expect(mascotCandidates('nesho', 'feliz')[0]).toBe('/tema-plimplim/nesho-feliz.webp');
    expect(mascotCandidates('nesho', 'normal')[0]).toBe('/tema-plimplim/nesho.webp');
  });
});
