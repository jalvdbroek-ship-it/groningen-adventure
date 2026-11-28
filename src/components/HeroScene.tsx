/** Illustratie voor het startscherm: de Waddenzee, de Martinitoren en een zeilbootje. */
export function HeroScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b3f8a" />
          <stop offset="0.55" stopColor="#4c8fe0" />
          <stop offset="1" stopColor="#ffd49a" />
        </linearGradient>
        <linearGradient id="hs-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f9bd8" />
          <stop offset="1" stopColor="#0f5f9e" />
        </linearGradient>
        <radialGradient id="hs-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff6c2" />
          <stop offset="0.45" stopColor="#ffd45c" />
          <stop offset="1" stopColor="#ffd45c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="320" fill="url(#hs-sky)" />
      {[[40, 30], [90, 70], [160, 20], [300, 40], [350, 80], [230, 60], [20, 100]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.6} fill="#fff" style={{ animation: `twinkle ${2 + (i % 3)}s ${i * 0.4}s ease-in-out infinite`, transformBox: 'fill-box', transformOrigin: 'center' }} />
      ))}
      <circle cx="300" cy="190" r="70" fill="url(#hs-sun)" />
      <circle cx="300" cy="190" r="24" fill="#fff0a8" />
      <g fill="#fff" fillOpacity="0.9">
        <g style={{ animation: 'drift 60s linear infinite' }}>
          <ellipse cx="60" cy="110" rx="34" ry="11" />
          <ellipse cx="82" cy="102" rx="22" ry="12" />
        </g>
        <g style={{ animation: 'drift 80s -30s linear infinite' }}>
          <ellipse cx="230" cy="140" rx="28" ry="9" />
          <ellipse cx="248" cy="133" rx="18" ry="10" />
        </g>
      </g>
      {/* kust met de stad Groningen en de Martinitoren */}
      <path d="M0 220 Q100 205 200 214 T400 208 V250 H0Z" fill="#5fbf62" />
      <path d="M0 232 Q120 218 240 228 T400 224 V260 H0Z" fill="#46a455" />
      <g fill="#2b3f66">
        <rect x="52" y="190" width="14" height="30" />
        <rect x="68" y="198" width="18" height="22" />
        <rect x="88" y="186" width="12" height="34" />
        <path d="M52 190 l7 -9 l7 9z" />
        <path d="M88 186 l6 -8 l6 8z" />
        <rect x="116" y="196" width="22" height="24" />
        <rect x="140" y="202" width="16" height="18" />
        {/* Martinitoren */}
        <rect x="170" y="150" width="16" height="70" />
        <rect x="167" y="146" width="22" height="8" />
        <rect x="172" y="128" width="12" height="20" />
        <path d="M172 128 L178 96 L184 128Z" />
        <rect x="177" y="90" width="2" height="8" />
      </g>
      <g fill="#ffd45c">
        <rect x="175" y="165" width="3" height="6" />
        <rect x="175" y="180" width="3" height="6" />
        <rect x="56" y="198" width="3" height="4" />
        <rect x="92" y="196" width="3" height="4" />
      </g>
      {/* windmolen */}
      <g transform="translate(335 196)">
        <path d="M-7 24 L-4 0 H4 L7 24Z" fill="#2b3f66" />
        <g style={{ transformBox: 'fill-box', transformOrigin: '50% 50%', animation: 'spin 8s linear infinite' }}>
          <path d="M0 0 L-3 -26 L3 -26Z M0 0 L26 -3 L26 3Z M0 0 L3 26 L-3 26Z M0 0 L-26 3 L-26 -3Z" fill="#2b3f66" />
        </g>
        <circle r="3.5" fill="#ffd45c" />
      </g>
      {/* zee */}
      <rect y="248" width="400" height="72" fill="url(#hs-sea)" />
      <g fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round">
        <g style={{ animation: 'wave 5s linear infinite' }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <path key={i} d={`M${i * 60 - 20} 270 q15 -9 30 0 t30 0`} />
          ))}
        </g>
        <g style={{ animation: 'wave 7s linear infinite' }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <path key={i} d={`M${i * 60 - 50} 298 q15 -9 30 0 t30 0`} />
          ))}
        </g>
      </g>
      {/* zeilbootje */}
      <g transform="translate(70 252)" style={{ animation: 'float 4s ease-in-out infinite' }}>
        <path d="M-26 6 H26 L18 20 H-18Z" fill="#ff6b4a" />
        <path d="M0 4 V-40" stroke="#2b3f66" strokeWidth="3" />
        <path d="M2 -38 L24 0 H2Z" fill="#fff" />
        <path d="M-2 -30 L-18 0 H-2Z" fill="#ffd45c" />
      </g>
    </svg>
  );
}
