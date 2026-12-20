'use client';

import React, { useMemo } from 'react';
import { BOTANICAL_MAP, PAPER_PRESETS } from '@/data/botanicalCatalog';
import { BouquetConfiguration, BouquetItem, FrameStyle } from '@/types/bouquet';
import { BotanicalAsset } from '../botanical/BotanicalAsset';
import {
  ApricotWashSvg,
  ButterflySvg,
  GiftTagSvg,
  HoneybeeSvg,
  StemTieSvg,
} from '../botanical/DecorationsAndTies';

export interface BouquetArtworkSvgProps {
  config: BouquetConfiguration;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  className?: string;
  interactive?: boolean;
  selectedUid?: string | null;
  onSelectItem?: (uid: string | null) => void;
  onStartDrag?: (e: React.PointerEvent, item: BouquetItem) => void;
  onStartRotate?: (e: React.PointerEvent, item: BouquetItem) => void;
  onStartScale?: (e: React.PointerEvent, item: BouquetItem) => void;
  instanceId?: string;
}

export function getFrameArtTransform(frameStyle: FrameStyle): {
  insetX: number;
  insetY: number;
  scaleX: number;
  scaleY: number;
} {
  switch (frameStyle) {
    case 'black-gallery':
      return { insetX: 28, insetY: 28, scaleX: 844 / 900, scaleY: 1144 / 1200 };
    case 'weathered-oak':
      return { insetX: 40, insetY: 40, scaleX: 820 / 900, scaleY: 1120 / 1200 };
    case 'thin-brass':
      return { insetX: 22, insetY: 22, scaleX: 856 / 900, scaleY: 1156 / 1200 };
    case 'double-mat':
      return { insetX: 68, insetY: 68, scaleX: 764 / 900, scaleY: 1064 / 1200 };
    default:
      return { insetX: 0, insetY: 0, scaleX: 1, scaleY: 1 };
  }
}

/**
 * Wraps long titles cleanly on word/hyphen boundaries into up to 3 balanced lines
 * so long family names remain readable instead of shrinking excessively onto 1 line.
 */
function wrapTitleIntoLines(
  text: string,
  desiredSize: number,
  letterSpacing: number,
  maxWidth: number,
  charRatio: number
): { lines: string[]; fontSize: number } {
  const clean = text.trim();
  if (!clean) return { lines: [], fontSize: desiredSize };

  const estLineWidth = (str: string, sz: number) =>
    str.length * (sz * charRatio + letterSpacing);

  // If it already fits at desiredSize (or close to it, >= 82% of desired), keep single line
  if (estLineWidth(clean, desiredSize) <= maxWidth) {
    return { lines: [clean], fontSize: desiredSize };
  }

  // Split into words (keeping hyphens attached to the preceding part when breaking long hyphenated words)
  const rawTokens = clean.replace(/-/g, '- ').split(/\s+/).filter(Boolean);
  if (rawTokens.length <= 1) {
    const fitted = Math.max(24, Math.floor((desiredSize * maxWidth) / Math.max(1, estLineWidth(clean, 1))));
    return { lines: [clean], fontSize: Math.min(desiredSize, fitted) };
  }

  // Try 2 balanced lines first
  const totalLen = clean.length;
  let bestSplit = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < rawTokens.length; i++) {
    const left = rawTokens.slice(0, i).join(' ').replace(/-\s+/g, '-');
    const right = rawTokens.slice(i).join(' ').replace(/-\s+/g, '-');
    // Avoid lonely short orphan word if we have 3+ tokens
    if (rawTokens.length >= 3 && (right.length <= 5 || left.length <= 4)) continue;
    const diff = Math.abs(left.length - right.length);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i;
    }
  }

  const twoLines = [
    rawTokens.slice(0, bestSplit).join(' ').replace(/-\s+/g, '-'),
    rawTokens.slice(bestSplit).join(' ').replace(/-\s+/g, '-'),
  ];
  const maxTwoLen = Math.max(twoLines[0].length, twoLines[1].length);
  const twoLineEst = maxTwoLen * (desiredSize * charRatio + letterSpacing);

  // If 2 lines fit cleanly with at most gentle scaling (down to 62% of desiredSize, min 28px), use 2 lines
  if (twoLineEst <= maxWidth * 1.65 || rawTokens.length < 3) {
    const fitted =
      twoLineEst <= maxWidth
        ? desiredSize
        : Math.max(26, Math.floor((desiredSize * maxWidth) / Math.max(1, maxTwoLen * charRatio + letterSpacing)));
    return { lines: twoLines, fontSize: Math.min(desiredSize, fitted) };
  }

  // Otherwise distribute cleanly across 3 balanced lines
  const perLineTarget = totalLen / 3;
  const threeLines: string[] = [];
  let buf = '';
  for (const tok of rawTokens) {
    const joined = buf ? `${buf} ${tok}`.replace(/-\s+/g, '-') : tok;
    if (joined.length > perLineTarget + 3 && buf && threeLines.length < 2) {
      threeLines.push(buf);
      buf = tok;
    } else {
      buf = joined;
    }
  }
  if (buf) threeLines.push(buf);

  const longestThree = threeLines.reduce((a, b) => (b.length > a.length ? b : a), '');
  const threeEst = longestThree.length * (desiredSize * charRatio + letterSpacing);
  const fittedThree =
    threeEst <= maxWidth
      ? desiredSize
      : Math.max(24, Math.floor((desiredSize * maxWidth) / Math.max(1, longestThree.length * charRatio + letterSpacing)));
  return { lines: threeLines, fontSize: Math.min(desiredSize, fittedThree) };
}

