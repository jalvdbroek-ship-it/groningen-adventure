import { useEffect } from 'react';
import { Toasts } from './components/Toasts';
import { DragMission } from './screens/DragMission';
import { Discover } from './screens/Discover';
import { Hub } from './screens/Hub';
import { Players } from './screens/Players';
import { Progress } from './screens/Progress';
import { RoundScreen } from './screens/RoundScreen';
import { Start } from './screens/Start';
import { GameProvider, useGame } from './state/GameContext';
import { NavProvider, useNav } from './state/nav';
import { challengeUnlocked } from './state/progress';

/** Houd de hoogte gelijk aan het zichtbare scherm, ook als het toetsenbord omhoog komt. */
function useVisibleHeight() {
  useEffect(() => {
    const set = () => {
      const h = window.visualViewport?.height ?? window.innerHeight;
      document.documentElement.style.setProperty('--app-h', `${Math.round(h)}px`);
      if (window.scrollY) window.scrollTo(0, 0);
    };
    set();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', set);
    vv?.addEventListener('scroll', set);
    window.addEventListener('resize', set);
    return () => {
      vv?.removeEventListener('resize', set);
      vv?.removeEventListener('scroll', set);
      window.removeEventListener('resize', set);
    };
  }, []);
}

function Router() {
  const { screen } = useNav();
  const { save, player } = useGame();
  if (!player && screen !== 'start') return <Start />;
  switch (screen) {
    case 'start': return <Start />;
    case 'hub': return <Hub />;
    case 'm1': return <Discover />;
    case 'm2': return <RoundScreen kind={2} key="m2" />;
    case 'm3': return <RoundScreen kind={3} key="m3" />;
    case 'm4': return <DragMission />;
    case 'm5': return challengeUnlocked(save) ? <RoundScreen kind={5} key="m5" /> : <Hub />;
    case 'training': return <RoundScreen kind="training" key="training" />;
    case 'progress': return <Progress />;
    case 'players': return <Players />;
  }
}

export function App() {
  useVisibleHeight();
  return (
    <GameProvider>
      <NavProvider>
        <div className="app-h mx-auto flex w-full max-w-[1200px] flex-col overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#1f4a85_0%,#0b2447_62%)]">
          <Router />
        </div>
        <Toasts />
      </NavProvider>
    </GameProvider>
  );
}
