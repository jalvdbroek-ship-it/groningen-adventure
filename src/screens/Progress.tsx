import { Target } from 'lucide-react';
import { BackButton } from '../components/Stage';
import { KindIcon } from '../components/MapSymbols';
import { BadgeMedal, Stars } from '../components/ui';
import { BADGES } from '../data/badges';
import { LEVELS } from '../data/levels';
import { MISSIONS } from '../data/missions';
import { ALL_IDS, LOC_BY_ID } from '../data/worksheet.groningen';
import { MASTERED_AT, overallMastery, toPractice } from '../lib/mastery';
import { useGame } from '../state/GameContext';
import { useNav } from '../state/nav';

/** Persoonlijke voortgang in gewone taal. */
export function Progress() {
  const { save, level, player } = useGame();
  const nav = useNav();
  const mastery = overallMastery(save.stats, ALL_IDS);
  const practice = toPractice(save.stats, ALL_IDS);
  const best = Math.max(0, ...Object.values(save.missions).map((m) => m.bestScore));
  const byMastery = [...ALL_IDS].sort((a, b) => save.stats[a].mastery - save.stats[b].mastery);

  return (
    <div className="flex min-h-0 flex-1 flex-col text-white">
      <header className="flex items-center gap-3 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
        <BackButton onClick={() => nav.back('hub')} />
        <h1 className="font-display text-2xl font-bold">Mijn voortgang</h1>
      </header>
      <main className="mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col gap-3 overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <section className="card p-4">
          <p className="text-sm font-extrabold tracking-wide text-night/60 uppercase">{player?.name}</p>
          <p className="font-display text-2xl leading-tight font-bold">
            Level {level.level}: {level.name}
          </p>
          <p className="font-bold text-night/75">{level.next ? `Nog ${level.xpToNext} XP tot ${level.next.name}.` : 'Het hoogste level! Je bent Groningen Master.'}</p>
          <ol className="mt-3 flex gap-1.5" aria-label="Levels">
            {LEVELS.map((l) => (
              <li key={l.level} className={`h-3 flex-1 rounded-full ${level.level >= l.level ? 'bg-sun' : 'bg-night/15'}`} title={l.name} />
            ))}
          </ol>
        </section>

        <section className="card grid grid-cols-2 gap-3 p-4 text-center" aria-label="Cijfers">
          <Big value={save.totals.correct} label="Goede antwoorden" />
          <Big value={save.totals.wrong} label="Foute antwoorden" />
          <Big value={`${mastery}%`} label="Zo goed ken je Groningen" />
          <Big value={best} label="Beste score (XP in één ronde)" />
        </section>

        <section className="card p-4">
          <h2 className="font-display mb-2 text-lg font-bold">Missies</h2>
          <ul className="flex flex-col gap-2">
            {MISSIONS.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2 text-sm font-bold">
                <span className="min-w-0 truncate">{m.id}. {m.title}</span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="text-night/60">{save.missions[m.id].bestScore ? `${save.missions[m.id].bestScore} XP` : ''}</span>
                  <Stars value={save.missions[m.id].stars} size={22} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-4">
          <h2 className="font-display text-lg font-bold">Nog te oefenen</h2>
          {practice.length === 0 ? (
            <p className="font-bold">Je beheerst alle 15 plekken. Geweldig!</p>
          ) : (
            <p className="font-bold text-night/75">{practice.length} van de 15 plekken ken je nog niet goed genoeg ({MASTERED_AT}% of meer is knap).</p>
          )}
          <ul className="mt-2 flex flex-col gap-1.5">
            {byMastery.map((id) => {
              const l = LOC_BY_ID[id];
              const s = save.stats[id];
              return (
                <li key={id} className="flex items-center gap-2 text-sm font-bold">
                  <KindIcon kind={l.kind} size={22} />
                  <span className="w-5 shrink-0 text-night/60">{l.nr}</span>
                  <span className="w-40 min-w-0 shrink truncate">{l.name}</span>
                  <span className="h-3 flex-1 overflow-hidden rounded-full bg-night/12" role="progressbar" aria-valuenow={Math.round(s.mastery)} aria-valuemin={0} aria-valuemax={100} aria-label={`${l.name}: ${Math.round(s.mastery)} procent`}>
                    <span className={`block h-full rounded-full ${s.mastery >= MASTERED_AT ? 'bg-jade' : s.mastery >= 40 ? 'bg-sun' : 'bg-coral'}`} style={{ width: `${Math.max(3, s.mastery)}%` }} />
                  </span>
                  <span className="w-10 text-right text-night/60">{Math.round(s.mastery)}%</span>
                </li>
              );
            })}
          </ul>
          {practice.length > 0 && (
            <button type="button" className="btn btn-sky mt-3 w-full" onClick={() => nav.go('training')}>
              <Target size={22} strokeWidth={3} aria-hidden="true" /> Oefen de moeilijkste plekken
            </button>
          )}
        </section>

        <section className="card p-4">
          <h2 className="font-display mb-2 text-lg font-bold">Badges</h2>
          <ul className="flex flex-col gap-2.5">
            {BADGES.map((b) => (
              <li key={b.id} className="flex items-center gap-3">
                <BadgeMedal icon={b.icon} earned={!!save.badges[b.id]} size={48} />
                <span className={save.badges[b.id] ? '' : 'opacity-70'}>
                  <strong className="font-display block leading-tight">{b.name}</strong>
                  <span className="text-sm font-bold text-night/70">{b.how}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

function Big({ value, label }: { value: string | number; label: string }) {
  return (
    <div>
      <p className="font-display text-3xl leading-tight font-bold">{value}</p>
      <p className="text-xs font-extrabold text-night/60">{label}</p>
    </div>
  );
}
