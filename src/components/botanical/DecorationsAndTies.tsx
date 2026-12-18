import React from 'react';
import { IllustrationStyle, StemTieStyle } from '@/types/bouquet';

interface StemTieProps {
  style: StemTieStyle;
  mode: IllustrationStyle;
  uid?: string;
}

/**
 * Hand-tied ribbons & stem wraps centered around the stem convergence point (450, 665).
 */
export const StemTieSvg: React.FC<StemTieProps> = ({ style, mode, uid = 'tie' }) => {
  if (style === 'none') return null;

  const isMono = mode === 'monochrome';
  const stroke = isMono ? '#1E1D1B' : mode === 'watercolor' ? '#6D564A' : '#241408';
  const strokeW = mode === 'watercolor' ? 0.9 : 1.35;

  if (style === 'sage-wrap') {
    const fill = isMono ? '#F4F1EA' : '#7A8C78';
    const dark = isMono ? '#E5E0D5' : '#556653';
    return (
      <g transform="translate(450, 655)">
        {/* Flowing trailing sage ribbon tails */}
        <path
          d="M -16 4 C -58 26, -98 32, -138 22 C -112 36, -68 34, -14 14 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW}
        />
        <path
          d="M 16 4 C 58 24, 100 28, 142 18 C 114 34, 70 32, 14 14 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW}
        />
        {/* Wrapped twine/cloth band */}
        <path
          d="M -22 -12 C -8 -16, 8 -16, 22 -12 L 24 14 C 8 18, -8 18, -24 14 Z"
          fill={dark}
          stroke={stroke}
          strokeWidth={strokeW}
        />
        <path d="M -22 -4 Q 0 -1, 22 -4 M -23 5 Q 0 8, 23 5" fill="none" stroke={stroke} strokeWidth={0.9} />
      </g>
    );
  }

  if (style === 'line-ribbon') {
    const fill = isMono ? '#FCFBF8' : '#F4ECE2';
    return (
      <g transform="translate(450, 660)">
        {/* Oversized flowing ink-drawn loops & tails (Ref 16 / Ref 8) */}
        <path
          d="M -12 -6 C -68 -24, -124 8, -94 58 C -72 86, -24 44, -8 8 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW * 1.05}
        />
        <path
          d="M 12 -6 C 68 -24, 124 8, 94 58 C 72 86, 24 44, 8 8 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW * 1.05}
        />
        <path
          d="M -10 10 C -34 46, -54 88, -68 118 L -46 106 L -40 124 C -24 84, -12 42, -4 14 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW}
        />
        <path
          d="M 10 10 C 34 46, 54 88, 68 118 L 46 106 L 40 124 C 24 84, 12 42, 4 14 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeW}
        />
        <ellipse cx="0" cy="2" rx="14" ry="11" fill={fill} stroke={stroke} strokeWidth={strokeW} />
      </g>
    );
  }

  // Silk/sheer bow variants (Ref 2, Ref 4, Ref 6, Ref 13)
  const colorMap: Record<string, { light: string; mid: string; dark: string }> = {
    'ivory-ribbon': { light: '#FBF7F0', mid: '#EDE3D4', dark: '#C8B8A2' },
    'blush-ribbon': { light: '#F8ECE9', mid: '#E8CBC4', dark: '#C49A92' },
    'coral-ribbon': { light: '#F6C9B8', mid: '#DF9278', dark: '#B35D44' },
  };
  const pal = isMono
    ? { light: '#FFFFFF', mid: '#F1EDE5', dark: '#D6D0C4' }
    : colorMap[style] || colorMap['ivory-ribbon'];

  const gBow = `bow-grad-${uid}-${style}`;

  return (
    <g transform="translate(450, 655)">
      <defs>
        <linearGradient id={gBow} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={pal.light} />
          <stop offset="65%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.dark} />
        </linearGradient>
      </defs>

      {/* Flowing tails */}
      <path
        d="M -10 8 C -32 42, -52 82, -72 112 C -58 114, -46 104, -36 116 C -22 80, -10 42, -2 14 Z"
        fill={`url(#${gBow})`}
        stroke={stroke}
        strokeWidth={strokeW}
      />
      <path
        d="M 10 8 C 32 42, 52 82, 72 112 C 58 114, 46 104, 36 116 C 22 80, 10 42, 2 14 Z"
        fill={`url(#${gBow})`}
        stroke={stroke}
        strokeWidth={strokeW}
      />

      {/* Left & right bow loops */}
      <path
        d="M -10 -4 C -54 -34, -84 -10, -72 22 C -62 42, -26 24, -8 8 Z"
        fill={`url(#${gBow})`}
        stroke={stroke}
        strokeWidth={strokeW}
      />
      <path
        d="M 10 -4 C 54 -34, 84 -10, 72 22 C 62 42, 26 24, 8 8 Z"
        fill={`url(#${gBow})`}
        stroke={stroke}
        strokeWidth={strokeW}
      />
      {/* Inner loop creases */}
      <path
        d="M -16 1 C -38 -6, -54 0, -56 12 M 16 1 C 38 -6, 54 0, 56 12"
        fill="none"
        stroke={stroke}
        strokeWidth={strokeW * 0.75}
        opacity={0.7}
      />

      {/* Center knot */}
      <rect
        x="-14"
        y="-11"
        width="28"
        height="22"
        rx="8"
        fill={pal.mid}
        stroke={stroke}
        strokeWidth={strokeW}
      />
    </g>
  );
};

