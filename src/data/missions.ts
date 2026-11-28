export type MissionId = 1 | 2 | 3 | 4 | 5;

export interface MissionInfo {
  id: MissionId;
  title: string;
  short: string;
  goal: string;
  /** Tailwind-kleurklasse voor het missie-accent. */
  accent: string;
}

export const MISSIONS: MissionInfo[] = [
  { id: 1, title: 'Ontdek Groningen', short: 'Ontdek', goal: 'Tik op de kaart en leer alle 15 plekken kennen.', accent: 'var(--color-sky)' },
  { id: 2, title: 'Vind de locatie', short: 'Vind', goal: 'Tik de juiste plek aan op de kaart.', accent: 'var(--color-jade)' },
  { id: 3, title: 'Wat hoort bij welk nummer?', short: 'Schrijf', goal: 'Typ de naam die bij het nummer hoort.', accent: 'var(--color-sun)' },
  { id: 4, title: 'Slepen en koppelen', short: 'Sleep', goal: 'Sleep de namen naar de goede plek.', accent: 'var(--color-coral)' },
  { id: 5, title: 'De Grote Groningen Challenge', short: 'Challenge', goal: 'Laat zien dat je Groningen echt kent.', accent: 'var(--color-grape)' },
];

export const MISSION_BY_ID = Object.fromEntries(MISSIONS.map((m) => [m.id, m])) as Record<MissionId, MissionInfo>;
