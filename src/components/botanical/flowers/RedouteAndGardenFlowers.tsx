import React from 'react';
import { FlowerSvgProps } from './ClassicHeroFlowers';

/**
 * Lilium lancifolium — Redouté Spotted Tiger Lily (Initial Ref 2)
 * Six recurved golden-amber tepals, dark crimson-sepia speckles, prominent radiating anthers.
 */
export const TigerLilySvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gTepal = `tlily-tep-${uid}`;
  const gThroat = `tlily-thr-${uid}`;

  const tepals = [0, 60, 120, 180, 240, 300];
  const spots: [number, number][] = [
    [-4, -22], [4, -26], [-6, -34], [5, -38], [0, -30], [-2, -44], [3, -48],
  ];

  return (
    <g>
      <defs>
        <linearGradient id={gTepal} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={t.petalDark} />
          <stop offset="40%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalLight} />
        </linearGradient>
        <radialGradient id={gThroat} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={t.petalDark} />
          <stop offset="100%" stopColor={t.petalMid} />
        </radialGradient>
      </defs>

      {/* Stem & narrow lily leaves */}
      <path
        d="M 0 30 C -2 105, 0 180, 2 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 2}
        strokeLinecap="round"
      />
      <path
        d="M 0 30 C -2 105, 0 180, 2 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <path
        d="M 0 142 C -32 126, -54 108, -62 94 C -42 98, -20 112, 0 132 Z"
        fill={t.leafMid}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.9}
      />

      {/* 6 pointed speckled tepals */}
      {tepals.map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path
            d="M 0 0 C -17 -14, -22 -42, 0 -64 C 22 -42, 17 -14, 0 0 Z"
            fill={`url(#${gTepal})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth}
            strokeLinejoin="round"
          />
          {/* Central longitudinal rib & subtle veins */}
          <path
            d="M 0 -6 L 0 -58 M -6 -16 C -10 -28, -9 -40, -4 -50 M 6 -16 C 10 -28, 9 -40, 4 -50"
            fill="none"
            stroke={t.veinStroke}
            strokeWidth={t.veinWidth * 0.8}
            opacity={t.veinOpacity}
          />
          {/* Botanical Redouté spots */}
          {spots.map(([sx, sy], i) => (
            <ellipse
              key={i}
              cx={sx}
              cy={sy}
              rx="1.3"
              ry="1.8"
              fill={t.isMono ? t.stroke : '#5E1A10'}
              opacity={0.82}
            />
          ))}
        </g>
      ))}

      {/* Deep central nectar throat */}
      <circle cx="0" cy="0" r="10" fill={`url(#${gThroat})`} opacity={0.88} />

      {/* Long curving stamens with dark reddish-brown anthers */}
      {[
        [-12, -26],
        [0, -32],
        [14, -24],
        [-16, -10],
        [16, -8],
      ].map(([ax, ay], i) => (
        <g key={i}>
          <path
            d={`M 0 0 Q ${ax * 0.45} ${ay * 0.65} ${ax} ${ay}`}
            fill="none"
            stroke={t.stroke}
            strokeWidth={1.1}
          />
          <ellipse
            cx={ax}
            cy={ay}
            rx="4.2"
            ry="1.8"
            transform={`rotate(${i * 32 - 20} ${ax} ${ay})`}
            fill={t.isMono ? t.stroke : '#6E1E14'}
            stroke={t.stroke}
            strokeWidth={0.7}
          />
        </g>
      ))}
    </g>
  );
};

/**
 * Dianthus caryophyllus — Redouté Botanical Carnation (Initial Ref 2, Ref 6, Ref 8)
 * Deeply serrated pinked petals rising from an elongated sage-green tubular calyx.
 */
export const CarnationSvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gPet = `carn-pet-${uid}`;
  const gCalyx = `carn-cal-${uid}`;

  return (
    <g>
      <defs>
        <radialGradient id={gPet} cx="50%" cy="60%" r="60%">
          <stop offset="0%" stopColor={t.petalDark} />
          <stop offset="55%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalLight} />
        </radialGradient>
        <linearGradient id={gCalyx} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={t.leafLight} />
          <stop offset="100%" stopColor={t.leafDark} />
        </linearGradient>
      </defs>

      {/* Jointed carnation stem */}
      <path
        d="M 0 54 C -3 118, 2 182, 2 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1.8}
        strokeLinecap="round"
      />
      <path
        d="M 0 54 C -3 118, 2 182, 2 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={2}
        strokeLinecap="round"
      />
      {/* Opposite grass-like dianthus leaves */}
      <path
        d="M -1 134 C -28 116, -42 98, -48 80 C -34 94, -18 112, 0 124 Z"
        fill={t.leafMid}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.85}
      />
      <path
        d="M 1 162 C 26 146, 40 126, 46 108 C 32 122, 16 140, 0 154 Z"
        fill={t.leafMid}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.85}
      />

      {/* Serrated outer petals */}
      <path
        d="M -10 20 L -36 10 L -32 0 L -46 -6 L -40 -16 L -54 -22 L -42 -32 L -48 -44 L -32 -44 L -30 -58 L -14 -50 L -8 -64 L 4 -52 L 16 -64 L 22 -50 L 36 -56 L 36 -42 L 50 -40 L 42 -26 L 54 -18 L 40 -8 L 44 4 L 28 10 L 32 18 L 10 22 Z"
        fill={`url(#${gPet})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
        strokeLinejoin="round"
      />

      {/* Mid ruffled pinked tier */}
      <path
        d="M -8 18 L -28 2 L -24 -8 L -34 -16 L -24 -26 L -30 -36 L -14 -34 L -10 -46 L 0 -36 L 12 -46 L 16 -34 L 30 -34 L 24 -22 L 34 -14 L 22 -4 L 26 8 L 8 18 Z"
        fill={t.petalLight}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.9}
        strokeLinejoin="round"
      />

      {/* Inner core ruffle */}
      <path
        d="M -6 12 L -16 -6 L -10 -14 L -16 -22 L -4 -20 L 2 -28 L 8 -18 L 18 -20 L 12 -8 L 16 4 L 6 12 Z"
        fill={t.petalMid}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.85}
        strokeLinejoin="round"
      />

      {/* Fine radiating petal striations */}
      <g stroke={t.veinStroke} strokeWidth={t.veinWidth} opacity={t.hatchOpacity} fill="none">
        <path d="M -2 12 L -26 -24 M -2 12 L -14 -42 M 0 12 L 2 -48 M 2 12 L 18 -40 M 2 12 L 32 -22" />
        <path d="M -18 4 L -40 -14 M 18 4 L 38 -12" />
      </g>

      {/* Tall tubular sage-green calyx + basal bract scales (signature Redouté detail) */}
      <path
        d="M -10 18 L -7 50 C -4 56, 4 56, 7 50 L 10 18 C 4 22, -4 22, -10 18 Z"
        fill={`url(#${gCalyx})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />
      <path
        d="M -9 38 C -12 46, -6 56, 0 58 C 6 56, 12 46, 9 38 C 4 44, -4 44, -9 38 Z"
        fill={t.leafDark}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.85}
      />
    </g>
  );
};