/**
 * Distributes recipient names evenly across balanced lines so no single orphan
 * word sits unnecessarily alone on an extra line.
 */
function splitNamesIntoLines(names: string[], separator: string): string[] {
  const clean = names.map((n) => n.trim()).filter(Boolean);
  if (clean.length === 0) return [];
  const joinStr = separator === ',' ? ', ' : ` ${separator} `;
  const single = clean.join(joinStr);
  if (single.length <= 42 || clean.length <= 3) {
    return [single];
  }

  const targetLines = Math.min(4, Math.max(2, Math.ceil(single.length / 38)));
  const totalChars = clean.reduce((acc, n) => acc + n.length + joinStr.length, 0);
  const targetPerLine = totalChars / targetLines;

  const lines: string[] = [];
  let bucket: string[] = [];
  let bucketChars = 0;

  clean.forEach((name, idx) => {
    const remainingItems = clean.length - idx;
    const remainingLines = targetLines - lines.length;
    const nextChars = bucketChars + name.length + (bucket.length > 0 ? joinStr.length : 0);

    // Prevent orphan: keep at least 2 items for the final line whenever possible
    const wouldLeaveSingleOrphan =
      remainingLines === 2 && remainingItems === 2 && bucket.length >= 2;

    if (
      bucket.length > 0 &&
      lines.length < targetLines - 1 &&
      (nextChars > targetPerLine * 1.08 || wouldLeaveSingleOrphan) &&
      remainingItems >= remainingLines
    ) {
      lines.push(bucket.join(joinStr));
      bucket = [name];
      bucketChars = name.length;
    } else {
      bucket.push(name);
      bucketChars = nextChars;
    }
  });

  if (bucket.length > 0) {
    lines.push(bucket.join(joinStr));
  }
  return lines;
}

/**
 * Estimates horizontal text width inside the 900px canvas and gently scales down
 * overly long titles/names so typography never clips past poster or border margins.
 */
function fitFontSize(
  text: string,
  desiredSize: number,
  letterSpacing: number,
  maxWidth: number,
  charRatio: number,
  minSize: number
): number {
  if (!text) return desiredSize;
  const est = text.length * (desiredSize * charRatio + letterSpacing);
  if (est <= maxWidth) return desiredSize;
  return Math.max(minSize, Math.floor((desiredSize * maxWidth) / est));
}

