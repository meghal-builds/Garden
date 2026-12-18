import React from 'react';
import { FlowerSvgProps } from './ClassicHeroFlowers';

/**
 * Eucalyptus cinerea — Silvery Sage Eucalyptus Branch (Ref 2, Ref 9, Ref 13)
 */
export const EucalyptusSvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gLeaf = `euc-leaf-${uid}`;
  const pairs: { y: number; side: -1 | 1; s: number; r: number }[] = [
    { y: -92, side: -1, s: 0.65, r: -32 },
    { y: -76, side: 1, s: 0.72, r: 34 },
    { y: -48, side: -1, s: 0.85, r: -40 },
    { y: -32, side: 1, s: 0.88, r: 38 },
    { y: -2, side: -1, s: 0.96, r: -44 },
    { y: 16, side: 1, s: 0.98, r: 42 },
    { y: 48, side: -1, s: 1.0, r: -48 },
    { y: 66, side: 1, s: 0.95, r: 46 },
  ];

  return (
    <g>
      <defs>
        <linearGradient id={gLeaf} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={t.leafLight} />
          <stop offset="100%" stopColor={t.leafDark} />
        </linearGradient>
      </defs>

      <path
        d="M -2 -118 C 4 -40, -2 100, 2 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1.2}
        strokeLinecap="round"
      />
      <path
        d="M -2 -118 C 4 -40, -2 100, 2 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={1.6}
        strokeLinecap="round"
      />

      {/* Crown leaf */}
      <ellipse
        cx="-2"
        cy="-124"
        rx="10"
        ry="13"
        fill={`url(#${gLeaf})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.9}
      />

      {/* Coin-shaped opposite eucalyptus leaves */}
      {pairs.map((p, idx) => (
        <g key={idx} transform={`translate(0, ${p.y}) rotate(${p.r}) scale(${p.s})`}>
          <path
            d={`M 0 0 C ${p.side * 8} -14, ${p.side * 34} -18, ${p.side * 38} 0 C ${p.side * 34} 18, ${p.side * 8} 14, 0 0 Z`}
            fill={`url(#${gLeaf})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.9}
          />
          <path
            d={`M ${p.side * 2} 0 L ${p.side * 30} 0`}
            stroke={t.veinStroke}
            strokeWidth={t.veinWidth * 0.8}
            opacity={t.veinOpacity}
          />
        </g>
      ))}
    </g>
  );
};

/**
 * Olea europaea — Slender Olive & Laurel Sprig (Initial Ref 1 & Ref 3, Ref 5, Ref 12)
 */
export const OliveSprigSvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gLeaf = `olive-lf-${uid}`;
  const leaves: { y: number; side: -1 | 1; r: number; s: number }[] = [
    { y: -96, side: 1, r: 26, s: 0.72 },
    { y: -64, side: -1, r: -30, s: 0.85 },
    { y: -36, side: 1, r: 32, s: 0.92 },
    { y: -4, side: -1, r: -34, s: 1.0 },
    { y: 28, side: 1, r: 36, s: 1.02 },
    { y: 62, side: -1, r: -38, s: 0.98 },
    { y: 94, side: 1, r: 34, s: 0.9 },
  ];

  return (
    <g>
      <defs>
        <linearGradient id={gLeaf} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={t.leafLight} />
          <stop offset="65%" stopColor={t.leafMid} />
          <stop offset="100%" stopColor={t.leafDark} />
        </linearGradient>
      </defs>

      <path
        d="M -2 -124 C 4 -42, -4 96, 2 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1.1}
        strokeLinecap="round"
      />
      <path
        d="M -2 -124 C 4 -42, -4 96, 2 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={1.5}
        strokeLinecap="round"
      />

      {/* Tip leaf */}
      <path
        d="M -2 -124 C -10 -144, -6 -166, 0 -174 C 8 -164, 8 -142, -2 -124 Z"
        fill={`url(#${gLeaf})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.9}
      />

      {leaves.map((l, idx) => (
        <g key={idx} transform={`translate(0, ${l.y}) rotate(${l.r}) scale(${l.s})`}>
          <path
            d={`M 0 0 C ${l.side * 12} -14, ${l.side * 38} -14, ${l.side * 54} 0 C ${l.side * 38} 14, ${l.side * 12} 14, 0 0 Z`}
            fill={`url(#${gLeaf})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.9}
          />
          <path
            d={`M ${l.side * 4} 0 L ${l.side * 48} 0`}
            stroke={t.veinStroke}
            strokeWidth={t.veinWidth * 0.85}
            opacity={t.veinOpacity}
          />
        </g>
      ))}
    </g>
  );
};

