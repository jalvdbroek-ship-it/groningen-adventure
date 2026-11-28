import type { SaveData } from '../state/save';

export type BadgeIcon = 'compass' | 'map' | 'trophy' | 'pen' | 'hand' | 'shield' | 'flame' | 'cap' | 'crown';

export interface BadgeInfo {
  id: string;
  name: string;
  how: string;
  icon: BadgeIcon;
  earned: (s: SaveData) => boolean;
}

export const BADGES: BadgeInfo[] = [
  { id: 'eerste-ontdekking', name: 'Eerste Ontdekking', how: 'Ontdek je eerste plek op de kaart.', icon: 'compass', earned: (s) => s.discovered.length >= 1 },
  { id: 'kaartkenner', name: 'Kaartkenner', how: 'Ontdek alle 15 plekken in Missie 1.', icon: 'map', earned: (s) => s.discovered.length >= 15 },
  { id: 'kaartkampioen', name: 'Kaartkampioen', how: 'Haal 3 sterren bij Vind de locatie.', icon: 'trophy', earned: (s) => s.missions[2].stars >= 3 },
  { id: 'spellingheld', name: 'Spellingheld', how: 'Haal 3 sterren bij Wat hoort bij welk nummer?', icon: 'pen', earned: (s) => s.missions[3].stars >= 3 },
  { id: 'sleepkoning', name: 'Sleepkoning', how: 'Haal 3 sterren bij Slepen en koppelen.', icon: 'hand', earned: (s) => s.missions[4].stars >= 3 },
  { id: 'foutloze-ronde', name: 'Foutloze Ronde', how: 'Beantwoord een hele ronde zonder fout.', icon: 'shield', earned: (s) => s.totals.perfectRounds >= 1 },
  { id: 'combo-meester', name: 'Combo-meester', how: 'Beantwoord 7 vragen achter elkaar goed.', icon: 'flame', earned: (s) => s.bestCombo >= 7 },
  { id: 'groningen-expert', name: 'Groningen Expert', how: 'Haal minstens 2 sterren bij de Grote Groningen Challenge.', icon: 'cap', earned: (s) => s.missions[5].stars >= 2 },
  { id: 'groningen-master', name: 'Groningen Master', how: 'Bereik level 5.', icon: 'crown', earned: (s) => s.xp >= 8500 },
];

export const BADGE_BY_ID = Object.fromEntries(BADGES.map((b) => [b.id, b]));
