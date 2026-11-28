import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Compass, Crown, Flame, GraduationCap, Hand, MapPinned, PenLine, ShieldCheck, Trophy, X, type LucideIcon } from 'lucide-react';
import type { BadgeIcon as BadgeIconName } from '../data/badges';
import type { LevelProgress } from '../data/levels';

export function Star({ on, size = 40, pop = false, delay = 0 }: { on: boolean; size?: number; pop?: boolean; delay?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={on && pop ? 'animate-pop' : ''}
      style={on && pop ? { animationDelay: `${delay}ms` } : undefined}
    >
      <path
        d="M24 3.5l6.1 13.1 14.3 1.7-10.6 9.8 2.8 14.2L24 35.2 11.4 42.3l2.8-14.2L3.6 18.3l14.3-1.7z"
        fill={on ? '#ffc233' : 'rgba(11,36,71,0.18)'}
        stroke={on ? '#cf8a00' : 'rgba(11,36,71,0.25)'}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Stars({ value, size = 40, pop = false, max = 3 }: { value: number; size?: number; pop?: boolean; max?: number }) {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={`${value} van ${max} sterren`}>
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} on={i < value} size={size} pop={pop} delay={250 + i * 320} />
      ))}
    </span>
  );
}

const BADGE_ICONS: Record<BadgeIconName, LucideIcon> = {
  compass: Compass,
  map: MapPinned,
  trophy: Trophy,
  pen: PenLine,
  hand: Hand,
  shield: ShieldCheck,
  flame: Flame,
  cap: GraduationCap,
  crown: Crown,
};

export function BadgeMedal({ icon, earned = true, size = 56 }: { icon: BadgeIconName; earned?: boolean; size?: number }) {
  const Icon = BADGE_ICONS[icon];
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full border-4"
      style={{
        width: size,
        height: size,
        background: earned ? 'radial-gradient(circle at 30% 25%, #ffe08a, #ffc233 60%, #e19a00)' : 'rgba(11,36,71,0.12)',
        borderColor: earned ? '#cf8a00' : 'rgba(11,36,71,0.2)',
        color: earned ? '#0b2447' : 'rgba(11,36,71,0.35)',
      }}
    >
      <Icon size={size * 0.48} strokeWidth={2.6} aria-hidden="true" />
    </span>
  );
}

export function XpBar({ level, compact = false }: { level: LevelProgress; compact?: boolean }) {
  return (
    <div className="w-full" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.fraction * 100)} aria-label={`Voortgang naar het volgende level: ${Math.round(level.fraction * 100)} procent`}>
      <div className={`overflow-hidden rounded-full bg-black/30 ${compact ? 'h-3' : 'h-4'}`}>
        <div
          className="h-full rounded-full bg-gradient-to-r from-sun to-[#ffe08a] transition-[width] duration-700"
          style={{ width: `${Math.max(4, level.fraction * 100)}%` }}
        />
      </div>
    </div>
  );
}

export function ProgressDots({ done, total }: { done: number; total: number }) {
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-black/30" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={`Vraag ${Math.min(done + 1, total)} van ${total}`}>
      <div className="h-full rounded-full bg-jade transition-[width] duration-500" style={{ width: `${(done / Math.max(1, total)) * 100}%` }} />
    </div>
  );
}

const CONFETTI_COLORS = ['#ffc233', '#ff6b4a', '#2cc98b', '#38bdf8', '#a78bfa', '#ffffff'];

export function Confetti({ count = 60 }: { count?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        dur: 2.2 + Math.random() * 2,
        dx: Math.round((Math.random() - 0.5) * 160),
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        w: 6 + Math.random() * 8,
        h: 8 + Math.random() * 10,
        round: i % 3 === 0,
      })),
    [count],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {bits.map((b, i) => (
        <span
          key={i}
          className="absolute top-0"
          style={{
            left: `${b.left}%`,
            width: b.w,
            height: b.h,
            background: b.color,
            borderRadius: b.round ? '50%' : 2,
            animation: `confetti ${b.dur}s ${b.delay}s cubic-bezier(0.3, 0.2, 0.5, 1) both`,
            ['--dx' as string]: `${b.dx}px`,
          }}
        />
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-black/60 sm:place-items-center animate-fade" onClick={onClose}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`card animate-rise max-h-[88dvh] w-full overflow-y-auto rounded-b-none p-5 outline-none sm:rounded-b-[1.4rem] ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="font-display text-2xl leading-tight font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-night/10" aria-label="Sluiten">
            <X size={22} strokeWidth={3} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
