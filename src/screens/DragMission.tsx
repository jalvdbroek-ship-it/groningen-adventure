import { useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Chip, DragGhost, useDrag } from '../components/drag';
import { Mascot } from '../components/Mascot';
import { MapView, type MapHandle } from '../components/MapView';
import { KindChip, mapFrame, MissionHeader, PanelBox, Stage } from '../components/Stage';
import { difficultyFor, overallMastery } from '../lib/mastery';
import { ALL_IDS, LOC_BY_ID } from '../data/worksheet.groningen';
import { pickIds } from '../lib/questions';
import { shuffle } from '../lib/rng';
import { comboBonus, starsForRound, XP_CORRECT } from '../lib/scoring';
import { buzz, sfx } from '../lib/sound';
import { useGame } from '../state/GameContext';
import { useNav } from '../state/nav';
import { Results, type Summary } from './Results';

const SET_SIZE = 5;
const MAX_MISSES = 3;

interface Tally {
  firstTry: number;
  answered: number;
  xp: number;
  streak: number;
  best: number;
  missed: string[];
  wrong: string[];
}
const emptyTally = (): Tally => ({ firstTry: 0, answered: 0, xp: 0, streak: 0, best: 0, missed: [], wrong: [] });

type StageKind = 'map' | 'num' | 'again';

function plan(stats: ReturnType<typeof useGame>['save']['stats']) {
  const a = pickIds(stats, SET_SIZE, Math.random);
  const rest = ALL_IDS.filter((id) => !a.includes(id));
  const b = pickIds(stats, SET_SIZE, Math.random, rest);
  return { a, b, hard: difficultyFor(overallMastery(stats, ALL_IDS)) };
}

/** Missie 4: namen naar de kaart slepen en nummers aan namen koppelen. */
export function DragMission() {
  const game = useGame();
  const nav = useNav();
  const startedAt = useRef(Date.now());
  const [run, setRun] = useState(0);
  const [p, setP] = useState(() => plan(game.save.stats));
  const [stage, setStage] = useState<{ kind: StageKind; ids: string[] }>(() => ({ kind: 'map', ids: p.a }));
  const [done, setDone] = useState(0);
  const tallyRef = useRef<Tally>(emptyTally());
  const [tally, setTally] = useState<Tally>(tallyRef.current);
  const [summary, setSummary] = useState<Summary | null>(null);
  const totalBase = SET_SIZE * 2;

  const restart = () => {
    const np = plan(game.save.stats);
    startedAt.current = Date.now();
    tallyRef.current = emptyTally();
    setTally(tallyRef.current);
    setP(np);
    setStage({ kind: 'map', ids: np.a });
    setDone(0);
    setSummary(null);
    setRun((n) => n + 1);
  };

  /** Eén chip is geplaatst, goed of na te veel foutjes. */
  const onItem = (id: string, correct: boolean, misses: number) => {
    const t = tallyRef.current;
    const again = stage.kind === 'again';
    const firstTry = correct && misses === 0 && !again;
    let streak = firstTry ? t.streak + 1 : 0;
    const bonus = firstTry ? comboBonus(streak) : 0;
    const base = correct ? Math.round(XP_CORRECT * (firstTry ? 1 : 0.5)) : 0;
    if (!correct) streak = 0;
    game.answer({ locId: id, correct, firstTry, xp: base + bonus, streak });
    const next: Tally = {
      firstTry: t.firstTry + (firstTry ? 1 : 0),
      answered: t.answered + (again ? 0 : 1),
      xp: t.xp + base + bonus,
      streak,
      best: Math.max(t.best, streak),
      missed: !correct && !t.missed.includes(id) ? [...t.missed, id] : t.missed,
      wrong: !correct && !t.wrong.includes(id) ? [...t.wrong, id] : t.wrong,
    };
    tallyRef.current = next;
    setTally(next);
    setDone((n) => n + 1);
  };

  const finish = () => {
    const t = tallyRef.current;
    const stars = starsForRound(t.firstTry, totalBase);
    game.finishRound({ mission: 4, xp: t.xp, correct: t.firstTry, total: totalBase, stars });
    setSummary({
      title: stars === 3 ? 'Drie sterren!' : 'Ronde klaar!',
      stars, correct: t.firstTry, total: totalBase, xp: t.xp, bestStreak: t.best, wrongIds: t.wrong, startedAt: startedAt.current,
    });
  };

  const nextStage = () => {
    const t = tallyRef.current;
    if (stage.kind === 'map') setStage({ kind: 'num', ids: p.b });
    else if (stage.kind === 'num' && t.missed.length) setStage({ kind: 'again', ids: shuffle(t.missed).slice(0, SET_SIZE) });
    else finish();
  };

  const back = () => nav.back('hub');
  if (summary) {
    return (
      <>
        <MissionHeader title="Slepen en koppelen" onBack={back} />
        <Results s={summary} onAgain={restart} onHub={() => nav.go('hub', true)} onTrain={() => nav.go('training', true)} />
      </>
    );
  }

  const sub = stage.kind === 'map' ? 'Deel 1: namen naar de kaart' : stage.kind === 'num' ? 'Deel 2: nummers bij namen' : 'Herhaling van je foutjes';
  const total = totalBase + (stage.kind === 'again' ? stage.ids.length : 0);
  return (
    <>
      <MissionHeader title="Slepen en koppelen" sub={sub} onBack={back} progress={{ done, total }} xp={tally.xp} streak={tally.streak} />
      {stage.kind === 'num' ? (
        <NumberStage key={`${run}-num`} ids={stage.ids} onItem={onItem} onDone={nextStage} />
      ) : (
        <MapStage key={`${run}-${stage.kind}-${stage.ids.join()}`} ids={stage.ids} hard={p.hard} again={stage.kind === 'again'} onItem={onItem} onDone={nextStage} />
      )}
    </>
  );
}

