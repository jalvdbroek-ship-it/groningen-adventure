import { emptySave, sanitizeSave, type SaveData } from './save';

const INDEX_KEY = 'groningen-adventure:v1:players';
const SAVE_KEY = (id: string) => `groningen-adventure:v1:save:${id}`;

export const PLAYER_COLORS = ['#ffc233', '#ff6b4a', '#2cc98b', '#38bdf8', '#a78bfa', '#f472b6'] as const;
export const MAX_PLAYERS = 6;

export interface PlayerInfo {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

export interface PlayerIndex {
  activeId: string | null;
  players: PlayerInfo[];
  sound: boolean;
}

export interface KeyValueStore {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

/** Valt terug op geheugen als de browser opslaan niet toestaat (bijvoorbeeld privémodus). */
function pickStore(): KeyValueStore {
  const mem = new Map<string, string>();
  const memory: KeyValueStore = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => void mem.set(k, v),
    removeItem: (k) => void mem.delete(k),
  };
  try {
    const ls = globalThis.localStorage;
    const probe = '__ga_probe__';
    ls.setItem(probe, '1');
    ls.removeItem(probe);
    return ls;
  } catch {
    return memory;
  }
}

let store: KeyValueStore = pickStore();
export const setStore = (s: KeyValueStore) => {
  store = s;
};

function readJson(key: string): unknown {
  try {
    const raw = store.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const cleanName = (s: string): string =>
  s
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 14);

export function loadIndex(): PlayerIndex {
  const raw = readJson(INDEX_KEY) as Partial<PlayerIndex> | null;
  const players = Array.isArray(raw?.players)
    ? raw.players
        .filter((p): p is PlayerInfo => !!p && typeof p.id === 'string' && typeof p.name === 'string')
        .slice(0, MAX_PLAYERS)
        .map((p, i) => ({
          id: p.id,
          name: cleanName(p.name) || 'Speler',
          color: typeof p.color === 'string' && PLAYER_COLORS.includes(p.color as never) ? p.color : PLAYER_COLORS[i % PLAYER_COLORS.length],
          createdAt: typeof p.createdAt === 'number' ? p.createdAt : 0,
        }))
    : [];
  const activeId = typeof raw?.activeId === 'string' && players.some((p) => p.id === raw.activeId) ? raw.activeId : null;
  return { activeId, players, sound: raw?.sound !== false };
}

export const saveIndex = (idx: PlayerIndex): boolean => writeJson(INDEX_KEY, idx);

export const loadSave = (id: string): SaveData => sanitizeSave(readJson(SAVE_KEY(id)));
export const writeSave = (id: string, data: SaveData): boolean => writeJson(SAVE_KEY(id), data);
export const deleteSave = (id: string) => {
  try {
    store.removeItem(SAVE_KEY(id));
  } catch {
    /* niets te doen */
  }
};
export const resetSave = (id: string): SaveData => {
  const s = emptySave();
  writeSave(id, s);
  return s;
};

export function newPlayerId(): string {
  const c = globalThis.crypto;
  return c?.randomUUID ? c.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
}