/**
 * Small kraft-paper keepsake tag tied to the stems (Ref 4: "With Love").
 */
export const GiftTagSvg: React.FC<{ text: string; mode: IllustrationStyle }> = ({ text, mode }) => {
  const isMono = mode === 'monochrome';
  const stroke = isMono ? '#1E1D1B' : '#5E4632';
  const fill = isMono ? '#F6F4EE' : '#DFC5A4';

  return (
    <g transform="translate(462, 666) rotate(24)">
      {/* Twine loop */}
      <path d="M -8 -6 C -4 -18, 12 -14, 14 2" fill="none" stroke={stroke} strokeWidth={1.1} />
      {/* Tag body */}
      <path
        d="M 8 -6 L 26 -14 L 84 -14 C 88 -14, 90 -12, 90 -8 L 90 22 C 90 26, 88 28, 84 28 L 26 28 L 8 18 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={1.1}
      />
      <circle cx="20" cy="7" r="2.6" fill="#FFFFFF" stroke={stroke} strokeWidth={0.9} />
      <text
        x="55"
        y="12"
        textAnchor="middle"
        fill={stroke}
        fontSize="13"
        fontFamily='"Caveat", cursive'
      >
        {text || 'With Love'}
      </text>
    </g>
  );
};

/**
 * Soft organic dappled peach-apricot watercolor wash behind the bouquet (Initial Ref 1).
 */
export const ApricotWashSvg: React.FC<{ visible: boolean; mode: IllustrationStyle }> = ({
  visible,
  mode,
}) => {
  if (!visible || mode === 'monochrome') return null;
  return (
    <g opacity={0.76}>
      <path
        d="M 445 115 C 545 102, 675 152, 708 258 C 736 346, 718 468, 672 548 C 632 618, 535 675, 442 668 C 345 660, 232 610, 198 518 C 168 438, 165 305, 224 218 C 280 135, 368 124, 445 115 Z"
        fill="#F5DDC3"
        opacity="0.58"
      />
      <path
        d="M 495 150 C 598 164, 678 232, 668 334 C 658 434, 610 542, 504 584 C 410 622, 268 580, 236 476 C 204 374, 248 252, 336 188 C 398 142, 445 142, 495 150 Z"
        fill="#F2D2B4"
        opacity="0.46"
      />
      {/* Organic edge speckles */}
      {[
        [205, 265, 18], [225, 210, 12], [685, 220, 22], [712, 325, 15], [668, 565, 20],
        [248, 595, 24], [385, 682, 16], [525, 668, 14], [182, 395, 14],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#F5DDC3" opacity="0.52" />
      ))}
    </g>
  );
};

/**
 * Illustrated botanical honeybee (Ref 15).
 */
