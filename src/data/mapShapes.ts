import type { Pt } from './types';

/**
 * Kaart van Groningen, overgetrokken van de kaart op het werkblad (Faqta, Nederland op de kaart, groep 6, blz. 2).
 * De foto is eerst recht getrokken (perspectiefcorrectie); alle coördinaten zijn pixels van die rechte kaart.
 * Alleen de nummers 1 t/m 15 komen van het werkblad. Plaats van het symbool (anchor) staat in worksheet.groningen.ts.
 */
export const MAP_W = 780;
export const MAP_H = 990;

export type Poly = readonly Pt[];

const P = (...p: number[]): Poly => {
  const out: Pt[] = [];
  for (let i = 0; i < p.length; i += 2) out.push([p[i], p[i + 1]]);
  return out;
};

/** Kust van Groningen/Friesland, van west naar oost (gedeeld door land en zeevlakken). */
const COAST_WEST_TO_EEMSHAVEN = P(
  0, 232, 30, 239, 65, 232, 85, 234, 95, 245, 100, 255, 120, 247, 150, 235, 180, 220, 210, 217, 240, 215, 265, 210,
  300, 197, 325, 187, 350, 177, 380, 167, 410, 165, 440, 172, 460, 180,
);
const EEMSHAVEN_TIP = P(468, 182, 474, 176, 480, 170, 488, 176, 492, 184, 502, 184);
const COAST_EEMS_TO_BORDER = P(
  502, 220, 507, 235, 515, 260, 520, 285, 527, 300, 538, 310, 548, 320, 560, 330, 580, 340, 600, 347, 615, 350, 640, 357,
  650, 350, 665, 345, 660, 355, 652, 365, 655, 390, 660, 407, 680, 415, 705, 422, 730, 426, 752, 420,
);
/** Kustlijn van west naar oost (open lijn). */
export const COASTLINE: Poly = [...COAST_WEST_TO_EEMSHAVEN, ...EEMSHAVEN_TIP, ...COAST_EEMS_TO_BORDER];
/** Landsgrens met Duitsland, van noord naar zuid. */
export const LANDSGRENS: Poly = P(
  752, 420, 752, 440, 757, 455, 755, 480, 760, 492, 750, 497, 742, 500, 740, 525, 730, 550, 732, 560, 747, 575, 749, 600,
  750, 625, 757, 660, 765, 700, 752, 710, 735, 785, 720, 810, 700, 845, 680, 885, 680, 905, 670, 945, 667, 990,
);

/** Nederland ten zuiden van de zee: Groningen, Friesland en Drenthe samen. */
export const NL_LAND: Poly = [
  ...COAST_WEST_TO_EEMSHAVEN,
  ...EEMSHAVEN_TIP,
  ...COAST_EEMS_TO_BORDER,
  ...LANDSGRENS,
  [0, 990],
];

export const GRONINGEN: Poly = [
  [32, 239],
  ...COAST_WEST_TO_EEMSHAVEN.slice(2),
  ...EEMSHAVEN_TIP,
  ...COAST_EEMS_TO_BORDER,
  ...P(752, 440, 757, 455, 755, 480, 760, 492, 750, 497, 742, 500, 740, 525, 730, 550, 732, 560, 747, 575, 749, 600),
  ...P(750, 625, 757, 660, 765, 700, 752, 710, 735, 785, 720, 810, 700, 845, 680, 885, 680, 905),
  // grens met Drenthe, van oost naar west
  ...P(
    665, 905, 660, 887, 637, 867, 625, 865, 647, 812, 627, 807, 600, 772, 575, 727, 545, 700, 500, 655, 445, 600, 417, 575,
    402, 572, 375, 580, 350, 590, 345, 587, 325, 547, 315, 545, 300, 530, 295, 520, 287, 500, 275, 487, 245, 482, 225, 477,
    217, 490, 200, 507, 185, 510, 177, 527, 167, 545, 155, 585, 150, 602, 140, 615, 120, 612, 107, 605, 100, 592, 75, 585,
    50, 585, 25, 560, 20, 520, 27, 510, 50, 477, 52, 460, 47, 440, 60, 425, 70, 400, 80, 377, 95, 350, 92, 315,
  ),
  // grens met Friesland dwars door het Lauwersmeer (ongeveer)
  ...P(75, 308, 55, 295, 38, 275, 30, 255),
];

/** Grens tussen Friesland en Drenthe en het hoekpunt linksonder. */
export const FRIES_DRENTHE: Poly = P(
  118, 611, 116, 624, 150, 640, 155, 642, 154, 685, 175, 715, 202, 757, 175, 805, 140, 835, 120, 810, 85, 807, 65, 825,
  45, 857, 0, 892,
);
export const HOEKPUNT: Poly = P(0, 920, 22, 942, 50, 975, 37, 990);
/** Grens tussen Groningen en Friesland midden in het Lauwersmeer (stippellijn). */
export const GRENS_LAUWERSMEER: Poly = P(92, 315, 75, 308, 55, 295, 38, 275, 30, 255, 32, 239);

