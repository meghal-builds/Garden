'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  Redo2,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { BOTANICAL_MAP } from '@/data/botanicalCatalog';
import {
  computeAutoLayout,
  DEFAULT_BOUQUET_CONFIG,
  REFERENCE_PRESETS,
} from '@/data/presets';
import { exportSvgToPng } from '@/lib/exportPng';
import { generateNameBouquet } from '@/lib/nameInBloom';
import {
  ArrangementStyle,
  BotanicalSpeciesId,
  BouquetConfiguration,
  BouquetItem,
} from '@/types/bouquet';
import { BouquetArtworkSvg } from './BouquetArtworkSvg';
import { InteractiveCanvas } from './InteractiveCanvas';
import { StudioControls } from './StudioControls';

const STORAGE_KEY = 'herbarium-atelier-config-v2';
const MAX_HISTORY = 40;

interface BouquetStudioProps {
  initialPresetId?: string;
  initialNameInBloom?: { name: string; seed: number };
}

interface HistoryState {
  past: BouquetConfiguration[];
  present: BouquetConfiguration;
  future: BouquetConfiguration[];
}

function getInitialConfig(
  initialPresetId?: string,
  initialNameInBloom?: { name: string; seed: number }
): BouquetConfiguration {
  if (initialNameInBloom?.name) {
    const generated = generateNameBouquet(initialNameInBloom.name, initialNameInBloom.seed);
    if (generated.ok) return structuredClone(generated.config);
  }
  if (initialPresetId) {
    const found = REFERENCE_PRESETS.find((p) => p.id === initialPresetId);
    if (found) return structuredClone(found.config);
  }
  return structuredClone(DEFAULT_BOUQUET_CONFIG);
}

