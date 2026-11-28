import { useState } from 'react';
import { ArrowRight, Info, Sparkles } from 'lucide-react';
import { KindIcon } from '../components/MapSymbols';
import { Mascot } from '../components/Mascot';
import { MapView } from '../components/MapView';
import { KindChip, mapFrame, MissionHeader, PanelBox, Stage } from '../components/Stage';
import { Confetti, Modal, Stars } from '../components/ui';
import { CONFUSIONS, LOCATIONS, LOC_BY_ID, LOC_BY_NR } from '../data/worksheet.groningen';
import { sfx } from '../lib/sound';
import { useGame } from '../state/GameContext';
import { useNav } from '../state/nav';

/** Missie 1: tik op de kaart en leer alle 15 plekken kennen. */
export function Discover() {
  const { save, discover } = useGame();
  const nav = useNav();
  const [selected, setSelected] = useState<string | null>(null);
  const [fresh, setFresh] = useState(false);
  const [tip, setTip] = useState(false);
  const found = save.discovered;
  const all = found.length >= LOCATIONS.length;
  const loc = selected ? LOC_BY_ID[selected] : null;

  const pick = (id: string | null) => {
    if (!id) return;
    const isNew = discover(id);
    setFresh(isNew);
    setSelected(id);
    if (isNew) sfx.discover();
    else sfx.pick();
  };

  const next = () => {
    const rest = LOCATIONS.filter((l) => !found.includes(l.id) && l.id !== selected).sort((a, b) => a.nr - b.nr);
    if (rest[0]) pick(rest[0].id);
  };

  return (
    <>
      <MissionHeader title="Ontdek Groningen" sub={`${found.length} van ${LOCATIONS.length} plekken ontdekt`} onBack={() => nav.back('hub')} progress={{ done: found.length, total: LOCATIONS.length }} />
      {all && fresh && <Confetti count={80} />}
      <Stage
        map={
          <MapView
            className={mapFrame}
            markers="full"
            checked={found}
            highlight={selected ? { ids: [selected], tone: 'ask' } : null}
            focusId={selected}
            onTap={(id) => pick(id)}
            ariaLabel="Kaart van Groningen. Tik op een nummer om die plek te ontdekken."
          />
        }
        panel={
          <PanelBox className="min-h-[19rem] max-h-[48dvh] overflow-y-auto lg:max-h-none">
            {loc ? (
              <div key={loc.id} className="animate-rise">
                <div className="flex items-start gap-3">
                  <span className="font-display grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-night text-3xl font-bold text-white">{loc.nr}</span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-2xl leading-tight font-bold">{loc.name}</h2>
                    <KindChip loc={loc} />
                  </div>
                  {fresh && (
                    <span className="animate-pop inline-flex shrink-0 items-center gap-1 rounded-full bg-sun px-2.5 py-1 text-sm font-extrabold">
                      <Sparkles size={16} strokeWidth={3} aria-hidden="true" /> +50 XP
                    </span>
                  )}
                </div>
                <p className="mt-2 text-base font-extrabold">{loc.where}</p>
                <p className="text-base font-bold text-night/80">{loc.fact}</p>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Mascot mood="think" size={72} className="shrink-0" />
                <p className="font-display text-xl leading-tight font-bold">Tik op een nummer op de kaart en ontdek die plek!</p>
              </div>
            )}

            {all && (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#d9f7e8] p-3">
                <Stars value={3} size={34} pop />
                <p className="font-display leading-tight font-bold">Alle plekken ontdekt! Ga nu oefenen in Missie 2.</p>
              </div>
            )}

            <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Alle plekken">
              {LOCATIONS.map((l) => {
                const seen = found.includes(l.id);
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => pick(l.id)}
                    aria-label={seen ? `${l.nr}, ${l.name}, ontdekt` : `Plek ${l.nr}`}
                    aria-pressed={selected === l.id}
                    className={`font-display grid h-11 min-w-11 shrink-0 place-items-center rounded-xl border-2 text-lg font-bold ${
                      selected === l.id ? 'border-night bg-sun' : seen ? 'border-jade-edge bg-[#bff0d8]' : 'border-night/30 bg-white'
                    }`}
                  >
                    {l.nr}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => setTip(true)} className="btn btn-light !min-h-12 shrink-0 !px-4 !text-base" aria-label="Let op: dit lijkt op elkaar">
                <Info size={22} strokeWidth={3} aria-hidden="true" />
                <span className="hidden min-[400px]:inline">Let op!</span>
              </button>
              {all ? (
                <button type="button" onClick={() => nav.go('m2')} className="btn btn-jade !min-h-12 flex-1 !text-lg">
                  Naar Missie 2 <ArrowRight size={22} strokeWidth={3} aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={next} className="btn btn-jade !min-h-12 flex-1 !text-lg">
                  Volgende ontdekking <ArrowRight size={22} strokeWidth={3} aria-hidden="true" />
                </button>
              )}
            </div>
          </PanelBox>
        }
      />
      {tip && (
        <Modal title="Let op: dit lijkt op elkaar!" onClose={() => setTip(false)}>
          <div className="flex flex-col gap-4">
            {CONFUSIONS.map((c) => (
              <section key={c.title}>
                <h3 className="font-display mb-1 text-lg font-bold">{c.title}</h3>
                <ul className="flex flex-col gap-1.5">
                  {c.items.map((i) => (
                    <li key={i.nr} className="flex items-center gap-3 text-base font-bold">
                      <KindIcon kind={LOC_BY_NR[i.nr].kind} size={30} />
                      <span>
                        <strong>{i.nr}. {LOC_BY_NR[i.nr].name}</strong>
                        <br />
                        <span className="text-night/80">{i.text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
