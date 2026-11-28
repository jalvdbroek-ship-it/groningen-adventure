import { comboBonus } from './scoring';

export interface RoundQuestion<P = unknown> {
  key: string;
  locId: string;
  payload: P;
  /** Deze vraag komt terug omdat hij eerder fout was. */
  isRetry: boolean;
}

export interface AnswerLog {
  locId: string;
  correct: boolean;
  firstTry: boolean;
  isRetry: boolean;
}

export interface RoundState<P = unknown> {
  queue: RoundQuestion<P>[];
  index: number;
  /** Aantal unieke vragen in de ronde, zonder herhalingen. */
  total: number;
  firstTryCorrect: number;
  firstTryAnswered: number;
  streak: number;
  bestStreak: number;
  xp: number;
  requeued: string[];
  log: AnswerLog[];
}

export interface Resolution {
  /** Uiteindelijk goed beantwoord (eventueel na opnieuw proberen). */
  correct: boolean;
  /** Direct goed, zonder tip en zonder foutje. */
  firstTry: boolean;
}

export interface Award {
  base: number;
  bonus: number;
  streak: number;
}

export function createRound<P>(questions: RoundQuestion<P>[]): RoundState<P> {
  return {
    queue: questions,
    index: 0,
    total: questions.length,
    firstTryCorrect: 0,
    firstTryAnswered: 0,
    streak: 0,
    bestStreak: 0,
    xp: 0,
    requeued: [],
    log: [],
  };
}

export const currentQuestion = <P>(r: RoundState<P>): RoundQuestion<P> | null => r.queue[r.index] ?? null;
export const isFinished = (r: RoundState<unknown>): boolean => r.index >= r.queue.length;

/** Verwerk het antwoord op de huidige vraag. Foute vragen komen een paar vragen later nog een keer terug. */
export function resolve<P>(r: RoundState<P>, res: Resolution, xpBase: number): { round: RoundState<P>; award: Award } {
  const q = currentQuestion(r);
  if (!q) throw new Error('Geen vraag om te beantwoorden');
  const firstTry = res.correct && res.firstTry && !q.isRetry;
  let streak = r.streak;
  let base = 0;
  let bonus = 0;
  if (res.correct) {
    base = Math.round(xpBase * (firstTry ? 1 : 0.5));
    if (firstTry) {
      streak += 1;
      bonus = comboBonus(streak);
    } else streak = 0;
  } else streak = 0;

  const queue = r.queue.slice();
  const requeued = r.requeued.slice();
  if (!res.correct && !q.isRetry && !requeued.includes(q.locId)) {
    const at = Math.min(queue.length, r.index + 1 + 3);
    queue.splice(at, 0, { ...q, key: `${q.key}-again`, isRetry: true });
    requeued.push(q.locId);
  }
  const counted = !q.isRetry;
  const round: RoundState<P> = {
    ...r,
    queue,
    requeued,
    streak,
    bestStreak: Math.max(r.bestStreak, streak),
    xp: r.xp + base + bonus,
    firstTryCorrect: r.firstTryCorrect + (counted && firstTry ? 1 : 0),
    firstTryAnswered: r.firstTryAnswered + (counted ? 1 : 0),
    log: [...r.log, { locId: q.locId, correct: res.correct, firstTry, isRetry: q.isRetry }],
  };
  return { round, award: { base, bonus, streak } };
}

export const advance = <P>(r: RoundState<P>): RoundState<P> => ({ ...r, index: r.index + 1 });
