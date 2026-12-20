'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Palette,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
} from 'lucide-react';
import {
  BOTANICAL_CATALOG,
  BOTANICAL_MAP,
  PAPER_PRESETS,
  PAPER_TEXTURE_LABELS,
} from '@/data/botanicalCatalog';
import { REFERENCE_PRESETS } from '@/data/presets';
import {
  ArrangementStyle,
  BotanicalSpeciesId,
  BouquetConfiguration,
  BouquetItem,
  FrameStyle,
  IllustrationStyle,
  NameSeparator,
  StemTieStyle,
  TextAlignment,
  TextPlacement,
  TypographyPresetId,
} from '@/types/bouquet';
import { BotanicalAsset } from '../botanical/BotanicalAsset';

export type StudioTab = 'presets' | 'flora' | 'personalize' | 'paper';

interface StudioControlsProps {
  config: BouquetConfiguration;
  selectedUid: string | null;
  isExporting: boolean;
  onSelectItem: (uid: string | null) => void;
  onBeginSliderHistory: () => void;
  onApplyPreset: (presetId: string) => void;
  onGenerateFromName: (rawName: string, variationSeed: number) => string | null;
  onUpdateConfig: (patch: Partial<BouquetConfiguration>, recordHistory?: boolean) => void;
  onChangeArrangement: (style: ArrangementStyle) => void;
  onAddFlower: (speciesId: BotanicalSpeciesId) => void;
  onUpdateItem: (uid: string, patch: Partial<BouquetItem>, recordHistory?: boolean) => void;
  onDeleteItem: (uid: string) => void;
  onDuplicateItem: (uid: string) => void;
  onReorderItem: (uid: string, dir: 'up' | 'down') => void;
  onReset: () => void;
  onExportPng: (resolution: 'standard' | 'high') => void;
}

const TYPOGRAPHY_OPTIONS: {
  id: TypographyPresetId;
  label: string;
  desc: string;
  defaultPlacement?: TextPlacement;
  defaultSep?: NameSeparator;
}[] = [
    {
      id: 'garcia-script-pipes',
      label: 'Brush Script + Pipes',
      desc: 'Ref 1 / Ref 10 — Tall script & typewriter pipes',
      defaultPlacement: 'bottom-classic',
      defaultSep: '|',
    },
    {
      id: 'grandma-middot-divider',
      label: 'Garden Script + Middot',
      desc: 'Initial Ref 3 / Ref 9 — Middot names & diamond divider',
      defaultPlacement: 'bottom-classic',
      defaultSep: '•',
    },
    {
      id: 'brown-serif-script',
      label: 'Uppercase Serif + Cursive',
      desc: 'Ref 3 — Tracked serif title & script hyphen names',
      defaultPlacement: 'bottom-classic',
      defaultSep: '-',
    },
    {
      id: 'james-bold-serif',
      label: 'Classical Serif + Italic',
      desc: 'Ref 13 — Bold editorial serif & italic names',
      defaultPlacement: 'bottom-classic',
      defaultSep: ',',
    },
    {
      id: 'aubrey-top-border',
      label: 'Top Nameplate Border',
      desc: 'Ref 16 — Broken sepia hairline frame at top',
      defaultPlacement: 'top-border',
    },
    {
      id: 'william-single-script',
      label: 'Single Calligraphy Title',
      desc: 'Ref 12 / Ref 15 — Clean script title alone',
      defaultPlacement: 'bottom-classic',
    },
    {
      id: 'overlay-dedication',
      label: 'Overlay & Stem Note',
      desc: 'Ref 14 — Focal overlay + vertical stem dedication',
      defaultPlacement: 'overlay-artwork',
    },
  ];