/**
 * Rosa centifolia — Heirloom Cupped Garden Rose (Ref 2, Ref 3, Ref 4, Ref 5, Ref 9)
 * Spiraling cupped petals, delicate sepals beneath, and serrated rose leaves.
 */
export const RoseSvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gRose = `rose-pet-${uid}`;
  const gCore = `rose-core-${uid}`;

  return (
    <g>
      <defs>
        <radialGradient id={gRose} cx="48%" cy="42%" r="60%">
          <stop offset="0%" stopColor={t.petalDark} />
          <stop offset="55%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalLight} />
        </radialGradient>
        <linearGradient id={gCore} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={t.petalLight} />
          <stop offset="100%" stopColor={t.petalDark} />
        </linearGradient>
      </defs>

      {/* Stem with small botanical thorns */}
      <path
        d="M 0 38 C -2 108, 3 180, 3 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 2}
        strokeLinecap="round"
      />
      <path
        d="M 0 38 C -2 108, 3 180, 3 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      {/* Thorns */}
      <path d="M -2 95 L -8 91 L -1 102 Z M 2 160 L 8 156 L 2 167 Z" fill={t.stemColor} stroke={t.stroke} strokeWidth={0.8} />

      {/* Compound rose leaves */}
      <g transform="translate(-2, 128) rotate(-32)">
        <path
          d="M 0 0 C -14 -10, -24 -28, -14 -44 C -4 -30, 6 -16, 0 0 Z"
          fill={t.leafMid}
          stroke={t.stroke}
          strokeWidth={t.strokeWidth * 0.9}
        />
        <path d="M -1 -4 L -12 -36" stroke={t.veinStroke} strokeWidth={0.7} opacity={t.veinOpacity} />
      </g>
      <g transform="translate(2, 146) rotate(36)">
        <path
          d="M 0 0 C -12 -10, -22 -26, -12 -42 C -2 -28, 6 -14, 0 0 Z"
          fill={t.leafMid}
          stroke={t.stroke}
          strokeWidth={t.strokeWidth * 0.9}
        />
        <path d="M -1 -4 L -10 -34" stroke={t.veinStroke} strokeWidth={0.7} opacity={t.veinOpacity} />
      </g>

      {/* Pointed green sepals */}
      <path
        d="M -8 24 L -24 38 L -10 34 L 0 44 L 10 34 L 24 38 L 8 24 Z"
        fill={t.leafDark}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.9}
      />

      {/* Outer broad petals */}
      <path
        d="M -42 -4 C -54 -34, -22 -58, 2 -48 C 28 -58, 56 -32, 42 -2 C 44 26, 20 34, 0 32 C -22 34, -44 24, -42 -4 Z"
        fill={`url(#${gRose})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />
      {/* Left & right cupped guard petals */}
      <path
        d="M -36 -8 C -48 8, -28 30, -4 28 C -14 14, -18 -2, -16 -18 C -26 -20, -32 -16, -36 -8 Z"
        fill={t.petalLight}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />
      <path
        d="M 36 -8 C 48 8, 28 30, 4 28 C 14 14, 18 -2, 16 -18 C 26 -20, 32 -16, 36 -8 Z"
        fill={t.petalLight}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />

      {/* Inner swirling rose cup */}
      <path
        d="M -26 -14 C -24 -38, 24 -38, 26 -14 C 28 10, 14 22, 0 22 C -14 22, -28 10, -26 -14 Z"
        fill={`url(#${gCore})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />
      {/* Spiral bud fold lines */}
      <path
        d="M -16 -16 C -12 -28, 14 -28, 16 -14 C 14 2, -10 6, -12 -8 C -10 -18, 6 -18, 6 -10 C 4 -4, -4 -4, -3 -9"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.9}
        strokeLinecap="round"
      />
      {/* Subtle petal hatching */}
      <g stroke={t.veinStroke} strokeWidth={t.veinWidth} opacity={t.hatchOpacity * 0.85} fill="none">
        <path d="M -30 4 C -24 14, -16 20, -8 24 M 30 4 C 24 14, 16 20, 8 24" />
        <path d="M -20 -26 C -12 -34, -4 -36, 0 -36 M 20 -26 C 12 -34, 4 -36, 0 -36" />
      </g>
    </g>
  );
};

