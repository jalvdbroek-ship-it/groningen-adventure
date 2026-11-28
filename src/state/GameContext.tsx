import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BADGE_BY_ID } from '../data/badges';
import { levelFor, LEVELS, type LevelProgress } from '../data/levels';
import { setSoundEnabled, sfx } from '../lib/sound';
import { awardBadges, leveledUp, recordAnswer, recordDiscovery, recordDiscoveryStars, recordRound, type AnswerInput, type RoundInput } from './progress';
import { emptySave, type SaveData } from './save';
import {
  cleanName, deleteSave, loadIndex, loadSave, MAX_PLAYERS, newPlayerId, PLAYER_COLORS, resetSave, saveIndex, writeSave, type PlayerIndex, type PlayerInfo,
} from './storage';
import { starsForDiscover } from '../lib/scoring';

export interface Toast {
  id: number;
  kind: 'badge' | 'level';
  title: string;
  text: string;
  badgeId?: string;
}

export interface SessionEvent {
  at: number;
  kind: 'badge' | 'level';
  id: string | number;
}

interface GameApi {
  index: PlayerIndex;
  player: PlayerInfo | null;
  save: SaveData;
  level: LevelProgress;
  sound: boolean;
  toasts: Toast[];
  events: SessionEvent[];
  toggleSound(): void;
  addPlayer(name: string, color?: string): boolean;
  switchPlayer(id: string): void;
  removePlayer(id: string): void;
  restart(): void;
  answer(a: AnswerInput): void;
  discover(id: string): boolean;
  finishRound(r: RoundInput): void;
  dismissToast(id: number): void;
}

const Ctx = createContext<GameApi | null>(null);

export function useGame(): GameApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('useGame buiten GameProvider');
  return v;
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState<PlayerIndex>(() => loadIndex());
  const indexRef = useRef(index);
  const [save, setSave] = useState<SaveData>(() => (index.activeId ? loadSave(index.activeId) : emptySave()));
  const saveRef = useRef(save);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [events, setEvents] = useState<SessionEvent[]>([]);
  const toastId = useRef(1);

  useEffect(() => setSoundEnabled(index.sound), [index.sound]);

  const commitIndex = useCallback((next: PlayerIndex) => {
    indexRef.current = next;
    setIndex(next);
    saveIndex(next);
  }, []);

  const pushToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = toastId.current++;
    setToasts((list) => [...list, { ...t, id }].slice(-3));
    window.setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 4200);
  }, []);

  /** Alle wijzigingen lopen hierlangs: opslaan, badges geven en meldingen tonen. */
  const update = useCallback(
    (fn: (s: SaveData) => SaveData) => {
      const before = saveRef.current;
      let next = fn(before);
      if (next === before) return;
      const awarded = awardBadges(next);
      next = awarded.save;
      saveRef.current = next;
      setSave(next);
      const id = indexRef.current.activeId;
      if (id) writeSave(id, next);
      const now = Date.now();
      const lvl = leveledUp(before, next);
      const fresh: SessionEvent[] = [];
      if (lvl) {
        fresh.push({ at: now, kind: 'level', id: lvl });
        pushToast({ kind: 'level', title: `Level ${lvl}!`, text: LEVELS[lvl - 1].name });
        sfx.levelUp();
      }
      for (const b of awarded.fresh) {
        fresh.push({ at: now, kind: 'badge', id: b });
        pushToast({ kind: 'badge', title: 'Nieuwe badge!', text: BADGE_BY_ID[b].name, badgeId: b });
        if (!lvl) sfx.badge();
      }
      if (fresh.length) setEvents((e) => [...e, ...fresh]);
    },
    [pushToast],
  );

  const loadPlayer = useCallback((id: string | null) => {
    const s = id ? loadSave(id) : emptySave();
    saveRef.current = s;
    setSave(s);
  }, []);

  const api = useMemo<GameApi>(() => {
    const player = index.players.find((p) => p.id === index.activeId) ?? null;
    return {
      index,
      player,
      save,
      level: levelFor(save.xp),
      sound: index.sound,
      toasts,
      events,
      toggleSound: () => commitIndex({ ...indexRef.current, sound: !indexRef.current.sound }),
      addPlayer: (name, color) => {
        const cur = indexRef.current;
        const clean = cleanName(name);
        if (!clean || cur.players.length >= MAX_PLAYERS) return false;
        const info: PlayerInfo = {
          id: newPlayerId(),
          name: clean,
          color: color ?? PLAYER_COLORS[cur.players.length % PLAYER_COLORS.length],
          createdAt: Date.now(),
        };
        writeSave(info.id, emptySave());
        commitIndex({ ...cur, players: [...cur.players, info], activeId: info.id });
        loadPlayer(info.id);
        return true;
      },
      switchPlayer: (id) => {
        commitIndex({ ...indexRef.current, activeId: id });
        loadPlayer(id);
      },
      removePlayer: (id) => {
        const cur = indexRef.current;
        deleteSave(id);
        const players = cur.players.filter((p) => p.id !== id);
        const activeId = cur.activeId === id ? (players[0]?.id ?? null) : cur.activeId;
        commitIndex({ ...cur, players, activeId });
        if (cur.activeId === id) loadPlayer(activeId);
      },
      restart: () => {
        const id = indexRef.current.activeId;
        if (!id) return;
        const s = resetSave(id);
        saveRef.current = s;
        setSave(s);
        setEvents([]);
      },
      answer: (a) => update((s) => recordAnswer(s, a)),
      discover: (id) => {
        const res = recordDiscovery(saveRef.current, id);
        if (!res.isNew) return false;
        update(() => recordDiscoveryStars(res.save, starsForDiscover(res.save.discovered.length)));
        return true;
      },
      finishRound: (r) => update((s) => recordRound(s, r)),
      dismissToast: (id) => setToasts((l) => l.filter((t) => t.id !== id)),
    };
  }, [index, save, toasts, events, commitIndex, loadPlayer, update]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
