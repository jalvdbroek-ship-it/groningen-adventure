import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react';
import { Layers, Maximize2, Minus, Plus } from 'lucide-react';
import { EEMS, GRONINGEN, LAUWERSMEER_PARK, MAP_H, MAP_W, NOORDZEE, ROTTUMERPLAAT, ROTTUMEROOG, WADDENZEE, toPath, type Poly } from '../data/mapShapes';
import type { Pt } from '../data/types';
import { LOCATIONS, LOC_BY_ID } from '../data/worksheet.groningen';
import { hitTest } from '../lib/hitTest';
import type { MarkerMode } from '../lib/questions';
import { MapArt } from './MapArt';
import { SymbolShape } from './MapSymbols';
import { LegendPanel } from './LegendPanel';

export type Tone = 'ask' | 'info' | 'good' | 'bad';
export interface Highlight {
  ids: string[];
  tone: Tone;
}

export interface MapHandle {
  /** Welke plek ligt onder dit schermpunt? undefined = buiten de kaart, null = op de kaart maar geen van de 15 plekken. */
  hitAtClient(x: number, y: number): string | null | undefined;
  focus(id: string, zoom?: number): void;
  reset(): void;
}

interface Props {
  markers: MarkerMode;
  highlight?: Highlight | null;
  /** Ontdekte plekken krijgen een vinkje. */
  checked?: readonly string[];
  hint?: Pt | null;
  labels?: boolean;
  onTap?: (id: string | null, pt: Pt) => void;
  focusId?: string | null;
  focusZoom?: number;
  /** Plekken die hun naam op de kaart krijgen (bijvoorbeeld na goed slepen). */
  named?: readonly string[];
  /** Plekken waarvan het getal getoond mag worden. Standaard alle als markers = full. */
  numberFor?: readonly string[];
  ref?: Ref<MapHandle>;
  className?: string;
  ariaLabel?: string;
}

