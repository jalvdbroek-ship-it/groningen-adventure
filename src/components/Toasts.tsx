import { Sparkles } from 'lucide-react';
import { BADGE_BY_ID } from '../data/badges';
import { useGame } from '../state/GameContext';
import { BadgeMedal } from './ui';

export function Toasts() {
  const { toasts, dismissToast } = useGame();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]" aria-live="polite">
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => dismissToast(t.id)}
          className="card animate-pop pointer-events-auto flex w-full max-w-sm items-center gap-3 border-2 border-sun p-3 text-left"
        >
          {t.badgeId ? (
            <BadgeMedal icon={BADGE_BY_ID[t.badgeId].icon} size={48} />
          ) : (
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-grape text-white">
              <Sparkles size={26} aria-hidden="true" />
            </span>
          )}
          <span className="min-w-0">
            <span className="block text-sm font-extrabold tracking-wide text-night/60 uppercase">{t.title}</span>
            <span className="font-display block truncate text-xl leading-tight font-bold">{t.text}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
