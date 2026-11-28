export interface LocStat {
  seen: number;
  correct: number;
  wrong: number;
  /** 0 t/m 100. */
  mastery: number;
  lastWrongAt: number | null;
  /** Nog een keer oefenen: staat klaar voor de volgende ronde. */
  retry: boolean;
}

export const newStat = (): LocStat => ({ seen: 0, correct: 0, wrong: 0, mastery: 0, lastWrongAt: null, retry: false });

export const MASTERED_AT = 80;

export function applyAnswer(stat: LocStat, a: { correct: boolean; firstTry: boolean }, now = Date.now()): LocStat {
  if (a.correct) {
    return {
      ...stat,
      seen: stat.seen + 1,
      correct: stat.correct + 1,
      mastery: Math.min(100, stat.mastery + (a.firstTry ? 20 : 8)),
      retry: a.firstTry ? false : stat.retry,
    };
  }
  return { ...stat, seen: stat.seen + 1, wrong: stat.wrong + 1, mastery: Math.max(0, stat.mastery - 25), lastWrongAt: now, retry: true };
}

export function overallMastery(stats: Record<string, LocStat>, ids: readonly string[]): number {
  if (!ids.length) return 0;
  return Math.round(ids.reduce((sum, id) => sum + (stats[id]?.mastery ?? 0), 0) / ids.length);
}

/** Nog te oefenen: zwakste eerst. */
export function toPractice(stats: Record<string, LocStat>, ids: readonly string[]): string[] {
  return ids
    .filter((id) => (stats[id]?.mastery ?? 0) < MASTERED_AT)
    .sort((a, b) => (stats[a]?.mastery ?? 0) - (stats[b]?.mastery ?? 0));
}

/** 0 = hulp, 1 = normaal, 2 = moeilijk. Groeit mee met wat het kind beheerst. */
export function difficultyFor(overall: number): 0 | 1 | 2 {
  return overall < 35 ? 0 : overall < 70 ? 1 : 2;
}

export function pickWeighted(stats: Record<string, LocStat>) {
  return (id: string) => {
    const s = stats[id];
    if (!s) return 6;
    return 1 + (100 - s.mastery) / 25 + (s.seen === 0 ? 1.5 : 0) + (s.retry ? 3 : 0);
  };
}
