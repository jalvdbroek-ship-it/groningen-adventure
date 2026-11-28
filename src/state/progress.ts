import { BADGES } from '../data/badges';
import { levelFor } from '../data/levels';
import type { MissionId } from '../data/missions';
import { applyAnswer } from '../lib/mastery';
import type { RoundSummary, SaveData } from './save';

export interface AnswerInput {
  locId: string;
  correct: boolean;
  firstTry: boolean;
  xp: number;
  streak: number;
}

export function recordAnswer(save: SaveData, a: AnswerInput, now = Date.now()): SaveData {
  const prev = save.stats[a.locId];
  if (!prev) return save;
  return {
    ...save,
    xp: save.xp + Math.max(0, a.xp),
    stats: { ...save.stats, [a.locId]: applyAnswer(prev, { correct: a.correct, firstTry: a.firstTry }, now) },
    totals: {
      ...save.totals,
      correct: save.totals.correct + (a.correct ? 1 : 0),
      wrong: save.totals.wrong + (a.correct ? 0 : 1),
      firstTry: save.totals.firstTry + (a.firstTry ? 1 : 0),
    },
    bestCombo: Math.max(save.bestCombo, a.streak),
  };
}

export function recordDiscovery(save: SaveData, id: string, xpPerNew = 50): { save: SaveData; isNew: boolean } {
  if (save.discovered.includes(id)) return { save, isNew: false };
  return { save: { ...save, discovered: [...save.discovered, id], xp: save.xp + xpPerNew }, isNew: true };
}

export interface RoundInput {
  mission: MissionId;
  xp: number;
  correct: number;
  total: number;
  stars: 0 | 1 | 2 | 3;
  now?: number;
}

export function recordRound(save: SaveData, r: RoundInput): SaveData {
  const rec = save.missions[r.mission];
  const accuracy = r.total ? Math.round((r.correct / r.total) * 100) : 0;
  const summary: RoundSummary = { mission: r.mission, at: r.now ?? Date.now(), xp: r.xp, accuracy, stars: r.stars, correct: r.correct, total: r.total };
  return {
    ...save,
    missions: {
      ...save.missions,
      [r.mission]: {
        stars: Math.max(rec.stars, r.stars) as 0 | 1 | 2 | 3,
        bestScore: Math.max(rec.bestScore, r.xp),
        bestAccuracy: Math.max(rec.bestAccuracy, accuracy),
        plays: rec.plays + 1,
      },
    },
    totals: {
      ...save.totals,
      rounds: save.totals.rounds + 1,
      perfectRounds: save.totals.perfectRounds + (r.mission !== 1 && r.total >= 5 && r.correct === r.total ? 1 : 0),
    },
    history: [...save.history, summary].slice(-30),
  };
}

export function recordDiscoveryStars(save: SaveData, stars: 0 | 1 | 2 | 3): SaveData {
  const rec = save.missions[1];
  if (stars <= rec.stars) return save;
  return { ...save, missions: { ...save.missions, 1: { ...rec, stars, plays: Math.max(1, rec.plays) } } };
}

/** Geef nieuwe badges. De volgorde van BADGES bepaalt de volgorde van de meldingen. */
export function awardBadges(save: SaveData, now = Date.now()): { save: SaveData; fresh: string[] } {
  const fresh = BADGES.filter((b) => !save.badges[b.id] && b.earned(save)).map((b) => b.id);
  if (!fresh.length) return { save, fresh };
  const badges = { ...save.badges };
  for (const id of fresh) badges[id] = now;
  return { save: { ...save, badges }, fresh };
}

export const leveledUp = (before: SaveData, after: SaveData): number | null => {
  const a = levelFor(before.xp).level;
  const b = levelFor(after.xp).level;
  return b > a ? b : null;
};

/** Is Missie 5 open? Minstens 1 ster in missie 1 t/m 4. */
export function challengeUnlocked(save: SaveData): boolean {
  return ([1, 2, 3, 4] as MissionId[]).every((m) => save.missions[m].stars >= 1);
}
