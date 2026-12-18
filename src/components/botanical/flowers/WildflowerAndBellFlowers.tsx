import React from 'react';
import { FlowerSvgProps } from './ClassicHeroFlowers';

/**
 * Viola tricolor — Woodland Pansy (Ref 4 & Ref 15)
 * Overlapping velvety five-petal face with dark radiating nectar lines and golden eye.
 */
export const PansySvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gUpper = `pansy-up-${uid}`;
  const gLower = `pansy-lo-${uid}`;

  return (
    <g>
      <defs>
        <radialGradient id={gUpper} cx="50%" cy="65%" r="65%">
          <stop offset="0%" stopColor={t.petalDark} />
          <stop offset="65%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalLight} />
        </radialGradient>
        <radialGradient id={gLower} cx="50%" cy="30%" r="65%">
          <stop offset="0%" stopColor={t.petalLight} />
          <stop offset="65%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalDark} />
        </radialGradient>
      </defs>

      {/* Stem */}
      <path
        d="M 0 36 C 2 108, -2 180, -2 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1.8}
        strokeLinecap="round"
      />
      <path
        d="M 0 36 C 2 108, -2 180, -2 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={2}
        strokeLinecap="round"
      />

      {/* Two upper rounded petals */}
      <path
        d="M -2 -4 C -36 -16, -46 -56, -12 -58 C 4 -58, 6 -34, 0 -8 Z"
        fill={`url(#${gUpper})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />
      <path
        d="M 2 -4 C 38 -16, 48 -56, 14 -58 C -2 -58, -6 -34, 0 -8 Z"
        fill={`url(#${gUpper})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />

      {/* Side cheek petals */}
      <path
        d="M -4 0 C -34 -24, -64 -6, -48 22 C -38 38, -14 26, -2 8 Z"
        fill={t.petalLight}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />
      <path
        d="M 4 0 C 34 -24, 64 -6, 48 22 C 38 38, 14 26, 2 8 Z"
        fill={t.petalLight}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />

      {/* Broad lower lip petal */}
      <path
        d="M -28 12 C -46 38, -24 62, 0 58 C 24 62, 46 38, 28 12 C 16 0, -16 0, -28 12 Z"
        fill={`url(#${gLower})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />

      {/* Signature dark radiating nectar whiskers */}
      <g stroke={t.isMono ? t.stroke : '#281642'} strokeWidth={1.1} strokeLinecap="round" opacity={0.85}>
        <path d="M -4 2 L -20 -4 M -4 4 L -24 6 M -4 6 L -18 16" />
        <path d="M 4 2 L 20 -4 M 4 4 L 24 6 M 4 6 L 18 16" />
        <path d="M -6 10 L -14 34 M -2 10 L -5 38 M 2 10 L 5 38 M 6 10 L 14 34" />
      </g>

      {/* Golden nectar eye */}
      <ellipse
        cx="0"
        cy="3"
        rx="6"
        ry="4.5"
        fill={t.isMono ? '#FFFFFF' : '#E8B830'}
        stroke={t.stroke}
        strokeWidth={0.9}
      />
      <circle cx="0" cy="3" r="1.8" fill={t.stroke} />
    </g>
  );
};

/**
 * Cosmos bipinnatus — Blush / Cornflower Cosmos (Initial Ref 3, Ref 4, Ref 13, Ref 15)
 * Eight broad notched petals with soft fluting around a warm pollen disc.
 */
export const CosmosSvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gPet = `cos-pet-${uid}`;
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <g>
      <defs>
        <linearGradient id={gPet} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={t.petalDark} />
          <stop offset="55%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalLight} />
        </linearGradient>
      </defs>

      {/* Slender stem & feathery cosmos foliage */}
      <path
        d="M 0 26 C -2 98, 2 174, 2 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1.4}
        strokeLinecap="round"
      />
      <path
        d="M 0 26 C -2 98, 2 174, 2 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <path
        d="M 0 132 L -28 106 M -14 119 L -26 124 M -18 114 L -12 96 M 1 154 L 30 132 M 16 142 L 28 148"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={1.5}
        strokeLinecap="round"
      />

      {/* 8 fluted notched petals */}
      {angles.map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path
            d="M -3 -10 C -14 -24, -20 -46, -10 -56 C -4 -52, -2 -58, 0 -58 C 2 -58, 4 -52, 10 -56 C 20 -46, 14 -24, 3 -10 Z"
            fill={`url(#${gPet})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.92}
            strokeLinejoin="round"
          />
          <path
            d="M 0 -16 L 0 -50 M -5 -22 L -7 -48 M 5 -22 L 7 -48"
            fill="none"
            stroke={t.veinStroke}
            strokeWidth={t.veinWidth * 0.85}
            opacity={t.hatchOpacity * 0.85}
          />
        </g>
      ))}

      {/* Pollen disc */}
      <circle
        cx="0"
        cy="0"
        r="12"
        fill={t.isMono ? '#ECE8DE' : t.centerGold}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />
      <g fill={t.stroke} opacity={0.65}>
        <circle cx="-4" cy="-3" r="1.1" />
        <circle cx="3" cy="-4" r="1.1" />
        <circle cx="0" cy="1" r="1.1" />
        <circle cx="-3" cy="5" r="1.0" />
        <circle cx="4" cy="4" r="1.0" />
      </g>
    </g>
  );
};

