import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

export interface DragState {
  id: string;
  label: string;
  x: number;
  y: number;
}

interface Options {
  /** Wordt tijdens het slepen aangeroepen (gethrottled met requestAnimationFrame). */
  onMove?(id: string, x: number, y: number): void;
  onDrop(id: string, x: number, y: number): void;
  /** Kort tikken op een chip, zonder slepen. */
  onTap(id: string): void;
  onEnd?(): void;
}

const THRESHOLD = 8;

/** Slepen met muis, vinger of pen. Werkt via pointer events, dus ook op touchscreens. */
export function useDrag(opts: Options) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const cleanup = useRef<(() => void) | null>(null);

  useEffect(() => () => cleanup.current?.(), []);

  const start = useCallback((id: string, label: string, e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cleanup.current?.();
    const sx = e.clientX;
    const sy = e.clientY;
    const pid = e.pointerId;
    let moved = false;
    let raf = 0;
    let last = { x: sx, y: sy };

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return;
      last = { x: ev.clientX, y: ev.clientY };
      if (!moved && Math.hypot(last.x - sx, last.y - sy) < THRESHOLD) return;
      moved = true;
      ev.preventDefault();
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          setDrag({ id, label, x: last.x, y: last.y });
          optsRef.current.onMove?.(id, last.x, last.y);
        });
    };
    const finish = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return;
      cleanup.current?.();
      setDrag(null);
      optsRef.current.onEnd?.();
      if (ev.type === 'pointercancel') return;
      if (moved) optsRef.current.onDrop(id, ev.clientX, ev.clientY);
      else optsRef.current.onTap(id);
    };
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
    cleanup.current = () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      cleanup.current = null;
    };
  }, []);

  return { drag, start };
}

/** Het zwevende label onder je vinger. Het staat een stukje boven de vinger zodat je het kunt zien. */
export function DragGhost({ drag }: { drag: DragState | null }) {
  if (!drag) return null;
  return (
    <div className="pointer-events-none fixed top-0 left-0 z-50" style={{ transform: `translate(${drag.x}px, ${drag.y}px)` }} aria-hidden="true">
      <span className="absolute -top-1.5 -left-1.5 h-3 w-3 rounded-full border-2 border-white bg-coral shadow" />
      <span className="font-display absolute bottom-5 left-0 -translate-x-1/2 rounded-2xl border-2 border-night bg-sun px-4 py-2 text-lg font-bold whitespace-nowrap text-night shadow-[0_6px_0_rgba(0,0,0,0.3)]">
        {drag.label}
      </span>
    </div>
  );
}

export function Chip({
  label, state, onPointerDown, selected, disabled, children,
}: {
  label: string;
  state?: 'idle' | 'wrong' | 'dragging';
  onPointerDown?: (e: React.PointerEvent) => void;
  selected?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={onPointerDown}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') e.preventDefault();
      }}
      aria-pressed={selected}
      className={`font-display min-h-12 touch-none rounded-2xl border-2 px-4 py-2 text-lg leading-tight font-bold shadow-[0_4px_0_rgba(0,0,0,0.25)] transition-[transform,opacity,background-color] select-none ${
        selected ? 'border-night bg-sun text-night -translate-y-0.5 ring-4 ring-sun/50' : 'border-night bg-white text-night'
      } ${state === 'wrong' ? 'animate-shake !bg-[#ffd3c7]' : ''} ${state === 'dragging' ? 'opacity-35' : ''} ${disabled ? 'opacity-30' : ''}`}
    >
      {children ?? label}
    </button>
  );
}
