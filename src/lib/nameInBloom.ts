import { ALPHABET_FLOWER_MAP, AlphabetFlowerEntry } from '@/data/alphabetMapping';
import { BOTANICAL_MAP } from '@/data/botanicalCatalog';
import {
  ArrangementStyle,
  BotanicalSpeciesId,
  BouquetConfiguration,
  BouquetItem,
  IllustrationStyle,
  PaperPresetId,
  StemTieStyle,
  TypographyPresetId,
} from '@/types/bouquet';

export const NAME_IN_BLOOM_STORAGE_KEY = 'herbarium-name-in-bloom-handoff-v1';

export interface LetterBloomBreakdown {
  index: number;
  rawLetter: string;
  entry: AlphabetFlowerEntry;
  occurrence: number;
  isRepeat: boolean;
}

export type NameInBloomResult =
  | {
      ok: true;
      displayName: string;
      normalizedLetters: string;
      variationSeed: number;
      breakdown: LetterBloomBreakdown[];
      greeneryNames: string[];
      ribbonLabel: string;
      config: BouquetConfiguration;
    }
  | {
      ok: false;
      error: string;
    };

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalizeNameInput(rawInput: string): {
  displayName: string;
  normalizedLetters: string;
} {
  const displayName = rawInput.trim().replace(/\s+/g, ' ');
  const normalizedLetters = displayName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');

  return { displayName, normalizedLetters };
}

const RIBBON_LABELS: Record<StemTieStyle, string> = {
  none: 'Natural Stems',
  'ivory-ribbon': 'Ivory Silk Bow',
  'blush-ribbon': 'Blush Silk Bow',
  'coral-ribbon': 'Coral Silk Bow',
  'sage-wrap': 'Sage Linen Wrap',
  'line-ribbon': 'Ink-Drawn Ribbon',
};

const WARM_SPECIES = new Set<BotanicalSpeciesId>([
  'poppy',
  'marigold',
  'tiger-lily',
  'daffodil',
  'carnation',
  'rose',
]);