export const StudioControls: React.FC<StudioControlsProps> = ({
  config,
  selectedUid,
  isExporting,
  onSelectItem,
  onBeginSliderHistory,
  onApplyPreset,
  onGenerateFromName,
  onUpdateConfig,
  onChangeArrangement,
  onAddFlower,
  onUpdateItem,
  onDeleteItem,
  onDuplicateItem,
  onReorderItem,
  onReset,
  onExportPng,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('flora');
  const [floraFilter, setFloraFilter] = useState<'all' | 'flower' | 'greenery'>('all');
  const [studioNameInput, setStudioNameInput] = useState('');
  const [studioNameSeed, setStudioNameSeed] = useState(0);
  const [studioNameError, setStudioNameError] = useState<string | null>(null);

  // Preserve raw typing (commas, spaces, newlines) in the names textarea while syncing external updates
  const currentNamesKey = config.namesList.join('\u0000');
  const [prevNamesKey, setPrevNamesKey] = useState(currentNamesKey);
  const [namesDraft, setNamesDraft] = useState(() => config.namesList.join(', '));
  if (currentNamesKey !== prevNamesKey) {
    setPrevNamesKey(currentNamesKey);
    setNamesDraft(config.namesList.join(', '));
  }

  const selectedItem = config.items.find((i) => i.uid === selectedUid) || null;
  const selectedMeta = selectedItem ? BOTANICAL_MAP[selectedItem.speciesId] : null;

  const filteredCatalog = BOTANICAL_CATALOG.filter((item) =>
    floraFilter === 'all' ? true : item.category === floraFilter
  );

  return (
    <aside className="w-full bg-[#FAF6F0] border border-[#D8CFC2] flex flex-col overflow-hidden">
      {/* Editorial 4-Tab Strip */}
      <div role="tablist" aria-label="Studio controls" className="grid grid-cols-4 border-b border-[#D8CFC2] bg-[#EFE7DB] relative z-10">
        {[
          { id: 'presets' as const, label: 'Editions', icon: Sparkles },
          { id: 'flora' as const, label: 'Flora', icon: Plus },
          { id: 'personalize' as const, label: 'Text', icon: Type },
          { id: 'paper' as const, label: 'Paper', icon: Palette },
        ].map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(id)}
              className={`py-3.5 px-2 flex flex-col sm:flex-row items-center justify-center gap-1.5 text-[11px] tracking-[0.14em] uppercase border-r last:border-r-0 border-[#D8CFC2] transition-colors ${active
                ? 'bg-[#FAF6F0] text-[#241408] font-semibold border-t-2 border-t-[#241408]'
                : 'text-[#6B6258] hover:text-[#241408] hover:bg-[#F5EFE6]'
                }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Control Area */}
      <div className="p-5 sm:p-6 space-y-6 lg:max-h-[calc(100vh-290px)] lg:overflow-y-auto">
        {/* TAB 1: REFERENCE EDITIONS & ILLUSTRATION MODE */}
        {activeTab === 'presets' && (
          <div className="space-y-6">
            {/* Name in Bloom Quick Studio Generator */}
            <div className="p-3.5 border border-[#424C38]/40 bg-[#F3ECE2] space-y-2.5">
              <div>
                <span className="text-[10px] tracking-[0.18em] uppercase text-[#6D7230] font-medium">
                  Name in Bloom
                </span>
                <p className="text-xs text-[#45423E] mt-0.5">
                  Enter any name to generate its A–Z botanical bouquet right onto the canvas.
                </p>
              </div>
              <div className="flex gap-2">
                <input
                  id="studio-nib-input"
                  name="studioNameInBloom"
                  type="text"
                  value={studioNameInput}
                  onChange={(e) => {
                    setStudioNameInput(e.target.value);
                    if (studioNameError) setStudioNameError(null);
                  }}
                  placeholder="e.g. Meghal, Olivia, Élodie"
                  className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-[#D8CFC2] bg-white text-[#241408] focus:outline-none focus:border-[#241408]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const err = onGenerateFromName(studioNameInput, 0);
                    setStudioNameError(err);
                    if (!err) setStudioNameSeed(0);
                  }}
                  className="px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase bg-[#241408] text-[#F8F4EE] hover:bg-[#424C38] transition-colors shrink-0"
                >
                  Generate
                </button>
              </div>
              {studioNameError && (
                <p className="text-[11px] text-[#9A3328]">{studioNameError}</p>
              )}
              {studioNameInput.trim() && !studioNameError && (
                <button
                  type="button"
                  onClick={() => {
                    const nextSeed = studioNameSeed + 1;
                    const err = onGenerateFromName(studioNameInput, nextSeed);
                    setStudioNameError(err);
                    if (!err) setStudioNameSeed(nextSeed);
                  }}
                  className="text-[11px] tracking-[0.12em] uppercase text-[#424C38] hover:underline"
                >
                  Generate Another Version →
                </button>
              )}
            </div>

            <div>
              <h3 className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium mb-3">
                Illustration Technique
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'ink-hatched', label: 'Ink & Hatching', note: 'Ref 1 & 10' },
                    { id: 'watercolor', label: 'Redouté Watercolor', note: 'Ref 2 & 15' },
                    { id: 'monochrome', label: 'Fine-Line Engraving', note: 'Ref 8' },
                  ] as { id: IllustrationStyle; label: string; note: string }[]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onUpdateConfig({ illustrationStyle: mode.id })}
                    className={`text-left p-3 border transition-colors ${config.illustrationStyle === mode.id
                      ? 'border-[#241408] bg-[#EFE2D9]/75'
                      : 'border-[#DDD3C5] bg-white/55 hover:border-[#8C7B6B]'
                      }`}
                  >
                    <div className="text-xs font-medium text-[#241408]">{mode.label}</div>
                    <div className="text-[10px] text-[#7A7066] mt-0.5">{mode.note}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium mb-3">
                Reference Studio Editions
              </h3>
              <div className="space-y-2.5">
                {REFERENCE_PRESETS.map((preset) => {
                  const isCurrent = config.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onApplyPreset(preset.id)}
                      className={`w-full text-left p-3.5 border transition-colors flex items-start justify-between gap-3 ${isCurrent
                        ? 'border-[#241408] bg-[#EFE2D9]/65'
                        : 'border-[#DDD3C5] bg-white/50 hover:border-[#8C7B6B]'
                        }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-editorial text-base font-semibold text-[#241408]">
                            {preset.label}
                          </span>
                          <span className="text-[10px] tracking-[0.12em] uppercase text-[#6B6258] border border-[#D8CFC2] px-1.5 py-0.5">
                            {preset.referenceSource}
                          </span>
                        </div>
                        <p className="text-xs text-[#5C534A] mt-1 leading-relaxed">
                          {preset.subtitle}
                        </p>
                      </div>
                      {isCurrent && <Check className="w-4 h-4 text-[#424C38] shrink-0 mt-1" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FLORA & STEMS */}
        {activeTab === 'flora' && (
          <div className="space-y-6">
            {/* Arrangement Layout Mode */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium">
                  Bouquet Composition
                </h3>
                <span className="text-[11px] text-[#6B6258]">
                  {config.items.length} stem{config.items.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'hand-tied-dense', label: 'Classic Dense' },
                    { id: 'airy-garden', label: 'Airy Garden' },
                    { id: 'minimalist-trio', label: 'Minimalist' },
                  ] as { id: ArrangementStyle; label: string }[]
                ).map((arr) => (
                  <button
                    key={arr.id}
                    type="button"
                    onClick={() => onChangeArrangement(arr.id)}
                    className={`py-2.5 px-2 text-xs border transition-colors ${config.arrangementStyle === arr.id
                      ? 'border-[#241408] bg-[#EFE2D9]/75 text-[#241408] font-medium'
                      : 'border-[#DDD3C5] bg-white/50 text-[#5C534A] hover:border-[#8C7B6B]'
                      }`}
                  >
                    {arr.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Stem Inspector */}
            {selectedItem && selectedMeta && (
              <div className="p-4 border border-[#241408]/45 bg-[#F2EAE0] space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] tracking-[0.18em] uppercase text-[#424C38] font-medium">
                      Selected Stem
                    </span>
                    <div className="font-editorial text-lg font-semibold text-[#241408] leading-tight">
                      {selectedMeta.name}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onReorderItem(selectedItem.uid, 'down')}
                      title="Send backward"
                      aria-label="Send backward"
                      className="p-1.5 border border-[#D4C9B8] bg-white/60 hover:border-[#241408]"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onReorderItem(selectedItem.uid, 'up')}
                      title="Bring forward"
                      aria-label="Bring forward"
                      className="p-1.5 border border-[#D4C9B8] bg-white/60 hover:border-[#241408]"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateItem(selectedItem.uid)}
                      title="Duplicate stem"
                      aria-label="Duplicate stem"
                      className="p-1.5 border border-[#D4C9B8] bg-white/60 hover:border-[#241408]"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(selectedItem.uid)}
                      title="Remove stem"
                      aria-label="Remove stem"
                      className="p-1.5 border border-[#D4C9B8] bg-white/60 text-[#9A3328] hover:border-[#9A3328]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Color Palette Swatches for this stem */}
                <div>
                  <span className="text-[11px] text-[#5C534A] block mb-1.5">
                    Botanical Pigment
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selectedMeta.colorOptions.map((opt) => {
                      const active =
                        (selectedItem.colorHex || selectedMeta.defaultColor).toUpperCase() ===
                        opt.hex.toUpperCase();
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() =>
                            onUpdateItem(
                              selectedItem.uid,
                              { colorHex: opt.hex, accentHex: opt.accent },
                              true
                            )
                          }
                          className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] border ${active
                            ? 'border-[#241408] bg-white text-[#241408] font-medium'
                            : 'border-[#D8CFC2] bg-white/60 text-[#5C534A] hover:border-[#8C7B6B]'
                            }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-[#241408]/30"
                            style={{ backgroundColor: opt.hex }}
                          />
                          <span>{opt.label.split('(')[0].trim()}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fine Scale & Rotation Sliders */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <label htmlFor="stem-rot-slider" className="text-[11px] text-[#45423E] space-y-1">
                    <span className="flex justify-between">
                      <span>Rotation</span>
                      <span className="tabular-nums">{selectedItem.rotation}°</span>
                    </span>
                    <input
                      id="stem-rot-slider"
                      type="range"
                      min={-120}
                      max={120}
                      value={selectedItem.rotation}
                      onPointerDown={onBeginSliderHistory}
                      onChange={(e) =>
                        onUpdateItem(
                          selectedItem.uid,
                          { rotation: Number(e.target.value) },
                          false
                        )
                      }
                      className="w-full accent-[#424C38]"
                    />
                  </label>
                  <label htmlFor="stem-scale-slider" className="text-[11px] text-[#45423E] space-y-1">
                    <span className="flex justify-between">
                      <span>Bloom Size</span>
                      <span className="tabular-nums">{Math.round(selectedItem.scale * 100)}%</span>
                    </span>
                    <input
                      id="stem-scale-slider"
                      type="range"
                      min={0.45}
                      max={1.85}
                      step={0.05}
                      value={selectedItem.scale}
                      onPointerDown={onBeginSliderHistory}
                      onChange={(e) =>
                        onUpdateItem(
                          selectedItem.uid,
                          { scale: Number(e.target.value) },
                          false
                        )
                      }
                      className="w-full accent-[#424C38]"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Current Bouquet Stems List */}
            <div>
              <h3 className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium mb-2.5">
                Active Bouquet Stems
              </h3>
              {config.items.length === 0 ? (
                <p className="text-xs text-[#7A7066] italic border border-dashed border-[#D8CFC2] p-3.5 text-center">
                  Your bouquet is empty. Select any bloom below to begin composing.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {config.items.map((item) => {
                    const meta = BOTANICAL_MAP[item.speciesId];
                    const isSel = item.uid === selectedUid;
                    return (
                      <div
                        key={item.uid}
                        className={`inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 text-xs border transition-colors ${isSel
                          ? 'border-[#241408] bg-[#E8DACB] text-[#241408] font-medium'
                          : 'border-[#DDD3C5] bg-white/65 text-[#45423E] hover:border-[#8C7B6B]'
                          }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectItem(isSel ? null : item.uid)}
                          className="flex items-center gap-1.5 hover:text-[#241408]"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-[#241408]/30 shrink-0"
                            style={{ backgroundColor: item.colorHex || meta?.defaultColor }}
                          />
                          <span>{meta?.name}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.uid)}
                          className="text-[#8A7E72] hover:text-[#9A3328] p-0.5 leading-none"
                          aria-label={`Remove ${meta?.name}`}
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Add Flowers & Greenery Catalog */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium">
                  Add Botanical Specimen
                </h3>
                <div className="flex gap-1 text-[11px]">
                  {(['all', 'flower', 'greenery'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFloraFilter(cat)}
                      className={`px-2.5 py-1 border capitalize ${floraFilter === cat
                        ? 'border-[#241408] bg-[#EFE2D9] text-[#241408] font-medium'
                        : 'border-transparent text-[#6B6258] hover:text-[#241408]'
                        }`}
                    >
                      {cat === 'flower' ? 'Flowers' : cat === 'greenery' ? 'Greenery' : 'All'}
                    </button>
                  ))}
                </div>
              </div>

              {(
                floraFilter === 'all'
                  ? [
                      {
                        heading: 'Flowers',
                        items: filteredCatalog.filter((s) => s.category === 'flower'),
                      },
                      {
                        heading: 'Greenery & Fillers',
                        items: filteredCatalog.filter((s) => s.category === 'greenery'),
                      },
                    ]
                  : [
                      {
                        heading: floraFilter === 'flower' ? 'Flowers' : 'Greenery & Fillers',
                        items: filteredCatalog,
                      },
                    ]
              ).map((group) => (
                <div key={group.heading} className="mb-4 last:mb-0">
                  <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-[#7A7066] mb-2 pb-1 border-b border-[#E6DDD0]">
                    <span>{group.heading}</span>
                    <span>{group.items.length}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {group.items.map((species) => {
                      const activeCount = config.items.filter(
                        (it) => it.speciesId === species.id
                      ).length;
                      const isSelectedSpecies = selectedItem?.speciesId === species.id;
                      const isGreenery = species.category === 'greenery';

                      return (
                        <button
                          key={species.id}
                          type="button"
                          onClick={() => onAddFlower(species.id)}
                          className={`group relative border p-2.5 text-left transition-colors flex flex-col items-center ${
                            isSelectedSpecies
                              ? 'border-[#241408] bg-[#EFE2D9]/75'
                              : activeCount > 0
                                ? 'border-[#8C7B6B] bg-[#FAF4EC] hover:border-[#241408]'
                                : 'border-[#DDD3C5] bg-white/75 hover:border-[#241408] hover:bg-[#FAF3EB]'
                          }`}
                        >
                          <div className="w-full flex items-center justify-between mb-1">
                            <span
                              className={`text-[9px] tracking-[0.12em] uppercase px-1.5 py-0.5 border ${
                                isGreenery
                                  ? 'border-[#6D7230]/40 text-[#424C38] bg-[#EEF2EA]'
                                  : 'border-[#C9BBAE] text-[#6B5B4E] bg-[#FAF6F0]'
                              }`}
                            >
                              {isGreenery ? 'Greenery' : 'Flower'}
                            </span>
                            {activeCount > 0 && (
                              <span className="text-[10px] font-medium text-[#241408] bg-[#E8DACB] px-1.5 py-0.5">
                                {isSelectedSpecies ? `Editing · ×${activeCount}` : `×${activeCount}`}
                              </span>
                            )}
                          </div>

                          <div className="w-full h-24 flex items-center justify-center overflow-hidden">
                            <svg viewBox="-85 -140 170 250" className="w-full h-full">
                              <BotanicalAsset
                                uid={`picker-${species.id}`}
                                speciesId={species.id}
                                mode={config.illustrationStyle}
                              />
                            </svg>
                          </div>

                          <div className="w-full mt-1.5 pt-1.5 border-t border-[#EAE2D6]">
                            <div className="text-xs font-medium text-[#241408] flex items-start justify-between gap-1.5 leading-snug">
                              <span className="min-w-0 flex-1">{species.name}</span>
                              <Plus className="w-3.5 h-3.5 mt-0.5 opacity-60 group-hover:opacity-100 shrink-0" />
                            </div>
                            <div className="text-[10px] text-[#7A7066] italic mt-0.5 leading-snug">
                              {species.birthMonth
                                ? `${species.birthMonth} · ${species.latinName}`
                                : species.latinName}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Stem Ties & Botanical Motifs */}
            <div className="pt-3 border-t border-[#E2D9CC] space-y-4">
              <div>
                <h3 className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium mb-2.5">
                  Stem Ribbon & Wrap
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'none', label: 'Natural Stems' },
                      { id: 'ivory-ribbon', label: 'Ivory Silk' },
                      { id: 'blush-ribbon', label: 'Blush Bow' },
                      { id: 'coral-ribbon', label: 'Coral Bow' },
                      { id: 'sage-wrap', label: 'Sage Wrap' },
                      { id: 'line-ribbon', label: 'Ink Ribbon' },
                    ] as { id: StemTieStyle; label: string }[]
                  ).map((tie) => (
                    <button
                      key={tie.id}
                      type="button"
                      onClick={() => onUpdateConfig({ stemTie: tie.id })}
                      className={`py-2 px-2 text-[11px] border ${config.stemTie === tie.id
                        ? 'border-[#241408] bg-[#EFE2D9] text-[#241408] font-medium'
                        : 'border-[#DDD3C5] bg-white/50 text-[#5C534A]'
                        }`}
                    >
                      {tie.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium mb-2.5">
                  Botanical Accents & Keepsakes
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-2 border border-[#DDD3C5] bg-white/55 px-2.5 py-2 cursor-pointer">
                    <input
                      id="accent-apricot-wash"
                      type="checkbox"
                      checked={config.showApricotWash}
                      onChange={(e) => onUpdateConfig({ showApricotWash: e.target.checked })}
                      className="accent-[#424C38]"
                    />
                    <span>Apricot Wash (Ref 1)</span>
                  </label>
                  <label className="flex items-center gap-2 border border-[#DDD3C5] bg-white/55 px-2.5 py-2 cursor-pointer">
                    <input
                      id="accent-kraft-tag"
                      type="checkbox"
                      checked={config.showGiftTag}
                      onChange={(e) => onUpdateConfig({ showGiftTag: e.target.checked })}
                      className="accent-[#424C38]"
                    />
                    <span>Kraft Tag (Ref 4)</span>
                  </label>
                  <label className="flex items-center gap-2 border border-[#DDD3C5] bg-white/55 px-2.5 py-2 cursor-pointer">
                    <input
                      id="accent-honeybee"
                      type="checkbox"
                      checked={config.showBee}
                      onChange={(e) => onUpdateConfig({ showBee: e.target.checked })}
                      className="accent-[#424C38]"
                    />
                    <span>Honeybee (Ref 15)</span>
                  </label>
                  <label className="flex items-center gap-2 border border-[#DDD3C5] bg-white/55 px-2.5 py-2 cursor-pointer">
                    <input
                      id="accent-butterfly"
                      type="checkbox"
                      checked={config.showButterfly}
                      onChange={(e) => onUpdateConfig({ showButterfly: e.target.checked })}
                      className="accent-[#424C38]"
                    />
                    <span>Butterfly (Ref 4/15)</span>
                  </label>
                </div>

                {config.showGiftTag && (
                  <div className="mt-2.5">
                    <label
                      htmlFor="studio-gift-tag-input"
                      className="text-[11px] text-[#5C534A] block mb-1"
                    >
                      Kraft Tag Note
                    </label>
                    <input
                      id="studio-gift-tag-input"
                      name="giftTagText"
                      type="text"
                      value={config.giftTagText}
                      onChange={(e) => onUpdateConfig({ giftTagText: e.target.value })}
                      maxLength={18}
                      className="w-full px-3 py-1.5 text-sm border border-[#D8CFC2] bg-white focus:outline-none focus:border-[#241408]"
                      placeholder="With Love"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PERSONALIZATION & TYPOGRAPHY */}
        {activeTab === 'personalize' && (
          <div className="space-y-5">
            <div>
              <label
                htmlFor="studio-title-input"
                className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium block mb-1.5"
              >
                Primary Title
              </label>
              <input
                id="studio-title-input"
                name="titleText"
                type="text"
                value={config.titleText}
                onChange={(e) => onUpdateConfig({ titleText: e.target.value })}
                placeholder="The Garcia Family"
                className="w-full px-3 py-2 text-sm border border-[#D8CFC2] bg-white text-[#241408] focus:outline-none focus:border-[#241408]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="studio-names-input"
                  className="text-[11px] tracking-[0.16em] uppercase text-[#5C534A] font-medium"
                >
                  Family / Recipient Names
                </label>
                <div className="flex items-center gap-1 text-[11px]">
                  {(['|', '•', '-', ','] as NameSeparator[]).map((sep) => (
                    <button
                      key={sep}
                      type="button"
                      onClick={() => onUpdateConfig({ nameSeparator: sep })}
                      aria-label={`Separate names with ${sep}`}
                      className={`w-6 h-6 border ${config.nameSeparator === sep
                        ? 'border-[#241408] bg-[#EFE2D9] text-[#241408] font-medium'
                        : 'border-[#D8CFC2] bg-white text-[#6B6258]'
                        }`}
                    >
                      {sep}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                id="studio-names-input"
                name="namesList"
                rows={Math.min(5, Math.max(2, Math.ceil(namesDraft.length / 34)))}
                value={namesDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  setNamesDraft(val);
                  const parsed = val
                    .split(/[,\n|•]+/)
                    .map((s) => s.trim())
                    .filter(Boolean);
                  setPrevNamesKey(parsed.join('\u0000'));
                  onUpdateConfig({ namesList: parsed });
                }}
                placeholder="Liam, Ava, Charlotte, Aidan, Kieran"
                className="w-full px-3 py-2 text-sm border border-[#D8CFC2] bg-white text-[#241408] focus:outline-none focus:border-[#241408]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label
                  htmlFor="studio-subtitle-input"
                  className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium block mb-1.5"
                >
                  Secondary Subtitle (Optional)
                </label>
                <input
                  id="studio-subtitle-input"
                  name="subtitleText"
                  type="text"
                  value={config.subtitleText}
                  onChange={(e) => onUpdateConfig({ subtitleText: e.target.value })}
                  placeholder="BLOOMING SINCE 1990"
                  className="w-full px-3 py-2 text-sm border border-[#D8CFC2] bg-white text-[#241408] focus:outline-none focus:border-[#241408]"
                />
              </div>

              <label
                htmlFor="studio-hairline-checkbox"
                className="flex items-center gap-2 text-xs text-[#45423E] cursor-pointer"
              >
                <input
                  id="studio-hairline-checkbox"
                  type="checkbox"
                  checked={config.showHairlineDivider}
                  onChange={(e) => onUpdateConfig({ showHairlineDivider: e.target.checked })}
                  className="accent-[#424C38]"
                />
                <span>Show diamond hairline divider (Ref 3 initial)</span>
              </label>
            </div>

            {/* Typography Hierarchy Presets */}
            <div>
              <h3 className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium mb-2.5">
                Typography & Composition Preset
              </h3>
              <div className="space-y-1.5">
                {TYPOGRAPHY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateConfig({
                        typographyPreset: opt.id,
                        ...(opt.defaultPlacement ? { textPlacement: opt.defaultPlacement } : {}),
                        ...(opt.defaultSep ? { nameSeparator: opt.defaultSep } : {}),
                      })
                    }
                    className={`w-full text-left px-3 py-2.5 border transition-colors ${config.typographyPreset === opt.id
                      ? 'border-[#241408] bg-[#EFE2D9]/70'
                      : 'border-[#DDD3C5] bg-white/55 hover:border-[#8C7B6B]'
                      }`}
                  >
                    <div className="text-xs font-medium text-[#241408]">{opt.label}</div>
                    <div className="text-[10px] text-[#6B6258]">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Overlay Extra Fields when Overlay Mode active */}
            {config.textPlacement === 'overlay-artwork' && (
              <div className="p-3.5 border border-[#D8CFC2] bg-[#F3ECE2] space-y-2.5">
                <div>
                  <label
                    htmlFor="studio-stem-note-input"
                    className="text-[11px] text-[#5C534A] block mb-1"
                  >
                    Vertical Stem Note (Ref 14)
                  </label>
                  <input
                    id="studio-stem-note-input"
                    name="overlayStemNote"
                    type="text"
                    value={config.overlayStemNote}
                    onChange={(e) => onUpdateConfig({ overlayStemNote: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#D8CFC2] bg-white"
                    placeholder="best mom ever"
                  />
                </div>
                <div>
                  <label
                    htmlFor="studio-corner-note-input"
                    className="text-[11px] text-[#5C534A] block mb-1"
                  >
                    Corner Signature
                  </label>
                  <input
                    id="studio-corner-note-input"
                    name="overlayCornerNote"
                    type="text"
                    value={config.overlayCornerNote}
                    onChange={(e) => onUpdateConfig({ overlayCornerNote: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#D8CFC2] bg-white"
                    placeholder="Love, Sophia & Mark"
                  />
                </div>
              </div>
            )}

            {/* Placement, Alignment & Fine Sizing */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="studio-placement-select"
                  className="text-[11px] tracking-[0.14em] uppercase text-[#5C534A] font-medium block mb-1.5"
                >
                  Placement
                </label>
                <select
                  id="studio-placement-select"
                  name="textPlacement"
                  value={config.textPlacement}
                  onChange={(e) =>
                    onUpdateConfig({ textPlacement: e.target.value as TextPlacement })
                  }
                  className="w-full px-2.5 py-2 text-xs border border-[#D8CFC2] bg-white text-[#241408]"
                >
                  <option value="bottom-classic">Below Stems (Classic)</option>
                  <option value="bottom-compact">Below Stems (Compact)</option>
                  <option value="top-border">Top Frame Nameplate</option>
                  <option value="overlay-artwork">Overlay on Bouquet</option>
                </select>
              </div>
              <div>
                <span className="text-[11px] tracking-[0.14em] uppercase text-[#5C534A] font-medium block mb-1.5">
                  Alignment
                </span>
                <div className="grid grid-cols-3 border border-[#D8CFC2] bg-white">
                  {(['left', 'center', 'right'] as TextAlignment[]).map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() => onUpdateConfig({ textAlignment: al })}
                      className={`py-2 text-xs capitalize ${config.textAlignment === al
                        ? 'bg-[#EFE2D9] text-[#241408] font-medium'
                        : 'text-[#6B6258]'
                        }`}
                    >
                      {al}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label htmlFor="title-size-slider" className="block text-xs text-[#45423E]">
                <span className="flex justify-between mb-1">
                  <span>Title Font Size</span>
                  <span className="tabular-nums">{config.titleFontSize}px</span>
                </span>
                <input
                  id="title-size-slider"
                  type="range"
                  min={26}
                  max={98}
                  value={config.titleFontSize}
                  onPointerDown={onBeginSliderHistory}
                  onChange={(e) =>
                    onUpdateConfig({ titleFontSize: Number(e.target.value) }, false)
                  }
                  className="w-full accent-[#424C38]"
                />
              </label>

              <label htmlFor="names-size-slider" className="block text-xs text-[#45423E]">
                <span className="flex justify-between mb-1">
                  <span>Names Size</span>
                  <span className="tabular-nums">{config.namesFontSize}px</span>
                </span>
                <input
                  id="names-size-slider"
                  type="range"
                  min={12}
                  max={38}
                  value={config.namesFontSize}
                  onPointerDown={onBeginSliderHistory}
                  onChange={(e) =>
                    onUpdateConfig({ namesFontSize: Number(e.target.value) }, false)
                  }
                  className="w-full accent-[#424C38]"
                />
              </label>

              <label htmlFor="letter-spacing-slider" className="block text-xs text-[#45423E]">
                <span className="flex justify-between mb-1">
                  <span>Letter Spacing</span>
                  <span className="tabular-nums">{config.letterSpacing}px</span>
                </span>
                <input
                  id="letter-spacing-slider"
                  type="range"
                  min={0}
                  max={6}
                  step={0.5}
                  value={config.letterSpacing}
                  onPointerDown={onBeginSliderHistory}
                  onChange={(e) =>
                    onUpdateConfig({ letterSpacing: Number(e.target.value) }, false)
                  }
                  className="w-full accent-[#424C38]"
                />
              </label>
            </div>
          </div>
        )}

        {/* TAB 4: PAPER, TEXTURE & FRAME */}
        {activeTab === 'paper' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium mb-2.5">
                Paper Stock & Background Color
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {PAPER_PRESETS.map((p) => {
                  const active = config.paperId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        onUpdateConfig({ paperId: p.id, inkColor: p.inkDefault })
                      }
                      className={`flex items-center justify-between p-2.5 border text-left transition-colors ${active
                        ? 'border-[#241408] bg-[#EFE2D9]/65'
                        : 'border-[#DDD3C5] bg-white/55 hover:border-[#8C7B6B]'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-7 h-7 border border-[#241408]/25 shrink-0"
                          style={{ backgroundColor: p.hex }}
                        />
                        <div>
                          <div className="text-xs font-medium text-[#241408]">{p.name}</div>
                          <div className="text-[10px] text-[#6B6258]">{p.referenceNote}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-[#7A7066]">{p.hex}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium mb-2.5">
                Paper Texture
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {PAPER_TEXTURE_LABELS.map((tex) => (
                  <button
                    key={tex.id}
                    type="button"
                    onClick={() => onUpdateConfig({ paperTexture: tex.id })}
                    className={`p-2.5 border text-left ${config.paperTexture === tex.id
                      ? 'border-[#241408] bg-[#EFE2D9]/65'
                      : 'border-[#DDD3C5] bg-white/55 hover:border-[#8C7B6B]'
                      }`}
                  >
                    <div className="text-xs font-medium text-[#241408]">{tex.label}</div>
                    <div className="text-[10px] text-[#6B6258] mt-0.5">{tex.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[11px] tracking-[0.18em] uppercase text-[#5C534A] font-medium mb-2.5">
                Gallery Frame & Inner Border (Included in PNG)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                {(
                  [
                    { id: 'none', label: 'Unframed' },
                    { id: 'black-gallery', label: 'Matte Black' },
                    { id: 'weathered-oak', label: 'Weathered Oak' },
                    { id: 'thin-brass', label: 'Antique Brass' },
                    { id: 'double-mat', label: 'Double Mat' },
                  ] as { id: FrameStyle; label: string }[]
                ).map((fr) => (
                  <button
                    key={fr.id}
                    type="button"
                    onClick={() => onUpdateConfig({ frameStyle: fr.id })}
                    className={`py-2 px-2 text-xs border ${config.frameStyle === fr.id
                      ? 'border-[#241408] bg-[#EFE2D9] text-[#241408] font-medium'
                      : 'border-[#DDD3C5] bg-white/55 text-[#5C534A]'
                      }`}
                  >
                    {fr.label}
                  </button>
                ))}
              </div>

              <label
                htmlFor="studio-inner-border-checkbox"
                className="flex items-center gap-2 text-xs text-[#45423E] cursor-pointer"
              >
                <input
                  id="studio-inner-border-checkbox"
                  type="checkbox"
                  checked={config.showInnerBorder}
                  onChange={(e) => onUpdateConfig({ showInnerBorder: e.target.checked })}
                  className="accent-[#424C38]"
                />
                <span>Include inner sepia hairline border (Ref 16)</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Persistent Export & Action Footer */}
      <div className="p-4 sm:p-5 border-t border-[#D8CFC2] bg-[#F4ECE1] space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            disabled={isExporting}
            onClick={() => onExportPng('standard')}
            className="flex items-center justify-center gap-2 py-2.5 px-3 text-xs tracking-[0.12em] uppercase border border-[#241408] bg-[#FAF6F0] text-[#241408] hover:bg-[#EFE2D9] transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Rendering…' : 'PNG (1500×2000)'}</span>
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={() => onExportPng('high')}
            className="flex items-center justify-center gap-2 py-2.5 px-3 text-xs tracking-[0.12em] uppercase bg-[#241408] text-[#F8F4EE] hover:bg-[#424C38] transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Rendering…' : 'High-Res (3000×4000)'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase text-[#6B6258] hover:text-[#241408]"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Customization</span>
          </button>
          <span className="text-[10px] text-[#7A7066]">
            Identical vector-to-PNG output
          </span>
        </div>
      </div>
    </aside>
  );
};
