import { useEffect, useRef, useState } from 'react';
import { Check, Lightbulb } from 'lucide-react';
import { Chip, DragGhost, useDrag } from '../components/drag';
import { KindIcon } from '../components/MapSymbols';
import { MapView, type MapHandle } from '../components/MapView';
import { FeedbackPanel, KindChip, mapFrame, PanelBox, Stage } from '../components/Stage';
import type { LocationItem } from '../data/types';
import { KIND_LABEL, LOCATIONS, LOC_BY_ID } from '../data/worksheet.groningen';
import { buzz, sfx } from '../lib/sound';
import { checkTyped, maskName } from '../lib/normalize';
import type { Q } from '../lib/questions';
import type { Award } from '../lib/round';

export interface Resolved {
  correct: boolean;
  firstTry: boolean;
}
export interface ResultInfo extends Resolved {
  award: Award;
}
export interface ViewProps {
  q: Q;
  loc: LocationItem;
  result: ResultInfo | null;
  onResolve(r: Resolved): void;
  onNext(): void;
  index: number;
  last: boolean;
}

const MAX_MAP_MISSES = 3;
const MAX_OPTION_MISSES = 2;

function useShortViewport(limit = 540) {
  const [short, setShort] = useState(() => (window.visualViewport?.height ?? window.innerHeight) < limit);
  useEffect(() => {
    const vv = window.visualViewport;
    const on = () => setShort((window.visualViewport?.height ?? window.innerHeight) < limit);
    vv?.addEventListener('resize', on);
    window.addEventListener('resize', on);
    return () => {
      vv?.removeEventListener('resize', on);
      window.removeEventListener('resize', on);
    };
  }, [limit]);
  return short;
}

function Feedback({ p, kind }: { p: ViewProps; kind: 'find' | 'write' | 'other' }) {
  const r = p.result!;
  return <FeedbackPanel correct={r.correct} firstTry={r.firstTry} award={r.award} loc={p.loc} index={p.index} kind={kind} isRetry={p.q.isRetry} last={p.last} onNext={p.onNext} />;
}

function Prompt({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <>
      <p className="font-display text-[1.65rem] leading-tight font-bold">{children}</p>
      {sub && <p className="mt-1 min-h-6 text-base font-bold text-night/75">{sub}</p>}
    </>
  );
}

/** Tik de gevraagde plek aan op de kaart. */
export function FindView(p: ViewProps) {
  const { q, loc, result } = p;
  const [misses, setMisses] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const done = result !== null;
  const showHint = !done && (hinted || misses >= q.payload.hintAfter);

  const onTap = (id: string | null) => {
    if (done) return;
    if (id === loc.id) {
      sfx.correct();
      p.onResolve({ correct: true, firstTry: misses === 0 && !hinted });
      return;
    }
    sfx.wrong();
    buzz(60);
    setShake((n) => n + 1);
    const m = misses + 1;
    setMisses(m);
    setFlash(id);
    window.setTimeout(() => setFlash(null), 900);
    setMsg(id ? `Dat is ${LOC_BY_ID[id].name}. Zoek ${loc.name} nog eens!` : `Daar ligt geen van de plekken. Zoek ${loc.name} nog eens!`);
    if (m >= MAX_MAP_MISSES) p.onResolve({ correct: false, firstTry: false });
  };

  const markers = done && q.payload.markers === 'none' ? 'target' : q.payload.markers;
  const highlight = done ? { ids: [loc.id], tone: result.correct ? ('good' as const) : ('ask' as const) } : flash ? { ids: [flash], tone: 'bad' as const } : null;

  return (
    <Stage
      map={<MapView className={mapFrame} markers={markers} highlight={highlight} hint={showHint ? loc.anchor : null} onTap={onTap} focusId={done ? loc.id : null} />}
      panel={
        done ? (
          <Feedback p={p} kind="find" />
        ) : (
          <PanelBox>
            <div key={shake} className={shake ? 'animate-shake' : ''}>
              <KindChip loc={loc} />
              <div className="mt-1.5">
                <Prompt sub={msg ?? 'Tik op de juiste plek. Je mag in- en uitzoomen.'}>
                  Kun jij <span className="rounded-lg bg-sun px-1.5">{loc.name}</span> vinden?
                </Prompt>
              </div>
            </div>
            {!showHint && (
              <button type="button" onClick={() => setHinted(true)} className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-night/10 px-4 font-extrabold">
                <Lightbulb size={18} strokeWidth={2.8} aria-hidden="true" /> Hint (halve punten)
              </button>
            )}
          </PanelBox>
        )
      }
    />
  );
}

