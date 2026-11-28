export const XP_CORRECT = 100;
export const XP_CHALLENGE = 150;

/** Bonus voor goede antwoorden achter elkaar (eerste keer goed). */
export function comboBonus(streak: number): number {
  return streak < 3 ? 0 : Math.min((streak - 2) * 10, 50);
}

export function starsForRound(firstTryCorrect: number, total: number): 1 | 2 | 3 {
  const acc = total ? firstTryCorrect / total : 0;
  return acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
}

/** De eindmissie is strenger: onder de 40% krijg je geen ster. */
export function starsForChallenge(firstTryCorrect: number, total: number): 0 | 1 | 2 | 3 {
  const acc = total ? firstTryCorrect / total : 0;
  return acc >= 0.85 ? 3 : acc >= 0.65 ? 2 : acc >= 0.4 ? 1 : 0;
}

export function starsForDiscover(discoveredCount: number): 0 | 1 | 2 | 3 {
  return discoveredCount >= 15 ? 3 : discoveredCount >= 10 ? 2 : discoveredCount >= 5 ? 1 : 0;
}