export function generateNameBouquet(
  rawInput: string,
  variationSeed = 0
): NameInBloomResult {
  const { displayName, normalizedLetters } = normalizeNameInput(rawInput);

  if (!normalizedLetters) {
    return {
      ok: false,
      error:
        'Please enter a name containing at least one letter (A–Z) so we can compose its botanical bouquet.',
    };
  }

  const baseSeed = hashString(`${normalizedLetters}#v${variationSeed}`);
  const rng = createRng(baseSeed);

  // 1. Analyze every letter and track repeats
  const counts: Record<string, number> = {};
  const breakdown: LetterBloomBreakdown[] = [];

  for (let i = 0; i < normalizedLetters.length; i++) {
    const ch = normalizedLetters[i];
    const entry = ALPHABET_FLOWER_MAP[ch];
    if (!entry) continue;
    counts[ch] = (counts[ch] || 0) + 1;
    breakdown.push({
      index: i,
      rawLetter: ch,
      entry,
      occurrence: counts[ch],
      isRepeat: counts[ch] > 1,
    });
  }

  const len = breakdown.length;
  const isVeryShort = len <= 2;
  const isShort = len <= 4;
  const isLong = len >= 9;

  // 2. Determine overall botanical warmth to choose complementary greenery & ribbon
  const warmCount = breakdown.filter((b) => WARM_SPECIES.has(b.entry.speciesId)).length;
  const warmRatio = warmCount / Math.max(1, len);

  const greeneryPool: BotanicalSpeciesId[] =
    warmRatio >= 0.55
      ? ['olive-sprig', 'fern-frond', 'babys-breath']
      : warmRatio <= 0.35
        ? ['eucalyptus', 'babys-breath', 'olive-sprig']
        : ['eucalyptus', 'fern-frond', 'babys-breath', 'olive-sprig'];

  const greeneryCount = isVeryShort ? 3 : isShort ? 3 : isLong ? 4 : 3;
  const selectedGreeneryIds: BotanicalSpeciesId[] = [];
  for (let g = 0; g < greeneryCount; g++) {
    selectedGreeneryIds.push(greeneryPool[(g + variationSeed) % greeneryPool.length]);
  }

  const ribbonChoices: StemTieStyle[] =
    warmRatio >= 0.55
      ? ['ivory-ribbon', 'coral-ribbon', 'sage-wrap']
      : ['blush-ribbon', 'ivory-ribbon', 'sage-wrap'];
  const stemTie = ribbonChoices[(baseSeed + variationSeed) % ribbonChoices.length];

  // 3. Choose technique, paper, and typography driven by name + variationSeed
  const styleChoices: IllustrationStyle[] = ['ink-hatched', 'watercolor'];
  const illustrationStyle = styleChoices[(Math.floor(rng() * 2) + variationSeed) % 2];

  const paperChoices: PaperPresetId[] =
    warmRatio >= 0.5
      ? ['blush-ivory', 'antique-rag', 'warm-parchment']
      : ['stone-mat', 'antique-rag', 'oatmeal-linen'];
  const paperId = paperChoices[(baseSeed + variationSeed) % paperChoices.length];

  const typographyChoices: TypographyPresetId[] = [
    'grandma-middot-divider',
    'james-bold-serif',
    'garcia-script-pipes',
  ];
  const typographyPreset = typographyChoices[variationSeed % typographyChoices.length];

  const arrangementStyle: ArrangementStyle = isVeryShort
    ? 'minimalist-trio'
    : len >= 7 || variationSeed % 2 === 1
      ? 'airy-garden'
      : 'hand-tied-dense';

  // 4. Build natural dome slots by botanical role (preventing overcrowding on long names)
  // Cap large focal blooms at 4 so long names remain airy & legible
  let largeFocalUsed = 0;

  const spireSlots = [
    { x: 454, y: 248, rot: 2, s: 1.05, z: 8 },
    { x: 358, y: 286, rot: -16, s: 0.96, z: 9 },
    { x: 548, y: 288, rot: 17, s: 0.96, z: 10 },
    { x: 406, y: 264, rot: -8, s: 0.86, z: 7 },
    { x: 504, y: 268, rot: 9, s: 0.86, z: 7 },
  ];

  const focalSlots = [
    { x: 446, y: 414, rot: -4, s: 1.12, z: 17 },
    { x: 368, y: 374, rot: -15, s: 1.04, z: 15 },
    { x: 530, y: 382, rot: 16, s: 1.04, z: 16 },
    { x: 394, y: 492, rot: -11, s: 1.0, z: 19 },
    { x: 506, y: 496, rot: 12, s: 0.98, z: 20 },
    { x: 452, y: 326, rot: 4, s: 0.9, z: 13 },
    { x: 312, y: 442, rot: -23, s: 0.84, z: 14 },
    { x: 584, y: 444, rot: 22, s: 0.84, z: 14 },
  ];

  const supportSlots = [
    { x: 326, y: 344, rot: -22, s: 0.94, z: 12 },
    { x: 572, y: 348, rot: 23, s: 0.94, z: 13 },
    { x: 286, y: 422, rot: -28, s: 0.9, z: 12 },
    { x: 612, y: 426, rot: 28, s: 0.9, z: 13 },
    { x: 346, y: 528, rot: -18, s: 0.86, z: 18 },
    { x: 556, y: 526, rot: 19, s: 0.86, z: 18 },
    { x: 266, y: 356, rot: -32, s: 0.8, z: 11 },
    { x: 634, y: 362, rot: 31, s: 0.8, z: 11 },
    { x: 450, y: 544, rot: 3, s: 0.82, z: 21 },
    { x: 304, y: 498, rot: -25, s: 0.78, z: 16 },
    { x: 596, y: 500, rot: 25, s: 0.78, z: 16 },
  ];

  // For single-letter or 2-letter names, center the hero bloom(s) gracefully
  const items: BouquetItem[] = [];

  // Greenery framing stems (background layers + subtle foreground sprig weave when 3+ stems)
  const greenerySlots = isVeryShort
    ? [
        { x: 366, y: 416, rot: -24, s: 1.04, z: 3 },
        { x: 534, y: 410, rot: 24, s: 1.04, z: 4 },
        { x: 452, y: 308, rot: -3, s: 1.06, z: 2 },
      ]
    : [
        { x: 314, y: 476, rot: -35, s: 1.12, z: 3 },
        { x: 586, y: 468, rot: 35, s: 1.1, z: 4 },
        { x: 448, y: 240, rot: variationSeed % 2 === 0 ? -5 : 6, s: 1.1, z: 2 },
        { x: 544, y: 528, rot: 26, s: 0.92, z: 15 },
      ];

  selectedGreeneryIds.forEach((gId, idx) => {
    const slot = greenerySlots[idx % greenerySlots.length];
    const jx = (rng() - 0.5) * 20;
    const jy = (rng() - 0.5) * 18;
    const jr = (rng() - 0.5) * 8;
    const meta = BOTANICAL_MAP[gId];
    items.push({
      uid: `nib-g-${variationSeed}-${idx}`,
      speciesId: gId,
      x: Math.round(slot.x + jx),
      y: Math.round(slot.y + jy),
      rotation: Math.round(slot.rot + jr),
      scale: Number(((meta?.defaultScale ?? 1) * slot.s).toFixed(2)),
      zIndex: slot.z,
      colorHex: meta?.defaultColor,
      accentHex: meta?.colorOptions[0]?.accent,
      flipX: slot.rot < -8,
    });
  });

  // Sort blooms carefully so spires go to spireSlots, primary focals to focalSlots, repeats/overflow to supportSlots
  let spireIdx = 0;
  let focalIdx = 0;
  let supportIdx = 0;

  // Cap total flower stems at 16 so even 24-letter names stay crisp (while all letters show in breakdown & key)
  const renderList = breakdown.slice(0, 16);

  renderList.forEach((b, idx) => {
    const { entry, isRepeat } = b;
    const meta = BOTANICAL_MAP[entry.speciesId];
    const jx = (rng() - 0.5) * 22;
    const jy = (rng() - 0.5) * 18;
    const jr = (rng() - 0.5) * 10;

    let slot;
    let roleScaleMod = 1.0;

    if (isVeryShort) {
      // Hero centered or balanced pair for 1–2 letter names
      if (len === 1) {
        slot = { x: 450, y: 392, rot: variationSeed % 2 === 0 ? -3 : 4, s: 1.24, z: 16 };
      } else {
        slot =
          idx === 0
            ? { x: 412, y: 372, rot: -12, s: 1.12, z: 15 }
            : { x: 496, y: 422, rot: 14, s: 1.06, z: 17 };
      }
    } else if (entry.role === 'spire' && !isRepeat && spireIdx < spireSlots.length) {
      slot = spireSlots[(spireIdx + variationSeed) % spireSlots.length];
      spireIdx++;
    } else if (entry.role === 'focal' && !isRepeat && largeFocalUsed < 4 && focalIdx < focalSlots.length) {
      slot = focalSlots[(focalIdx + variationSeed) % focalSlots.length];
      focalIdx++;
      largeFocalUsed++;
    } else {
      slot = supportSlots[(supportIdx + variationSeed * 2) % supportSlots.length];
      supportIdx++;
      if (isRepeat) roleScaleMod = 0.84;
      if (isLong) roleScaleMod *= 0.9;
    }

    // Gentle overcrowding shrink factor for 10+ letter names
    const densityFactor = len >= 12 ? 0.84 : len >= 8 ? 0.91 : 1.0;
    const computedScale = Math.max(
      0.68,
      Math.min(
        1.32,
        (meta?.defaultScale ?? 1) * slot.s * roleScaleMod * densityFactor * (0.96 + rng() * 0.08)
      )
    );

    items.push({
      uid: `nib-f-${variationSeed}-${idx}-${entry.letter}`,
      speciesId: entry.speciesId,
      x: Math.max(170, Math.min(730, Math.round(slot.x + jx))),
      y: Math.max(205, Math.min(575, Math.round(slot.y + jy))),
      rotation: Math.round(slot.rot + jr),
      scale: Number(computedScale.toFixed(2)),
      zIndex: slot.z + (isRepeat ? 2 : 0),
      colorHex: entry.colorHex,
      accentHex: entry.accentHex,
      flipX: slot.rot < -10 || (isRepeat && slot.rot >= 0),
    });
  });

  const inkMap: Record<PaperPresetId, string> = {
    'blush-ivory': '#0E0C0B',
    'antique-rag': '#241408',
    'warm-parchment': '#241408',
    'tea-parchment': '#241408',
    'oatmeal-linen': '#3A322C',
    'stone-mat': '#45423E',
    'cotton-white': '#1E1D1B',
  };

  const letterKeyList =
    normalizedLetters.length <= 14
      ? normalizedLetters.split('')
      : displayName
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toUpperCase()
          .split(/[\s-]+/)
          .map((part) => part.replace(/[^A-Z]/g, ''))
          .filter(Boolean);

  const config: BouquetConfiguration = {
    presetId: `name-in-bloom-${normalizedLetters}`,
    illustrationStyle,
    arrangementStyle,
    items,
    stemTie,
    showGiftTag: len <= 7 && variationSeed % 2 === 1,
    giftTagText: displayName.length <= 12 ? displayName : 'For You',
    paperId,
    paperTexture: paperId === 'oatmeal-linen' ? 'woven-linen' : 'smooth-cotton',
    paperGrainOpacity: 0.38,
    showApricotWash: warmRatio >= 0.5 && illustrationStyle === 'ink-hatched',
    showBee: len >= 5 && variationSeed % 3 === 1,
    showButterfly: len >= 4 && variationSeed % 3 === 2,
    showInnerBorder: false,
    frameStyle: 'none',
    titleText: displayName,
    namesList: letterKeyList,
    nameSeparator: '•',
    subtitleText: 'NAME IN BLOOM',
    showHairlineDivider: true,
    overlayStemNote: displayName,
    overlayCornerNote: 'Name in Bloom',
    typographyPreset,
    titleFontSize: typographyPreset === 'james-bold-serif' ? 58 : 66,
    namesFontSize: 16,
    letterSpacing: 2.6,
    textAlignment: 'center',
    textPlacement: 'bottom-classic',
    inkColor: inkMap[paperId] || '#241408',
  };

  const uniqueGreeneryNames = Array.from(
    new Set(selectedGreeneryIds.map((id) => BOTANICAL_MAP[id]?.name || id))
  );

  return {
    ok: true,
    displayName,
    normalizedLetters,
    variationSeed,
    breakdown,
    greeneryNames: uniqueGreeneryNames,
    ribbonLabel: RIBBON_LABELS[stemTie],
    config,
  };
}
