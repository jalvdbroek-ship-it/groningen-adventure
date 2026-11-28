import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export type Screen = 'start' | 'hub' | 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'training' | 'progress' | 'players';

interface NavApi {
  screen: Screen;
  /** Verander van scherm. De terugknop van de telefoon werkt daardoor als "terug". */
  go(s: Screen, replace?: boolean): void;
  back(fallback?: Screen): void;
}

const Ctx = createContext<NavApi | null>(null);
export const useNav = (): NavApi => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useNav buiten NavProvider');
  return v;
};

const isScreen = (v: unknown): v is Screen => typeof v === 'string' && ['start', 'hub', 'm1', 'm2', 'm3', 'm4', 'm5', 'training', 'progress', 'players'].includes(v);

export function NavProvider({ children }: { children: ReactNode }) {
  const [screen, setScreen] = useState<Screen>('start');
  const [depth, setDepth] = useState(0);

  useEffect(() => {
    history.replaceState({ s: 'start', d: 0 }, '');
    const onPop = (e: PopStateEvent) => {
      const st = e.state as { s?: unknown; d?: number } | null;
      setScreen(isScreen(st?.s) ? st.s : 'start');
      setDepth(st?.d ?? 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const go = useCallback(
    (s: Screen, replace = false) => {
      const d = replace ? depth : depth + 1;
      if (replace) history.replaceState({ s, d }, '');
      else history.pushState({ s, d }, '');
      setDepth(d);
      setScreen(s);
    },
    [depth],
  );

  const back = useCallback(
    (fallback: Screen = 'hub') => {
      if (depth > 0) history.back();
      else go(fallback, true);
    },
    [depth, go],
  );

  return <Ctx.Provider value={{ screen, go, back }}>{children}</Ctx.Provider>;
}
