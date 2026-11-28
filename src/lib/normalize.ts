import type { LocationItem } from '../data/types';

/** Hoofdletters en extra spaties tellen niet mee. Leestekens en spelling wel. */
export function normalize(input: string): string {
  return input
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s*\(\s*/g, ' (')
    .replace(/\s*\)\s*/g, ')')
    .replace(/\s+/g, ' ')
    .trim();
}

const bare = (s: string) => normalize(s).replace(/[^a-z0-9]/g, '');

export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

export type TypedResult =
  | { status: 'correct' }
  | { status: 'near'; message: string }
  | { status: 'mixup'; message: string }
  | { status: 'wrong' };

export function checkTyped(input: string, loc: LocationItem, others: readonly LocationItem[] = []): TypedResult {
  const typed = normalize(input);
  if (!typed) return { status: 'wrong' };
  const good = [loc.name, ...loc.accepted].map(normalize);
  if (good.includes(typed)) return { status: 'correct' };

  const mix = loc.mixup?.find((m) => normalize(m.typed) === typed);
  if (mix) return { status: 'mixup', message: mix.message };

  // Een andere plek van het werkblad getypt: dat is geen spelfout.
  if (others.some((o) => o.id !== loc.id && [o.name, ...o.accepted].map(normalize).includes(typed))) return { status: 'wrong' };

  const target = normalize(loc.name);
  if (bare(typed) === bare(loc.name) && typed !== target) {
    return { status: 'near', message: target.includes('-') ? 'Bijna! Let op het streepje (-) en de spelling.' : 'Bijna! Let op de leestekens.' };
  }
  const flat = bare(loc.name);
  const flatTyped = bare(typed);
  if (flatTyped.length >= 4 && flat.includes(flatTyped) && flatTyped.length < flat.length) {
    return { status: 'near', message: 'Je bent op de goede weg! Schrijf de hele naam op.' };
  }
  const d = editDistance(flatTyped, flat);
  if (flat.length >= 5 && d <= (flat.length >= 9 ? 2 : 1)) return { status: 'near', message: 'Bijna goed! Kijk nog eens naar je spelling.' };
  return { status: 'wrong' };
}

/** Tip: eerste letter plus streepjes voor de rest, bijvoorbeeld "E _ _ _ _ _ _ _ _". */
export function maskName(name: string): string {
  return name
    .split('')
    .map((c, i) => (i === 0 ? c : c === ' ' ? '  ' : /[A-Za-z]/.test(c) ? '_' : c))
    .join(' ');
}
