import { useState } from 'react';
import { ChartNoAxesColumn, Play, Users } from 'lucide-react';
import { HeroScene } from '../components/HeroScene';
import { Mascot } from '../components/Mascot';
import { ShareButton } from '../components/Share';
import { SoundToggle } from '../components/Stage';
import { XpBar } from '../components/ui';
import { BADGES } from '../data/badges';
import { MISSIONS } from '../data/missions';
import { overallMastery } from '../lib/mastery';
import { ALL_IDS } from '../data/worksheet.groningen';
import { useGame } from '../state/GameContext';
import { useNav } from '../state/nav';
import { PLAYER_COLORS } from '../state/storage';
import { challengeUnlocked } from '../state/progress';

export function PlayerSetup({ onDone, first }: { onDone?: () => void; first?: boolean }) {
  const { addPlayer, index } = useGame();
  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(PLAYER_COLORS[index.players.length % PLAYER_COLORS.length]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addPlayer(name, color)) onDone?.();
  };
  return (
    <form onSubmit={submit} className="card mx-auto flex w-full max-w-md flex-col gap-3 p-4">
      <label htmlFor="player-name" className="font-display text-2xl leading-tight font-bold">
        {first ? 'Hoe heet jij, ontdekkingsreiziger?' : 'Wie gaat er spelen?'}
      </label>
      <input
        id="player-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={14}
        autoComplete="off"
        autoCapitalize="words"
        enterKeyHint="go"
        placeholder="Jouw naam"
        className="min-h-14 rounded-2xl border-[3px] border-night bg-white px-4 text-xl font-extrabold outline-none focus-visible:border-sky focus-visible:shadow-none"
      />
      <fieldset>
        <legend className="mb-1 text-sm font-extrabold text-night/70">Kies jouw kleur</legend>
        <div className="flex gap-2">
          {PLAYER_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Kleur ${c}`}
              aria-pressed={color === c}
              className={`h-11 w-11 rounded-full border-[3px] ${color === c ? 'border-night ring-4 ring-night/25' : 'border-white'}`}
              style={{ background: c }}
            />
          ))}
        </div>
      </fieldset>
      <button type="submit" className="btn btn-jade btn-big" disabled={!name.trim()}>
        <Play size={26} strokeWidth={3} fill="currentColor" aria-hidden="true" /> Begin mijn avontuur
      </button>
    </form>
  );
}

export function Start() {
  const { player, save, level } = useGame();
  const nav = useNav();
  const [adding, setAdding] = useState(false);
  const stars = Object.values(save.missions).reduce((a, m) => a + m.stars, 0);
  const mastery = overallMastery(save.stats, ALL_IDS);
  const badgeCount = BADGES.filter((b) => save.badges[b.id]).length;
  const open = MISSIONS.filter((m) => m.id !== 5 || challengeUnlocked(save)).length;
  const started = save.totals.correct + save.totals.wrong + save.discovered.length > 0;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="relative shrink-0">
        <HeroScene className="h-[44dvh] min-h-[250px] w-full max-h-[420px]" />
        <div className="absolute inset-x-0 top-0 flex justify-end p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <SoundToggle />
        </div>
        <div className="absolute inset-x-0 bottom-0 translate-y-[18%] px-4 text-center">
          <Mascot mood="cheer" size={104} className="animate-float mx-auto drop-shadow-[0_6px_0_rgba(0,0,0,0.25)]" />
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-4 px-4 pt-16 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-white">
        <div>
          <h1 className="font-display text-[2.6rem] leading-[0.95] font-bold tracking-wide text-sun [text-shadow:0_4px_0_#cf8a00,0_8px_0_rgba(0,0,0,0.25)] sm:text-6xl">
            GRONINGEN
            <br />
            ADVENTURE
          </h1>
          <p className="mt-3 text-lg font-bold text-white/90">Ontdek, leer en word een echte Groningen Expert!</p>
        </div>

        {!player || adding ? (
          <PlayerSetup first={!player} onDone={() => setAdding(false)} />
        ) : (
          <>
            <div className="card w-full p-3 text-left">
              <div className="flex items-center gap-3">
                <span className="font-display grid h-12 w-12 shrink-0 place-items-center rounded-full border-[3px] border-night text-xl font-bold" style={{ background: player.color }}>
                  {player.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display truncate text-xl leading-tight font-bold">{player.name}</p>
                  <p className="text-sm font-extrabold text-night/70">
                    Level {level.level}: {level.name}
                  </p>
                </div>
                <p className="font-display text-xl font-bold">{save.xp} XP</p>
              </div>
              <div className="mt-2 rounded-full bg-night/10 p-0.5">
                <XpBar level={level} compact />
              </div>
              <ul className="mt-3 grid grid-cols-4 gap-1 text-center text-xs font-extrabold text-night/70">
                <Fact value={`${open}/5`} label="missies open" />
                <Fact value={`${stars}/15`} label="sterren" />
                <Fact value={`${badgeCount}/${BADGES.length}`} label="badges" />
                <Fact value={`${mastery}%`} label="beheersing" />
              </ul>
            </div>

            <button type="button" className="btn btn-big btn-sun w-full" onClick={() => nav.go('hub')} data-testid="start">
              <Play size={28} strokeWidth={3} fill="currentColor" aria-hidden="true" />
              {started ? 'Verder spelen' : 'Start het avontuur'}
            </button>

            <div className="grid w-full grid-cols-2 gap-3">
              <button type="button" className="btn btn-ghost !text-base" onClick={() => nav.go('progress')}>
                <ChartNoAxesColumn size={20} strokeWidth={3} aria-hidden="true" /> Mijn voortgang
              </button>
              <button type="button" className="btn btn-ghost !text-base" onClick={() => nav.go('players')}>
                <Users size={20} strokeWidth={3} aria-hidden="true" /> Wie speelt er?
              </button>
            </div>
            <ShareButton compact />
          </>
        )}
      </main>
    </div>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <li>
      <span className="font-display block text-lg leading-tight font-bold text-night">{value}</span>
      {label}
    </li>
  );
}