/**
 * Hyacinthoides non-scripta — Hanging Woodland Bluebells (Ref 13 & Ref 16)
 * Gracefully arching stem with nodding tubular-campanulate bells & curled petal tips.
 */
export const BluebellSvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gBell = `bbell-${uid}`;
  const bells = [
    { x: -18, y: -42, r: 22, s: 0.72 },
    { x: -34, y: -18, r: 10, s: 0.84 },
    { x: -24, y: 12, r: -8, s: 0.92 },
    { x: 24, y: -22, r: -26, s: 0.82 },
    { x: 32, y: 10, r: -14, s: 0.94 },
    { x: 8, y: 38, r: 6, s: 0.96 },
  ];

  return (
    <g>
      <defs>
        <linearGradient id={gBell} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={t.petalDark} />
          <stop offset="60%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalLight} />
        </linearGradient>
      </defs>

      {/* Main arching stem + side branch */}
      <path
        d="M 4 246 C 4 148, 4 56, -4 -22 C -8 -58, -32 -70, -42 -48"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1.2}
        strokeLinecap="round"
      />
      <path
        d="M 4 246 C 4 148, 4 56, -4 -22 C -8 -58, -32 -70, -42 -48"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <path
        d="M 2 52 C 12 10, 26 -18, 42 -26"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.95}
        strokeLinecap="round"
      />

      {/* Nodding curled-tip bluebells */}
      {bells.map((b, idx) => (
        <g key={idx} transform={`translate(${b.x}, ${b.y}) rotate(${b.r}) scale(${b.s})`}>
          <path
            d="M 0 -16 C -2 -8, -8 4, -14 14 C -10 16, -6 14, -4 11 C -2 17, 2 17, 4 11 C 6 14, 10 16, 14 14 C 8 4, 2 -8, 0 -16 Z"
            fill={`url(#${gBell})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.95}
            strokeLinejoin="round"
          />
          <path
            d="M 0 -12 L 0 11 M -3 -8 L -7 12 M 3 -8 L 7 12"
            fill="none"
            stroke={t.veinStroke}
            strokeWidth={t.veinWidth * 0.8}
            opacity={t.hatchOpacity * 0.85}
          />
        </g>
      ))}
    </g>
  );
};

/**
 * Ipomoea purpurea / Cornus — Morning Glory / Dogwood Blossom (Ref 15 & Ref 16)
 * Five fused trumpet-star ribs with delicate radiating veins and creamy throat.
 */
export const MorningGlorySvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gBlossom = `morn-${uid}`;
  const ribs = [0, 72, 144, 216, 288];

  return (
    <g>
      <defs>
        <radialGradient id={gBlossom} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={t.isMono ? '#FFFFFF' : '#F8F2E6'} />
          <stop offset="28%" stopColor={t.petalLight} />
          <stop offset="70%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalDark} />
        </radialGradient>
      </defs>

      {/* Stem & cordate morning-glory leaf */}
      <path
        d="M 0 34 C -8 106, 6 178, 2 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1.4}
        strokeLinecap="round"
      />
      <path
        d="M 0 34 C -8 106, 6 178, 2 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <path
        d="M -2 136 C -34 128, -56 102, -46 74 C -32 76, -18 90, -14 102 C -4 96, 2 114, -2 136 Z"
        fill={t.leafMid}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.9}
      />

      {/* Five-lobed fluted corolla */}
      <path
        d="M 0 -54 C 24 -54, 48 -38, 52 -14 C 54 12, 38 42, 16 48 C -2 54, -24 46, -42 28 C -56 10, -52 -24, -32 -42 C -18 -52, -10 -54, 0 -54 Z"
        fill={`url(#${gBlossom})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />
      {/* Star ribs */}
      {ribs.map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path
            d="M 0 0 L -4 -48 L 0 -52 L 4 -48 Z"
            fill={t.petalLight}
            opacity={0.7}
          />
          <path
            d="M 0 -4 L 0 -48"
            stroke={t.veinStroke}
            strokeWidth={t.veinWidth * 0.9}
            opacity={t.veinOpacity}
          />
        </g>
      ))}
      <circle
        cx="0"
        cy="0"
        r="7"
        fill={t.isMono ? '#ECE8DE' : '#F4E8BD'}
        stroke={t.stroke}
        strokeWidth={0.85}
      />
    </g>
  );
};
