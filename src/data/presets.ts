import {
  ArrangementStyle,
  BouquetConfiguration,
  BouquetItem,
  BotanicalSpeciesId,
  ReferencePreset,
} from '@/types/bouquet';
import { BOTANICAL_MAP } from './botanicalCatalog';

/**
 * Deterministic pseudo-random offset from index + uid so compositions feel organic
 * and hand-arranged rather than mechanically gridded, while staying reproducible.
 */
function seededJitter(seedStr: string, index: number): number {
  let h = 2166136261 ^ index;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000 - 0.5; // -0.5 .. +0.5
}

/**
 * Generates balanced, asymmetrical, hand-arranged botanical stem coordinates
 * inside the 900x1200 artwork canvas. Stems converge toward the waist at (450, 655).
 */
export function computeAutoLayout(
  speciesIds: { uid: string; speciesId: BotanicalSpeciesId; colorHex?: string; accentHex?: string }[],
  style: ArrangementStyle
): BouquetItem[] {
  const count = speciesIds.length;
  if (count === 0) return [];

  const flowers = speciesIds.filter((s) => BOTANICAL_MAP[s.speciesId]?.category !== 'greenery');
  const greenery = speciesIds.filter((s) => BOTANICAL_MAP[s.speciesId]?.category === 'greenery');

  if (style === 'minimalist-trio') {
    // Sculptural asymmetrical ikebana-inspired trio / minimal bundle (Ref 6 & Ref 8)
    const minSlots = [
      { x: 446, y: 318, rot: -3, scale: 1.06, z: 14 },
      { x: 356, y: 412, rot: -20, scale: 0.94, z: 12 },
      { x: 542, y: 432, rot: 19, scale: 0.92, z: 16 },
      { x: 454, y: 500, rot: 7, scale: 0.88, z: 18 },
      { x: 382, y: 345, rot: -14, scale: 0.84, z: 9 },
      { x: 516, y: 342, rot: 15, scale: 0.84, z: 10 },
    ];
    return speciesIds.map((entry, idx) => {
      const slot = minSlots[idx % minSlots.length];
      const ring = Math.floor(idx / minSlots.length);
      const jitter = seededJitter(entry.uid, idx);
      const isGreenery = BOTANICAL_MAP[entry.speciesId]?.category === 'greenery';
      const rawX = slot.x + jitter * 18 + ring * (idx % 2 === 0 ? 28 : -28);
      const rawY = slot.y + jitter * 12 + (ring > 0 ? 22 : 0);
      return {
        uid: entry.uid,
        speciesId: entry.speciesId,
        x: Math.max(190, Math.min(710, Math.round(rawX))),
        y: Math.max(215, Math.min(560, Math.round(rawY))),
        rotation: Math.round(slot.rot + jitter * 8),
        scale: Number(
          ((BOTANICAL_MAP[entry.speciesId]?.defaultScale ?? 1) * slot.scale).toFixed(2)
        ),
        zIndex: isGreenery ? Math.max(2, slot.z - 6) : slot.z + idx,
        colorHex: entry.colorHex,
        accentHex: entry.accentHex,
        flipX: slot.rot < -8,
      };
    });
  }

  // Separate greenery backdrop slots vs. role-matched bloom slots so florals feel naturally hand-arranged
  const greeneryDenseSlots = [
    { x: 318, y: 498, rot: -38, scale: 1.16, z: 3 },
    { x: 572, y: 488, rot: 38, scale: 1.12, z: 4 },
    { x: 448, y: 256, rot: -5, scale: 1.12, z: 2 },
    { x: 274, y: 366, rot: -42, scale: 1.02, z: 5 },
    { x: 545, y: 536, rot: 26, scale: 0.94, z: 17 }, // Subtle foreground collar greenery
  ];

  const greeneryAirySlots = [
    { x: 316, y: 338, rot: -30, scale: 1.1, z: 3 },
    { x: 586, y: 332, rot: 29, scale: 1.1, z: 4 },
    { x: 284, y: 492, rot: -40, scale: 1.04, z: 5 },
    { x: 604, y: 496, rot: 38, scale: 1.0, z: 6 },
    { x: 458, y: 224, rot: 6, scale: 1.12, z: 2 },
  ];

  // Classic Hand-Tied Dense: lush asymmetrical teardrop with strong focal heart & cascading fringe
  const denseCrownSlots = [
    { x: 458, y: 258, rot: 4, scale: 1.08, z: 10 },
    { x: 368, y: 286, rot: -16, scale: 0.96, z: 9 },
    { x: 546, y: 292, rot: 17, scale: 0.96, z: 11 },
  ];
  const denseFocalSlots = [
    { x: 438, y: 424, rot: -5, scale: 1.16, z: 16 },
    { x: 358, y: 364, rot: -18, scale: 1.06, z: 13 },
    { x: 536, y: 376, rot: 19, scale: 1.08, z: 14 },
    { x: 374, y: 504, rot: -14, scale: 1.06, z: 18 },
    { x: 504, y: 522, rot: 15, scale: 1.0, z: 19 },
  ];
  const denseSupportSlots = [
    { x: 282, y: 356, rot: -29, scale: 0.92, z: 12 },
    { x: 612, y: 416, rot: 28, scale: 0.92, z: 13 },
    { x: 312, y: 548, rot: -26, scale: 0.84, z: 17 },
    { x: 568, y: 536, rot: 24, scale: 0.86, z: 20 },
    { x: 466, y: 322, rot: 6, scale: 0.9, z: 12 },
    { x: 258, y: 446, rot: -34, scale: 0.82, z: 11 },
  ];

  // Airy Wildflower Garden: taller negative-space spires, wider asymmetric sweep & varied bloom sizes
  const airyCrownSlots = [
    { x: 468, y: 236, rot: 5, scale: 1.06, z: 9 },
    { x: 344, y: 312, rot: -21, scale: 0.94, z: 10 },
    { x: 568, y: 306, rot: 22, scale: 0.96, z: 11 },
  ];
  const airyFocalSlots = [
    { x: 452, y: 392, rot: -4, scale: 1.1, z: 15 },
    { x: 348, y: 432, rot: -22, scale: 1.02, z: 14 },
    { x: 556, y: 424, rot: 21, scale: 1.04, z: 16 },
    { x: 404, y: 514, rot: 8, scale: 0.98, z: 18 },
    { x: 528, y: 518, rot: 16, scale: 1.02, z: 19 },
  ];
  const airySupportSlots = [
    { x: 288, y: 474, rot: -33, scale: 0.88, z: 13 },
    { x: 614, y: 468, rot: 31, scale: 0.88, z: 15 },
    { x: 244, y: 378, rot: -37, scale: 0.82, z: 8 },
    { x: 646, y: 384, rot: 35, scale: 0.82, z: 9 },
    { x: 462, y: 556, rot: -8, scale: 0.84, z: 20 },
  ];

  const gSlots = style === 'airy-garden' ? greeneryAirySlots : greeneryDenseSlots;
  const crownPool = style === 'airy-garden' ? airyCrownSlots : denseCrownSlots;
  const focalPool = style === 'airy-garden' ? airyFocalSlots : denseFocalSlots;
  const supportPool = style === 'airy-garden' ? airySupportSlots : denseSupportSlots;

  const arrangedGreenery: BouquetItem[] = greenery.map((entry, idx) => {
    const slot = gSlots[idx % gSlots.length];
    const j = seededJitter(entry.uid, idx);
    return {
      uid: entry.uid,
      speciesId: entry.speciesId,
      x: Math.round(slot.x + j * 16),
      y: Math.round(slot.y + j * 14),
      rotation: Math.round(slot.rot + j * 7),
      scale: Number(
        ((BOTANICAL_MAP[entry.speciesId]?.defaultScale ?? 1) * slot.scale).toFixed(2)
      ),
      zIndex: slot.z,
      colorHex: entry.colorHex,
      accentHex: entry.accentHex,
      flipX: slot.rot < -10,
    };
  });

  const SPIRE_SET = new Set<BotanicalSpeciesId>(['delphinium', 'bluebell']);
  const FOCAL_SET = new Set<BotanicalSpeciesId>([
    'poppy',
    'rose',
    'chrysanthemum',
    'marigold',
    'tiger-lily',
    'carnation',
  ]);

  let cIdx = 0;
  let fIdx = 0;
  let sIdx = 0;

  const arrangedFlowers: BouquetItem[] = flowers.map((entry, idx) => {
    const j = seededJitter(entry.uid, idx + 7);
    const isSpire = SPIRE_SET.has(entry.speciesId);
    const isFocal = FOCAL_SET.has(entry.speciesId);

    let slot;
    let ring = 0;
    if (isSpire) {
      slot = crownPool[cIdx % crownPool.length];
      ring = Math.floor(cIdx / crownPool.length);
      cIdx++;
    } else if (isFocal) {
      slot = focalPool[fIdx % focalPool.length];
      ring = Math.floor(fIdx / focalPool.length);
      fIdx++;
    } else {
      slot = supportPool[sIdx % supportPool.length];
      ring = Math.floor(sIdx / supportPool.length);
      sIdx++;
    }

    const rawX = slot.x + j * 18 + ring * (idx % 2 === 0 ? 22 : -22);
    const rawY = slot.y + j * 14 - (isSpire ? 14 : 0) - ring * 10;
    return {
      uid: entry.uid,
      speciesId: entry.speciesId,
      x: Math.max(170, Math.min(730, Math.round(rawX))),
      y: Math.max(205, Math.min(585, Math.round(rawY))),
      rotation: Math.round(slot.rot + j * 9),
      scale: Number(
        ((BOTANICAL_MAP[entry.speciesId]?.defaultScale ?? 1) * slot.scale * (1 + j * 0.1)).toFixed(2)
      ),
      zIndex: slot.z + ring * 3,
      colorHex: entry.colorHex,
      accentHex: entry.accentHex,
      flipX: slot.rot < -10,
    };
  });

  return [...arrangedGreenery, ...arrangedFlowers];
}

