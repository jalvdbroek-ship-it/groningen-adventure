import { X } from 'lucide-react';
import type { LocationKind } from '../data/types';
import { KindIcon } from './MapSymbols';

const SYMBOLS: { kind: LocationKind; label: string }[] = [
  { kind: 'provincie', label: 'Provincie' },
  { kind: 'hoofdstad', label: 'Hoofdstad' },
  { kind: 'plaats', label: 'Plaats' },
  { kind: 'zee', label: 'Zee' },
  { kind: 'eiland', label: 'Eiland' },
  { kind: 'gebied', label: 'Streek / gebied' },
];

export function LegendPanel({ onClose }: { onClose: () => void }) {
  return (
    <div className="absolute bottom-12 left-0 z-20 w-60 rounded-2xl border-2 border-night bg-cream p-3 text-night shadow-xl" role="dialog" aria-label="Legenda">
      <div className="mb-2 flex items-center justify-between">
        <strong className="font-display text-lg">Legenda</strong>
        <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-night/10" aria-label="Legenda sluiten">
          <X size={18} strokeWidth={3} />
        </button>
      </div>
      <ul className="mb-3 space-y-1.5 text-sm font-bold">
        {[
          { label: 'Landsgrens', line: <line x1="0" y1="6" x2="34" y2="6" stroke="#1d1d33" strokeWidth="5" /> },
          { label: 'Provinciegrens', line: <line x1="0" y1="6" x2="34" y2="6" stroke="#2c4a3a" strokeWidth="2" /> },
          { label: 'Zeegrens (kust)', line: <line x1="0" y1="6" x2="34" y2="6" stroke="#2a74b0" strokeWidth="3" /> },
        ].map((l) => (
          <li key={l.label} className="flex items-center gap-3">
            <svg width="34" height="12" aria-hidden="true">{l.line}</svg>
            {l.label}
          </li>
        ))}
      </ul>
      <ul className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-sm font-bold">
        {SYMBOLS.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <KindIcon kind={s.kind} size={26} />
            {s.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
