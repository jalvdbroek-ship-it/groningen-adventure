import type { LocationKind } from '../data/types';
import { ALL_IDS, LOC_BY_ID, LOCATIONS } from '../data/worksheet.groningen';
import { difficultyFor, overallMastery, pickWeighted, type LocStat } from './mastery';
import { shuffle, weightedSample, type Rng } from './rng';
import type { RoundQuestion } from './round';

export type QKind = 'find' | 'write' | 'choice' | 'category' | 'number' | 'drag';
/** full = symbool + nummer, symbols = alleen symbolen, none = lege kaart, target = alleen de gevraagde plek. */
export type MarkerMode = 'full' | 'symbols' | 'none' | 'target';

export interface QPayload {
  kind: QKind;
  markers: MarkerMode;
  /** Hoeveel foute pogingen voordat een hulpring op de kaart verschijnt (find). */
  hintAfter: number;
  /** Eerste letter automatisch laten zien (write). */
  autoMask: boolean;
  /** Antwoordopties: plek-id's, soorten of nummers (als tekst). */
  options?: string[];
}

export type Q = RoundQuestion<QPayload>;

const mk = (locId: string, payload: QPayload, i: number): Q => ({ key: `${payload.kind}-${locId}-${i}`, locId, payload, isRetry: false });

export const ROUND_SIZE = 10;

export function pickIds(stats: Record<string, LocStat>, n: number, rng: Rng, pool: readonly string[] = ALL_IDS): string[] {
  return weightedSample(pool, pickWeighted(stats), Math.min(n, pool.length), rng);
}

/** Missie 2: tik de plek aan. Hoe beter het kind, hoe minder hulp op de kaart. */
export function buildFindRound(stats: Record<string, LocStat>, rng: Rng, pool?: readonly string[], n = ROUND_SIZE): Q[] {
  const d = difficultyFor(overallMastery(stats, ALL_IDS));
  const markers: MarkerMode = d === 2 ? 'none' : 'symbols';
  return pickIds(stats, n, rng, pool).map((id, i) =>
    mk(id, { kind: 'find', markers, hintAfter: d === 0 ? 1 : d === 1 ? 2 : 2, autoMask: false }, i),
  );
}

/** Missie 3: typ de naam bij het nummer. */
export function buildWriteRound(stats: Record<string, LocStat>, rng: Rng, pool?: readonly string[], n = ROUND_SIZE): Q[] {
  const d = difficultyFor(overallMastery(stats, ALL_IDS));
  return pickIds(stats, n, rng, pool).map((id, i) => mk(id, { kind: 'write', markers: 'full', hintAfter: 99, autoMask: d === 0 }, i));
}

const KIND_OPTIONS: Record<LocationKind, LocationKind[]> = {
  plaats: ['plaats', 'hoofdstad', 'eiland', 'zee'],
  hoofdstad: ['hoofdstad', 'provincie', 'plaats', 'gebied'],
  provincie: ['provincie', 'hoofdstad', 'gebied', 'plaats'],
  zee: ['zee', 'eiland', 'gebied', 'plaats'],
  eiland: ['eiland', 'plaats', 'zee', 'gebied'],
  gebied: ['gebied', 'provincie', 'eiland', 'zee'],
};

/** Vier namen: het goede antwoord plus plekken die er vaak mee verward worden. */
export function choiceOptions(locId: string, rng: Rng): string[] {
  const loc = LOC_BY_ID[locId];
  const picks = new Set<string>([locId]);
  for (const id of shuffle(loc.similar, rng)) if (picks.size < 4) picks.add(id);
  for (const id of shuffle(
    LOCATIONS.filter((l) => l.kind === loc.kind).map((l) => l.id),
    rng,
  ))
    if (picks.size < 4) picks.add(id);
  for (const id of shuffle(ALL_IDS, rng)) if (picks.size < 4) picks.add(id);
  return shuffle([...picks], rng);
}