export const BouquetArtworkSvg: React.FC<BouquetArtworkSvgProps> = ({
  config,
  svgRef,
  className = '',
  interactive = false,
  selectedUid = null,
  onSelectItem,
  onStartDrag,
  onStartRotate,
  onStartScale,
  instanceId = 'studio',
}) => {
  const paper = useMemo(
    () => PAPER_PRESETS.find((p) => p.id === config.paperId) || PAPER_PRESETS[0],
    [config.paperId]
  );

  const sortedItems = useMemo(
    () => [...config.items].sort((a, b) => a.zIndex - b.zIndex),
    [config.items]
  );

  const nameLines = useMemo(
    () => splitNamesIntoLines(config.namesList, config.nameSeparator),
    [config.namesList, config.nameSeparator]
  );

  const selectedItem = useMemo(
    () => sortedItems.find((it) => it.uid === selectedUid) || null,
    [sortedItems, selectedUid]
  );

  const frameTx = useMemo(() => getFrameArtTransform(config.frameStyle), [config.frameStyle]);

  // Typography placement coordinates inside 900x1200 artwork coordinate space
  const alignAnchor =
    config.textAlignment === 'left'
      ? 'start'
      : config.textAlignment === 'right'
        ? 'end'
        : 'middle';
  const alignX =
    config.textAlignment === 'left' ? 105 : config.textAlignment === 'right' ? 795 : 450;

  const isCompact = config.textPlacement === 'bottom-compact';
  const isTopBorder = config.textPlacement === 'top-border';
  const isOverlay = config.textPlacement === 'overlay-artwork';

  const getTypographyStyles = () => {
    switch (config.typographyPreset) {
      case 'garcia-script-pipes':
        return {
          titleFont: '"Homemade Apple", "Alex Brush", cursive',
          titleWeight: 400,
          titleStyle: 'normal',
          titleRatio: 0.56,
          namesFont: '"Courier Prime", "Courier New", monospace',
          namesTransform: 'none' as const,
          namesRatio: 0.62,
          subtitleFont: '"Cormorant Garamond", Georgia, serif',
        };
      case 'grandma-middot-divider':
        return {
          titleFont: '"Caveat", cursive',
          titleWeight: 500,
          titleStyle: 'normal',
          titleRatio: 0.52,
          namesFont: '"Plus Jakarta Sans", sans-serif',
          namesTransform: 'uppercase' as const,
          namesRatio: 0.66,
          subtitleFont: '"Cormorant Garamond", Georgia, serif',
        };
      case 'brown-serif-script':
        return {
          titleFont: '"Cormorant Garamond", Georgia, serif',
          titleWeight: 600,
          titleStyle: 'normal',
          titleRatio: 0.66,
          namesFont: '"Alex Brush", cursive',
          namesTransform: 'none' as const,
          namesRatio: 0.54,
          subtitleFont: '"Cormorant Garamond", Georgia, serif',
        };
      case 'james-bold-serif':
        return {
          titleFont: '"Cormorant Garamond", Georgia, serif',
          titleWeight: 600,
          titleStyle: 'normal',
          titleRatio: 0.58,
          namesFont: '"Cormorant Garamond", Georgia, serif',
          namesTransform: 'none' as const,
          namesRatio: 0.52,
          subtitleFont: '"Plus Jakarta Sans", sans-serif',
          namesItalic: true,
        };
      case 'aubrey-top-border':
        return {
          titleFont: '"Cormorant Garamond", Georgia, serif',
          titleWeight: 400,
          titleStyle: 'normal',
          titleRatio: 0.64,
          namesFont: '"Plus Jakarta Sans", sans-serif',
          namesTransform: 'uppercase' as const,
          namesRatio: 0.64,
          subtitleFont: '"Cormorant Garamond", Georgia, serif',
        };
      case 'william-single-script':
        return {
          titleFont: '"Alex Brush", cursive',
          titleWeight: 400,
          titleStyle: 'normal',
          titleRatio: 0.54,
          namesFont: '"Plus Jakarta Sans", sans-serif',
          namesTransform: 'none' as const,
          namesRatio: 0.6,
          subtitleFont: '"Cormorant Garamond", Georgia, serif',
        };
      case 'overlay-dedication':
        return {
          titleFont: '"Caveat", cursive',
          titleWeight: 500,
          titleStyle: 'normal',
          titleRatio: 0.52,
          namesFont: '"Caveat", cursive',
          namesTransform: 'none' as const,
          namesRatio: 0.5,
          subtitleFont: '"Cormorant Garamond", Georgia, serif',
        };
    }
  };

  const typo = getTypographyStyles();

  // Compute safe wrapped lines + auto-fit sizes for title, names, and subtitle
  const safeMaxTextWidth = config.showInnerBorder ? 660 : 710;
  const resolvedTitleText =
    config.typographyPreset === 'brown-serif-script' || isTopBorder
      ? config.titleText.trim().toUpperCase()
      : config.titleText.trim();

  const titleSpacing =
    config.typographyPreset === 'brown-serif-script' || isTopBorder ? config.letterSpacing : 0.4;

  const wrappedTitle = isTopBorder
    ? {
        lines: resolvedTitleText ? [resolvedTitleText] : [],
        fontSize: fitFontSize(resolvedTitleText, config.titleFontSize, titleSpacing, 600, typo.titleRatio, 20),
      }
    : wrapTitleIntoLines(
        resolvedTitleText,
        config.titleFontSize,
        titleSpacing,
        safeMaxTextWidth,
        typo.titleRatio
      );

  const titleLines = wrappedTitle.lines;
  const fittedTitleSize = wrappedTitle.fontSize;

  const longestNameLine = nameLines.reduce((a, b) => (b.length > a.length ? b : a), '');
  const fittedNamesSize = fitFontSize(
    typo.namesTransform === 'uppercase' ? longestNameLine.toUpperCase() : longestNameLine,
    config.namesFontSize,
    config.letterSpacing,
    safeMaxTextWidth,
    typo.namesRatio,
    12
  );

  const upperSubtitle = config.subtitleText.trim().toUpperCase();
  const fittedSubtitleSize = fitFontSize(upperSubtitle, 18, 4, safeMaxTextWidth, 0.64, 11);

  // Dynamic top-border gap for Ref 16 style
  const estTopWidth =
    resolvedTitleText.length * (fittedTitleSize * typo.titleRatio + config.letterSpacing);
  const topGapHalf = Math.min(340, Math.max(95, Math.round((Math.min(estTopWidth, 610) + 56) / 2)));

  // Adaptive vertical spacing protecting the bouquet zone (y <= 785) and bottom margin
  const isDeepDescenderScript =
    config.typographyPreset === 'garcia-script-pipes' ||
    config.typographyPreset === 'william-single-script';
  const titleLineStep = Math.round(fittedTitleSize * (isDeepDescenderScript ? 1.24 : 1.14));
  const titleBlockExtra = titleLines.length > 1 ? (titleLines.length - 1) * titleLineStep : 0;
  const lineStep = Math.round(fittedNamesSize * 1.44);
  const titleToNamesGap = isTopBorder
    ? 0
    : Math.max(
      isDeepDescenderScript ? 68 : 56,
      Math.round(fittedTitleSize * (isDeepDescenderScript ? 0.78 : 0.65) + fittedNamesSize * 0.74)
    );
  const namesBlockHeight = nameLines.length > 0 ? (nameLines.length - 1) * lineStep : 0;
  const dividerExtra =
    nameLines.length > 0 || upperSubtitle || config.showHairlineDivider
      ? Math.round(fittedNamesSize * 0.7) +
      (upperSubtitle
        ? config.showHairlineDivider
          ? 46
          : 30
        : config.showHairlineDivider
          ? 24
          : 6)
      : 0;
  const desiredTitleY = isCompact ? 886 : titleLines.length > 1 ? 904 : 944;
  const minSafeTitleY = Math.max(835, Math.round(792 + fittedTitleSize * 0.78));
  const hasOverlayCorner = isOverlay && Boolean(config.overlayCornerNote.trim());
  const cornerBaseY = config.showInnerBorder || isTopBorder ? 1114 : 1158;
  const bottomLimit = hasOverlayCorner
    ? cornerBaseY - 40
    : config.showInnerBorder || isTopBorder
      ? 1106
      : 1146;
  const estimatedBottom =
    (isTopBorder || isOverlay
      ? 935
      : desiredTitleY + titleBlockExtra + titleToNamesGap) +
    namesBlockHeight +
    dividerExtra;
  const verticalShiftUp = Math.max(0, estimatedBottom - bottomLimit);
  const baseTitleY = Math.max(minSafeTitleY, desiredTitleY - verticalShiftUp);
  const baseNamesY =
    isTopBorder || isOverlay
      ? Math.max(812, 935 - verticalShiftUp)
      : baseTitleY + titleBlockExtra + titleToNamesGap;
  const actualFooterBottom = baseNamesY + namesBlockHeight + dividerExtra;
  const cornerSignatureY = Math.min(1174, Math.max(cornerBaseY, actualFooterBottom + 36));

  // Unique SVG resource IDs per instance
  const cottonPatId = `cotton-pat-${instanceId}`;
  const linenId = `linen-weave-${instanceId}`;
  const vignetteId = `deckle-vig-${instanceId}`;
  const stemBoundClipId = `stem-bound-clip-${instanceId}`;
  const artClipId = `art-clip-${instanceId}`;
  const oakGradId = `oak-grad-${instanceId}`;
  const brassGradId = `brass-grad-${instanceId}`;

  const isMono = config.illustrationStyle === 'monochrome';

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 900 1200"
      className={className}
      role={interactive ? undefined : 'img'}
      aria-label={config.titleText || 'Personalized botanical bouquet artwork'}
      onPointerDown={(e) => {
        if (interactive && e.target === e.currentTarget && onSelectItem) {
          onSelectItem(null);
        }
      }}
    >
      <defs>
        {/* Fine organic cotton rag fiber pattern */}
        <pattern id={cottonPatId} width="64" height="64" patternUnits="userSpaceOnUse">
          <circle cx="11" cy="14" r="0.85" fill="#6E5A47" opacity="0.22" />
          <circle cx="42" cy="9" r="0.65" fill="#8A745E" opacity="0.18" />
          <circle cx="27" cy="39" r="0.9" fill="#5E4C3A" opacity="0.16" />
          <circle cx="54" cy="52" r="0.7" fill="#7D6853" opacity="0.2" />
          <path d="M 18 24 Q 23 22 28 25" stroke="#8C7863" strokeWidth="0.55" opacity="0.16" fill="none" />
          <path d="M 46 32 Q 51 35 55 31" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.28" fill="none" />
        </pattern>

        {/* Distinct slubbed woven linen texture (Ref 3) */}
        <pattern id={linenId} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="none" />
          <path d="M 0 2 L 8 2 M 0 6 L 8 6" stroke="#7A6552" strokeWidth="0.7" opacity="0.18" />
          <path d="M 2 0 L 2 8 M 6 0 L 6 8" stroke="#7A6552" strokeWidth="0.7" opacity="0.16" />
          <path d="M 0 4 L 8 4 M 4 0 L 4 8" stroke="#FBF6EE" strokeWidth="0.6" opacity="0.24" />
        </pattern>

        {/* Tea-stained perimeter vignette (Ref 5 & Ref 12) */}
        <radialGradient id={vignetteId} cx="50%" cy="48%" r="63%">
          <stop offset="58%" stopColor={paper.hex} stopOpacity="0" />
          <stop offset="86%" stopColor={paper.secondaryHex} stopOpacity="0.62" />
          <stop offset="100%" stopColor="#9C8160" stopOpacity="0.68" />
        </radialGradient>

        {/* Hand-tied goblet stem-bundle clip: keeps blooms unrestricted above y=635 and funnels lower stems cleanly through the ribbon waist */}
        <clipPath id={stemBoundClipId}>
          <path d="M 0 0 L 900 0 L 900 635 C 740 648, 560 662, 515 776 L 385 776 C 340 662, 160 648, 0 635 Z" />
        </clipPath>

        {/* Clean clip for framed paper artwork */}
        <clipPath id={artClipId}>
          <rect x="0" y="0" width="900" height="1200" />
        </clipPath>

        {/* Weathered oak wood frame gradient (Ref 3) */}
        <linearGradient id={oakGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#B8A288" />
          <stop offset="35%" stopColor="#967E65" />
          <stop offset="70%" stopColor="#AA9277" />
          <stop offset="100%" stopColor="#7C6650" />
        </linearGradient>

        {/* Brushed antique brass frame gradient (Ref 4 & Ref 12) */}
        <linearGradient id={brassGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D6BC88" />
          <stop offset="50%" stopColor="#B5965D" />
          <stop offset="100%" stopColor="#917543" />
        </linearGradient>
      </defs>

      {/* OUTER VECTOR GALLERY FRAME LAYER (Rendered inside SVG so PNG exports match 1:1) */}
      {config.frameStyle === 'black-gallery' && (
        <g pointerEvents="none">
          <rect x="0" y="0" width="900" height="1200" fill="#1C1917" />
          <rect x="24" y="24" width="852" height="1152" fill="none" stroke="#3B3530" strokeWidth="2" />
        </g>
      )}
      {config.frameStyle === 'weathered-oak' && (
        <g pointerEvents="none">
          <rect x="0" y="0" width="900" height="1200" fill={`url(#${oakGradId})`} />
          <path
            d="M 0 0 L 40 40 M 900 0 L 860 40 M 0 1200 L 40 1160 M 900 1200 L 860 1160"
            stroke="#5D4A38"
            strokeWidth="1.4"
            opacity="0.65"
          />
          <rect x="36" y="36" width="828" height="1128" fill="none" stroke="#5D4A38" strokeWidth="2.2" />
        </g>
      )}
      {config.frameStyle === 'thin-brass' && (
        <g pointerEvents="none">
          <rect x="0" y="0" width="900" height="1200" fill={`url(#${brassGradId})`} />
          <rect x="20" y="20" width="860" height="1160" fill="none" stroke="#6E5730" strokeWidth="1.5" />
        </g>
      )}
      {config.frameStyle === 'double-mat' && (
        <g pointerEvents="none">
          <rect x="0" y="0" width="900" height="1200" fill="#8D7861" />
          <rect x="22" y="22" width="856" height="1156" fill="#FAF7F2" stroke="#5E4D3B" strokeWidth="2" />
          <rect x="64" y="64" width="772" height="1072" fill="none" stroke="#C8BEB0" strokeWidth="2" />
        </g>
      )}

      {/* ARTWORK SHEET GROUP (Scaled cleanly inside any active gallery frame) */}
      <g
        transform={`translate(${frameTx.insetX}, ${frameTx.insetY}) scale(${frameTx.scaleX}, ${frameTx.scaleY})`}
        clipPath={`url(#${artClipId})`}
      >
        {/* Base Paper Sheet */}
        <rect
          x="0"
          y="0"
          width="900"
          height="1200"
          fill={paper.hex}
          onPointerDown={() => interactive && onSelectItem?.(null)}
        />

        {/* Woven linen overlay (Ref 3) */}
        {config.paperTexture === 'woven-linen' && (
          <rect x="0" y="0" width="900" height="1200" fill={`url(#${linenId})`} pointerEvents="none" />
        )}

        {/* Organic Cotton Fiber Grain */}
        {config.paperGrainOpacity > 0 && (
          <rect
            x="0"
            y="0"
            width="900"
            height="1200"
            fill={`url(#${cottonPatId})`}
            opacity={Math.min(1, config.paperGrainOpacity * 1.4)}
            pointerEvents="none"
          />
        )}

        {/* Aged Crinkled Parchment Texture (Ref 12) */}
        {config.paperTexture === 'aged-crinkled' && (
          <g pointerEvents="none">
            <rect x="0" y="0" width="900" height="1200" fill={`url(#${vignetteId})`} opacity="0.65" />
            <g opacity="0.28" stroke="#8C765C" strokeWidth="1.2" fill="none">
              <path d="M 30 140 L 185 248 L 122 396 L 260 540 L 195 720" />
              <path d="M 820 82 L 664 228 L 748 418 L 592 586 L 690 790" />
              <path d="M 85 910 L 315 835 L 490 924 L 775 848" />
              <path d="M 295 48 L 460 182 L 385 322" />
              <path d="M 590 62 L 515 168 L 620 264" />
            </g>
            <g opacity="0.22" stroke="#FFFFFF" strokeWidth="1" fill="none">
              <path d="M 32 142 L 187 250 L 124 398" />
              <path d="M 822 84 L 666 230 L 750 420" />
              <path d="M 87 912 L 317 837 L 492 926" />
            </g>
          </g>
        )}

        {/* Deckled Tea-Stained Edge Parchment (Ref 5) */}
        {config.paperTexture === 'deckled-parchment' && (
          <g pointerEvents="none">
            <rect x="0" y="0" width="900" height="1200" fill={`url(#${vignetteId})`} />
            <path
              d="M 18 22 Q 110 15 220 23 T 450 18 T 680 24 T 882 20 L 876 260 Q 885 450 875 630 T 881 950 L 878 1178 Q 680 1184 460 1174 T 190 1182 L 20 1176 Q 15 920 24 660 T 18 22 Z"
              fill="none"
              stroke="#9C8364"
              strokeWidth="2.2"
              opacity="0.72"
            />
          </g>
        )}

        {/* Inner Sepia Hairline Border (Ref 16) */}
        {(config.showInnerBorder || isTopBorder) && (
          <g stroke={config.inkColor} strokeWidth="1.6" fill="none" opacity="0.82" pointerEvents="none">
            {isTopBorder && resolvedTitleText ? (
              <>
                <path d="M 64 96 L 64 1136 L 836 1136 L 836 96" />
                <line x1="64" y1="96" x2={450 - topGapHalf} y2="96" />
                <line x1={450 + topGapHalf} y1="96" x2="836" y2="96" />
              </>
            ) : (
              <rect x="64" y="72" width="772" height="1056" />
            )}
          </g>
        )}

        {/* Top-border centered Nameplate (Ref 16) */}
        {isTopBorder && resolvedTitleText && (
          <text
            x="450"
            y={96 + fittedTitleSize * 0.34}
            textAnchor="middle"
            fill={config.inkColor}
            fontFamily={typo.titleFont}
            fontSize={fittedTitleSize}
            fontWeight={typo.titleWeight}
            letterSpacing={config.letterSpacing}
          >
            {resolvedTitleText}
          </text>
        )}

        {/* Optional Apricot Watercolor Backdrop Wash (Initial Ref 1) */}
        <ApricotWashSvg visible={config.showApricotWash} mode={config.illustrationStyle} />

        {/* Optional Pollinators (Ref 4 & Ref 15) */}
        <HoneybeeSvg visible={config.showBee} mode={config.illustrationStyle} />
        <ButterflySvg visible={config.showButterfly} mode={config.illustrationStyle} />

        {/* Converging Hand-Tied Lower Stems Layer (connects high blooms seamlessly into stem bundle) */}
        <g clipPath={`url(#${stemBoundClipId})`} pointerEvents="none">
          {sortedItems.map((item, idx) => {
            const rad = (item.rotation * Math.PI) / 180;
            // Local stem end (0, 238) transformed to SVG coordinates
            const stemEndX = item.x - Math.sin(rad) * 238 * item.scale;
            const stemEndY = item.y + Math.cos(rad) * 238 * item.scale;
            // Only draw continuation when stem ends above the tie waist
            if (stemEndY >= 735) return null;
            const waistX = 450 + ((idx % 5) - 2) * 5;
            const tipX = 450 + ((idx % 7) - 3) * 14;
            const tipY = 740 + (idx % 3) * 12;
            const stemFill = isMono ? '#1E1D1B' : config.illustrationStyle === 'watercolor' ? '#6D7F68' : '#5B612A';
            const stemStroke = isMono ? '#1E1D1B' : config.illustrationStyle === 'watercolor' ? '#4F5D4B' : '#241408';

            return (
              <g key={`ext-${item.uid}`}>
                <path
                  d={`M ${stemEndX.toFixed(1)} ${stemEndY.toFixed(1)} Q ${((stemEndX + waistX) / 2).toFixed(1)} 630 ${waistX.toFixed(1)} 660 L ${tipX.toFixed(1)} ${tipY.toFixed(1)}`}
                  fill="none"
                  stroke={stemStroke}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${stemEndX.toFixed(1)} ${stemEndY.toFixed(1)} Q ${((stemEndX + waistX) / 2).toFixed(1)} 630 ${waistX.toFixed(1)} 660 L ${tipX.toFixed(1)} ${tipY.toFixed(1)}`}
                  fill="none"
                  stroke={stemFill}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                />
              </g>
            );
          })}
        </g>

        {/* Bouquet Stems & Flowers Layer (clipped cleanly above typography zone) */}
        <g clipPath={`url(#${stemBoundClipId})`}>
          {sortedItems.map((item) => {
            const isSelected = interactive && item.uid === selectedUid;
            const sx = item.flipX ? -item.scale : item.scale;
            const sy = item.scale;
            const speciesMeta = BOTANICAL_MAP[item.speciesId];
            return (
              <g
                key={item.uid}
                transform={`translate(${item.x}, ${item.y}) rotate(${item.rotation}) scale(${sx}, ${sy})`}
                role={interactive ? 'button' : undefined}
                tabIndex={interactive ? 0 : undefined}
                aria-label={interactive ? `${speciesMeta?.name || item.speciesId} stem` : undefined}
                style={interactive ? { cursor: 'grab', outline: 'none' } : undefined}
                onPointerDown={(e) => {
                  if (!interactive) return;
                  e.stopPropagation();
                  onSelectItem?.(item.uid);
                  onStartDrag?.(e, item);
                }}
                onKeyDown={(e) => {
                  if (!interactive) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectItem?.(item.uid);
                  }
                }}
              >
                {interactive && (
                  <circle cx="0" cy="20" r="64" fill="transparent" data-editor-only="true" />
                )}
                <BotanicalAsset
                  uid={`${instanceId}-${item.uid}`}
                  speciesId={item.speciesId}
                  mode={config.illustrationStyle}
                  colorHex={item.colorHex}
                  accentHex={item.accentHex}
                />
                {isSelected && (
                  <circle
                    cx="0"
                    cy="0"
                    r="62"
                    fill="none"
                    stroke="#424C38"
                    strokeWidth={1.6 / item.scale}
                    strokeDasharray="5 4"
                    data-editor-only="true"
                  />
                )}
              </g>
            );
          })}
        </g>

        {/* Hand-tied Ribbon & Kraft Gift Tag */}
        <StemTieSvg style={config.stemTie} mode={config.illustrationStyle} uid={instanceId} />
        {config.showGiftTag && (
          <GiftTagSvg text={config.giftTagText} mode={config.illustrationStyle} />
        )}

        {/* Interactive Transformation Handles (Rotate & Resize) — stripped on export */}
        {interactive && selectedItem && (
          <g data-editor-only="true" transform={`translate(${selectedItem.x}, ${selectedItem.y})`}>
            <line
              x1="0"
              y1={-66 * selectedItem.scale}
              x2="0"
              y2={-100 * selectedItem.scale}
              stroke="#424C38"
              strokeWidth="1.5"
            />
            <circle
              cx="0"
              cy={-104 * selectedItem.scale}
              r="9"
              fill="#F8F4EE"
              stroke="#424C38"
              strokeWidth="2"
              style={{ cursor: 'crosshair' }}
              onPointerDown={(e) => {
                e.stopPropagation();
                onStartRotate?.(e, selectedItem);
              }}
            />
            <rect
              x={54 * selectedItem.scale}
              y={54 * selectedItem.scale}
              width="16"
              height="16"
              rx="2"
              fill="#424C38"
              stroke="#F8F4EE"
              strokeWidth="2"
              style={{ cursor: 'nwse-resize' }}
              onPointerDown={(e) => {
                e.stopPropagation();
                onStartScale?.(e, selectedItem);
              }}
            />
          </g>
        )}

        {/* Overlay Placement Mode (Ref 14) — legible halo so flowers remain visible & zero stem-note collision */}
        {isOverlay && (() => {
          const overlayBaseY = titleLines.length > 1 ? 520 : 575;
          const overlayTitleStartY = overlayBaseY - ((titleLines.length - 1) * titleLineStep) / 2;
          const overlayTitleBottomY =
            titleLines.length > 0
              ? overlayTitleStartY + (titleLines.length - 1) * titleLineStep + Math.round(fittedTitleSize * 0.35)
              : 540;
          const stemNoteStartY = Math.max(648, overlayTitleBottomY + 18);

          return (
            <g pointerEvents="none">
              {titleLines.length > 0 && (
                <g>
                  {titleLines.map((tLine, idx) => {
                    const overlayLineY = overlayTitleStartY + idx * titleLineStep;
                    return (
                      <g key={idx}>
                        <text
                          x={alignX}
                          y={overlayLineY}
                          textAnchor={alignAnchor}
                          fill="none"
                          stroke={paper.hex}
                          strokeOpacity="0.92"
                          strokeWidth="12"
                          strokeLinejoin="round"
                          fontFamily={typo.titleFont}
                          fontSize={fittedTitleSize}
                        >
                          {tLine}
                        </text>
                        <text
                          x={alignX}
                          y={overlayLineY}
                          textAnchor={alignAnchor}
                          fill={config.inkColor}
                          fontFamily={typo.titleFont}
                          fontSize={fittedTitleSize}
                        >
                          {tLine}
                        </text>
                      </g>
                    );
                  })}
                </g>
              )}
              {config.overlayStemNote.trim() && (
                <text
                  x="534"
                  y={stemNoteStartY}
                  transform={`rotate(-90 534 ${stemNoteStartY})`}
                  textAnchor="end"
                  fill={config.inkColor}
                  stroke={paper.hex}
                  strokeOpacity="0.92"
                  strokeWidth="7"
                  strokeLinejoin="round"
                  paintOrder="stroke"
                  fontFamily='"Caveat", cursive'
                  fontSize="24"
                  letterSpacing="0.8"
                >
                  {config.overlayStemNote}
                </text>
              )}
              {config.overlayCornerNote.trim() && (
                <text
                  x="815"
                  y={cornerSignatureY}
                  textAnchor="end"
                  fill={config.inkColor}
                  fontFamily='"Caveat", cursive'
                  fontSize="24"
                >
                  {config.overlayCornerNote}
                </text>
              )}
            </g>
          );
        })()}

        {/* Bottom Personalization Typography (renders title unless Top Border or Overlay placed it above, and always renders names/subtitle) */}
        <g pointerEvents="none">
          {!isTopBorder &&
            !isOverlay &&
            titleLines.map((tLine, idx) => (
              <text
                key={`t-${idx}`}
                x={alignX}
                y={baseTitleY + idx * titleLineStep}
                textAnchor={alignAnchor}
                fill={config.inkColor}
                fontFamily={typo.titleFont}
                fontSize={fittedTitleSize}
                fontWeight={typo.titleWeight}
                fontStyle={typo.titleStyle}
                letterSpacing={
                  config.typographyPreset === 'brown-serif-script' ? config.letterSpacing : 0.4
                }
              >
                {tLine}
              </text>
            ))}

          {nameLines.map((line, i) => (
            <text
              key={i}
              x={alignX}
              y={baseNamesY + i * lineStep}
              textAnchor={alignAnchor}
              fill={config.inkColor}
              fontFamily={typo.namesFont}
              fontSize={fittedNamesSize}
              fontStyle={typo.namesItalic ? 'italic' : 'normal'}
              letterSpacing={config.letterSpacing}
            >
              {typo.namesTransform === 'uppercase' ? line.toUpperCase() : line}
            </text>
          ))}

          {/* Hairline + Centered Diamond Ornament (Initial Ref 3) */}
          {config.showHairlineDivider && (
            <g
              transform={`translate(450, ${baseNamesY + Math.max(0, nameLines.length - 1) * lineStep + Math.round(fittedNamesSize * 0.7) + 14
                })`}
              stroke={config.inkColor}
              fill={config.inkColor}
            >
              <line x1="-185" y1="0" x2="-12" y2="0" strokeWidth="1" opacity="0.7" />
              <polygon points="0,-3.5 3.5,0 0,3.5 -3.5,0" />
              <line x1="12" y1="0" x2="185" y2="0" strokeWidth="1" opacity="0.7" />
            </g>
          )}

          {upperSubtitle && (
            <text
              x={alignX}
              y={
                baseNamesY +
                Math.max(0, nameLines.length - 1) * lineStep +
                Math.round(fittedNamesSize * 0.7) +
                (config.showHairlineDivider ? 44 : 28)
              }
              textAnchor={alignAnchor}
              fill={config.inkColor}
              fontFamily={typo.subtitleFont}
              fontSize={fittedSubtitleSize}
              letterSpacing="4"
            >
              {upperSubtitle}
            </text>
          )}
        </g>
      </g>
    </svg>
  );
};
