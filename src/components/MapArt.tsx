import { memo } from 'react';
import {
  BORKUM, COASTLINE, DUITSLAND_NOORD, DUITSLAND_OOST, FRIES_DRENTHE, GRENS_LAUWERSMEER, GRONINGEN, HAVENKOM, HOEKPUNT, LAKES,
  LANDSGRENS, LAUWERSMEER_PARK, LAUWERSMEER_WATER, MAP_H, MAP_W, NL_LAND, ROTTUMERPLAAT, ROTTUMEROOG, SCHIERMONNIKOOG, ZANDPLAAT, toPath,
} from '../data/mapShapes';

const SEA = '#6cc1ee';
const COAST = '#2a74b0';

/** De statische kaart: zee, land, grenzen. Verandert nooit, dus wordt maar één keer getekend. */
export const MapArt = memo(function MapArt({ labels }: { labels: boolean }) {
  const land = [NL_LAND, DUITSLAND_NOORD, DUITSLAND_OOST, BORKUM, SCHIERMONNIKOOG].map((p) => toPath(p));
  return (
    <g>
      <defs>
        <clipPath id="ga-frame">
          <rect width={MAP_W} height={MAP_H} rx={22} />
        </clipPath>
        <linearGradient id="ga-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4fb0e8" />
          <stop offset="0.6" stopColor="#7accf2" />
          <stop offset="1" stopColor="#8fd7f5" />
        </linearGradient>
        <linearGradient id="ga-green" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#8fd86f" />
          <stop offset="1" stopColor="#5fbf62" />
        </linearGradient>
        <pattern id="ga-waves" width="46" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 11 q11.5 -9 23 0 t23 0" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.6" />
        </pattern>
        <pattern id="ga-reeds" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M3 10 v-6 M6 11 v-8 M9 10 v-5" stroke="#2f8a6c" strokeOpacity="0.5" strokeWidth="1.2" strokeLinecap="round" />
        </pattern>
        <pattern id="ga-grass" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="7" r="1.4" fill="#fff" fillOpacity="0.22" />
          <circle cx="19" cy="18" r="1.2" fill="#fff" fillOpacity="0.18" />
        </pattern>
      </defs>
      <g clipPath="url(#ga-frame)">
        <rect width={MAP_W} height={MAP_H} fill="url(#ga-sea)" />
        <rect width={MAP_W} height={MAP_H} fill="url(#ga-waves)" />
        {/* ondiep water langs de kust */}
        <g fill="none" stroke="#c9efff" strokeOpacity="0.55" strokeWidth="16" strokeLinejoin="round">
          {land.map((d, i) => (
            <path key={i} d={d} />
          ))}
          {[ROTTUMERPLAAT, ROTTUMEROOG].map((p, i) => (
            <path key={`i${i}`} d={toPath(p)} />
          ))}
        </g>
        {/* land van buren */}
        <path d={toPath(DUITSLAND_NOORD)} fill="#f4edd4" />
        <path d={toPath(DUITSLAND_OOST)} fill="#f4edd4" />
        <path d={toPath(BORKUM)} fill="#f4edd4" />
        <path d={toPath(NL_LAND)} fill="#e9dfba" />
        <path d={toPath(SCHIERMONNIKOOG)} fill="#f3df94" />
        <path d={toPath(FRIES_DRENTHE, false)} fill="none" stroke="#8a7f5e" strokeWidth={1.6} />
        <path d={toPath(HOEKPUNT, false)} fill="none" stroke="#8a7f5e" strokeWidth={1.6} />
        {/* de provincie Groningen */}
        <path d={toPath(GRONINGEN)} fill="url(#ga-green)" />
        <path d={toPath(GRONINGEN)} fill="url(#ga-grass)" />
        <path d={toPath(GRONINGEN)} fill="none" stroke="#2c4a3a" strokeWidth={2} strokeLinejoin="round" />
        <path d={toPath(GRENS_LAUWERSMEER, false)} fill="none" stroke="#2c4a3a" strokeWidth={1.6} strokeDasharray="6 5" />
        {/* Lauwersmeer */}
        <path d={toPath(LAUWERSMEER_PARK)} fill="#56a98c" />
        <path d={toPath(LAUWERSMEER_PARK)} fill="url(#ga-reeds)" />
        {LAUWERSMEER_WATER.map((p, i) => (
          <path key={i} d={toPath(p)} fill="#9bd8f3" stroke={COAST} strokeWidth={1.6} strokeLinejoin="round" />
        ))}
        {/* meren en havenkom */}
        {LAKES.map((p, i) => (
          <path key={i} d={toPath(p)} fill="#a9defa" stroke={COAST} strokeWidth={1.8} strokeLinejoin="round" />
        ))}
        <path d={toPath(HAVENKOM)} fill={SEA} stroke={COAST} strokeWidth={1.6} />
        {/* eilanden */}
        {[ROTTUMERPLAAT, ROTTUMEROOG, ZANDPLAAT].map((p, i) => (
          <path key={i} d={toPath(p)} fill="#f6df8c" stroke={COAST} strokeWidth={1.8} strokeLinejoin="round" />
        ))}
        {/* grenzen: zee blauw, provincie dun, land dik (zoals de legenda) */}
        {[SCHIERMONNIKOOG, BORKUM].map((p, i) => (
          <path key={i} d={toPath(p)} fill="none" stroke={COAST} strokeWidth={2} strokeLinejoin="round" />
        ))}
        <path d={toPath(DUITSLAND_NOORD, false)} fill="none" stroke={COAST} strokeWidth={2} strokeLinejoin="round" />
        <path d={toPath(COASTLINE, false)} fill="none" stroke={COAST} strokeWidth={2.4} strokeLinejoin="round" />
        <path d={toPath(LANDSGRENS, false)} fill="none" stroke="#1d1d33" strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />
        <path d={toPath([[752, 420], [762, 395], [767, 380], [765, 365], [775, 350], [780, 340]], false)} fill="none" stroke={COAST} strokeWidth={2.2} />
        {labels && (
          <g fontFamily="Nunito Variable, sans-serif" fontStyle="italic" fontWeight={700} fill="#6f6747" fillOpacity={0.75} letterSpacing={2} fontSize={16}>
            <text x={696} y={215} textAnchor="middle">DUITSLAND</text>
            <text x={330} y={745} textAnchor="middle">DRENTHE</text>
            <text transform="translate(22 440) rotate(-90)" textAnchor="middle">FRIESLAND</text>
          </g>
        )}
        {/* kompas */}
        <g transform="translate(738 62)" opacity={0.85}>
          <circle r={26} fill="#fff6e0" fillOpacity={0.8} stroke="#6f6747" strokeWidth={1.5} />
          <path d="M0 -21 L6 0 L0 21 L-6 0Z" fill="#fff" stroke="#6f6747" strokeWidth={1.2} />
          <path d="M0 -21 L6 0 L-6 0Z" fill="#e63946" />
          <text y={-30} textAnchor="middle" fontSize={15} fontWeight={800} fontFamily="Fredoka Variable, sans-serif" fill="#3a3320">N</text>
        </g>
      </g>
      <rect width={MAP_W} height={MAP_H} rx={22} fill="none" stroke="#0b2447" strokeWidth={8} />
      <rect width={MAP_W} height={MAP_H} rx={22} fill="none" stroke="#ffd36b" strokeOpacity={0.55} strokeWidth={1.5} transform="translate(0 0)" />
    </g>
  );
});
