import type { LocationItem, LocationKind, WorksheetMeta } from './types';

/**
 * Leerstof uit het werkblad "Opdracht 1: Benoem de gebieden op de kaart".
 * Nummers en schrijfwijze komen exact van het werkblad. De teksten bij `where` en `fact` zijn aanvullende uitleg.
 * Een nieuw werkblad toevoegen: maak een bestand als dit en wijs het aan in src/data/index.ts.
 */
export const WORKSHEET: WorksheetMeta = {
  id: 'groningen-groep6',
  title: 'Groningen',
  source: 'Faqta 2026 | Nederland op de kaart | Groep 6',
  page: 2,
  note: 'Opdracht 1: Benoem de gebieden op de kaart. Hoe heten alle gebieden op de lege kaart? Vul de tabel in.',
};

export const KIND_LABEL: Record<LocationKind, string> = {
  plaats: 'Plaats',
  hoofdstad: 'Hoofdstad',
  provincie: 'Provincie',
  zee: 'Zee',
  eiland: 'Eiland',
  gebied: 'Streek of gebied',
};

export const LOCATIONS: LocationItem[] = [
  {
    id: 'eemshaven', nr: 1, name: 'Eemshaven', accepted: [], kind: 'plaats', anchor: [480, 170],
    where: 'Helemaal in het noorden, aan de kust.',
    fact: 'Een haven waar grote schepen aankomen. Er staan ook grote windmolens en energiecentrales.',
    similar: ['delfzijl', 'veendam', 'winschoten'],
  },
  {
    id: 'veendam', nr: 2, name: 'Veendam', accepted: [], kind: 'plaats', anchor: [516, 593],
    where: 'In het zuidoosten, onder Hoogezand-Sappemeer.',
    fact: 'In de naam zit het woord veen. Hier werd vroeger turf gegraven.',
    similar: ['winschoten', 'hoogezand-sappemeer', 'stadskanaal'],
  },
  {
    id: 'haren', nr: 3, name: 'Haren', accepted: [], kind: 'plaats', anchor: [327, 518],
    where: 'Vlak onder de stad Groningen.',
    fact: 'Haren is een dorp net buiten de stad Groningen, in de buurt van meren.',
    similar: ['groningen-stad', 'hoogezand-sappemeer', 'veendam'],
  },
  {
    id: 'rottumeroog', nr: 4, name: 'Rottumeroog', accepted: [], kind: 'eiland', anchor: [302, 65],
    where: 'In de zee boven de kust, rechts van Rottumerplaat.',
    fact: 'Een klein Waddeneiland waar geen mensen wonen. Het is een natuurgebied voor vogels.',
    similar: ['rottumerplaat', 'waddenzee'],
  },
  {
    id: 'groningen-stad', nr: 5, name: 'Groningen (stad)', accepted: ['Groningen stad', 'Stad Groningen'], kind: 'hoofdstad',
    anchor: [293, 460],
    where: 'In het midden van de provincie, het rode vierkantje.',
    fact: 'Dit is de hoofdstad van de provincie Groningen. De Martinitoren is het beroemdste gebouw.',
    similar: ['groningen-provincie', 'haren', 'hoogezand-sappemeer'],
    mixup: [{ typed: 'groningen', message: 'Dit is de stad. Schrijf er (stad) achter, want Groningen is ook de naam van de provincie.' }],
  },
  {
    id: 'noordzee', nr: 6, name: 'Noordzee', accepted: [], kind: 'zee', anchor: [45, 48],
    where: 'Bovenaan de kaart, boven de Waddeneilanden.',
    fact: 'De Noordzee is de grote zee aan de noordkant van Nederland. Ze ligt buiten de Waddeneilanden.',
    similar: ['waddenzee', 'eems'],
  },
  {
    id: 'delfzijl', nr: 7, name: 'Delfzijl', accepted: [], kind: 'plaats', anchor: [536, 329],
    where: 'In het noordoosten, aan het water van de Eems.',
    fact: 'Delfzijl is een havenstad. Er liggen schepen en er staan fabrieken.',
    similar: ['eemshaven', 'winschoten', 'veendam'],
  },
  {
    id: 'winschoten', nr: 8, name: 'Winschoten', accepted: [], kind: 'plaats', anchor: [628, 546],
    where: 'In het oosten, dicht bij Duitsland.',
    fact: 'Winschoten ligt in een streek die het Oldambt heet.',
    similar: ['veendam', 'stadskanaal', 'delfzijl'],
  },
  {
    id: 'hoogezand-sappemeer', nr: 9, name: 'Hoogezand-Sappemeer', accepted: [], kind: 'plaats', anchor: [435, 526],
    where: 'Rechts van de stad Groningen, tussen Haren en Veendam.',
    fact: 'Twee plaatsen die aan elkaar vast zijn gegroeid: Hoogezand en Sappemeer. Daarom staat er een streepje tussen.',
    similar: ['haren', 'veendam', 'groningen-stad'],
  },
  {
    id: 'waddenzee', nr: 10, name: 'Waddenzee', accepted: [], kind: 'zee', anchor: [97, 197],
    where: 'Tussen de Waddeneilanden en de kust van Groningen.',
    fact: 'Bij eb valt de Waddenzee droog. Dan kun je over de wadden lopen: wadlopen!',
    similar: ['noordzee', 'eems'],
  },
  {
    id: 'eems', nr: 11, name: 'Eems', accepted: [], kind: 'zee', anchor: [558, 237],
    where: 'Aan de oostkant, tussen Groningen en Duitsland.',
    fact: 'De Eems is een rivier die in zee uitkomt. Eemshaven en Delfzijl liggen aan de Eems. Aan de overkant ligt Duitsland.',
    similar: ['waddenzee', 'noordzee'],
  },
  {
    id: 'stadskanaal', nr: 12, name: 'Stadskanaal', accepted: [], kind: 'plaats', anchor: [575, 727],
    where: 'Helemaal in het zuidoosten, bij de grens met Drenthe.',
    fact: 'In de naam zit het woord kanaal. Hier ligt een lang kanaal waarmee vroeger turf werd vervoerd.',
    similar: ['veendam', 'winschoten'],
  },
  {
    id: 'groningen-provincie', nr: 13, name: 'Groningen', accepted: ['Provincie Groningen', 'Groningen provincie'], kind: 'provincie',
    anchor: [256, 331],
    where: 'Het hele gebied binnen de grenslijn, in het noordoosten van Nederland.',
    fact: 'De provincie Groningen heeft de stad Groningen als hoofdstad. Ze ligt aan de Waddenzee en grenst aan Duitsland.',
    similar: ['groningen-stad'],
    mixup: [{ typed: 'groningen (stad)', message: 'Dit is de hele provincie, niet alleen de stad. Schrijf alleen Groningen.' }],
  },
  {
    id: 'lauwersmeer', nr: 14, name: 'Nationaal Park Lauwersmeer', accepted: [], kind: 'gebied', anchor: [52, 270],
    where: 'Linksboven in de hoek, tegen Friesland aan.',
    fact: 'Een groot natuurgebied met water, riet en veel vogels. Vroeger was dit een zeearm.',
    similar: ['waddenzee', 'groningen-provincie'],
  },
  {
    id: 'rottumerplaat', nr: 15, name: 'Rottumerplaat', accepted: [], kind: 'eiland', anchor: [205, 72],
    where: 'In de zee boven de kust, links van Rottumeroog.',
    fact: 'Een Waddeneiland waar geen mensen wonen. Net als Rottumeroog hoort het bij de provincie Groningen.',
    similar: ['rottumeroog', 'waddenzee'],
  },
];

