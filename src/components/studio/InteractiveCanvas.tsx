'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  FlipHorizontal2,
  RotateCcw,
  RotateCw,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BOTANICAL_MAP } from '@/data/botanicalCatalog';
import { BouquetConfiguration, BouquetItem } from '@/types/bouquet';
import { BouquetArtworkSvg, getFrameArtTransform } from './BouquetArtworkSvg';

interface InteractiveCanvasProps {
  config: BouquetConfiguration;
  svgRef: React.RefObject<SVGSVGElement | null>;
  selectedUid: string | null;
  onSelectItem: (uid: string | null) => void;
  onBeginDragHistory: () => void;
  onUpdateItem: (uid: string, patch: Partial<BouquetItem>, recordHistory?: boolean) => void;
  onDeleteItem: (uid: string) => void;
  onDuplicateItem: (uid: string) => void;
  onReorderItem: (uid: string, dir: 'up' | 'down') => void;
}

type DragMode =
  | { type: 'move'; uid: string; startX: number; startY: number; origX: number; origY: number }
  | { type: 'rotate'; uid: string; centerX: number; centerY: number }
  | { type: 'scale'; uid: string; centerX: number; centerY: number; startDist: number; origScale: number };

export const InteractiveCanvas: React.FC<InteractiveCanvasProps> = ({
  config,
  svgRef,
  selectedUid,
  onSelectItem,
  onBeginDragHistory,
  onUpdateItem,
  onDeleteItem,
  onDuplicateItem,
  onReorderItem,
}) => {
  const [drag, setDrag] = useState<DragMode | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Convert client pointer position to inner 900x1200 artwork coordinates (accounting for any active frame)
  const clientToSvgPoint = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } => {
      const svg = svgRef.current;
      if (!svg) return { x: 450, y: 450 };
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return { x: 450, y: 450 };
      const outerX = ((clientX - rect.left) / rect.width) * 900;
      const outerY = ((clientY - rect.top) / rect.height) * 1200;
      const tx = getFrameArtTransform(config.frameStyle);
      return {
        x: (outerX - tx.insetX) / tx.scaleX,
        y: (outerY - tx.insetY) / tx.scaleY,
      };
    },
    [svgRef, config.frameStyle]
  );

  const handleStartDrag = useCallback(
    (e: React.PointerEvent, item: BouquetItem) => {
      onBeginDragHistory();
      const pt = clientToSvgPoint(e.clientX, e.clientY);
      setDrag({
        type: 'move',
        uid: item.uid,
        startX: pt.x,
        startY: pt.y,
        origX: item.x,
        origY: item.y,
      });
    },
    [clientToSvgPoint, onBeginDragHistory]
  );

  const handleStartRotate = useCallback(
    (_e: React.PointerEvent, item: BouquetItem) => {
      onBeginDragHistory();
      setDrag({
        type: 'rotate',
        uid: item.uid,
        centerX: item.x,
        centerY: item.y,
      });
    },
    [onBeginDragHistory]
  );

  const handleStartScale = useCallback(
    (e: React.PointerEvent, item: BouquetItem) => {
      onBeginDragHistory();
      const pt = clientToSvgPoint(e.clientX, e.clientY);
      const dist = Math.max(20, Math.hypot(pt.x - item.x, pt.y - item.y));
      setDrag({
        type: 'scale',
        uid: item.uid,
        centerX: item.x,
        centerY: item.y,
        startDist: dist,
        origScale: item.scale,
      });
    },
    [clientToSvgPoint, onBeginDragHistory]
  );

  useEffect(() => {
    if (!drag) return;

    const handlePointerMove = (e: PointerEvent) => {
      const pt = clientToSvgPoint(e.clientX, e.clientY);
      if (drag.type === 'move') {
        const nx = Math.max(95, Math.min(805, drag.origX + (pt.x - drag.startX)));
        const ny = Math.max(95, Math.min(735, drag.origY + (pt.y - drag.startY)));
        onUpdateItem(drag.uid, { x: Math.round(nx), y: Math.round(ny) }, false);
      } else if (drag.type === 'rotate') {
        const rad = Math.atan2(pt.y - drag.centerY, pt.x - drag.centerX);
        const deg = Math.round((rad * 180) / Math.PI + 90);
        onUpdateItem(drag.uid, { rotation: deg }, false);
      } else if (drag.type === 'scale') {
        const dist = Math.max(15, Math.hypot(pt.x - drag.centerX, pt.y - drag.centerY));
        const nextScale = Math.max(0.45, Math.min(1.85, (drag.origScale * dist) / drag.startDist));
        onUpdateItem(drag.uid, { scale: Number(nextScale.toFixed(2)) }, false);
      }
    };

    const handlePointerUp = () => setDrag(null);

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [drag, clientToSvgPoint, onUpdateItem]);

  const selectedItem = config.items.find((i) => i.uid === selectedUid) || null;
  const selectedMeta = selectedItem ? BOTANICAL_MAP[selectedItem.speciesId] : null;

  // Allow precise keyboard arrow repositioning for selected stem
  useEffect(() => {
    if (!selectedItem) return;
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
      const step = e.shiftKey ? 20 : 8;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onUpdateItem(selectedItem.uid, { x: Math.max(95, selectedItem.x - step) }, true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onUpdateItem(selectedItem.uid, { x: Math.min(805, selectedItem.x + step) }, true);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        onUpdateItem(selectedItem.uid, { y: Math.max(95, selectedItem.y - step) }, true);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        onUpdateItem(selectedItem.uid, { y: Math.min(735, selectedItem.y + step) }, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem, onUpdateItem]);

  return (
    <div ref={containerRef} className="flex flex-col items-center w-full">
      {/* Quiet top bar above canvas: zoom & selection hint */}
      <div className="w-full max-w-[540px] flex items-center justify-between gap-2 mb-3 text-xs text-[#6B6258]">
        <span className="tracking-wide uppercase text-[11px] leading-snug">
          {selectedItem && selectedMeta
            ? `Selected: ${selectedMeta.name} — drag to move, top dot to rotate`
            : 'Click any bloom on the print to drag, rotate, or resize'}
        </span>
        <div className="flex items-center gap-1 border border-[#D8CFC2] bg-[#FAF6F0] px-1.5 py-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(2))))}
            className="p-1 hover:text-[#241408] transition-colors"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="w-10 text-center tabular-nums text-[11px]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.1).toFixed(2))))}
            className="p-1 hover:text-[#241408] transition-colors"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Selected Stem Floating Atelier Bar (Always visible above the fold) */}
      {selectedItem && selectedMeta && (
        <div className="mb-3 w-full max-w-[540px] border border-[#241408]/35 bg-[#FAF6F0] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full border border-[#241408]/30 shrink-0"
              style={{ backgroundColor: selectedItem.colorHex || selectedMeta.defaultColor }}
            />
            <span className="font-editorial text-sm font-semibold text-[#241408] truncate">
              {selectedMeta.name}
            </span>
            <span className="text-[11px] text-[#7A7066] italic hidden sm:inline">
              {selectedMeta.latinName}
            </span>
          </div>

          <div className="flex items-center gap-1 flex-wrap">
            <button
              type="button"
              onClick={() =>
                onUpdateItem(selectedItem.uid, { rotation: selectedItem.rotation - 12 }, true)
              }
              title="Rotate left"
              aria-label="Rotate left"
              className="p-1.5 border border-[#E2D9CC] hover:border-[#424C38] hover:text-[#241408] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateItem(selectedItem.uid, { rotation: selectedItem.rotation + 12 }, true)
              }
              title="Rotate right"
              aria-label="Rotate right"
              className="p-1.5 border border-[#E2D9CC] hover:border-[#424C38] hover:text-[#241408] transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateItem(
                  selectedItem.uid,
                  { scale: Math.max(0.45, Number((selectedItem.scale - 0.1).toFixed(2))) },
                  true
                )
              }
              title="Smaller"
              aria-label="Decrease bloom size"
              className="px-2 py-1 border border-[#E2D9CC] hover:border-[#424C38] hover:text-[#241408] text-[11px]"
            >
              −
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateItem(
                  selectedItem.uid,
                  { scale: Math.min(1.85, Number((selectedItem.scale + 0.1).toFixed(2))) },
                  true
                )
              }
              title="Larger"
              aria-label="Increase bloom size"
              className="px-2 py-1 border border-[#E2D9CC] hover:border-[#424C38] hover:text-[#241408] text-[11px]"
            >
              +
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateItem(selectedItem.uid, { flipX: !selectedItem.flipX }, true)
              }
              title="Mirror stem"
              aria-label="Mirror stem"
              className="p-1.5 border border-[#E2D9CC] hover:border-[#424C38] hover:text-[#241408] transition-colors"
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onReorderItem(selectedItem.uid, 'down')}
              title="Send backward"
              aria-label="Send backward"
              className="p-1.5 border border-[#E2D9CC] hover:border-[#424C38] hover:text-[#241408] transition-colors"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onReorderItem(selectedItem.uid, 'up')}
              title="Bring forward"
              aria-label="Bring forward"
              className="p-1.5 border border-[#E2D9CC] hover:border-[#424C38] hover:text-[#241408] transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDuplicateItem(selectedItem.uid)}
              title="Duplicate stem"
              aria-label="Duplicate stem"
              className="p-1.5 border border-[#E2D9CC] hover:border-[#424C38] hover:text-[#241408] transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteItem(selectedItem.uid)}
              title="Remove stem"
              aria-label="Remove stem"
              className="p-1.5 border border-[#E2D9CC] text-[#9A3328] hover:border-[#9A3328] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 3:4 Portrait Poster Container (Frame rendered directly inside SVG so preview & PNG match 1:1) */}
      <div
        className="transition-transform duration-150 ease-out origin-top w-full flex justify-center"
        style={{ transform: `scale(${zoom})` }}
      >
        <div
          className={`w-full max-w-[520px] aspect-[3/4] ${
            config.frameStyle === 'none' ? 'border border-[#D8CFC2]' : ''
          }`}
        >
          <BouquetArtworkSvg
            config={config}
            svgRef={svgRef}
            className="w-full h-full block select-none touch-none"
            interactive
            selectedUid={selectedUid}
            onSelectItem={onSelectItem}
            onStartDrag={handleStartDrag}
            onStartRotate={handleStartRotate}
            onStartScale={handleStartScale}
            instanceId="live-studio"
          />
        </div>
      </div>
    </div>
  );
};