/** Typ de naam die bij het nummer (of de gemarkeerde plek) hoort. */
export function WriteView(p: ViewProps) {
  const { q, loc, result } = p;
  const [text, setText] = useState('');
  const [subs, setSubs] = useState(0);
  const [wrongs, setWrongs] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [mask, setMask] = useState(q.payload.autoMask);
  const [shake, setShake] = useState(0);
  const short = useShortViewport();
  const done = result !== null;
  const numbered = q.payload.markers === 'full';
  const hasTipped = mask && !q.payload.autoMask;

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (done || !text.trim()) return;
    const r = checkTyped(text, loc, LOCATIONS);
    if (r.status === 'correct') {
      sfx.correct();
      p.onResolve({ correct: true, firstTry: subs === 0 && !hasTipped });
      return;
    }
    sfx.wrong();
    buzz(60);
    setShake((n) => n + 1);
    const s = subs + 1;
    setSubs(s);
    let w = wrongs;
    if (r.status === 'near') setMsg(r.message);
    else {
      w += 1;
      setWrongs(w);
      setMsg(r.status === 'mixup' ? r.message : 'Dat is niet goed. Probeer het nog eens!');
    }
    if (w >= 2 || s >= 4) p.onResolve({ correct: false, firstTry: false });
  };

  const highlight = done ? { ids: [loc.id], tone: result.correct ? ('good' as const) : ('ask' as const) } : { ids: [loc.id], tone: 'ask' as const };

  return (
    <Stage
      map={<MapView className={mapFrame} markers={q.payload.markers} highlight={highlight} focusId={short ? loc.id : null} />}
      panel={
        done ? (
          <Feedback p={p} kind="write" />
        ) : (
          <PanelBox>
            <form onSubmit={submit} noValidate>
              <div className="flex items-center gap-2">
                <KindChip loc={loc} />
              </div>
              <div key={shake} className={`mt-1.5 ${shake ? 'animate-shake' : ''}`}>
                <Prompt sub={msg ?? 'Schrijf de naam op.'}>
                  {numbered ? (
                    <>
                      Hoe heet nummer <span className="rounded-lg bg-sun px-2">{loc.nr}</span>?
                    </>
                  ) : (
                    'Hoe heet de gemarkeerde plek?'
                  )}
                </Prompt>
              </div>
              {mask && <p className="mt-1 font-mono text-lg font-bold tracking-widest" aria-label="Tip">{maskName(loc.name)}</p>}
              <div className="mt-2 flex gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  type="text"
                  inputMode="text"
                  enterKeyHint="done"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  autoFocus
                  maxLength={40}
                  aria-label={numbered ? `Naam bij nummer ${loc.nr}` : 'Naam van de gemarkeerde plek'}
                  placeholder="Typ hier je antwoord"
                  className="min-h-14 w-full min-w-0 rounded-2xl border-[3px] border-night bg-white px-4 text-xl font-extrabold text-night outline-none placeholder:font-semibold placeholder:text-night/40 focus-visible:border-sky focus-visible:shadow-none"
                />
                <button type="submit" className="btn btn-jade shrink-0 !px-5" disabled={!text.trim()}>
                  <Check size={26} strokeWidth={3.4} aria-hidden="true" />
                  <span className="sr-only sm:not-sr-only">Check</span>
                </button>
              </div>
              {!mask && (
                <button type="button" onClick={() => setMask(true)} className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-night/10 px-4 font-extrabold">
                  <Lightbulb size={18} strokeWidth={2.8} aria-hidden="true" /> Tip (halve punten)
                </button>
              )}
              {hasTipped && <span className="sr-only">Tip gebruikt</span>}
            </form>
          </PanelBox>
        )
      }
    />
  );
}

interface Option {
  key: string;
  label: string;
  kind?: LocationItem['kind'];
}

/** Meerkeuze met vier grote knoppen. */
function OptionsView({ p, prompt, options, correctKey, markers, mapHighlight, grid = 'grid-cols-2' }: {
  p: ViewProps;
  prompt: React.ReactNode;
  options: Option[];
  correctKey: string;
  markers: Q['payload']['markers'];
  mapHighlight: boolean;
  grid?: string;
}) {
  const { loc, result } = p;
  const [wrong, setWrong] = useState<string[]>([]);
  const [shake, setShake] = useState(0);
  const done = result !== null;

  const pick = (o: Option) => {
    if (done || wrong.includes(o.key)) return;
    if (o.key === correctKey) {
      sfx.correct();
      p.onResolve({ correct: true, firstTry: wrong.length === 0 });
      return;
    }
    sfx.wrong();
    buzz(60);
    const w = [...wrong, o.key];
    setWrong(w);
    setShake((n) => n + 1);
    if (w.length >= MAX_OPTION_MISSES) p.onResolve({ correct: false, firstTry: false });
  };

  const highlight = mapHighlight ? { ids: [loc.id], tone: done ? (result.correct ? ('good' as const) : ('ask' as const)) : ('ask' as const) } : null;

  return (
    <Stage
      map={<MapView className={mapFrame} markers={markers} highlight={highlight} focusId={null} />}
      panel={
        done ? (
          <Feedback p={p} kind="other" />
        ) : (
          <PanelBox>
            <div key={shake} className={shake ? 'animate-shake' : ''}>
              <Prompt sub={wrong.length ? 'Nog niet goed. Probeer het nog een keer!' : undefined}>{prompt}</Prompt>
            </div>
            <div className={`mt-3 grid gap-2.5 ${grid}`}>
              {options.map((o) => {
                const bad = wrong.includes(o.key);
                return (
                  <button
                    key={o.key}
                    type="button"
                    disabled={bad}
                    onClick={() => pick(o)}
                    className={`font-display flex min-h-16 items-center justify-center gap-2 rounded-2xl border-[3px] px-3 py-2 text-center text-lg leading-tight font-bold shadow-[0_4px_0_rgba(0,0,0,0.2)] active:translate-y-1 active:shadow-none ${
                      bad ? 'border-coral-edge bg-[#ffd3c7] text-night/50 line-through' : 'border-night bg-white text-night'
                    }`}
                  >
                    {o.kind && <KindIcon kind={o.kind} size={26} />}
                    {o.label}
                  </button>
                );
              })}
            </div>
          </PanelBox>
        )
      }
    />
  );
}

