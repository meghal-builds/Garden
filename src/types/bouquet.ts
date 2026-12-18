export type IllustrationStyle = 'ink-hatched' | 'watercolor' | 'monochrome';

export type PaperPresetId =
  | 'blush-ivory'
  | 'antique-rag'
  | 'warm-parchment'
  | 'tea-parchment'
  | 'oatmeal-linen'
  | 'stone-mat'
  | 'cotton-white';

export type PaperTextureType =
  | 'smooth-cotton'
  | 'woven-linen'
  | 'aged-crinkled'
  | 'deckled-parchment';

export type FrameStyle =
  | 'none'
  | 'black-gallery'
  | 'weathered-oak'
  | 'thin-brass'
  | 'double-mat';

export type StemTieStyle =
  | 'none'
  | 'ivory-ribbon'
  | 'blush-ribbon'
  | 'coral-ribbon'
  | 'sage-wrap'
  | 'line-ribbon';

export type BotanicalSpeciesId =
  | 'poppy'
  | 'daffodil'
  | 'lily-of-valley'
  | 'chrysanthemum'
  | 'daisy'
  | 'tiger-lily'
  | 'carnation'
  | 'rose'
  | 'delphinium'
  | 'marigold'
  | 'pansy'
  | 'cosmos'
  | 'bluebell'
  | 'morning-glory'
  | 'eucalyptus'
  | 'olive-sprig'
  | 'fern-frond'
  | 'babys-breath';

export type BotanicalCategory = 'flower' | 'greenery';

export interface BotanicalSpeciesMeta {
  id: BotanicalSpeciesId;
  name: string;
  latinName: string;
  birthMonth?: string;
  category: BotanicalCategory;
  defaultColor: string;
  colorOptions: { label: string; hex: string; accent: string }[];
  defaultScale: number;
  description: string;
}

export interface BouquetItem {
  uid: string;
  speciesId: BotanicalSpeciesId;
  /** Center X in SVG canvas coordinates (0..900) */
  x: number;
  /** Center Y in SVG canvas coordinates (0..1200) */
  y: number;
  /** Rotation in degrees (-180..180) */
  rotation: number;
  /** Scale multiplier (0.45..1.85) */
  scale: number;
  /** Layer index (higher renders in front) */
  zIndex: number;
  /** Optional custom color tint hex override */
  colorHex?: string;
  accentHex?: string;
  /** Optional horizontal flip for organic asymmetry */
  flipX?: boolean;
}

export type TypographyPresetId =
  | 'garcia-script-pipes'
  | 'grandma-middot-divider'
  | 'brown-serif-script'
  | 'james-bold-serif'
  | 'aubrey-top-border'
  | 'william-single-script'
  | 'overlay-dedication';

export type NameSeparator = '|' | '•' | '-' | ',';

export type TextAlignment = 'center' | 'left' | 'right';

export type TextPlacement =
  | 'bottom-classic'
  | 'bottom-compact'
  | 'top-border'
  | 'overlay-artwork';

export type ArrangementStyle = 'hand-tied-dense' | 'airy-garden' | 'minimalist-trio';

export interface BouquetConfiguration {
  presetId: string;
  illustrationStyle: IllustrationStyle;
  arrangementStyle: ArrangementStyle;
  items: BouquetItem[];

  // Stem tie & keepsake details
  stemTie: StemTieStyle;
  showGiftTag: boolean;
  giftTagText: string;

  // Background & botanical motifs
  paperId: PaperPresetId;
  paperTexture: PaperTextureType;
  paperGrainOpacity: number;
  showApricotWash: boolean;
  showBee: boolean;
  showButterfly: boolean;
  showInnerBorder: boolean;

  // Preview frame (studio display & optional framed download)
  frameStyle: FrameStyle;

  // Personalization text
  titleText: string;
  namesList: string[];
  nameSeparator: NameSeparator;
  subtitleText: string;
  showHairlineDivider: boolean;
  overlayStemNote: string;
  overlayCornerNote: string;

  // Typography customization
  typographyPreset: TypographyPresetId;
  titleFontSize: number;
  namesFontSize: number;
  letterSpacing: number;
  textAlignment: TextAlignment;
  textPlacement: TextPlacement;
  inkColor: string;
}

export interface ReferencePreset {
  id: string;
  label: string;
  referenceSource: string;
  subtitle: string;
  config: BouquetConfiguration;
}