export const LOC_BY_ID: Record<string, LocationItem> = Object.fromEntries(LOCATIONS.map((l) => [l.id, l]));
export const LOC_BY_NR: Record<number, LocationItem> = Object.fromEntries(LOCATIONS.map((l) => [l.nr, l]));
export const ALL_IDS = LOCATIONS.map((l) => l.id);

/** Tips over dingen die kinderen door elkaar halen. */
export const CONFUSIONS = [
  {
    title: 'Groningen: stad of provincie?',
    items: [
      { nr: 5, text: 'Groningen (stad) is de hoofdstad. Op de kaart is het een rood vierkantje.' },
      { nr: 13, text: 'Groningen (provincie) is het hele gebied. Op de kaart is het een driehoekje.' },
    ],
  },
  {
    title: 'Drie soorten water',
    items: [
      { nr: 6, text: 'De Noordzee ligt bovenaan, buiten de Waddeneilanden.' },
      { nr: 10, text: 'De Waddenzee ligt tussen de eilanden en de kust.' },
      { nr: 11, text: 'De Eems ligt aan de oostkant, bij Duitsland.' },
    ],
  },
  {
    title: 'Twee eilanden',
    items: [
      { nr: 15, text: 'Rottumerplaat ligt links.' },
      { nr: 4, text: 'Rottumeroog ligt rechts.' },
    ],
  },
] as const;