/**
 * Delphinium elatum — Slate-Blue Delphinium / Larkspur Spire (Initial Ref 3, Ref 4, Ref 9, Ref 10)
 * Tall botanical raceme of five-petaled spurred florets tapering to tight buds at the crown.
 */
export const DelphiniumSvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gFloret = `delph-fl-${uid}`;
  const florets = [
    { x: -12, y: 24, s: 1.0, r: -16 },
    { x: 14, y: 6, s: 0.96, r: 16 },
    { x: -14, y: -16, s: 0.9, r: -12 },
    { x: 12, y: -36, s: 0.84, r: 14 },
    { x: -10, y: -56, s: 0.76, r: -8 },
    { x: 8, y: -74, s: 0.66, r: 10 },
  ];

  return (
    <g>
      <defs>
        <radialGradient id={gFloret} cx="45%" cy="45%" r="60%">
          <stop offset="0%" stopColor={t.petalDark} />
          <stop offset="60%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalLight} />
        </radialGradient>
      </defs>

      {/* Tall spire stem */}
      <path
        d="M 2 -112 C -2 -45, 0 85, 2 248"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1.4}
        strokeLinecap="round"
      />
      <path
        d="M 2 -112 C -2 -45, 0 85, 2 248"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={1.8}
        strokeLinecap="round"
      />

      {/* Top unopened buds */}
      {[
        [-4, -92, -14],
        [6, -104, 10],
        [0, -118, 0],
      ].map(([bx, by, br], i) => (
        <ellipse
          key={i}
          cx={bx}
          cy={by}
          rx="4.5"
          ry="7.5"
          transform={`rotate(${br} ${bx} ${by})`}
          fill={t.petalMid}
          stroke={t.stroke}
          strokeWidth={t.strokeWidth * 0.85}
        />
      ))}

      {/* Clustered spurred florets along spire */}
      {florets.map((f, idx) => (
        <g key={idx} transform={`translate(${f.x}, ${f.y}) rotate(${f.r}) scale(${f.s})`}>
          {/* Pedicel */}
          <line x1="0" y1="0" x2={f.x > 0 ? -12 : 12} y2="10" stroke={t.stroke} strokeWidth={1} />
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M 0 0 C -7 -6, -9 -18, 0 -22 C 9 -18, 7 -6, 0 0 Z"
              transform={`rotate(${deg})`}
              fill={`url(#${gFloret})`}
              stroke={t.stroke}
              strokeWidth={t.strokeWidth * 0.85}
            />
          ))}
          <circle
            cx="0"
            cy="0"
            r="4.2"
            fill={t.isMono ? '#FFFFFF' : '#F3E8C8'}
            stroke={t.stroke}
            strokeWidth={0.85}
          />
          <circle cx="0" cy="0" r="1.4" fill={t.stroke} />
        </g>
      ))}
    </g>
  );
};

