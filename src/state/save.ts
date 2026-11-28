import type { MissionId } from '../data/missions';
import { LEVELS } from '../data/levels';
import { ALL_IDS } from '../data/worksheet.groningen';
import { newStat, type LocStat } from '../lib/mastery';

export interface MissionRecord {
  stars: 0 | 1 | 2 | 3;
  bestScore: number;
  /** 0 t/m 100: beste percentage direct goed. */
  bestAccuracy: number;
  plays: number;
}

export interface RoundSummary {
  mission: MissionId;
  at: number;
  xp: number;
  accuracy: number;
  stars: number;
  correct: number;
  total: number;
}

export interface SaveData {
  v: 1;
  xp: number;
  discovered: string[];
  stats: Record<string, LocStat>;
  missions: Record<MissionId, MissionRecord>;
  badges: Record<string, number>;
  totals: { correct: number; wrong: number; firstTry: number; rounds: number; perfectRounds: number };
  bestCombo: number;
  history: RoundSummary[];
}

export const emptyMission = (): MissionRecord => ({ stars: 0, bestScore: 0, bestAccuracy: 0, plays: 0 });

export function emptySave(): SaveData {
  return {
    v: 1,
    xp: 0,
    discovered: [],
    stats: Object.fromEntries(ALL_IDS.map((id) => [id, newStat()])),
    missions: { 1: emptyMission(), 2: emptyMission(), 3: emptyMission(), 4: emptyMission(), 5: emptyMission() },
    badges: {},
    totals: { correct: 0, wrong: 0, firstTry: 0, rounds: 0, perfectRounds: 0 },
    bestCombo: 0,
    history: [],
  };
}

const num = (v: unknown, min: number, max: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;

/** Leest opgeslagen data defensief: kapotte of oude data mag het spel nooit laten crashen. */
export function sanitizeSave(raw: unknown): SaveData {
  const base = emptySave();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<Record<keyof SaveData, unknown>>;
  base.xp = Math.floor(num(r.xp, 0, 10_000_000, 0));
  base.bestCombo = Math.floor(num(r.bestCombo, 0, 1000, 0));
  if (Array.isArray(r.discovered)) base.discovered = [...new Set(r.discovered.filter((x): x is string => typeof x === 'string' && ALL_IDS.includes(x)))];
  if (r.stats && typeof r.stats === 'object') {
    for (const id of ALL_IDS) {
      const s = (r.stats as Record<string, Partial<LocStat> | undefined>)[id];
      if (s && typeof s === 'object') {
        base.stats[id] = {
          seen: Math.floor(num(s.seen, 0, 100000, 0)),
          correct: Math.floor(num(s.correct, 0, 100000, 0)),
          wrong: Math.floor(num(s.wrong, 0, 100000, 0)),
          mastery: num(s.mastery, 0, 100, 0),
          lastWrongAt: typeof s.lastWrongAt === 'number' ? s.lastWrongAt : null,
          retry: s.retry === true,
        };
      }
    }
  }
  if (r.missions && typeof r.missions === 'object') {
    for (const id of [1, 2, 3, 4, 5] as MissionId[]) {
      const m = (r.missions as Record<string, Partial<MissionRecord> | undefined>)[id];
      if (m && typeof m === 'object') {
        base.missions[id] = {
          stars: Math.round(num(m.stars, 0, 3, 0)) as 0 | 1 | 2 | 3,
          bestScore: Math.floor(num(m.bestScore, 0, 1_000_000, 0)),
          bestAccuracy: Math.round(num(m.bestAccuracy, 0, 100, 0)),
          plays: Math.floor(num(m.plays, 0, 100000, 0)),
        };
      }
    }
  }
  if (r.badges && typeof r.badges === 'object') {
    for (const [k, v] of Object.entries(r.badges as Record<string, unknown>)) if (typeof v === 'number') base.badges[k] = v;
  }
  if (r.totals && typeof r.totals === 'object') {
    const t = r.totals as Partial<SaveData['totals']>;
    base.totals = {
      correct: Math.floor(num(t.correct, 0, 1e7, 0)),
      wrong: Math.floor(num(t.wrong, 0, 1e7, 0)),
      firstTry: Math.floor(num(t.firstTry, 0, 1e7, 0)),
      rounds: Math.floor(num(t.rounds, 0, 1e6, 0)),
      perfectRounds: Math.floor(num(t.perfectRounds, 0, 1e6, 0)),
    };
  }
  if (Array.isArray(r.history)) {
    base.history = (r.history as Partial<RoundSummary>[])
      .filter((h) => h && typeof h === 'object' && typeof h.mission === 'number')
      .slice(-30)
      .map((h) => ({
        mission: h.mission as MissionId,
        at: num(h.at, 0, 1e15, 0),
        xp: num(h.xp, 0, 1e6, 0),
        accuracy: num(h.accuracy, 0, 100, 0),
        stars: num(h.stars, 0, 3, 0),
        correct: num(h.correct, 0, 1000, 0),
        total: num(h.total, 0, 1000, 0),
      }));
  }
  return base;
}

export const MAX_LEVEL = LEVELS[LEVELS.length - 1].level;