export const HoneybeeSvg: React.FC<{ visible: boolean; mode: IllustrationStyle }> = ({
  visible,
  mode,
}) => {
  if (!visible) return null;
  const isMono = mode === 'monochrome';
  const stroke = isMono ? '#1E1D1B' : '#241408';

  return (
    <g transform="translate(204, 212) rotate(24) scale(0.95)">
      {/* Translucent wings */}
      <ellipse
        cx="-10"
        cy="-12"
        rx="16"
        ry="7"
        transform="rotate(-28 -10 -12)"
        fill={isMono ? '#FFFFFF' : '#F4F1EC'}
        fillOpacity={0.85}
        stroke={stroke}
        strokeWidth={1}
      />
      <ellipse
        cx="-12"
        cy="-4"
        rx="12"
        ry="5"
        transform="rotate(-12 -12 -4)"
        fill={isMono ? '#FFFFFF' : '#F4F1EC'}
        fillOpacity={0.85}
        stroke={stroke}
        strokeWidth={0.9}
      />
      {/* Abdomen */}
      <ellipse
        cx="-6"
        cy="6"
        rx="12"
        ry="7.5"
        fill={isMono ? '#ECE8DE' : '#D9A738'}
        stroke={stroke}
        strokeWidth={1.1}
      />
      <path d="M -11 0 L -11 12 M -6 -1 L -6 13 M -1 0 L -1 12" stroke={stroke} strokeWidth={2.2} />
      {/* Thorax & head */}
      <circle cx="8" cy="4" r="6" fill={isMono ? '#D8D3C8' : '#3C2819'} stroke={stroke} strokeWidth={1} />
      <circle cx="15" cy="3" r="4" fill={stroke} />
      {/* Antennae & legs */}
      <path d="M 18 1 Q 24 -4 26 -7 M 18 4 Q 25 2 28 0" fill="none" stroke={stroke} strokeWidth={0.9} />
      <path d="M 6 10 L 3 16 M 10 10 L 12 16 M -2 12 L -5 17" stroke={stroke} strokeWidth={0.9} />
    </g>
  );
};

/**
 * Illustrated pastel swallowtail / meadow butterfly (Ref 4 & Ref 15).
 */
export const ButterflySvg: React.FC<{ visible: boolean; mode: IllustrationStyle }> = ({
  visible,
  mode,
}) => {
  if (!visible) return null;
  const isMono = mode === 'monochrome';
  const stroke = isMono ? '#1E1D1B' : '#3A2A22';
  const wingTop = isMono ? '#FAF8F2' : '#D4DCF0';
  const wingBot = isMono ? '#EDE9E0' : '#EBC6D2';

  return (
    <g transform="translate(682, 204) rotate(-20) scale(0.95)">
      {/* Upper wings */}
      <path
        d="M -2 0 C -26 -28, -42 -16, -28 6 C -20 14, -8 10, -2 2 Z"
        fill={wingTop}
        stroke={stroke}
        strokeWidth={1.05}
      />
      <path
        d="M 2 0 C 26 -28, 42 -16, 28 6 C 20 14, 8 10, 2 2 Z"
        fill={wingTop}
        stroke={stroke}
        strokeWidth={1.05}
      />
      {/* Lower wings */}
      <path
        d="M -2 4 C -24 8, -28 28, -12 28 C -4 28, -2 16, -2 6 Z"
        fill={wingBot}
        stroke={stroke}
        strokeWidth={1.05}
      />
      <path
        d="M 2 4 C 24 8, 28 28, 12 28 C 4 28, 2 16, 2 6 Z"
        fill={wingBot}
        stroke={stroke}
        strokeWidth={1.05}
      />
      {/* Fine wing venation */}
      <path
        d="M -6 -2 L -24 -12 M -6 2 L -22 2 M 6 -2 L 24 -12 M 6 2 L 22 2"
        stroke={stroke}
        strokeWidth={0.65}
        opacity={0.55}
      />
      {/* Body & antennae */}
      <ellipse cx="0" cy="6" rx="2.2" ry="12" fill={stroke} />
      <path d="M -1 -6 Q -6 -16 -10 -18 M 1 -6 Q 6 -16 10 -18" fill="none" stroke={stroke} strokeWidth={0.9} />
    </g>
  );
};
