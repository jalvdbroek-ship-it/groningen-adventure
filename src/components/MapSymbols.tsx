import type { LocationKind } from '../data/types';

const INK = '#10213f';

/** Symbool uit de legenda van het werkblad, getekend rond (0,0). */
export function SymbolShape({ kind, tone = INK }: { kind: LocationKind; tone?: string }) {
  switch (kind) {
    case 'plaats':
      return <circle r={6} fill={tone} stroke="#fff" strokeWidth={2.5} />;
    case 'hoofdstad':
      return <rect x={-6.5} y={-6.5} width={13} height={13} rx={1.5} fill="#e63946" stroke="#fff" strokeWidth={2.5} />;
    case 'provincie':
      return <path d="M0 -8.5 L9 6.5 L-9 6.5Z" fill={tone} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />;
    case 'zee':
      return (
        <g fill="none" strokeLinecap="round">
          <path d="M-9 0 q4.5 -6 9 0 t9 0" stroke="#fff" strokeWidth={6.5} />
          <path d="M-9 0 q4.5 -6 9 0 t9 0" stroke={tone} strokeWidth={3} />
        </g>
      );
    case 'eiland':
      return <circle r={6} fill="#fff" stroke={tone} strokeWidth={3} />;
    case 'gebied':
      return (
        <g>
          <path d="M0 10 C-7 2 -8.5 -1 -8.5 -4 a8.5 8.5 0 1 1 17 0 c0 3 -1.5 6 -8.5 14z" fill={tone} stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" />
          <circle cy={-4} r={3} fill="#fff" />
        </g>
      );
  }
}

export function KindIcon({ kind, size = 28, tone }: { kind: LocationKind; size?: number; tone?: string }) {
  return (
    <svg width={size} height={size} viewBox="-13 -13 26 26" aria-hidden="true" className="shrink-0 overflow-visible">
      <SymbolShape kind={kind} tone={tone} />
    </svg>
  );
}