export const DUITSLAND_NOORD: Poly = P(
  685, 2, 780, 2, 780, 320, 730, 320, 690, 320, 630, 320, 610, 315, 600, 295, 590, 272, 607, 245, 610, 235, 607, 200, 610, 170,
  615, 145, 615, 125, 625, 112, 640, 97, 665, 107, 672, 117, 670, 100, 675, 98, 692, 95, 695, 82, 685, 70, 675, 55, 657, 45,
  655, 30, 665, 20,
);
export const DUITSLAND_OOST: Poly = [
  ...P(780, 340, 775, 350, 765, 365, 767, 380, 762, 395),
  ...LANDSGRENS,
  [780, 990],
];
export const BORKUM: Poly = P(
  353, 2, 445, 2, 432, 10, 420, 17, 407, 24, 395, 33, 405, 40, 415, 50, 420, 62, 414, 66, 408, 55, 395, 44, 385, 40, 378, 52,
  368, 50, 360, 35, 354, 20,
);
export const SCHIERMONNIKOOG: Poly = P(
  0, 127, 15, 127, 50, 120, 75, 115, 105, 115, 130, 117, 131, 125, 120, 130, 100, 137, 90, 145, 75, 150, 50, 157, 25, 160, 0, 162,
);
export const ROTTUMERPLAAT: Poly = P(197, 64, 207, 61, 222, 66, 238, 73, 253, 75, 238, 79, 224, 81, 220, 87, 216, 90, 212, 80, 200, 76);
export const ROTTUMEROOG: Poly = P(282, 63, 292, 58, 306, 56, 318, 59, 323, 64, 316, 70, 305, 74, 298, 77, 292, 72, 286, 68);
export const ZANDPLAAT: Poly = P(290, 93, 298, 92, 302, 97, 295, 99);

export const LAUWERSMEER_PARK: Poly = P(
  0, 235, 30, 239, 65, 232, 85, 234, 95, 245, 100, 255, 92, 262, 86, 282, 80, 300, 77, 312, 60, 318, 30, 320, 0, 320,
);
export const LAUWERSMEER_WATER: readonly Poly[] = [
  P(8, 245, 30, 250, 45, 258, 60, 262, 52, 270, 40, 278, 30, 290, 20, 300, 25, 312, 15, 318, 8, 305, 10, 285, 3, 270, 5, 255),
  P(50, 295, 68, 298, 70, 312, 58, 311),
];

/** Meren: op het werkblad niet genummerd. */
export const LAKES: readonly Poly[] = [
  P(190, 505, 202, 497, 215, 492, 217, 507, 210, 510, 195, 512),
  P(284, 500, 299, 501, 300, 515, 302, 527, 297, 531, 290, 515, 284, 507),
  P(382, 545, 392, 543, 400, 550, 402, 570, 395, 585, 385, 582, 380, 570),
  P(457, 407, 465, 397, 477, 392, 480, 378, 487, 377, 488, 397, 482, 400, 468, 402),
  P(547, 555, 562, 547, 567, 545, 571, 547, 569, 557, 560, 562, 557, 567, 547, 577, 542, 572),
];
export const HAVENKOM: Poly = P(474, 184, 490, 191, 496, 187, 480, 180);

/** Zeevlakken, alleen voor aanwijzen en markeren. Het werkblad tekent geen grens tussen de zeeën. */
export const NOORDZEE: Poly = P(0, 0, 352, 0, 352, 24, 340, 40, 323, 66, 300, 80, 253, 82, 222, 90, 197, 72, 131, 116, 0, 120);
export const WADDENZEE: Poly = [
  ...P(
    0, 162, 25, 160, 50, 157, 75, 150, 90, 145, 100, 137, 120, 130, 131, 124, 131, 116, 197, 72, 222, 90, 253, 82, 300, 80, 323, 66,
    352, 66, 420, 66, 445, 120, 460, 178,
  ),
  ...[...COAST_WEST_TO_EEMSHAVEN].reverse().slice(0, -2),
  ...P(30, 239, 0, 232),
];
export const EEMS: Poly = [
  ...P(445, 2, 432, 10, 420, 17, 407, 24, 395, 33, 405, 40, 415, 50, 420, 62, 420, 66, 445, 120, 460, 178),
  ...EEMSHAVEN_TIP,
  ...COAST_EEMS_TO_BORDER,
  ...P(762, 395, 767, 380, 765, 365, 775, 350, 780, 340, 780, 320, 730, 320, 690, 320, 630, 320, 610, 315, 600, 295, 590, 272),
  ...P(607, 245, 610, 235, 607, 200, 610, 170, 615, 145, 615, 125, 625, 112, 640, 97, 665, 107, 672, 117, 670, 100, 675, 98),
  ...P(692, 95, 695, 82, 685, 70, 675, 55, 657, 45, 655, 30, 665, 20, 685, 2),
];

export const toPath = (poly: Poly, close = true): string =>
  poly.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') + (close ? 'Z' : '');
