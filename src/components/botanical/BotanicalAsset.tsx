import React from 'react';
import { BOTANICAL_MAP } from '@/data/botanicalCatalog';
import { BotanicalSpeciesId, IllustrationStyle } from '@/types/bouquet';
import { getBotanicalTokens } from './botanicalHelpers';
import {
  ChrysanthemumSvg,
  DaffodilSvg,
  DaisySvg,
  LilyOfValleySvg,
  PoppySvg,
} from './flowers/ClassicHeroFlowers';
import {
  CarnationSvg,
  DelphiniumSvg,
  MarigoldSvg,
  RoseSvg,
  TigerLilySvg,
} from './flowers/RedouteAndGardenFlowers';
import {
  BluebellSvg,
  CosmosSvg,
  MorningGlorySvg,
  PansySvg,
} from './flowers/WildflowerAndBellFlowers';
import {
  BabysBreathSvg,
  EucalyptusSvg,
  FernFrondSvg,
  OliveSprigSvg,
} from './flowers/GreeneryStems';

export interface BotanicalAssetProps {
  uid: string;
  speciesId: BotanicalSpeciesId;
  mode: IllustrationStyle;
  colorHex?: string;
  accentHex?: string;
}

export const BotanicalAsset: React.FC<BotanicalAssetProps> = ({
  uid,
  speciesId,
  mode,
  colorHex,
  accentHex,
}) => {
  const meta = BOTANICAL_MAP[speciesId];
  const resolvedColor = colorHex || meta?.defaultColor || '#D54724';
  const resolvedAccent =
    accentHex ||
    meta?.colorOptions.find((c) => c.hex.toUpperCase() === resolvedColor.toUpperCase())?.accent ||
    meta?.colorOptions[0]?.accent ||
    '#5E3A28';

  const tokens = getBotanicalTokens(mode, resolvedColor, resolvedAccent);

  switch (speciesId) {
    case 'poppy':
      return <PoppySvg uid={uid} tokens={tokens} />;
    case 'daffodil':
      return <DaffodilSvg uid={uid} tokens={tokens} />;
    case 'lily-of-valley':
      return <LilyOfValleySvg uid={uid} tokens={tokens} />;
    case 'chrysanthemum':
      return <ChrysanthemumSvg uid={uid} tokens={tokens} />;
    case 'daisy':
      return <DaisySvg uid={uid} tokens={tokens} />;
    case 'tiger-lily':
      return <TigerLilySvg uid={uid} tokens={tokens} />;
    case 'carnation':
      return <CarnationSvg uid={uid} tokens={tokens} />;
    case 'rose':
      return <RoseSvg uid={uid} tokens={tokens} />;
    case 'delphinium':
      return <DelphiniumSvg uid={uid} tokens={tokens} />;
    case 'marigold':
      return <MarigoldSvg uid={uid} tokens={tokens} />;
    case 'pansy':
      return <PansySvg uid={uid} tokens={tokens} />;
    case 'cosmos':
      return <CosmosSvg uid={uid} tokens={tokens} />;
    case 'bluebell':
      return <BluebellSvg uid={uid} tokens={tokens} />;
    case 'morning-glory':
      return <MorningGlorySvg uid={uid} tokens={tokens} />;
    case 'eucalyptus':
      return <EucalyptusSvg uid={uid} tokens={tokens} />;
    case 'olive-sprig':
      return <OliveSprigSvg uid={uid} tokens={tokens} />;
    case 'fern-frond':
      return <FernFrondSvg uid={uid} tokens={tokens} />;
    case 'babys-breath':
      return <BabysBreathSvg uid={uid} tokens={tokens} />;
    default:
      return <DaisySvg uid={uid} tokens={tokens} />;
  }
};