export function categoryOptions(locId: string, rng: Rng): string[] {
  return shuffle(KIND_OPTIONS[LOC_BY_ID[locId].kind], rng);
}

export function numberOptions(locId: string, rng: Rng): string[] {
  const loc = LOC_BY_ID[locId];
  const picks = new Set<number>([loc.nr]);
  for (const id of shuffle(loc.similar, rng)) if (picks.size < 4) picks.add(LOC_BY_ID[id].nr);
  for (const id of shuffle(ALL_IDS, rng)) if (picks.size < 4) picks.add(LOC_BY_ID[id].nr);
  return shuffle([...picks], rng).map(String);
}

export const CHALLENGE_PARTS = [
  { title: 'Herken', kinds: ['category', 'choice'] as QKind[] },
  { title: 'Koppel', kinds: ['number', 'drag'] as QKind[] },
  { title: 'Vind en schrijf', kinds: ['find', 'write'] as QKind[] },
] as const;

/** Verdeling van de 15 vragen: elke plek komt precies één keer voor. */
const CHALLENGE_PLAN: QKind[] = [
  'category', 'category', 'choice', 'choice', 'choice',
  'number', 'number', 'drag', 'drag',
  'find', 'find', 'find', 'write', 'write', 'write',
];

export function challengePartOf(kind: QKind): number {
  return CHALLENGE_PARTS.findIndex((p) => p.kinds.includes(kind));
}

/** Missie 5: alle 15 plekken, steeds iets moeilijker. Moeilijke plekken (nog niet beheerst) krijgen een makkelijker vraagtype vooraf. */
export function buildChallenge(stats: Record<string, LocStat>, rng: Rng): Q[] {
  const ids = shuffle(ALL_IDS, rng);
  const plan = CHALLENGE_PLAN.slice();
  const out: Q[] = [];
  const weakFirst = ids.slice().sort((a, b) => (stats[a]?.mastery ?? 0) - (stats[b]?.mastery ?? 0));
  // zwakste plekken krijgen de makkelijkste vragen, sterkste plekken de schrijfvragen
  weakFirst.forEach((id, i) => {
    const kind = plan[i];
    const base: QPayload = { kind, markers: 'target', hintAfter: 2, autoMask: false };
    let payload = base;
    if (kind === 'choice') payload = { ...base, options: choiceOptions(id, rng) };
    else if (kind === 'category') payload = { ...base, options: categoryOptions(id, rng) };
    else if (kind === 'number') payload = { ...base, markers: 'full', options: numberOptions(id, rng) };
    else if (kind === 'drag') payload = { ...base, markers: 'none' };
    else if (kind === 'find') payload = { ...base, markers: 'none' };
    else if (kind === 'write') payload = { ...base, markers: 'target' };
    out.push(mk(id, payload, i));
  });
  const order = CHALLENGE_PARTS.flatMap((_, part) => shuffle(out.filter((q) => challengePartOf(q.payload.kind) === part), rng));
  return order;
}

/** Extra oefenen: de zwakste plekken, afwisselend zoeken, schrijven en kiezen. */
export function buildTraining(stats: Record<string, LocStat>, rng: Rng, weak: readonly string[]): Q[] {
  const ids = [...weak];
  for (const id of shuffle(ALL_IDS, rng)) if (ids.length < 6 && !ids.includes(id)) ids.push(id);
  const kinds: QKind[] = ['choice', 'find', 'write'];
  return ids.slice(0, 9).map((id, i) => {
    const kind = kinds[i % kinds.length];
    const d = difficultyFor(overallMastery(stats, ALL_IDS));
    const base: QPayload = { kind, markers: 'symbols', hintAfter: 1, autoMask: d === 0 };
    if (kind === 'choice') return mk(id, { ...base, markers: 'target', options: choiceOptions(id, rng) }, i);
    if (kind === 'write') return mk(id, { ...base, markers: 'full' }, i);
    return mk(id, base, i);
  });
}