export function ChoiceView(p: ViewProps) {
  const options = (p.q.payload.options ?? []).map((id) => ({ key: id, label: LOC_BY_ID[id].name }));
  return <OptionsView p={p} prompt="Hoe heet de gemarkeerde plek?" options={options} correctKey={p.loc.id} markers="target" mapHighlight />;
}

export function CategoryView(p: ViewProps) {
  const options = (p.q.payload.options ?? []).map((k) => ({ key: k, label: KIND_LABEL[k as LocationItem['kind']], kind: k as LocationItem['kind'] }));
  return (
    <OptionsView
      p={p}
      prompt={
        <>
          Wat is <span className="rounded-lg bg-sun px-1.5">{p.loc.name}</span>?
        </>
      }
      options={options}
      correctKey={p.loc.kind}
      markers="target"
      mapHighlight
    />
  );
}

export function NumberView(p: ViewProps) {
  const options = (p.q.payload.options ?? []).map((n) => ({ key: n, label: n }));
  return (
    <OptionsView
      p={p}
      prompt={
        <>
          Welk nummer hoort bij <span className="rounded-lg bg-sun px-1.5">{p.loc.name}</span>?
        </>
      }
      options={options}
      correctKey={String(p.loc.nr)}
      markers="full"
      mapHighlight={false}
      grid="grid-cols-4"
    />
  );
}

/** Sleep één naam naar de juiste plek op de kaart. */
export function DragOneView(p: ViewProps) {
  const { loc, result } = p;
  const mapRef = useRef<MapHandle>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [selected, setSelected] = useState(false);
  const [misses, setMisses] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const done = result !== null;

  const judge = (id: string | null | undefined) => {
    if (done || id === undefined) return;
    if (id === loc.id) {
      sfx.drop();
      sfx.correct();
      p.onResolve({ correct: true, firstTry: misses === 0 });
      return;
    }
    sfx.wrong();
    buzz(60);
    setShake((n) => n + 1);
    const m = misses + 1;
    setMisses(m);
    setSelected(false);
    setMsg(id ? `Dat is ${LOC_BY_ID[id].name}. Probeer het nog eens!` : 'Daar ligt geen van de plekken. Probeer het nog eens!');
    if (m >= MAX_MAP_MISSES) p.onResolve({ correct: false, firstTry: false });
  };

  const { drag, start } = useDrag({
    onMove: (_id, x, y) => setHover(mapRef.current?.hitAtClient(x, y) ?? null),
    onDrop: (_id, x, y) => judge(mapRef.current?.hitAtClient(x, y)),
    onTap: () => setSelected((s) => !s),
    onEnd: () => setHover(null),
  });

  const highlight = done ? { ids: [loc.id], tone: result.correct ? ('good' as const) : ('ask' as const) } : hover ? { ids: [hover], tone: 'info' as const } : null;

  return (
    <Stage
      map={
        <MapView
          ref={mapRef}
          className={mapFrame}
          markers={done ? 'target' : 'none'}
          named={done ? [loc.id] : undefined}
          highlight={highlight}
          hint={!done && misses >= 2 ? loc.anchor : null}
          focusId={done ? loc.id : null}
          onTap={(id) => selected && judge(id)}
        />
      }
      panel={
        done ? (
          <Feedback p={p} kind="other" />
        ) : (
          <PanelBox>
            <div key={shake} className={shake ? 'animate-shake' : ''}>
              <KindChip loc={loc} />
              <div className="mt-1.5">
                <Prompt sub={msg ?? 'Sleep de naam naar de goede plek op de kaart. Of tik op de naam en dan op de kaart.'}>Waar ligt dit?</Prompt>
              </div>
            </div>
            <div className="mt-3 flex justify-center">
              <Chip label={loc.name} selected={selected} state={drag ? 'dragging' : 'idle'} onPointerDown={(e) => start(loc.id, loc.name, e)} />
            </div>
            <DragGhost drag={drag} />
          </PanelBox>
        )
      }
    />
  );
}
