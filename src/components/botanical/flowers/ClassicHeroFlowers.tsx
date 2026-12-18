import React from 'react';
import { BotanicalRenderTokens } from '../botanicalHelpers';

export interface FlowerSvgProps {
  uid: string;
  tokens: BotanicalRenderTokens;
}

/**
 * Papaver rhoeas — Vermilion Field Poppy (Initial Ref 1 & Ref 3)
 * Ruffled cupped overlapping petals, dark radiating sepia stamens, golden center & seed pod.
 */
export const PoppySvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gMain = `poppy-main-${uid}`;
  const gBack = `poppy-back-${uid}`;
  const gLeaf = `poppy-leaf-${uid}`;

  return (
    <g>
      <defs>
        <radialGradient id={gMain} cx="50%" cy="62%" r="60%">
          <stop offset="0%" stopColor={t.petalDark} />
          <stop offset="45%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalLight} />
        </radialGradient>
        <linearGradient id={gBack} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={t.petalLight} />
          <stop offset="100%" stopColor={t.petalDark} />
        </linearGradient>
        <linearGradient id={gLeaf} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={t.leafLight} />
          <stop offset="100%" stopColor={t.leafDark} />
        </linearGradient>
      </defs>

      {/* Main stem */}
      <path
        d="M -2 35 C -6 105, -3 175, 4 248"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 2.2}
        strokeLinecap="round"
      />
      <path
        d="M -2 35 C -6 105, -3 175, 4 248"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={2.4}
        strokeLinecap="round"
      />

      {/* Side bud stem + striped botanical poppy bud (Ref 1 & Ref 3) */}
      <path
        d="M 1 135 C 32 90, 56 35, 68 -18"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1.2}
        strokeLinecap="round"
      />
      <path
        d="M 1 135 C 32 90, 56 35, 68 -18"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <g transform="translate(69, -22) rotate(14)">
        <path
          d="M 0 -28 C 14 -22, 18 4, 8 20 C 3 25, -3 25, -8 20 C -18 4, -14 -22, 0 -28 Z"
          fill={`url(#${gLeaf})`}
          stroke={t.stroke}
          strokeWidth={t.strokeWidth}
        />
        <path
          d="M 0 -26 C 6 -12, 6 6, 0 21 C -6 6, -6 -12, 0 -26 Z"
          fill={t.petalMid}
          stroke={t.stroke}
          strokeWidth={t.strokeWidth * 0.75}
        />
        {/* Fine sepal hairs */}
        <path
          d="M -11 -10 L -15 -14 M -12 2 L -16 1 M 11 -10 L 15 -14 M 12 2 L 16 1"
          stroke={t.stroke}
          strokeWidth={0.8}
          opacity={0.7}
        />
      </g>

      {/* Serrated poppy leaf */}
      <path
        d="M -4 145 C -36 128, -56 104, -66 78 C -52 84, -44 76, -38 66 C -30 78, -22 86, -12 88 C -18 106, -12 126, -4 145 Z"
        fill={`url(#${gLeaf})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
        strokeLinejoin="round"
      />

      {/* Back ruffled petals */}
      <path
        d="M -18 -8 C -48 -42, -32 -86, -2 -76 C 14 -88, 42 -82, 48 -56 C 68 -52, 74 -22, 42 4 Z"
        fill={`url(#${gBack})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d="M -68 -18 C -74 -52, -40 -68, -14 -48 C -2 -68, 28 -64, 34 -34 C 12 -8, -44 2, -68 -18 Z"
        fill={`url(#${gMain})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
        strokeLinejoin="round"
      />

      {/* Left & right main ruffled petals */}
      <path
        d="M -4 28 C -46 34, -82 8, -74 -26 C -64 -34, -52 -24, -44 -36 C -30 -32, -16 -12, -2 12 Z"
        fill={`url(#${gMain})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d="M 4 28 C 46 34, 80 6, 72 -28 C 60 -36, 48 -24, 36 -38 C 22 -28, 12 -8, 2 14 Z"
        fill={`url(#${gMain})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
        strokeLinejoin="round"
      />

      {/* Front cupped ruffled petal */}
      <path
        d="M -38 14 C -26 44, 28 46, 42 12 C 32 4, 18 12, 4 6 C -12 10, -24 4, -38 14 Z"
        fill={`url(#${gMain})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
        strokeLinejoin="round"
      />

      {/* Botanical contour hatching lines on petals */}
      <g
        stroke={t.veinStroke}
        strokeWidth={t.veinWidth}
        opacity={t.hatchOpacity}
        fill="none"
        strokeLinecap="round"
      >
        <path d="M -14 -4 C -32 -22, -46 -34, -58 -36" />
        <path d="M -8 -6 C -18 -30, -24 -48, -24 -64" />
        <path d="M 6 -6 C 14 -32, 24 -52, 34 -64" />
        <path d="M 14 -2 C 34 -18, 48 -28, 62 -28" />
        <path d="M -22 14 C -40 16, -54 10, -64 0" />
        <path d="M 22 14 C 40 16, 54 10, 62 -2" />
        <path d="M -12 16 C -14 28, -10 34, -6 38" />
        <path d="M 10 16 C 14 28, 10 34, 6 38" />
      </g>

      {/* Dark poppy center ring + stamens */}
      <ellipse cx="0" cy="-2" rx="22" ry="15" fill={t.centerDark} opacity={0.92} />
      <g stroke={t.isMono ? '#FFFFFF' : '#E5C656'} strokeWidth={1.1} strokeLinecap="round">
        <path d="M -18 -4 L -24 -10 M -14 -10 L -19 -17 M -6 -13 L -8 -20 M 4 -13 L 6 -20 M 13 -10 L 18 -17 M 18 -4 L 24 -10" />
        <path d="M -17 4 L -23 9 M -10 8 L -14 14 M 0 10 L 0 16 M 11 8 L 15 14 M 17 3 L 23 8" />
      </g>
      {/* Central seed capsule */}
      <ellipse
        cx="0"
        cy="-2"
        rx="10"
        ry="7"
        fill={t.isMono ? '#F2EFE8' : '#C6B84E'}
        stroke={t.stroke}
        strokeWidth={1}
      />
      <path d="M -7 -2 L 7 -2 M 0 -7 L 0 3 M -5 -6 L 5 2 M 5 -6 L -5 2" stroke={t.stroke} strokeWidth={0.75} />
    </g>
  );
};

/**
 * Narcissus pseudonarcissus — Spring Daffodil (Initial Ref 1 & Ref 3, Ref 5, Ref 15)
 * Six pointed creamy-yellow tepals with fine veining and fluted golden trumpet corona.
 */
export const DaffodilSvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gTepal = `daff-tepal-${uid}`;
  const gTrumpet = `daff-cup-${uid}`;

  return (
    <g>
      <defs>
        <linearGradient id={gTepal} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={t.petalLight} />
          <stop offset="65%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalDark} />
        </linearGradient>
        <radialGradient id={gTrumpet} cx="45%" cy="45%" r="60%">
          <stop offset="0%" stopColor={t.isMono ? '#FFFFFF' : '#F4D85C'} />
          <stop offset="60%" stopColor={t.isMono ? '#ECE8DF' : t.centerGold} />
          <stop offset="100%" stopColor={t.petalDark} />
        </radialGradient>
      </defs>

      {/* Stem & papery spathe */}
      <path
        d="M -2 24 C -4 96, -2 172, 2 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 2}
        strokeLinecap="round"
      />
      <path
        d="M -2 24 C -4 96, -2 172, 2 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      {/* Slender daffodil blade leaf */}
      <path
        d="M -1 225 C -24 165, -36 105, -32 48 C -22 86, -10 148, 2 225 Z"
        fill={t.leafMid}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.9}
      />

      {/* 6 pointed tepals */}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path
            d="M 0 0 C -18 -14, -22 -44, 0 -64 C 22 -44, 18 -14, 0 0 Z"
            fill={`url(#${gTepal})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth}
            strokeLinejoin="round"
          />
          <path
            d="M 0 -8 L 0 -54 M -5 -16 C -8 -28, -7 -40, -3 -50 M 5 -16 C 8 -28, 7 -40, 3 -50"
            fill="none"
            stroke={t.veinStroke}
            strokeWidth={t.veinWidth}
            opacity={t.veinOpacity}
          />
        </g>
      ))}

      {/* Fluted Trumpet Corona */}
      <path
        d="M -16 -6 C -22 -22, -26 -28, -16 -32 C -8 -36, -4 -30, 0 -34 C 6 -30, 12 -36, 20 -30 C 28 -24, 22 -14, 18 -2 C 20 12, 12 22, 0 22 C -12 22, -20 12, -16 -6 Z"
        fill={`url(#${gTrumpet})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
        strokeLinejoin="round"
      />
      {/* Ruffled trumpet rim & dark inner throat */}
      <ellipse
        cx="2"
        cy="-11"
        rx="14"
        ry="11"
        fill={t.isMono ? '#E5E0D5' : '#9B7514'}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.85}
      />
      {/* Stamens */}
      <g stroke={t.stroke} strokeWidth={0.9}>
        <line x1="2" y1="-11" x2="-4" y2="-17" />
        <line x1="2" y1="-11" x2="7" y2="-17" />
        <line x1="2" y1="-11" x2="2" y2="-4" />
        <circle cx="-4" cy="-17" r="1.8" fill={t.centerGold} />
        <circle cx="7" cy="-17" r="1.8" fill={t.centerGold} />
        <circle cx="2" cy="-4" r="1.8" fill={t.centerGold} />
      </g>
    </g>
  );
};

/**
 * Convallaria majalis — Lily of the Valley Spray (Initial Ref 1, Ref 5, Ref 8, Ref 12)
 * Arching stem with scalloped nodding ivory bells and broad sheathing leaf.
 */
export const LilyOfValleySvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gBell = `lov-bell-${uid}`;
  const bells = [
    { x: -16, y: -62, r: -28, s: 0.65 },
    { x: -24, y: -34, r: -18, s: 0.78 },
    { x: -20, y: -2, r: -10, s: 0.88 },
    { x: -8, y: 30, r: -4, s: 0.94 },
    { x: 6, y: 62, r: 4, s: 0.98 },
    { x: 18, y: 95, r: 10, s: 0.92 },
  ];

  return (
    <g>
      <defs>
        <radialGradient id={gBell} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor={t.isMono ? '#FFFFFF' : '#FCF9F3'} />
          <stop offset="70%" stopColor={t.petalLight} />
          <stop offset="100%" stopColor={t.petalDark} />
        </radialGradient>
      </defs>

      {/* Broad basal sheathing leaf */}
      <path
        d="M 10 225 C -26 170, -44 92, -32 22 C -12 72, 2 146, 14 225 Z"
        fill={t.leafMid}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d="M 10 210 C -14 150, -24 94, -26 42"
        fill="none"
        stroke={t.veinStroke}
        strokeWidth={t.veinWidth}
        opacity={t.veinOpacity}
      />

      {/* Arching main raceme stem */}
      <path
        d="M 10 238 C 16 145, 2 45, -14 -38 C -20 -66, -12 -82, 4 -84"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 0.8}
        strokeLinecap="round"
      />
      <path
        d="M 10 238 C 16 145, 2 45, -14 -38 C -20 -66, -12 -82, 4 -84"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={1.3}
        strokeLinecap="round"
      />

      {/* Nodding bell florets */}
      {bells.map((b, i) => (
        <g key={i} transform={`translate(${b.x}, ${b.y}) rotate(${b.r}) scale(${b.s})`}>
          {/* Pedicel connecting to main stem */}
          <path
            d="M 14 -14 C 6 -16, -2 -12, -4 -2"
            fill="none"
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.85}
            strokeLinecap="round"
          />
          {/* Bell calyx */}
          <path
            d="M -7 -3 C -5 -8, 1 -8, 3 -3 Z"
            fill={t.leafLight}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.75}
          />
          {/* Scalloped nodding bell */}
          <path
            d="M -12 0 C -18 8, -20 18, -16 24 C -11 21, -8 24, -4 26 C 0 23, 5 25, 9 23 C 14 16, 10 5, 2 -1 Z"
            fill={`url(#${gBell})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.95}
            strokeLinejoin="round"
          />
          {/* Subtle shading hatching inside bell */}
          <path
            d="M -10 14 C -10 19, -8 22, -6 24 M -2 15 C -2 20, 0 23, 1 24"
            fill="none"
            stroke={t.veinStroke}
            strokeWidth={t.veinWidth * 0.85}
            opacity={t.hatchOpacity * 0.8}
          />
        </g>
      ))}
    </g>
  );
};

/**
 * Chrysanthemum indicum — Heirloom Chrysanthemum (Initial Ref 1, Ref 10, Ref 15)
 * Dense incurved overlapping petals with rich botanical hatching.
 */
export const ChrysanthemumSvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gOuter = `mum-out-${uid}`;
  const gInner = `mum-in-${uid}`;

  const outerAngles = [0, 28, 56, 84, 112, 140, 168, 196, 224, 252, 280, 308, 336];
  const midAngles = [14, 46, 78, 110, 142, 174, 206, 238, 270, 302, 334];
  const innerAngles = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <g>
      <defs>
        <linearGradient id={gOuter} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={t.petalLight} />
          <stop offset="65%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalDark} />
        </linearGradient>
        <linearGradient id={gInner} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalDark} />
        </linearGradient>
      </defs>

      {/* Stem */}
      <path
        d="M 0 38 C -3 110, 2 180, 4 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 2}
        strokeLinecap="round"
      />
      <path
        d="M 0 38 C -3 110, 2 180, 4 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={2.2}
        strokeLinecap="round"
      />

      {/* Outer ray petals */}
      {outerAngles.map((deg) => (
        <g key={`o-${deg}`} transform={`rotate(${deg})`}>
          <path
            d="M 0 0 C -11 -18, -14 -44, -2 -62 C 8 -46, 11 -18, 0 0 Z"
            fill={`url(#${gOuter})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.9}
            strokeLinejoin="round"
          />
          <path
            d="M -1 -14 L -1 -52"
            stroke={t.veinStroke}
            strokeWidth={t.veinWidth * 0.85}
            opacity={t.hatchOpacity}
          />
        </g>
      ))}

      {/* Mid incurved petals */}
      {midAngles.map((deg) => (
        <g key={`m-${deg}`} transform={`rotate(${deg})`}>
          <path
            d="M 0 0 C -9 -14, -12 -32, 2 -46 C 10 -32, 8 -14, 0 0 Z"
            fill={`url(#${gOuter})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.9}
            strokeLinejoin="round"
          />
          <path
            d="M 0 -10 L 1 -36"
            stroke={t.veinStroke}
            strokeWidth={t.veinWidth * 0.8}
            opacity={t.hatchOpacity}
          />
        </g>
      ))}

      {/* Inner tight florets */}
      {innerAngles.map((deg) => (
        <g key={`i-${deg}`} transform={`rotate(${deg})`}>
          <path
            d="M 0 0 C -7 -10, -8 -22, 2 -28 C 8 -20, 6 -10, 0 0 Z"
            fill={`url(#${gInner})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.85}
          />
        </g>
      ))}

      {/* Stippled core */}
      <circle
        cx="0"
        cy="0"
        r="9"
        fill={t.isMono ? '#ECE8DE' : t.centerGold}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth * 0.85}
      />
      <g fill={t.stroke}>
        <circle cx="-3" cy="-2" r="1" />
        <circle cx="3" cy="-3" r="1" />
        <circle cx="0" cy="2" r="1" />
        <circle cx="-4" cy="3" r="0.9" />
        <circle cx="4" cy="2" r="0.9" />
      </g>
    </g>
  );
};

/**
 * Bellis perennis — English Meadow Daisy (Initial Ref 3, Ref 2, Ref 4, Ref 5, Ref 10, Ref 13, Ref 15)
 * 16 slender grooved petals radiating around a stippled golden pollen cushion.
 */
export const DaisySvg: React.FC<FlowerSvgProps> = ({ uid, tokens: t }) => {
  const gPetal = `daisy-pet-${uid}`;
  const gDisc = `daisy-disc-${uid}`;
  const petals = Array.from({ length: 16 }, (_, i) => i * 22.5);

  return (
    <g>
      <defs>
        <linearGradient id={gPetal} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={t.petalLight} />
          <stop offset="75%" stopColor={t.petalMid} />
          <stop offset="100%" stopColor={t.petalDark} />
        </linearGradient>
        <radialGradient id={gDisc} cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor={t.isMono ? '#FAF7F0' : '#F4D458'} />
          <stop offset="70%" stopColor={t.centerGold} />
          <stop offset="100%" stopColor={t.isMono ? '#D8D1C2' : '#9B6F19'} />
        </radialGradient>
      </defs>

      {/* Stem */}
      <path
        d="M 0 26 C 2 98, -2 175, -2 246"
        fill="none"
        stroke={t.stroke}
        strokeWidth={t.strokeWidth + 1.8}
        strokeLinecap="round"
      />
      <path
        d="M 0 26 C 2 98, -2 175, -2 246"
        fill="none"
        stroke={t.stemColor}
        strokeWidth={2}
        strokeLinecap="round"
      />

      {/* Radiating ray petals */}
      {petals.map((deg, idx) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <path
            d={`M -4 -14 C -8 -34, -8 -54, ${idx % 2 === 0 ? 0 : 1} -62 C 8 -54, 8 -34, 4 -14 Z`}
            fill={`url(#${gPetal})`}
            stroke={t.stroke}
            strokeWidth={t.strokeWidth * 0.9}
            strokeLinejoin="round"
          />
          <path
            d="M -1 -20 L -1 -52 M 1.5 -20 L 1.5 -48"
            stroke={t.veinStroke}
            strokeWidth={t.veinWidth * 0.8}
            opacity={t.hatchOpacity * 0.85}
          />
        </g>
      ))}

      {/* Stippled golden disc */}
      <circle
        cx="0"
        cy="0"
        r="19"
        fill={`url(#${gDisc})`}
        stroke={t.stroke}
        strokeWidth={t.strokeWidth}
      />
      <circle
        cx="0"
        cy="0"
        r="13"
        fill="none"
        stroke={t.stroke}
        strokeWidth={0.7}
        strokeDasharray="2 2.5"
        opacity={0.75}
      />
      {/* Botanical stipple dots */}
      <g fill={t.stroke} opacity={0.7}>
        {[
          [-6, -6], [0, -8], [7, -5], [-8, 1], [0, 0], [8, 2], [-5, 7], [2, 8], [6, 7], [-2, -3], [4, -1], [-3, 4],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="1.15" />
        ))}
      </g>
    </g>
  );
};