export const REFERENCE_PRESETS: ReferencePreset[] = [
  {
    id: 'garcia-heirloom',
    label: 'The Garcia Family',
    referenceSource: 'Initial Ref 1 & Ref 10',
    subtitle: 'Ink-hatched bouquet, apricot watercolor wash, script & typewriter pipes',
    config: {
      presetId: 'garcia-heirloom',
      illustrationStyle: 'ink-hatched',
      arrangementStyle: 'hand-tied-dense',
      items: [
        { uid: 'g-1', speciesId: 'olive-sprig', x: 350, y: 525, rotation: -34, scale: 1.15, zIndex: 4, flipX: true },
        { uid: 'g-2', speciesId: 'olive-sprig', x: 545, y: 515, rotation: 38, scale: 1.12, zIndex: 5 },
        { uid: 'g-3', speciesId: 'poppy', x: 455, y: 270, rotation: 4, scale: 1.24, zIndex: 12, colorHex: '#D54724', accentHex: '#8F2612' },
        { uid: 'g-4', speciesId: 'lily-of-valley', x: 270, y: 340, rotation: -22, scale: 1.1, zIndex: 13, flipX: true },
        { uid: 'g-5', speciesId: 'lily-of-valley', x: 615, y: 410, rotation: 24, scale: 1.02, zIndex: 14 },
        { uid: 'g-6', speciesId: 'daffodil', x: 530, y: 395, rotation: 18, scale: 1.08, zIndex: 16, colorHex: '#E6D752', accentHex: '#C8A51F' },
        { uid: 'g-7', speciesId: 'chrysanthemum', x: 365, y: 475, rotation: -12, scale: 1.12, zIndex: 18, colorHex: '#B6A96D', accentHex: '#7A7243' },
        { uid: 'g-8', speciesId: 'chrysanthemum', x: 475, y: 545, rotation: 14, scale: 0.96, zIndex: 19, colorHex: '#D9CFB4', accentHex: '#9B8E6E' },
      ],
      stemTie: 'none',
      showGiftTag: false,
      giftTagText: 'With Love',
      paperId: 'blush-ivory',
      paperTexture: 'smooth-cotton',
      paperGrainOpacity: 0.35,
      showApricotWash: true,
      showBee: false,
      showButterfly: false,
      showInnerBorder: false,
      frameStyle: 'none',
      titleText: 'The Garcia Family',
      namesList: ['Liam', 'Ava', 'Charlotte', 'Aidan', 'Kieran'],
      nameSeparator: '|',
      subtitleText: '',
      showHairlineDivider: false,
      overlayStemNote: 'best mom ever',
      overlayCornerNote: 'Love, Sophia & Mark',
      typographyPreset: 'garcia-script-pipes',
      titleFontSize: 64,
      namesFontSize: 21,
      letterSpacing: 1.5,
      textAlignment: 'center',
      textPlacement: 'bottom-classic',
      inkColor: '#0E0C0B',
    },
  },
  {
    id: 'grandmas-garden',
    label: "Grandma's Garden",
    referenceSource: 'Initial Ref 3 & Ref 9',
    subtitle: 'Airy garden stems, middot uppercase names, diamond divider & serif subtitle',
    config: {
      presetId: 'grandmas-garden',
      illustrationStyle: 'ink-hatched',
      arrangementStyle: 'airy-garden',
      items: [
        { uid: 'gg-1', speciesId: 'olive-sprig', x: 330, y: 345, rotation: -26, scale: 1.05, zIndex: 4, flipX: true, colorHex: '#868D72', accentHex: '#555C45' },
        { uid: 'gg-2', speciesId: 'olive-sprig', x: 575, y: 340, rotation: 24, scale: 1.05, zIndex: 5, colorHex: '#868D72', accentHex: '#555C45' },
        { uid: 'gg-3', speciesId: 'delphinium', x: 465, y: 265, rotation: 4, scale: 1.06, zIndex: 8, colorHex: '#9DB4C9', accentHex: '#5C768F' },
        { uid: 'gg-4', speciesId: 'delphinium', x: 350, y: 390, rotation: -22, scale: 0.92, zIndex: 9, colorHex: '#B36056', accentHex: '#75332B' },
        { uid: 'gg-5', speciesId: 'marigold', x: 565, y: 385, rotation: 20, scale: 0.98, zIndex: 11, colorHex: '#C98C58', accentHex: '#8E4E24' },
        { uid: 'gg-6', speciesId: 'daisy', x: 465, y: 395, rotation: -4, scale: 1.0, zIndex: 14, colorHex: '#EADCD3', accentHex: '#D4A537' },
        { uid: 'gg-7', speciesId: 'cosmos', x: 325, y: 490, rotation: -24, scale: 0.96, zIndex: 15, colorHex: '#A3ADB6', accentHex: '#627285' },
        { uid: 'gg-8', speciesId: 'daisy', x: 415, y: 520, rotation: 8, scale: 0.96, zIndex: 17, colorHex: '#EADCD3', accentHex: '#D4A537' },
        { uid: 'gg-9', speciesId: 'daffodil', x: 535, y: 515, rotation: 16, scale: 1.02, zIndex: 18, colorHex: '#DDCB78', accentHex: '#B89428' },
      ],
      stemTie: 'none',
      showGiftTag: false,
      giftTagText: 'With Love',
      paperId: 'stone-mat',
      paperTexture: 'smooth-cotton',
      paperGrainOpacity: 0.45,
      showApricotWash: false,
      showBee: false,
      showButterfly: false,
      showInnerBorder: false,
      frameStyle: 'weathered-oak',
      titleText: "Grandma's Garden",
      namesList: ['KENETH', 'TRACIE', 'MANUEL', 'DENNY', 'LAUREL', 'NIGEL', 'JASMINE'],
      nameSeparator: '•',
      subtitleText: 'BLOOMING SINCE 1990',
      showHairlineDivider: true,
      overlayStemNote: 'best mom ever',
      overlayCornerNote: 'Love, Sophia & Mark',
      typographyPreset: 'grandma-middot-divider',
      titleFontSize: 66,
      namesFontSize: 16,
      letterSpacing: 2.0,
      textAlignment: 'center',
      textPlacement: 'bottom-classic',
      inkColor: '#45423E',
    },
  },
  {
    id: 'brown-linen',
    label: 'The Brown Family',
    referenceSource: 'Ref 3 — Woven Linen',
    subtitle: 'Oatmeal linen texture, tracked serif heading & cursive hyphenated names',
    config: {
      presetId: 'brown-linen',
      illustrationStyle: 'ink-hatched',
      arrangementStyle: 'airy-garden',
      items: [
        { uid: 'br-1', speciesId: 'olive-sprig', x: 350, y: 390, rotation: -24, scale: 1.12, zIndex: 4, flipX: true, colorHex: '#868D72', accentHex: '#555C45' },
        { uid: 'br-2', speciesId: 'fern-frond', x: 530, y: 405, rotation: 24, scale: 1.08, zIndex: 5, colorHex: '#7D926F', accentHex: '#4D6143' },
        { uid: 'br-3', speciesId: 'rose', x: 525, y: 265, rotation: 10, scale: 1.06, zIndex: 10, colorHex: '#B84A45', accentHex: '#6B201E' },
        { uid: 'br-4', speciesId: 'daffodil', x: 455, y: 400, rotation: -4, scale: 0.98, zIndex: 12, colorHex: '#F0E9B8', accentHex: '#D8B744' },
        { uid: 'br-5', speciesId: 'poppy', x: 365, y: 485, rotation: -18, scale: 1.02, zIndex: 14, colorHex: '#B93424', accentHex: '#6B1912' },
        { uid: 'br-6', speciesId: 'cosmos', x: 480, y: 505, rotation: 10, scale: 1.0, zIndex: 16, colorHex: '#E6D752', accentHex: '#C8A51F' },
        { uid: 'br-7', speciesId: 'marigold', x: 560, y: 450, rotation: 22, scale: 0.78, zIndex: 13, colorHex: '#C98C58', accentHex: '#8E4E24' },
      ],
      stemTie: 'none',
      showGiftTag: false,
      giftTagText: 'With Love',
      paperId: 'oatmeal-linen',
      paperTexture: 'woven-linen',
      paperGrainOpacity: 0.55,
      showApricotWash: false,
      showBee: false,
      showButterfly: false,
      showInnerBorder: false,
      frameStyle: 'weathered-oak',
      titleText: 'THE BROWN FAMILY',
      namesList: ['Mark', 'Emily', 'Suzana', 'Anthony'],
      nameSeparator: '-',
      subtitleText: '',
      showHairlineDivider: false,
      overlayStemNote: '',
      overlayCornerNote: '',
      typographyPreset: 'brown-serif-script',
      titleFontSize: 32,
      namesFontSize: 32,
      letterSpacing: 3.5,
      textAlignment: 'center',
      textPlacement: 'bottom-classic',
      inkColor: '#3A322C',
    },
  },
  {
    id: 'marias-neutral-ribbon',
    label: "Maria's Ivory Ribbon",
    referenceSource: 'Ref 2 & Ref 4',
    subtitle: 'Cream daisies & champagne roses tied with sheer ribbon & keepsake tag',
    config: {
      presetId: 'marias-neutral-ribbon',
      illustrationStyle: 'watercolor',
      arrangementStyle: 'hand-tied-dense',
      items: [
        { uid: 'mn-1', speciesId: 'fern-frond', x: 450, y: 270, rotation: 0, scale: 1.15, zIndex: 3, colorHex: '#6E7F66', accentHex: '#45543E' },
        { uid: 'mn-2', speciesId: 'eucalyptus', x: 310, y: 375, rotation: -32, scale: 1.12, zIndex: 4, flipX: true },
        { uid: 'mn-3', speciesId: 'eucalyptus', x: 585, y: 380, rotation: 30, scale: 1.1, zIndex: 5 },
        { uid: 'mn-4', speciesId: 'babys-breath', x: 495, y: 345, rotation: 16, scale: 1.05, zIndex: 7 },
        { uid: 'mn-5', speciesId: 'babys-breath', x: 380, y: 350, rotation: -18, scale: 1.0, zIndex: 8, flipX: true },
        { uid: 'mn-6', speciesId: 'daisy', x: 420, y: 445, rotation: -8, scale: 1.04, zIndex: 13, colorHex: '#F6F0E6', accentHex: '#C9982E' },
        { uid: 'mn-7', speciesId: 'daisy', x: 335, y: 485, rotation: -22, scale: 0.9, zIndex: 14, colorHex: '#F6F0E6', accentHex: '#C9982E' },
        { uid: 'mn-8', speciesId: 'rose', x: 525, y: 470, rotation: 12, scale: 0.98, zIndex: 15, colorHex: '#EFE0CD', accentHex: '#BA9B7C' },
        { uid: 'mn-9', speciesId: 'rose', x: 515, y: 550, rotation: 18, scale: 0.88, zIndex: 17, colorHex: '#EFE0CD', accentHex: '#BA9B7C' },
      ],
      stemTie: 'ivory-ribbon',
      showGiftTag: true,
      giftTagText: 'With Love',
      paperId: 'antique-rag',
      paperTexture: 'smooth-cotton',
      paperGrainOpacity: 0.3,
      showApricotWash: false,
      showBee: false,
      showButterfly: true,
      showInnerBorder: false,
      frameStyle: 'black-gallery',
      titleText: "Maria's Garden",
      namesList: ['Julia', 'Tobias', 'Santiago', 'Chloe', 'Paola', 'Emily'],
      nameSeparator: '|',
      subtitleText: '',
      showHairlineDivider: false,
      overlayStemNote: '',
      overlayCornerNote: '',
      typographyPreset: 'garcia-script-pipes',
      titleFontSize: 64,
      namesFontSize: 19,
      letterSpacing: 1.0,
      textAlignment: 'center',
      textPlacement: 'bottom-classic',
      inkColor: '#241408',
    },
  },
  {
    id: 'fine-line-engraving',
    label: 'Botanical Ink Engraving',
    referenceSource: 'Ref 8 — Monochrome Line Art',
    subtitle: 'Pure monochrome fine-line botanical engraving on cold-press cotton',
    config: {
      presetId: 'fine-line-engraving',
      illustrationStyle: 'monochrome',
      arrangementStyle: 'airy-garden',
      items: [
        { uid: 'fl-1', speciesId: 'olive-sprig', x: 520, y: 350, rotation: 18, scale: 1.08, zIndex: 5 },
        { uid: 'fl-2', speciesId: 'lily-of-valley', x: 375, y: 345, rotation: -14, scale: 1.08, zIndex: 10, flipX: true },
        { uid: 'fl-3', speciesId: 'daffodil', x: 345, y: 470, rotation: -22, scale: 0.96, zIndex: 14 },
        { uid: 'fl-4', speciesId: 'carnation', x: 540, y: 430, rotation: 18, scale: 1.02, zIndex: 15 },
        { uid: 'fl-5', speciesId: 'daisy', x: 445, y: 505, rotation: 4, scale: 0.92, zIndex: 17 },
      ],
      stemTie: 'line-ribbon',
      showGiftTag: false,
      giftTagText: 'With Love',
      paperId: 'cotton-white',
      paperTexture: 'smooth-cotton',
      paperGrainOpacity: 0.55,
      showApricotWash: false,
      showBee: false,
      showButterfly: false,
      showInnerBorder: false,
      frameStyle: 'none',
      titleText: 'Birth Flower Bouquet',
      namesList: ['Natalie', 'Matthew', 'Addison', 'Katie', 'Sophie'],
      nameSeparator: '|',
      subtitleText: 'PERSONALISED EDITION',
      showHairlineDivider: true,
      overlayStemNote: '',
      overlayCornerNote: '',
      typographyPreset: 'grandma-middot-divider',
      titleFontSize: 64,
      namesFontSize: 18,
      letterSpacing: 2.2,
      textAlignment: 'center',
      textPlacement: 'bottom-classic',
      inkColor: '#1E1D1B',
    },
  },
  {
    id: 'james-classical-serif',
    label: 'The James Family',
    referenceSource: 'Ref 13 — Bold Serif & Script Names',
    subtitle: 'High-contrast bold serif heading paired with italic cursive names & blush bow',
    config: {
      presetId: 'james-classical-serif',
      illustrationStyle: 'watercolor',
      arrangementStyle: 'airy-garden',
      items: [
        { uid: 'jm-1', speciesId: 'eucalyptus', x: 325, y: 470, rotation: -34, scale: 1.06, zIndex: 4, flipX: true, colorHex: '#90957F', accentHex: '#5D634F' },
        { uid: 'jm-2', speciesId: 'babys-breath', x: 545, y: 345, rotation: 22, scale: 1.05, zIndex: 5 },
        { uid: 'jm-3', speciesId: 'bluebell', x: 390, y: 310, rotation: -14, scale: 1.08, zIndex: 9, colorHex: '#A59EC7', accentHex: '#615B88' },
        { uid: 'jm-4', speciesId: 'delphinium', x: 520, y: 380, rotation: 16, scale: 0.98, zIndex: 10, colorHex: '#9DB4C9', accentHex: '#5C768F' },
        { uid: 'jm-5', speciesId: 'cosmos', x: 445, y: 390, rotation: -6, scale: 1.04, zIndex: 14, colorHex: '#E5BCC4', accentHex: '#B87283' },
        { uid: 'jm-6', speciesId: 'cosmos', x: 385, y: 465, rotation: -18, scale: 1.0, zIndex: 15, colorHex: '#E5BCC4', accentHex: '#B87283' },
        { uid: 'jm-7', speciesId: 'daisy', x: 495, y: 500, rotation: 14, scale: 0.96, zIndex: 17, colorHex: '#F6F0E6', accentHex: '#C9982E' },
      ],
      stemTie: 'blush-ribbon',
      showGiftTag: false,
      giftTagText: 'With Love',
      paperId: 'warm-parchment',
      paperTexture: 'smooth-cotton',
      paperGrainOpacity: 0.35,
      showApricotWash: false,
      showBee: false,
      showButterfly: false,
      showInnerBorder: false,
      frameStyle: 'thin-brass',
      titleText: 'The James Family',
      namesList: ['Sarah', 'Michael', 'Emily', 'David'],
      nameSeparator: ',',
      subtitleText: '',
      showHairlineDivider: false,
      overlayStemNote: '',
      overlayCornerNote: '',
      typographyPreset: 'james-bold-serif',
      titleFontSize: 54,
      namesFontSize: 30,
      letterSpacing: 0.6,
      textAlignment: 'center',
      textPlacement: 'bottom-classic',
      inkColor: '#241408',
    },
  },
  {
    id: 'anderson-pollinators',
    label: 'The Anderson Garden',
    referenceSource: 'Ref 15 & Initial Ref 2',
    subtitle: 'Redouté-luminous watercolor florals with illustrated honeybee & butterfly',
    config: {
      presetId: 'anderson-pollinators',
      illustrationStyle: 'watercolor',
      arrangementStyle: 'hand-tied-dense',
      items: [
        { uid: 'an-1', speciesId: 'olive-sprig', x: 450, y: 545, rotation: 6, scale: 1.04, zIndex: 4 },
        { uid: 'an-2', speciesId: 'chrysanthemum', x: 365, y: 315, rotation: -12, scale: 1.15, zIndex: 10, colorHex: '#C1657C', accentHex: '#833349' },
        { uid: 'an-3', speciesId: 'morning-glory', x: 545, y: 315, rotation: 18, scale: 1.06, zIndex: 11, colorHex: '#919CD4', accentHex: '#4E5AA6' },
        { uid: 'an-4', speciesId: 'daffodil', x: 455, y: 405, rotation: 6, scale: 1.08, zIndex: 14, colorHex: '#E6D752', accentHex: '#C8A51F' },
        { uid: 'an-5', speciesId: 'daisy', x: 315, y: 445, rotation: -22, scale: 1.04, zIndex: 15, colorHex: '#F6F0E6', accentHex: '#C9982E' },
        { uid: 'an-6', speciesId: 'marigold', x: 590, y: 435, rotation: 22, scale: 1.06, zIndex: 16, colorHex: '#E3942A', accentHex: '#A85212' },
        { uid: 'an-7', speciesId: 'cosmos', x: 525, y: 530, rotation: 14, scale: 0.98, zIndex: 17, colorHex: '#D8BBE0', accentHex: '#966FA8' },
        { uid: 'an-8', speciesId: 'pansy', x: 390, y: 555, rotation: -8, scale: 1.04, zIndex: 19, colorHex: '#6D649E', accentHex: '#371472' },
      ],
      stemTie: 'none',
      showGiftTag: false,
      giftTagText: 'With Love',
      paperId: 'antique-rag',
      paperTexture: 'smooth-cotton',
      paperGrainOpacity: 0.4,
      showApricotWash: false,
      showBee: true,
      showButterfly: true,
      showInnerBorder: false,
      frameStyle: 'none',
      titleText: 'The Anderson Family',
      namesList: [],
      nameSeparator: '|',
      subtitleText: '',
      showHairlineDivider: false,
      overlayStemNote: '',
      overlayCornerNote: '',
      typographyPreset: 'william-single-script',
      titleFontSize: 60,
      namesFontSize: 18,
      letterSpacing: 1.0,
      textAlignment: 'center',
      textPlacement: 'bottom-classic',
      inkColor: '#241408',
    },
  },
  {
    id: 'aubrey-top-border',
    label: 'Aubrey — Top Nameplate',
    referenceSource: 'Ref 16 — Top-Broken Border & Ribbon',
    subtitle: 'Stone cotton paper, sepia hairline border broken at top & flowing line ribbon',
    config: {
      presetId: 'aubrey-top-border',
      illustrationStyle: 'ink-hatched',
      arrangementStyle: 'airy-garden',
      items: [
        { uid: 'au-1', speciesId: 'olive-sprig', x: 365, y: 535, rotation: -38, scale: 1.08, zIndex: 4, flipX: true, colorHex: '#6D7230', accentHex: '#424C22' },
        { uid: 'au-2', speciesId: 'olive-sprig', x: 540, y: 525, rotation: 36, scale: 1.08, zIndex: 5, colorHex: '#6D7230', accentHex: '#424C22' },
        { uid: 'au-3', speciesId: 'bluebell', x: 460, y: 315, rotation: 4, scale: 1.15, zIndex: 9, colorHex: '#8B89AC', accentHex: '#4C4A6E' },
        { uid: 'au-4', speciesId: 'delphinium', x: 375, y: 390, rotation: -20, scale: 0.96, zIndex: 11, colorHex: '#A3ADB6', accentHex: '#627285' },
        { uid: 'au-5', speciesId: 'morning-glory', x: 550, y: 420, rotation: 24, scale: 0.96, zIndex: 13, colorHex: '#F2E7DF', accentHex: '#A88C7E' },
        { uid: 'au-6', speciesId: 'cosmos', x: 430, y: 495, rotation: -12, scale: 0.92, zIndex: 15, colorHex: '#E5BCC4', accentHex: '#B87283' },
        { uid: 'au-7', speciesId: 'morning-glory', x: 320, y: 445, rotation: -26, scale: 0.88, zIndex: 12, colorHex: '#F2E7DF', accentHex: '#A88C7E' },
      ],
      stemTie: 'line-ribbon',
      showGiftTag: false,
      giftTagText: 'With Love',
      paperId: 'stone-mat',
      paperTexture: 'smooth-cotton',
      paperGrainOpacity: 0.35,
      showApricotWash: false,
      showBee: false,
      showButterfly: false,
      showInnerBorder: true,
      frameStyle: 'double-mat',
      titleText: 'AUBREY',
      namesList: [],
      nameSeparator: '•',
      subtitleText: '',
      showHairlineDivider: false,
      overlayStemNote: '',
      overlayCornerNote: '',
      typographyPreset: 'aubrey-top-border',
      titleFontSize: 34,
      namesFontSize: 16,
      letterSpacing: 4.5,
      textAlignment: 'center',
      textPlacement: 'top-border',
      inkColor: '#3A2A22',
    },
  },
  {
    id: 'aunties-deckled-parchment',
    label: "Auntie's Parchment",
    referenceSource: 'Ref 5 & Ref 12',
    subtitle: 'Deckled tea-stained parchment, wrapped two-line names & aged patina',
    config: {
      presetId: 'aunties-deckled-parchment',
      illustrationStyle: 'ink-hatched',
      arrangementStyle: 'hand-tied-dense',
      items: [
        { uid: 'ap-1', speciesId: 'olive-sprig', x: 330, y: 375, rotation: -26, scale: 1.06, zIndex: 4, flipX: true },
        { uid: 'ap-2', speciesId: 'delphinium', x: 435, y: 280, rotation: -6, scale: 1.05, zIndex: 8, colorHex: '#B36056', accentHex: '#75332B' },
        { uid: 'ap-3', speciesId: 'daisy', x: 540, y: 330, rotation: 20, scale: 0.98, zIndex: 10, colorHex: '#EADCD3', accentHex: '#D4A537' },
        { uid: 'ap-4', speciesId: 'tiger-lily', x: 340, y: 385, rotation: -22, scale: 0.96, zIndex: 12, colorHex: '#E2AC5C', accentHex: '#8E3D1C' },
        { uid: 'ap-5', speciesId: 'daisy', x: 485, y: 420, rotation: 8, scale: 0.94, zIndex: 14, colorHex: '#EADCD3', accentHex: '#D4A537' },
        { uid: 'ap-6', speciesId: 'daffodil', x: 425, y: 470, rotation: -12, scale: 0.96, zIndex: 16, colorHex: '#E6D752', accentHex: '#C8A51F' },
        { uid: 'ap-7', speciesId: 'rose', x: 395, y: 555, rotation: -14, scale: 0.94, zIndex: 18, colorHex: '#DC8C7E', accentHex: '#9C4C42' },
        { uid: 'ap-8', speciesId: 'lily-of-valley', x: 565, y: 495, rotation: 22, scale: 0.98, zIndex: 15 },
      ],
      stemTie: 'none',
      showGiftTag: false,
      giftTagText: 'With Love',
      paperId: 'tea-parchment',
      paperTexture: 'deckled-parchment',
      paperGrainOpacity: 0.65,
      showApricotWash: false,
      showBee: false,
      showButterfly: false,
      showInnerBorder: false,
      frameStyle: 'thin-brass',
      titleText: "Auntie's Flowers",
      namesList: ['Cindy', 'Helen', 'Anna', 'Josh', 'Daniel', 'Mia', 'Tracy', 'Jacob'],
      nameSeparator: '|',
      subtitleText: '',
      showHairlineDivider: false,
      overlayStemNote: '',
      overlayCornerNote: '',
      typographyPreset: 'garcia-script-pipes',
      titleFontSize: 66,
      namesFontSize: 20,
      letterSpacing: 1.0,
      textAlignment: 'center',
      textPlacement: 'bottom-classic',
      inkColor: '#241408',
    },
  },
  {
    id: 'overlay-dedication',
    label: 'Direct Dedication Overlay',
    referenceSource: 'Ref 14 & Ref 6',
    subtitle: 'Focal script name over blooms, stem-aligned note & corner signature',
    config: {
      presetId: 'overlay-dedication',
      illustrationStyle: 'watercolor',
      arrangementStyle: 'airy-garden',
      items: [
        { uid: 'od-1', speciesId: 'fern-frond', x: 340, y: 465, rotation: -28, scale: 1.08, zIndex: 4, flipX: true },
        { uid: 'od-2', speciesId: 'eucalyptus', x: 550, y: 450, rotation: 28, scale: 1.06, zIndex: 5 },
        { uid: 'od-3', speciesId: 'carnation', x: 475, y: 315, rotation: 8, scale: 1.12, zIndex: 11, colorHex: '#C76574', accentHex: '#7E2B39' },
        { uid: 'od-4', speciesId: 'daisy', x: 365, y: 370, rotation: -18, scale: 1.04, zIndex: 13, colorHex: '#F6F0E6', accentHex: '#C9982E' },
        { uid: 'od-5', speciesId: 'poppy', x: 435, y: 465, rotation: -6, scale: 1.14, zIndex: 15, colorHex: '#D54724', accentHex: '#8F2612' },
        { uid: 'od-6', speciesId: 'marigold', x: 545, y: 495, rotation: 20, scale: 0.96, zIndex: 14, colorHex: '#E3942A', accentHex: '#A85212' },
      ],
      stemTie: 'coral-ribbon',
      showGiftTag: false,
      giftTagText: 'With Love',
      paperId: 'blush-ivory',
      paperTexture: 'aged-crinkled',
      paperGrainOpacity: 0.4,
      showApricotWash: true,
      showBee: false,
      showButterfly: false,
      showInnerBorder: false,
      frameStyle: 'black-gallery',
      titleText: 'Anna',
      namesList: ['Sophia', 'Mark'],
      nameSeparator: ',',
      subtitleText: '',
      showHairlineDivider: false,
      overlayStemNote: 'best mom ever',
      overlayCornerNote: 'Love, Sophia & Mark',
      typographyPreset: 'overlay-dedication',
      titleFontSize: 82,
      namesFontSize: 22,
      letterSpacing: 1.0,
      textAlignment: 'center',
      textPlacement: 'overlay-artwork',
      inkColor: '#241408',
    },
  },
];

export const DEFAULT_BOUQUET_CONFIG: BouquetConfiguration = REFERENCE_PRESETS[0].config;
