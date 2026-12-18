import { IllustrationStyle } from '@/types/bouquet';

export interface BotanicalRenderTokens {
  mode: IllustrationStyle;
  isMono: boolean;
  isWatercolor: boolean;
  stroke: string;
  strokeWidth: number;
  veinStroke: string;
  veinWidth: number;
  veinOpacity: number;
  hatchOpacity: number;
  petalLight: string;
  petalMid: string;
  petalDark: string;
  centerGold: string;
  centerDark: string;
  leafLight: string;
  leafMid: string;
  leafDark: string;
  stemColor: string;
}

function clamp(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [180, 140, 120];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex(r1 * (1 - w) + r2 * w, g1 * (1 - w) + g2 * w, b1 * (1 - w) + b2 * w);
}

export function getBotanicalTokens(
  mode: IllustrationStyle,
  colorHex: string,
  accentHex: string
): BotanicalRenderTokens {
  const isMono = mode === 'monochrome';
  const isWatercolor = mode === 'watercolor';

  if (isMono) {
    return {
      mode,
      isMono: true,
      isWatercolor: false,
      stroke: '#1E1D1B',
      strokeWidth: 1.45,
      veinStroke: '#1E1D1B',
      veinWidth: 0.75,
      veinOpacity: 0.75,
      hatchOpacity: 0.72,
      petalLight: '#FCFBF8',
      petalMid: '#F5F2EB',
      petalDark: '#E6E1D6',
      centerGold: '#EAE5D8',
      centerDark: '#1E1D1B',
      leafLight: '#F7F5F0',
      leafMid: '#EDEAE1',
      leafDark: '#DDD8CB',
      stemColor: '#1E1D1B',
    };
  }

  if (isWatercolor) {
    return {
      mode,
      isMono: false,
      isWatercolor: true,
      stroke: mixHex(accentHex, '#3D3128', 0.45),
      strokeWidth: 0.65,
      veinStroke: mixHex(accentHex, '#241408', 0.35),
      veinWidth: 0.6,
      veinOpacity: 0.38,
      hatchOpacity: 0.14,
      petalLight: mixHex(colorHex, '#FFFDF9', 0.42),
      petalMid: colorHex,
      petalDark: mixHex(colorHex, accentHex, 0.75),
      centerGold: '#E6C245',
      centerDark: '#5A3B1E',
      leafLight: '#9CAF95',
      leafMid: '#7A8C78',
      leafDark: '#51634E',
      stemColor: '#6D7F68',
    };
  }

  // Default: ink-hatched (Ref 1 initial / Ref 10 / Ref 3 / Ref 5)
  return {
    mode,
    isMono: false,
    isWatercolor: false,
    stroke: '#241408',
    strokeWidth: 1.35,
    veinStroke: '#241408',
    veinWidth: 0.75,
    veinOpacity: 0.62,
    hatchOpacity: 0.52,
    petalLight: mixHex(colorHex, '#FDF7EF', 0.25),
    petalMid: colorHex,
    petalDark: mixHex(colorHex, accentHex, 0.65),
    centerGold: '#D8B43C',
    centerDark: '#241408',
    leafLight: '#8E9958',
    leafMid: '#6D7230',
    leafDark: '#484D20',
    stemColor: '#5B612A',
  };
}
