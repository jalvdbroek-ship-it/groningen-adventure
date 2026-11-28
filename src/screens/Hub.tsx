import { ChartNoAxesColumn, ChevronRight, Lock, Target } from 'lucide-react';
import { BackButton, SoundToggle } from '../components/Stage';
import { BadgeMedal, Stars, XpBar } from '../components/ui';
import { BADGES } from '../data/badges';
import { MISSIONS, type MissionId } from '../data/missions';
import { ALL_IDS } from '../data/worksheet.groningen';
import { toPractice } from '../lib/mastery';
import { useGame } from '../state/GameContext';
import { useNav, type Screen } from '../state/nav';
import { challengeUnlocked } from '../state/progress';
import { ShareButton } from '../components/Share';

const GOALS: Record<MissionId, string> = {
  1: 'Tik op de kaart en leer alle 15 plekken kennen.',
  2: 'Kun jij elke plek aanwijzen op de kaart?',
  3: 'Schrijf de juiste naam bij elk nummer.',
  4: 'Sleep namen en nummers naar de goede plek.',
  5: 'Alle 15 plekken, in vijf soorten vragen. Strenger!',
};

/** De missiekaart: een pad met vijf missies. */
export function Hub() {
  const { save, level, player } = useGame();
  const nav = useNav();
  const unlocked = challengeUnlocked(save);
  const weak = toPractice(save.stats, ALL_IDS).filter((id) => save.stats[id].seen > 0);
  const next = MISSIONS.find((m) => save.missions[m.id].stars === 0 && (m.id !== 5 || unlocked));

  return (
    <div className="flex min-h-0 flex-1 flex-col text-white">
      <header className="px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
        <div className="flex items-center gap-3">
          <BackButton onClick={() => nav.back('start')} label="Terug naar het startscherm" />
          <div className="min-w-0 flex-1">
            <p className="font-display truncate text-xl leading-tight font-bold">Hoi {player?.name ?? 'ontdekker'}!</p>
            <p className="text-sm font-extrabold text-white/75">
              Level {level.level}: {level.name}
            </p>
          </div>
          <button type="button" className="grid h-11 w-11 place-items-center rounded-full bg-white/12" onClick={() => nav.go('progress')} aria-label="Mijn voortgang">
            <ChartNoAxesColumn size={22} strokeWidth={2.8} />
          </button>
          <SoundToggle />
        </div>
        <div className="mt-2 flex items-center gap-3">
          <XpBar level={level} compact />
          <span className="font-display shrink-0 text-lg font-bold text-sun">{save.xp} XP</span>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col gap-3 overflow-y-auto px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <h1 className="font-display text-2xl font-bold">Kies een missie</h1>
        <ol className="relative flex flex-col gap-3 before:absolute before:top-6 before:bottom-6 before:left-[1.65rem] before:border-l-[4px] before:border-dotted before:border-white/30">
          {MISSIONS.map((m) => {
            const rec = save.missions[m.id];
            const locked = m.id === 5 && !unlocked;
            const isNext = next?.id === m.id;
            return (
              <li key={m.id} className="relative">
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => nav.go(`m${m.id}` as Screen)}
                  className={`card relative flex w-full items-center gap-3 p-3 pl-3 text-left disabled:opacity-80 ${isNext ? 'ring-4 ring-sun' : ''}`}
                  data-testid={`mission-${m.id}`}
                >
                  <span
                    className="font-display relative grid h-[3.25rem] w-[3.25rem] shrink-0 place-items-center rounded-full border-[3px] border-night text-2xl font-bold text-night"
                    style={{ background: locked ? '#c3ccdc' : m.accent }}
                  >
                    {locked ? <Lock size={24} strokeWidth={3} aria-hidden="true" /> : m.id}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="font-display block text-lg leading-tight font-bold">{m.title}</span>
                    <span className="block text-sm font-bold text-night/70">
                      {locked ? 'Haal eerst minstens 1 ster in missie 1 t/m 4.' : GOALS[m.id]}
                    </span>
                    {!locked && (
                      <span className="mt-1 flex items-center gap-2 text-xs font-extrabold text-night/70">
                        <Stars value={rec.stars} size={22} />
                        {rec.plays > 0 && m.id !== 1 ? `Beste: ${rec.bestScore} XP` : isNext ? <span className="rounded-full bg-sun px-2 py-0.5 text-night">Hier verder</span> : null}
                      </span>
                    )}
                  </span>
                  {!locked && <ChevronRight size={26} strokeWidth={3} className="shrink-0 text-night/50" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ol>

        {weak.length > 0 && (
          <button type="button" className="btn btn-sky" onClick={() => nav.go('training')}>
            <Target size={22} strokeWidth={3} aria-hidden="true" /> Extra oefenen ({weak.length} plekken)
          </button>
        )}

        <section className="card p-3" aria-label="Badges">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="font-display text-lg font-bold">Badges</h2>
            <span className="text-sm font-extrabold text-night/70">
              {BADGES.filter((b) => save.badges[b.id]).length} van {BADGES.length}
            </span>
          </div>
          <ul className="flex flex-wrap gap-2">
            {BADGES.map((b) => (
              <li key={b.id} title={b.name} aria-label={`${b.name}${save.badges[b.id] ? ', behaald' : ', nog niet behaald'}`}>
                <BadgeMedal icon={b.icon} earned={!!save.badges[b.id]} size={46} />
              </li>
            ))}
          </ul>
        </section>
        <ShareButton compact />
      </main>
    </div>
  );
}