interface View {
  cx: number;
  cy: number;
  zoom: number;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 6;
const MARGIN = 40;
const TONES: Record<Tone, { fill: string; stroke: string }> = {
  ask: { fill: '#ffc233', stroke: '#ffc233' },
  info: { fill: '#ffffff', stroke: '#ffffff' },
  good: { fill: '#2cc98b', stroke: '#2cc98b' },
  bad: { fill: '#ff6b4a', stroke: '#ff6b4a' },
};
const REGION_POLY: Record<string, Poly> = {
  noordzee: NOORDZEE,
  waddenzee: WADDENZEE,
  eems: EEMS,
  'groningen-provincie': GRONINGEN,
  lauwersmeer: LAUWERSMEER_PARK,
  rottumerplaat: ROTTUMERPLAAT,
  rottumeroog: ROTTUMEROOG,
};

/** Waar de naam bij een geplaatste plek komt (in schermpixels t.o.v. het symbool), zodat labels elkaar niet bedekken. */
const LABEL_OFFSET: Record<string, [number, number]> = {
  rottumeroog: [30, -24],
  rottumerplaat: [-10, 24],
  waddenzee: [50, 24],
  noordzee: [50, 24],
  lauwersmeer: [48, 26],
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function MapView({ markers, highlight, checked, hint, labels = true, onTap, focusId, focusZoom = 2.4, numberFor, named, ref, className, ariaLabel }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 360, h: 420 });
  const [view, setView] = useState<View>({ cx: MAP_W / 2, cy: MAP_H / 2, zoom: 1 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const [legend, setLegend] = useState(false);
  const anim = useRef<number>(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = useCallback((s = sizeRef.current) => Math.min(s.w / MAP_W, s.h / MAP_H) * 0.97, []);
  const ppuOf = useCallback((v: View, s = sizeRef.current) => fit(s) * v.zoom, [fit]);

  const constrain = useCallback(
    (v: View, s = sizeRef.current): View => {
      const zoom = clamp(v.zoom, MIN_ZOOM, MAX_ZOOM);
      const ppu = fit(s) * zoom;
      const hw = s.w / ppu / 2;
      const hh = s.h / ppu / 2;
      const cx = hw * 2 >= MAP_W + MARGIN * 2 ? MAP_W / 2 : clamp(v.cx, hw - MARGIN, MAP_W - hw + MARGIN);
      const cy = hh * 2 >= MAP_H + MARGIN * 2 ? MAP_H / 2 : clamp(v.cy, hh - MARGIN, MAP_H - hh + MARGIN);
      return { cx, cy, zoom };
    },
    [fit],
  );

  const animateTo = useCallback(
    (target: View) => {
      cancelAnimationFrame(anim.current);
      const from = viewRef.current;
      const to = constrain(target);
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        setView(to);
        return;
      }
      const t0 = performance.now();
      const dur = 520;
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        // zoom op log-schaal zodat in- en uitzoomen gelijkmatig voelt
        const zoom = Math.exp(Math.log(from.zoom) + (Math.log(to.zoom) - Math.log(from.zoom)) * e);
        setView({ cx: from.cx + (to.cx - from.cx) * e, cy: from.cy + (to.cy - from.cy) * e, zoom });
        if (k < 1) anim.current = requestAnimationFrame(step);
      };
      anim.current = requestAnimationFrame(step);
    },
    [constrain],
  );

  const focus = useCallback(
    (id: string, zoom = focusZoom) => {
      const loc = LOC_BY_ID[id];
      if (!loc) return;
      // het grote gebied (provincie) en de zeeën blijven in beeld
      const wide = id === 'groningen-provincie' || id === 'noordzee' || id === 'waddenzee' || id === 'eems';
      const poly = REGION_POLY[id];
      const [x, y] = wide && poly ? [poly.reduce((a, p) => a + p[0], 0) / poly.length, poly.reduce((a, p) => a + p[1], 0) / poly.length] : loc.anchor;
      animateTo({ cx: x, cy: y, zoom: wide ? 1.3 : zoom });
    },
    [animateTo, focusZoom],
  );

  const toMap = useCallback((clientX: number, clientY: number, v = viewRef.current): Pt => {
    const rect = box.current!.getBoundingClientRect();
    const ppu = ppuOf(v, { w: rect.width, h: rect.height });
    return [v.cx + (clientX - rect.left - rect.width / 2) / ppu, v.cy + (clientY - rect.top - rect.height / 2) / ppu];
  }, [ppuOf]);

  useImperativeHandle(
    ref,
    () => ({
      hitAtClient: (x, y) => {
        if (!box.current) return undefined;
        const rect = box.current.getBoundingClientRect();
        if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return undefined;
        return hitTest(toMap(x, y), ppuOf(viewRef.current));
      },
      focus,
      reset: () => animateTo({ cx: MAP_W / 2, cy: MAP_H / 2, zoom: 1 }),
    }),
    [focus, animateTo, toMap, ppuOf],
  );

  useEffect(() => {
    if (focusId) focus(focusId);
    else animateTo({ cx: MAP_W / 2, cy: MAP_H / 2, zoom: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId]);

  useEffect(() => setView((v) => constrain(v)), [size, constrain]);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  const zoomAt = useCallback(
    (factor: number, clientX?: number, clientY?: number) => {
      cancelAnimationFrame(anim.current);
      const v = viewRef.current;
      const rect = box.current!.getBoundingClientRect();
      const px = clientX ?? rect.left + rect.width / 2;
      const py = clientY ?? rect.top + rect.height / 2;
      const [mx, my] = toMap(px, py, v);
      const zoom = clamp(v.zoom * factor, MIN_ZOOM, MAX_ZOOM);
      const ppu = fit() * zoom;
      // het kaartpunt onder de vinger blijft op zijn plek
      setView(constrain({ zoom, cx: mx - (px - rect.left - rect.width / 2) / ppu, cy: my - (py - rect.top - rect.height / 2) / ppu }));
    },
    [constrain, fit, toMap],
  );

  // pointer-gebaren: slepen, knijpen en tikken
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ moved: 0, t0: 0, pinch: 0, multi: false });

  const down = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cancelAnimationFrame(anim.current);
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      /* sommige browsers weigeren dit; slepen werkt dan nog steeds */
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (pointers.current.size === 1) Object.assign(g, { moved: 0, t0: performance.now(), pinch: 0, multi: false });
    else {
      g.multi = true;
      const [a, b] = [...pointers.current.values()];
      g.pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };

  const move = (e: React.PointerEvent) => {
    const p = pointers.current.get(e.pointerId);
    if (!p) return;
    const g = gesture.current;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (pointers.current.size === 1) {
      g.moved += Math.abs(dx) + Math.abs(dy);
      if (g.moved > 8) {
        const v = viewRef.current;
        const ppu = ppuOf(v);
        setView(constrain({ ...v, cx: v.cx - dx / ppu, cy: v.cy - dy / ppu }));
      }
    } else if (pointers.current.size === 2) {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (g.pinch > 0 && d > 0) zoomAt(d / g.pinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
      g.pinch = d;
      g.moved += 20;
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };

  const up = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    const g = gesture.current;
    const wasSingle = pointers.current.size === 1;
    pointers.current.delete(e.pointerId);
    if (wasSingle && !g.multi && g.moved <= 8 && performance.now() - g.t0 < 700 && e.type === 'pointerup') {
      const pt = toMap(e.clientX, e.clientY);
      onTap?.(hitTest(pt, ppuOf(viewRef.current)), pt);
    }
    if (pointers.current.size === 0) g.multi = false;
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const ppu = ppuOf(view);
  const vw = size.w / ppu;
  const vh = size.h / ppu;
  const viewBox = `${view.cx - vw / 2} ${view.cy - vh / 2} ${vw} ${vh}`;
  const s = clamp(1 / ppu, 0.45, 3.2);
  const hi = highlight?.ids ?? [];
  const tone = TONES[highlight?.tone ?? 'ask'];
  const showSymbols = markers === 'full' || markers === 'symbols';
  const numbers = useMemo(() => (markers === 'full' ? new Set(numberFor ?? LOCATIONS.map((l) => l.id)) : new Set<string>()), [markers, numberFor]);
  const visible = (id: string) => showSymbols || (markers === 'target' && hi.includes(id)) || !!named?.includes(id);

  return (
    <div
      ref={box}
      className={`map-box relative touch-none select-none overflow-hidden ${className ?? ''}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      role="application"
      aria-label={ariaLabel ?? 'Kaart van Groningen. Tik op een plek.'}
    >
      <svg className="absolute inset-0 h-full w-full" viewBox={viewBox} preserveAspectRatio="none" role="img" aria-hidden="true">
        <MapArt labels={labels} />

        {/* gekleurde gebieden bij een markering */}
        {hi.map((id) => {
          const poly = REGION_POLY[id];
          if (!poly) return null;
          return (
            <g key={id} className="ga-region">
              <path d={toPath(poly)} fill={tone.fill} fillOpacity={id === 'groningen-provincie' ? 0.28 : 0.4} stroke={tone.stroke} strokeWidth={4 * s} strokeLinejoin="round" />
            </g>
          );
        })}

        {LOCATIONS.map((l) => {
          if (!visible(l.id)) return null;
          const on = hi.includes(l.id);
          const [x, y] = l.anchor;
          return (
            <g key={l.id} transform={`translate(${x} ${y})`}>
              {on && <circle r={20 * s} fill="none" stroke={tone.stroke} strokeWidth={3 * s} className="ga-ring" />}
              <g transform={`scale(${s})`}>
                {on && <circle r={13} fill={tone.fill} fillOpacity={0.55} />}
                <SymbolShape kind={l.kind} />
              </g>
              {numbers.has(l.id) && (
                <g transform={`translate(${11 * s} ${-12 * s}) scale(${s})`}>
                  <rect x={-1} y={-9} width={l.nr > 9 ? 22 : 15} height={17} rx={8.5} fill={on ? '#ffc233' : '#10213f'} stroke="#fff" strokeWidth={1.5} />
                  <text x={l.nr > 9 ? 10 : 6.5} y={3.8} textAnchor="middle" fontSize={11.5} fontWeight={800} fontFamily="Fredoka Variable, sans-serif" fill={on ? '#10213f' : '#fff'}>
                    {l.nr}
                  </text>
                </g>
              )}
              {named?.includes(l.id) && (
                <g transform={`translate(${(LABEL_OFFSET[l.id]?.[0] ?? 0) * s} ${(LABEL_OFFSET[l.id]?.[1] ?? 20) * s}) scale(${s})`}>
                  <rect x={-l.name.length * 3.5 - 8} y={-10} width={l.name.length * 7 + 16} height={20} rx={10} fill="#fff" stroke="#16915f" strokeWidth={2} />
                  <text y={4.5} textAnchor="middle" fontSize={12} fontWeight={800} fontFamily="Nunito Variable, sans-serif" fill="#0b2447">{l.name}</text>
                </g>
              )}
              {checked?.includes(l.id) && (
                <g transform={`translate(${9 * s} ${9 * s}) scale(${s})`}>
                  <circle r={6.5} fill="#2cc98b" stroke="#fff" strokeWidth={1.6} />
                  <path d="M-3 0.2 l2.2 2.4 l4 -4.6" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
            </g>
          );
        })}

        {hint && <circle cx={hint[0]} cy={hint[1]} r={30 * s} fill="none" stroke="#ffc233" strokeWidth={4 * s} className="ga-ring" />}
      </svg>

      <div className="absolute right-2 bottom-2 flex flex-col gap-2" onPointerDown={(e) => e.stopPropagation()}>
        <MapButton label="Inzoomen" onClick={() => zoomAt(1.6)}><Plus size={22} strokeWidth={3} /></MapButton>
        <MapButton label="Uitzoomen" onClick={() => zoomAt(1 / 1.6)}><Minus size={22} strokeWidth={3} /></MapButton>
        <MapButton label="Hele kaart" onClick={() => animateTo({ cx: MAP_W / 2, cy: MAP_H / 2, zoom: 1 })}><Maximize2 size={20} strokeWidth={2.6} /></MapButton>
      </div>
      <div className="absolute bottom-2 left-2" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" className="map-btn flex h-11 items-center gap-2 px-3 text-sm font-bold" onClick={() => setLegend((v) => !v)} aria-expanded={legend}>
          <Layers size={18} strokeWidth={2.6} aria-hidden="true" /> Legenda
        </button>
        {legend && <LegendPanel onClose={() => setLegend(false)} />}
      </div>
    </div>
  );
}

function MapButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className="map-btn grid h-11 w-11 place-items-center" aria-label={label} onClick={onClick}>
      {children}
    </button>
  );
}