export const BouquetStudio: React.FC<BouquetStudioProps> = ({
  initialPresetId,
  initialNameInBloom,
}) => {
  const [history, setHistory] = useState<HistoryState>(() => ({
    past: [],
    present: getInitialConfig(initialPresetId, initialNameInBloom),
    future: [],
  }));

  const config = history.present;
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isFinalReview, setIsFinalReview] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const hydratedRef = useRef(false);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const showToast = useCallback((msg: string, ms = 3000) => {
    setStatusNote(msg);
    setTimeout(() => setStatusNote(null), ms);
  }, []);

  // Hydrate from localStorage asynchronously once on mount when no explicit URL preset/name is provided
  useEffect(() => {
    if (initialPresetId || initialNameInBloom?.name) {
      hydratedRef.current = true;
      return;
    }
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as BouquetConfiguration;
          if (parsed && Array.isArray(parsed.items)) {
            setHistory({ past: [], present: parsed, future: [] });
          }
        }
      } catch {
        // Ignore invalid local storage
      }
      hydratedRef.current = true;
    });
  }, [initialPresetId, initialNameInBloom]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  /** Mutates config while optionally pushing the previous state onto undo history. */
  const applyChange = useCallback(
    (updater: (prev: BouquetConfiguration) => BouquetConfiguration, recordHistory = true) => {
      setHistory((h) => {
        const nextPresent = updater(h.present);
        if (!recordHistory) {
          return { ...h, present: nextPresent };
        }
        return {
          past: [...h.past.slice(-(MAX_HISTORY - 1)), structuredClone(h.present)],
          present: nextPresent,
          future: [],
        };
      });
    },
    []
  );

  /** Snapshots current state onto undo stack before a continuous drag/slider gesture. */
  const handleBeginDragHistory = useCallback(() => {
    setHistory((h) => ({
      past: [...h.past.slice(-(MAX_HISTORY - 1)), structuredClone(h.present)],
      present: h.present,
      future: [],
    }));
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const previous = h.past[h.past.length - 1];
      return {
        past: h.past.slice(0, -1),
        present: previous,
        future: [structuredClone(h.present), ...h.future.slice(0, MAX_HISTORY - 1)],
      };
    });
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const next = h.future[0];
      return {
        past: [...h.past.slice(-(MAX_HISTORY - 1)), structuredClone(h.present)],
        present: next,
        future: h.future.slice(1),
      };
    });
  }, []);

  // Keyboard shortcuts: Ctrl/Cmd+Z (undo) and Ctrl/Cmd+Shift+Z or Ctrl+Y (redo)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const handleUpdateConfig = useCallback(
    (patch: Partial<BouquetConfiguration>, recordHistory = true) => {
      applyChange((prev) => ({ ...prev, ...patch }), recordHistory);
    },
    [applyChange]
  );

  const handleApplyPreset = useCallback(
    (presetId: string) => {
      const found = REFERENCE_PRESETS.find((p) => p.id === presetId);
      if (!found) return;
      applyChange(() => structuredClone(found.config), true);
      setSelectedUid(null);
      showToast(`Loaded "${found.label}" (${found.referenceSource})`);
    },
    [applyChange, showToast]
  );

  const handleGenerateFromName = useCallback(
    (rawName: string, variationSeed: number): string | null => {
      const res = generateNameBouquet(rawName, variationSeed);
      if (!res.ok) return res.error;
      applyChange(() => structuredClone(res.config), true);
      setSelectedUid(null);
      showToast(`Composed "${res.displayName}" (${res.breakdown.length} blooms)`);
      return null;
    },
    [applyChange, showToast]
  );

  const handleChangeArrangement = useCallback(
    (style: ArrangementStyle) => {
      applyChange(
        (prev) => ({
          ...prev,
          arrangementStyle: style,
          items: computeAutoLayout(
            prev.items.map((it) => ({
              uid: it.uid,
              speciesId: it.speciesId,
              colorHex: it.colorHex,
              accentHex: it.accentHex,
            })),
            style
          ),
        }),
        true
      );
    },
    [applyChange]
  );

  const handleAddFlower = useCallback(
    (speciesId: BotanicalSpeciesId) => {
      const meta = BOTANICAL_MAP[speciesId];
      const uid = `stem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

      applyChange((prev) => {
        const idx = prev.items.length;
        const offsetAngles = [4, -22, 21, -12, 16, -28, 26, -7, 11];
        const angle = offsetAngles[idx % offsetAngles.length];
        const offsetX = 450 + Math.sin(idx * 1.45) * 98;
        const offsetY = 395 + Math.cos(idx * 1.15) * 78;
        const maxZ = prev.items.reduce((m, it) => Math.max(m, it.zIndex), 10);

        const newItem: BouquetItem = {
          uid,
          speciesId,
          x: Math.round(offsetX),
          y: Math.round(offsetY),
          rotation: angle,
          scale: meta?.defaultScale ?? 1,
          zIndex: meta?.category === 'greenery' ? Math.max(1, prev.items[0]?.zIndex ? 3 : 5) : maxZ + 1,
          colorHex: meta?.defaultColor,
          accentHex: meta?.colorOptions[0]?.accent,
          flipX: angle < -10,
        };
        return { ...prev, items: [...prev.items, newItem] };
      }, true);

      setSelectedUid(uid);
    },
    [applyChange]
  );

  const handleUpdateItem = useCallback(
    (uid: string, patch: Partial<BouquetItem>, recordHistory = true) => {
      applyChange(
        (prev) => ({
          ...prev,
          items: prev.items.map((it) => (it.uid === uid ? { ...it, ...patch } : it)),
        }),
        recordHistory
      );
    },
    [applyChange]
  );

  const handleDeleteItem = useCallback(
    (uid: string) => {
      applyChange(
        (prev) => ({
          ...prev,
          items: prev.items.filter((it) => it.uid !== uid),
        }),
        true
      );
      if (selectedUid === uid) setSelectedUid(null);
    },
    [applyChange, selectedUid]
  );

  const handleDuplicateItem = useCallback(
    (uid: string) => {
      const newUid = `dup-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      applyChange((prev) => {
        const target = prev.items.find((it) => it.uid === uid);
        if (!target) return prev;
        const maxZ = prev.items.reduce((m, it) => Math.max(m, it.zIndex), 10);
        const copy: BouquetItem = {
          ...structuredClone(target),
          uid: newUid,
          x: Math.min(780, target.x + 36),
          y: Math.min(710, target.y + 24),
          rotation: target.rotation + 12,
          zIndex: maxZ + 1,
        };
        return { ...prev, items: [...prev.items, copy] };
      }, true);
      setSelectedUid(newUid);
    },
    [applyChange]
  );

  const handleReorderItem = useCallback(
    (uid: string, dir: 'up' | 'down') => {
      applyChange((prev) => {
        const sorted = [...prev.items].sort((a, b) => a.zIndex - b.zIndex);
        const idx = sorted.findIndex((it) => it.uid === uid);
        if (idx === -1) return prev;
        const swapIdx =
          dir === 'up' ? Math.min(sorted.length - 1, idx + 1) : Math.max(0, idx - 1);
        if (swapIdx === idx) return prev;
        const temp = sorted[idx];
        sorted[idx] = sorted[swapIdx];
        sorted[swapIdx] = temp;
        const reindexed = sorted.map((it, i) => ({ ...it, zIndex: i + 1 }));
        return { ...prev, items: reindexed };
      }, true);
    },
    [applyChange]
  );

  const handleReset = useCallback(() => {
    applyChange(() => structuredClone(DEFAULT_BOUQUET_CONFIG), true);
    setSelectedUid(null);
    setIsFinalReview(false);
    showToast('Reset to default studio composition', 2500);
  }, [applyChange, showToast]);

  const handleExportPng = useCallback(
    async (resolution: 'standard' | 'high') => {
      if (!svgRef.current) return;
      setIsExporting(true);
      try {
        const width = resolution === 'high' ? 3000 : 1500;
        const height = resolution === 'high' ? 4000 : 2000;
        const slug = (config.titleText || 'botanical-bouquet')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        await exportSvgToPng({
          svgElement: svgRef.current,
          width,
          height,
          filename: `${slug || 'botanical-bouquet'}-${width}x${height}.png`,
        });
        showToast(`Downloaded ${width}×${height} PNG print`, 3500);
      } catch (err) {
        console.error(err);
        showToast('Export failed — please try again.');
      } finally {
        setIsExporting(false);
      }
    },
    [config.titleText, showToast]
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-5 sm:py-6">
      {/* Atelier Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 mb-5 border-b border-[#D8CFC2]">
        <div className="min-w-0">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#7A7066] mb-1">
            Botanical Print Studio
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl lg:text-4xl text-[#241408] font-normal">
            Compose Your Heirloom Bouquet
          </h1>
        </div>

        <div className="flex flex-wrap items-center justify-start md:justify-end gap-2.5 shrink-0">
          {statusNote && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#424C38] bg-[#EFE2D9] border border-[#D8CFC2] px-2.5 py-1.5 whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span className="max-w-[220px] truncate">{statusNote}</span>
            </span>
          )}

          {/* Undo / Redo Buttons */}
          <div className="inline-flex border border-[#D8CFC2] bg-[#FAF6F0]">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-[#241408] border-r border-[#D8CFC2] hover:bg-[#EFE2D9] transition-colors disabled:opacity-35 disabled:pointer-events-none"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px] tracking-[0.1em] uppercase">Undo</span>
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-[#241408] hover:bg-[#EFE2D9] transition-colors disabled:opacity-35 disabled:pointer-events-none"
            >
              <Redo2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px] tracking-[0.1em] uppercase">Redo</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedUid(null);
              setIsFinalReview((v) => !v);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs tracking-[0.14em] uppercase border border-[#241408] bg-[#FAF6F0] text-[#241408] hover:bg-[#EFE2D9] transition-colors whitespace-nowrap"
          >
            {isFinalReview ? (
              <>
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Artwork Again</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Final Artwork View</span>
              </>
            )}
          </button>
        </div>
      </div>

      {isFinalReview ? (
        /* CLEAN FINAL ARTWORK REVIEW & PRINT EXPORT VIEW */
        <div className="flex flex-col items-center py-4 space-y-8">
          <div
            className={`w-full max-w-[540px] aspect-[3/4] ${config.frameStyle === 'none' ? 'border border-[#D8CFC2]' : ''
              }`}
          >
            <BouquetArtworkSvg
              config={config}
              svgRef={svgRef}
              className="w-full h-full block"
              instanceId="final-review"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleExportPng('standard')}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs tracking-[0.16em] uppercase border border-[#241408] bg-[#FAF6F0] text-[#241408] hover:bg-[#EFE2D9] transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download PNG (1500×2000)</span>
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleExportPng('high')}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs tracking-[0.16em] uppercase bg-[#241408] text-[#F8F4EE] hover:bg-[#424C38] transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download High-Res Print (3000×4000)</span>
            </button>
            <button
              type="button"
              onClick={() => setIsFinalReview(false)}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs tracking-[0.14em] uppercase border border-[#D8CFC2] text-[#45423E] hover:border-[#241408] transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Artwork Again</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-3 text-xs tracking-[0.14em] uppercase text-[#7A7066] hover:text-[#241408]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      ) : (
        /* TWO-PANE ATELIER STUDIO */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-start">
          {/* Left: Interactive 3:4 Live Print Preview */}
          <div className="lg:col-span-7 bg-[#F2EAE0] border border-[#DED4C7] p-4 sm:p-5 flex justify-center">
            <InteractiveCanvas
              config={config}
              svgRef={svgRef}
              selectedUid={selectedUid}
              onSelectItem={setSelectedUid}
              onBeginDragHistory={handleBeginDragHistory}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              onDuplicateItem={handleDuplicateItem}
              onReorderItem={handleReorderItem}
            />
          </div>

          {/* Right: Complete Customization Controls */}
          <div className="lg:col-span-5">
            <StudioControls
              config={config}
              selectedUid={selectedUid}
              isExporting={isExporting}
              onSelectItem={setSelectedUid}
              onBeginSliderHistory={handleBeginDragHistory}
              onApplyPreset={handleApplyPreset}
              onGenerateFromName={handleGenerateFromName}
              onUpdateConfig={handleUpdateConfig}
              onChangeArrangement={handleChangeArrangement}
              onAddFlower={handleAddFlower}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              onDuplicateItem={handleDuplicateItem}
              onReorderItem={handleReorderItem}
              onReset={handleReset}
              onExportPng={handleExportPng}
            />
          </div>
        </div>
      )}
    </section>
  );
};
