export type Mood = 'happy' | 'cheer' | 'oops' | 'think';

/** Pip de vos, de ontdekkingsreiziger. */
export function Mascot({ mood = 'happy', size = 96, className = '' }: { mood?: Mood; size?: number; className?: string }) {
  const eyes =
    mood === 'cheer' ? (
      <g fill="none" stroke="#1b1b2f" strokeWidth={4} strokeLinecap="round">
        <path d="M38 68 q6 -8 12 0" />
        <path d="M70 68 q6 -8 12 0" />
      </g>
    ) : (
      <g>
        <ellipse cx={44} cy={67} rx={6} ry={mood === 'oops' ? 5 : 6.5} fill="#1b1b2f" />
        <ellipse cx={76} cy={67} rx={6} ry={mood === 'oops' ? 5 : 6.5} fill="#1b1b2f" />
        <circle cx={46} cy={64.5} r={2.2} fill="#fff" />
        <circle cx={78} cy={64.5} r={2.2} fill="#fff" />
      </g>
    );
  const mouth =
    mood === 'cheer' ? (
      <path d="M50 84 q10 14 20 0z" fill="#7a1f1f" stroke="#3a1d0f" strokeWidth={2.5} strokeLinejoin="round" />
    ) : mood === 'oops' ? (
      <path d="M53 90 q7 -7 14 0" fill="none" stroke="#3a1d0f" strokeWidth={3} strokeLinecap="round" />
    ) : mood === 'think' ? (
      <path d="M54 87 h12" stroke="#3a1d0f" strokeWidth={3} strokeLinecap="round" />
    ) : (
      <path d="M51 84 q9 10 18 0" fill="none" stroke="#3a1d0f" strokeWidth={3} strokeLinecap="round" />
    );
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} role="img" aria-label="Pip de vos, jouw ontdekkingsreiziger">
      <path d="M30 104 q30 14 60 0 l6 14 h-72z" fill="#e63946" />
      <path d="M38 100 q22 10 44 0" fill="none" stroke="#b02632" strokeWidth={4} strokeLinecap="round" />
      <path d="M16 52 L26 20 L48 42Z" fill="#ff8a3d" />
      <path d="M104 52 L94 20 L72 42Z" fill="#ff8a3d" />
      <path d="M23 46 L28 30 L38 42Z" fill="#5b2a14" />
      <path d="M97 46 L92 30 L82 42Z" fill="#5b2a14" />
      <ellipse cx={60} cy={72} rx={41} ry={33} fill="#ff8a3d" />
      <path d="M22 78 q38 -10 76 0 q-4 28 -38 28 q-34 0 -38 -28z" fill="#fff3e0" />
      <ellipse cx={60} cy={75} rx={6.5} ry={4.8} fill="#3a1d0f" />
      {eyes}
      {mood === 'oops' && <path d="M35 56 l14 -4 M85 56 l-14 -4" stroke="#5b2a14" strokeWidth={3} strokeLinecap="round" />}
      {mouth}
      <ellipse cx={34} cy={80} rx={6} ry={4} fill="#ff6b4a" fillOpacity={0.35} />
      <ellipse cx={86} cy={80} rx={6} ry={4} fill="#ff6b4a" fillOpacity={0.35} />
      <ellipse cx={60} cy={48} rx={47} ry={10} fill="#c99a4e" />
      <path d="M32 46 Q32 14 60 13 Q88 14 88 46 Q60 56 32 46Z" fill="#e8c57d" />
      <path d="M33 40 Q60 50 87 40 L88 46 Q60 56 32 46Z" fill="#8a4b2a" />
      <circle cx={60} cy={44} r={3.2} fill="#ffc233" />
    </svg>
  );
}