/**
 * Tagetes erecta — Garden Marigold (Initial Ref 3, Ref 9, Ref 12, Ref 15)
 * Dense scalloped tiers of warm saffron-ochre petals + secondary side bud.
 */
export const MarigoldSvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gMar = `mar-pet-${uid}`;
  const tiers = [
    { count: 14, r: 44, w: 13, fill: t.petalDark },
    { count: 12, r: 34, w: 11, fill: t.petalMid },
    { count: 9, r: 22, w: 9, fill: t.petalLight },
  ];

  return (
    <g>
      <defs>
        <radialGradient id={gMar} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor={t.petalLight} />
          <stop offset="65%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalDark} />
        </radialGradient>
      </defs>

      {/* Main stem + side bud stem */}
      <path
        d="M 0 34 C -2 108, 0 182, 2 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1.8}
        strokeLinecap="round"
      />
      <path
        d="M 0 34 C -2 108, 0 182, 2 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path
        d="M 0 120 C 26 92, 46 66, 56 44"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 0.8}
        strokeLinecap="round"
      />
      <path
        d="M 0 120 C 26 92, 46 66, 56 44"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={1.4}
        strokeLinecap="round"
      />

      {/* Side marigold bud (Ref 3 initial) */}
      <g transform="translate(57, 40) rotate(24)">
        <path
          d="M -9 4 C -10 14, 10 14, 9 4 C 6 -4, -6 -4, -9 4 Z"
          fill={t.leafMid}
          stroke={t.stroke}
          strokeWidth={t.strokeWidth * 0.85}
        />
        <path
          d="M -8 2 C -12 -10, 0 -16, 0 -16 C 0 -16, 12 -10, 8 2 Z"
          fill={t.petalMid}
          stroke={t.stroke}
          strokeWidth={t.strokeWidth * 0.85}
        />
      </g>

      {/* Feathered marigold leaf */}
      <path
        d="M -2 148 C -28 134, -44 116, -54 96 C -38 106, -24 112, -16 102 C -14 118, -8 132, -2 148 Z"
        fill={t.leafMid}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.9}
      />

      {/* Ruffled concentric petal tiers */}
      {tiers.map((tier, tIdx) =>
        Array.from({ length: tier.count }, (_, i) => {
          const deg = (i * 360) / tier.count + tIdx * 13;
          return (
            <path
              key={`${tIdx}-${i}`}
              transform={`rotate(${deg})`}
              d={`M 0 0 C -${tier.w} -${tier.r * 0.45}, -${tier.w} -${tier.r}, 0 -${tier.r + 6} C ${tier.w} -${tier.r}, ${tier.w} -${tier.r * 0.45}, 0 0 Z`}
              fill={tIdx === 1 ? `url(#${gMar})` : tier.fill}
              stroke={t.stroke}
              strokeWidth={t.strokeWidth * 0.85}
              strokeLinejoin="round"
            />
          );
        })
      )}

      {/* Tight ruffled heart */}
      <circle
        cx="0"
        cy="0"
        r="9"
        fill={t.petalDark}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.85}
      />
      <path
        d="M -4 -3 C -2 -6, 4 -6, 4 -1 C 4 4, -4 4, -4 0"
        fill="none"
        stroke={t.stroke}
        strokeWidth={0.9}
      />
    </g>
  );
};