function StageDone({ onDone, label }: { onDone: () => void; label: string }) {
  return (
    <PanelBox className="!bg-[#d9f7e8]">
      <div className="flex items-center gap-3">
        <Mascot mood="cheer" size={72} className="animate-float shrink-0" />
        <div>
          <p className="font-display text-2xl leading-tight font-bold">Alles gekoppeld!</p>
          <p className="font-bold text-night/75">Goed gedaan, ontdekker.</p>
        </div>
      </div>
      <button type="button" autoFocus className="btn btn-jade btn-big mt-3 w-full" onClick={onDone}>
        {label} <ArrowRight size={24} strokeWidth={3} aria-hidden="true" />
      </button>
    </PanelBox>
  );
}

/** Sleep namen naar de goede plek op de kaart. */
function MapStage({ ids, hard, again, onItem, onDone }: { ids: string[]; hard: 0 | 1 | 2; again: boolean; onItem: (id: string, correct: boolean, misses: number) => void; onDone: () => void }) {
  const mapRef = useRef<MapHandle>(null);
  const [order] = useState(() => shuffle(ids));
  const [placed, setPlaced] = useState<string[]>([]);
  const [misses, setMisses] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [wrongChip, setWrongChip] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [lastMissed, setLastMissed] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<string | null>(null);

  const finished = placed.length === ids.length;

  const place = (chip: string, hit: string | null | undefined) => {
    if (hit === undefined || placed.includes(chip)) return;
    const m = misses[chip] ?? 0;
    if (hit === chip) {
      sfx.drop();
      sfx.correct();
      setPlaced((l) => [...l, chip]);
      setSelected(null);
      setMsg(null);
      onItem(chip, true, m);
      return;
    }
    sfx.wrong();
    buzz(60);
    const nm = m + 1;
    setMisses((x) => ({ ...x, [chip]: nm }));
    setWrongChip(chip);
    setLastMissed(chip);
    window.setTimeout(() => setWrongChip(null), 500);
    setSelected(null);
    const name = LOC_BY_ID[chip].name;
    if (nm >= MAX_MISSES) {
      setRevealed(chip);
      setPlaced((l) => [...l, chip]);
      setMsg(`${name} ligt hier. Die komt straks terug!`);
      onItem(chip, false, nm);
      window.setTimeout(() => setRevealed(null), 2200);
    } else setMsg(hit ? `Dat is ${LOC_BY_ID[hit].name}, niet ${name}. Probeer opnieuw!` : `Daar ligt ${name} niet. Probeer opnieuw!`);
  };

  const { drag, start } = useDrag({
    onMove: (_i, x, y) => setHover(mapRef.current?.hitAtClient(x, y) ?? null),
    onDrop: (id, x, y) => place(id, mapRef.current?.hitAtClient(x, y)),
    onTap: (id) => setSelected((s) => (s === id ? null : id)),
    onEnd: () => setHover(null),
  });

  const hintId = lastMissed && (misses[lastMissed] ?? 0) >= 2 && !placed.includes(lastMissed) ? lastMissed : null;
  const highlight = revealed ? { ids: [revealed], tone: 'ask' as const } : hover ? { ids: [hover], tone: 'info' as const } : null;
  const symbols = hard === 0 || again ? 'symbols' : 'none';

  return (
    <Stage
      map={
        <MapView
          ref={mapRef}
          className={mapFrame}
          markers={symbols}
          named={placed}
          highlight={highlight}
          hint={hintId ? LOC_BY_ID[hintId].anchor : null}
          focusId={revealed}
          onTap={(id) => selected && place(selected, id)}
        />
      }
      panel={
        finished ? (
          <StageDone onDone={onDone} label="Verder" />
        ) : (
          <PanelBox>
            <p className="font-display text-xl leading-tight font-bold">Sleep elke naam naar de goede plek.</p>
            <p className="min-h-6 text-sm font-bold text-night/75">{msg ?? 'Of tik op een naam en dan op de kaart.'}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2.5">
              {order.map((id) => (
                <Chip
                  key={id}
                  label={LOC_BY_ID[id].name}
                  selected={selected === id}
                  disabled={placed.includes(id)}
                  state={drag?.id === id ? 'dragging' : wrongChip === id ? 'wrong' : 'idle'}
                  onPointerDown={(e) => start(id, LOC_BY_ID[id].name, e)}
                >
                  {placed.includes(id) ? (
                    <span className="inline-flex items-center gap-1"><Check size={18} strokeWidth={3.4} aria-hidden="true" />{LOC_BY_ID[id].name}</span>
                  ) : undefined}
                </Chip>
              ))}
            </div>
            {selected && <div className="mt-2 flex justify-center"><KindChip loc={LOC_BY_ID[selected]} /></div>}
            <DragGhost drag={drag} />
          </PanelBox>
        )
      }
    />
  );
}

