import { LOCATIONS } from '../data/worksheet.groningen';
import { EEMS, GRONINGEN, LAUWERSMEER_PARK, NOORDZEE, ROTTUMERPLAAT, ROTTUMEROOG, WADDENZEE, type Poly } from '../data/mapShapes';
import type { Pt } from '../data/types';
import { dist, distToPolygon, pointInPolygon } from './geometry';

const POINT_KINDS = new Set(['plaats', 'hoofdstad']);
const POINTS = LOCATIONS.filter((l) => POINT_KINDS.has(l.kind));
const ISLANDS: { id: string; poly: Poly }[] = [
  { id: 'rottumerplaat', poly: ROTTUMERPLAAT },
  { id: 'rottumeroog', poly: ROTTUMEROOG },
];
const SEAS: { id: string; poly: Poly }[] = [
  { id: 'noordzee', poly: NOORDZEE },
  { id: 'waddenzee', poly: WADDENZEE },
  { id: 'eems', poly: EEMS },
];

/** Straal (in kaarteenheden) waarbinnen een tik bij een stip hoort. Groter bij uitzoomen, kleiner bij inzoomen. */
export function tapRadius(pxPerUnit: number): number {
  return Math.max(14, Math.min(42, 26 / Math.max(0.05, pxPerUnit)));
}

/** Welke plek hoort bij een tik op de kaart? null = geen van de 15 plekken (bijvoorbeeld Friesland of Duitsland). */
export function hitTest(p: Pt, pxPerUnit = 0.5): string | null {
  const r = tapRadius(pxPerUnit);
  let best: { id: string; d: number } | null = null;
  for (const l of POINTS) {
    const d = dist(p, l.anchor);
    if (d <= r && (!best || d < best.d)) best = { id: l.id, d };
  }
  if (best) return best.id;
  for (const i of ISLANDS) {
    const d = distToPolygon(p, i.poly);
    if (d <= r * 0.8 && (!best || d < best.d)) best = { id: i.id, d };
  }
  if (best) return best.id;
  if (distToPolygon(p, LAUWERSMEER_PARK) <= r * 0.25) return 'lauwersmeer';
  for (const s of SEAS) if (pointInPolygon(p, s.poly)) return s.id;
  if (pointInPolygon(p, GRONINGEN)) return 'groningen-provincie';
  return null;
}
