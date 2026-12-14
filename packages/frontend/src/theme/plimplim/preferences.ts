import { useCallback, useEffect, useState } from 'react';

/**
 * Preferências visuais do tema, guardadas só neste navegador (localStorage).
 * Não tocam no banco nem nas configurações da conta.
 */
export interface ThemePrefs {
  /** Animações e comemorações (confete, estrelas, mascotes se mexendo). */
  animations: boolean;
  /** Som comemorativo nas novas vendas e metas. */
  sound: boolean;
  /** Alerta de gasto: % do faturamento a partir do qual o gasto com Ads é "alto". 0 = desligado. */
  adsAlertPct: number;
}

export const DEFAULT_PREFS: ThemePrefs = { animations: true, sound: false, adsAlertPct: 50 };

const KEY = 'plim:prefs';
const EVENT = 'plim:prefs-change';

export function readPrefs(): ThemePrefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PREFS;
    const p = JSON.parse(raw) as Partial<ThemePrefs>;
    return {
      animations: typeof p.animations === 'boolean' ? p.animations : DEFAULT_PREFS.animations,
      sound: typeof p.sound === 'boolean' ? p.sound : DEFAULT_PREFS.sound,
      adsAlertPct:
        typeof p.adsAlertPct === 'number' && p.adsAlertPct >= 0 && p.adsAlertPct <= 1000
          ? p.adsAlertPct
          : DEFAULT_PREFS.adsAlertPct,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function writePrefs(next: ThemePrefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* navegador sem armazenamento: vale só nesta sessão */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** O aparelho pediu menos movimento? */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Animações valem só se a opção estiver ligada e o aparelho não pedir menos movimento. */
export function motionAllowed(prefs: ThemePrefs): boolean {
  return prefs.animations && !prefersReducedMotion();
}

export function useThemePrefs() {
  const [prefs, setPrefs] = useState<ThemePrefs>(() => readPrefs());

  useEffect(() => {
    const sync = () => setPrefs(readPrefs());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const update = useCallback((patch: Partial<ThemePrefs>) => {
    writePrefs({ ...readPrefs(), ...patch });
  }, []);

  return { prefs, update, motion: motionAllowed(prefs) };
}
