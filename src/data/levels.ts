export interface LevelInfo {
  level: number;
  name: string;
  xp: number;
}

export const LEVELS: LevelInfo[] = [
  { level: 1, name: 'Beginnende Ontdekker', xp: 0 },
  { level: 2, name: 'Kaartverkenner', xp: 600 },
  { level: 3, name: 'Groningen Kenner', xp: 2200 },
  { level: 4, name: 'Provincie Expert', xp: 4800 },
  { level: 5, name: 'Groningen Master', xp: 8500 },
];

export interface LevelProgress {
  level: number;
  name: string;
  next: LevelInfo | null;
  /** 0 t/m 1 binnen het huidige level. */
  fraction: number;
  xpIntoLevel: number;
  xpToNext: number;
}

export function levelFor(xp: number): LevelProgress {
  const safe = Math.max(0, Math.floor(xp));
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) if (safe >= LEVELS[i].xp) idx = i;
  const cur = LEVELS[idx];
  const next = LEVELS[idx + 1] ?? null;
  const span = next ? next.xp - cur.xp : 1;
  return {
    level: cur.level,
    name: cur.name,
    next,
    fraction: next ? Math.min(1, (safe - cur.xp) / span) : 1,
    xpIntoLevel: safe - cur.xp,
    xpToNext: next ? next.xp - safe : 0,
  };
}
