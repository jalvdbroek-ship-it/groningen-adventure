import { useEffect } from 'react';
import { Repeat, ListChecks, Map as MapIcon, Target } from 'lucide-react';
import { BADGE_BY_ID } from '../data/badges';
import { LEVELS } from '../data/levels';
import { LOC_BY_ID } from '../data/worksheet.groningen';
import { Mascot } from '../components/Mascot';
import { ShareButton } from '../components/Share';
import { BadgeMedal, Confetti, Stars, XpBar } from '../components/ui';
import { sfx } from '../lib/sound';
import { useGame } from '../state/GameContext';

export interface Summary {
  title: string;
  stars: number;
  correct: number;
  total: number;
  xp: number;
  bestStreak: number;
  wrongIds: string[];
  startedAt: number;
  /** Eindmissie: strenger beoordeeld en met diploma. */
  challenge?: boolean;
  noStars?: boolean;
}

export function Results({ s, onAgain, onHub, onTrain }: { s: Summary; onAgain: () => void; onHub: () => void; onTrain: () => void }) {
  const { events, level, player } = useGame();
  const mine = events.filter((e) => e.at >= s.startedAt);
  const badges = mine.filter((e) => e.kind === 'badge').map((e) => BADGE_BY_ID[e.id as string]);
  const lvl = mine.filter((e) => e.kind === 'level').map((e) => e.id as number);
  const win = s.stars >= 2;
  const failed = s.challenge && s.stars === 0;

  useEffect(() => {
    if (win) sfx.win();
  }, [win]);

  const message = failed
    ? 'Bijna! Oefen de moeilijke plekken nog even en probeer het opnieuw.'
    : s.stars === 3
      ? 'Fantastisch! Jij kent Groningen echt!'
      : s.stars === 2
        ? 'Mooi gedaan! Nog één keer oefenen voor drie sterren.'
        : 'Goed bezig! Elke ronde word je beter.';

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-white">
      {win && <Confetti count={s.stars === 3 ? 90 : 50} />}
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 text-center">
        <Mascot mood={failed ? 'oops' : 'cheer'} size={110} className="animate-float" />
        <h1 className="font-display text-3xl leading-tight font-bold">{failed ? 'Nog niet gelukt' : s.title}</h1>
        {!s.noStars && <Stars value={s.stars} size={64} pop />}
        <p className="text-lg font-bold">{message}</p>

        <div className="card grid w-full grid-cols-3 gap-2 p-3 text-center">
          <Stat label="XP verdiend" value={`+${s.xp}`} />
          <Stat label="Direct goed" value={`${s.correct}/${s.total}`} />
          <Stat label="Beste combo" value={`x${s.bestStreak}`} />
        </div>

        {lvl.length > 0 && (
          <div className="card animate-pop w-full border-4 border-sun p-3">
            <p className="text-sm font-extrabold tracking-wide text-night/60 uppercase">Level omhoog!</p>
            <p className="font-display text-2xl font-bold">Level {lvl[lvl.length - 1]}: {LEVELS[lvl[lvl.length - 1] - 1].name}</p>
          </div>
        )}

        {badges.length > 0 && (
          <div className="card w-full p-3">
            <p className="mb-2 text-sm font-extrabold tracking-wide text-night/60 uppercase">Nieuwe badges</p>
            <ul className="flex flex-col gap-2">
              {badges.map((b) => (
                <li key={b.id} className="animate-pop flex items-center gap-3 text-left">
                  <BadgeMedal icon={b.icon} />
                  <span>
                    <strong className="font-display block text-xl leading-tight">{b.name}</strong>
                    <span className="text-sm font-bold text-night/70">{b.how}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {s.wrongIds.length > 0 && (
          <div className="card w-full p-3 text-left">
            <p className="mb-1 flex items-center gap-2 text-sm font-extrabold tracking-wide text-night/60 uppercase">
              <ListChecks size={18} aria-hidden="true" /> Nog even oefenen
            </p>
            <p className="font-bold">{s.wrongIds.map((id) => LOC_BY_ID[id].name).join(', ')}</p>
          </div>
        )}

        {s.challenge && s.stars >= 2 && (
          <div className="w-full rounded-3xl border-4 border-[#cf8a00] bg-[#fff3c4] p-4 text-night shadow-[0_6px_0_rgba(0,0,0,0.25)]">
            <p className="text-sm font-extrabold tracking-[0.2em] uppercase">Diploma</p>
            <p className="font-display text-3xl leading-tight font-bold">Groningen Expert</p>
            <p className="mt-1 text-lg font-bold">{player?.name ?? 'Ontdekker'} kent de provincie Groningen!</p>
            <p className="text-sm font-bold text-night/70">{new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        )}

        <div className="w-full">
          <XpBar level={level} compact />
          <p className="mt-1 text-sm font-bold text-white/80">
            {level.next ? `Nog ${level.xpToNext} XP tot ${level.next.name}` : 'Je bent Groningen Master!'}
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 pt-1">
          <button type="button" className="btn btn-big btn-jade w-full" onClick={onAgain}>
            <Repeat size={26} strokeWidth={3} aria-hidden="true" /> Nog een keer
          </button>
          {s.wrongIds.length > 0 && (
            <button type="button" className="btn btn-sky w-full" onClick={onTrain}>
              <Target size={22} strokeWidth={3} aria-hidden="true" /> Oefen de moeilijke plekken
            </button>
          )}
          <button type="button" className="btn btn-ghost w-full" onClick={onHub}>
            <MapIcon size={22} strokeWidth={3} aria-hidden="true" /> Naar de missies
          </button>
          {win && <ShareButton compact />}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-display text-2xl leading-tight font-bold">{value}</p>
      <p className="text-xs font-extrabold text-night/60">{label}</p>
    </div>
  );
}