/**
 * Dryopteris filix-mas — Woodland Fern Frond (Ref 2, Ref 4)
 */
export const FernFrondSvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gPinna = `fern-pin-${uid}`;
  const rows = Array.from({ length: 11 }, (_, i) => {
    const y = -110 + i * 18;
    const width = 10 + Math.sin((i / 10) * Math.PI) * 34;
    return { y, width };
  });

  return (
    <g>
      <defs>
        <linearGradient id={gPinna} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={t.leafDark} />
          <stop offset="100%" stopColor={t.leafLight} />
        </linearGradient>
      </defs>

      <path
        d="M 0 -132 C -2 -40, 2 100, 2 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1}
        strokeLinecap="round"
      />
      <path
        d="M 0 -132 C -2 -40, 2 100, 2 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={1.4}
        strokeLinecap="round"
      />

      {rows.map((r, i) => (
        <g key={i} transform={`translate(0, ${r.y})`}>
          <path
            d={`M 0 0 C -${r.width * 0.4} -9, -${r.width * 0.85} -8, -${r.width} -12 C -${r.width * 0.8} -2, -${r.width * 0.35} 3, 0 2 Z`}
            fill={`url(#${gPinna})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.78}
          />
          <path
            d={`M 0 0 C ${r.width * 0.4} -9, ${r.width * 0.85} -8, ${r.width} -12 C ${r.width * 0.8} -2, ${r.width * 0.35} 3, 0 2 Z`}
            fill={`url(#${gPinna})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.78}
          />
        </g>
      ))}
    </g>
  );
};

/**
 * Gypsophila paniculata — Delicate Baby's Breath Spray (Ref 2, Ref 4, Ref 13)
 */
export const BabysBreathSvg: React.FC<FlowerSvgProps> = ({ tokens: t }) => {
  const florets: [number, number, number][] = [
    [-24, -108, 0.82],
    [8, -118, 0.86],
    [32, -96, 0.8],
    [-38, -74, 0.92],
    [-6, -78, 0.95],
    [26, -64, 0.9],
    [-28, -36, 0.96],
    [12, -38, 1.0],
    [42, -26, 0.88],
    [-16, -6, 0.94],
    [24, 4, 0.92],
  ];

  return (
    <g>
      {/* Airy forked stems */}
      <g fill="none" stroke={t.stemColor} strokeWidth={1.3} strokeLinecap="round">
        <path d="M 2 246 C 2 140, -2 40, -6 -78" />
        <path d="M -2 54 C -16 14, -28 -22, -38 -74" />
        <path d="M 0 34 C 16 0, 28 -32, 32 -96" />
        <path d="M -6 -40 C -14 -72, -20 -92, -24 -108" />
        <path d="M -4 -52 C 4 -82, 6 -102, 8 -118" />
        <path d="M 16 -4 C 28 -14, 36 -20, 42 -26" />
      </g>

      {/* Tiny 5-petal gypsum blossoms */}
      {florets.map(([fx, fy, fs], i) => (
        <g key={i} transform={`translate(${fx}, ${fy}) scale(${fs})`}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx={Math.cos((deg * Math.PI) / 180) * 4.2}
              cy={Math.sin((deg * Math.PI) / 180) * 4.2}
              r="3.2"
              fill={t.isMono ? '#FFFFFF' : t.petalLight}
              stroke={t.stroke}
              strokeWidth={t.strokeWidth * 0.72}
            />
          ))}
          <circle cx="0" cy="0" r="2.2" fill={t.isMono ? '#EAE5D8' : '#E2CB69'} />
        </g>
      ))}
    </g>
  );
};