/** Koppel nummers aan de namen op het werkblad. */
function NumberStage({ ids, onItem, onDone }: { ids: string[]; onItem: (id: string, correct: boolean, misses: number) => void; onDone: () => void }) {
  const [names] = useState(() => shuffle(ids));
  const [chips] = useState(() => shuffle(ids));
  const [placed, setPlaced] = useState<string[]>([]);
  const [misses, setMisses] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [wrongChip, setWrongChip] = useState<string | null>(null);
  const [wrongSlot, setWrongSlot] = useState<string | null>(null);
  const [hoverSlot, setHoverSlot] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const finished = placed.length === ids.length;

  const place = (chip: string, slot: string | null) => {
    if (!slot || placed.includes(chip)) return;
    const m = misses[chip] ?? 0;
    if (slot === chip) {
      sfx.drop();
      sfx.correct();
      setPlaced((l) => [...l, chip]);
      setSelected(null);
      setMsg(null);
      onItem(chip, true, m);
      return;
    }
    sfx.wrong();
    buzz(60);
    const nm = m + 1;
    setMisses((x) => ({ ...x, [chip]: nm }));
    setWrongChip(chip);
    setWrongSlot(slot);
    setSelected(null);
    window.setTimeout(() => {
      setWrongChip(null);
      setWrongSlot(null);
    }, 500);
    if (nm >= MAX_MISSES) {
      setPlaced((l) => [...l, chip]);
      setMsg(`Nummer ${LOC_BY_ID[chip].nr} is ${LOC_BY_ID[chip].name}. Die komt straks terug!`);
      onItem(chip, false, nm);
    } else setMsg(`Nummer ${LOC_BY_ID[chip].nr} hoort niet bij ${LOC_BY_ID[slot].name}. Probeer opnieuw!`);
  };

  const slotAt = (x: number, y: number) => (document.elementFromPoint(x, y)?.closest('[data-slot]') as HTMLElement | null)?.dataset.slot ?? null;
  const { drag, start } = useDrag({
    onMove: (_i, x, y) => setHoverSlot(slotAt(x, y)),
    onDrop: (id, x, y) => place(id, slotAt(x, y)),
    onTap: (id) => setSelected((s) => (s === id ? null : id)),
    onEnd: () => setHoverSlot(null),
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-xl lg:p-3">
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-2">
        <ul className="grid gap-2.5">
          {names.map((id) => {
            const ok = placed.includes(id);
            const hot = hoverSlot === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  data-slot={id}
                  onClick={() => selected && place(selected, id)}
                  className={`card flex min-h-16 w-full items-center gap-3 border-[3px] p-2 pr-4 text-left transition-colors ${
                    ok ? 'border-jade bg-[#d9f7e8]' : hot ? 'border-sun bg-[#fff1c2]' : selected ? 'border-sky' : 'border-transparent'
                  } ${wrongSlot === id ? 'animate-shake !bg-[#ffd3c7]' : ''}`}
                  aria-label={`${LOC_BY_ID[id].name}${ok ? `, nummer ${LOC_BY_ID[id].nr}` : ', nog leeg'}`}
                >
                  <span className={`font-display grid h-12 w-12 shrink-0 place-items-center rounded-full border-[3px] border-dashed text-2xl font-bold ${ok ? 'border-solid border-jade-edge bg-jade text-night' : 'border-night/40 text-night/30'}`}>
                    {ok ? LOC_BY_ID[id].nr : '?'}
                  </span>
                  <span className="font-display text-xl leading-tight font-bold">{LOC_BY_ID[id].name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="shrink-0">
      {finished ? (
        <StageDone onDone={onDone} label="Verder" />
      ) : (
        <PanelBox>
          <p className="font-display text-xl leading-tight font-bold">Sleep elk nummer naar de goede naam.</p>
          <p className="min-h-6 text-sm font-bold text-night/75">{msg ?? 'Of tik op een nummer en dan op een naam.'}</p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {chips.map((id) => (
              <Chip
                key={id}
                label={String(LOC_BY_ID[id].nr)}
                selected={selected === id}
                disabled={placed.includes(id)}
                state={drag?.id === id ? 'dragging' : wrongChip === id ? 'wrong' : 'idle'}
                onPointerDown={(e) => start(id, String(LOC_BY_ID[id].nr), e)}
              />
            ))}
          </div>
          <DragGhost drag={drag} />
        </PanelBox>
      )}
      </div>
    </div>
  );
}
