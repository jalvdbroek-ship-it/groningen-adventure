export type Pt = readonly [number, number];

/** Soorten uit de legenda van het werkblad. */
export type LocationKind = 'plaats' | 'hoofdstad' | 'provincie' | 'zee' | 'eiland' | 'gebied';

export interface LocationItem {
  id: string;
  /** Nummer op het werkblad. Nooit aanpassen. */
  nr: number;
  /** Exacte schrijfwijze volgens het werkblad. */
  name: string;
  /** Extra goedgekeurde antwoorden bij typen (worden genormaliseerd vergeleken). */
  accepted: string[];
  kind: LocationKind;
  /** Plek van het symbool op de kaart (kaartcoördinaten). */
  anchor: Pt;
  where: string;
  fact: string;
  /** Plekken die kinderen vaak verwarren: handig voor meerkeuzevragen. */
  similar: string[];
  /** Aanvullende uitleg bij een typefout, bijvoorbeeld stad of provincie. */
  mixup?: { typed: string; message: string }[];
}

export interface WorksheetMeta {
  id: string;
  title: string;
  source: string;
  page: number;
  note: string;
}
