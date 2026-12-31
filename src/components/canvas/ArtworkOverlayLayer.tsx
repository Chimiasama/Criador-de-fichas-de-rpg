import React, { useRef, useState } from 'react';
import { libraryImage } from '../../data/artLibrary';
import type { PageArtwork } from '../../types/sheet';
import { clientToLogicalPx } from '../../core/units';

interface ArtworkOverlayLayerProps {
  artwork: PageArtwork[];
  layer: 'background' | 'foreground';
  scale: number;
  pageWidth: number;
  pageHeight: number;
  interactive: boolean;
  locked?: boolean;
  selectedArtworkId: string | null;
  onSelectArtwork: (id: string | null) => void;
  onUpdateArtwork: (id: string, patch: Partial<PageArtwork>) => void;
  onBeginTransform?: () => void;
  onEndTransform?: () => void;
}

interface DragState {
  id: string;
  mode: 'move' | 'resize';
  startX: number;
  startY: number;
  origX: number;
  origY: number;
  origW: number;
  origH: number;
  pointerId: number;
}

function getArtworkImageSrc(item: PageArtwork): string | null {
  const builtIn = libraryImage(item.assetId);
  if (builtIn) return builtIn;
  if (/^data:image\/(?:png|jpeg|webp|gif|avif|bmp);base64,/i.test(item.dataUrl)) {
    return item.dataUrl;
  }
  return null;
}

/**
 * Interactive direct-manipulation layer for PageArtwork (stamps & watermarks) on SheetCanvas.
 * When locked or not interactive (Play / Print mode), pointer events pass straight through to zones beneath.
 */
export const ArtworkOverlayLayer: React.FC<ArtworkOverlayLayerProps> = ({
  artwork,
  layer,
  scale,
  pageWidth,
  pageHeight,
  interactive,
  locked = false,
  selectedArtworkId,
  onSelectArtwork,
  onUpdateArtwork,
  onBeginTransform,
  onEndTransform,
}) => {
  const [drag, setDrag] = useState<DragState | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const items = artwork.filter((item) =>
    layer === 'foreground' ? item.kind === 'stamp' : item.kind !== 'stamp'
  );
  if (items.length === 0) return null;

  const canInteract = interactive && !locked;

  const handlePointerDown = (
    e: React.PointerEvent,
    item: PageArtwork,
    mode: 'move' | 'resize'
  ) => {
    if (!canInteract || item.locked || item.kind === 'pattern') return;
    e.stopPropagation();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pt = clientToLogicalPx(e.clientX, e.clientY, rect, scale);
    onSelectArtwork(item.id);
    onBeginTransform?.();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({
      id: item.id,
      mode,
      startX: pt.x,
      startY: pt.y,
      origX: item.x,
      origY: item.y,
      origW: item.width,
      origH: item.height,
      pointerId: e.pointerId,
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pt = clientToLogicalPx(e.clientX, e.clientY, rect, scale);
    const dx = pt.x - drag.startX;
    const dy = pt.y - drag.startY;
    if (drag.mode === 'move') {
      onUpdateArtwork(drag.id, {
        x: Math.round(Math.max(-drag.origW * 0.5, Math.min(pageWidth - drag.origW * 0.25, drag.origX + dx))),
        y: Math.round(Math.max(-drag.origH * 0.5, Math.min(pageHeight - drag.origH * 0.25, drag.origY + dy))),
      });
    } else {
      const ratio = drag.origH > 0 ? drag.origW / drag.origH : 1;
      const delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy * ratio;
      const nextW = Math.round(Math.max(24, Math.min(pageWidth * 1.1, drag.origW + delta)));
      const nextH = Math.round(Math.max(24, nextW / Math.max(0.1, ratio)));
      onUpdateArtwork(drag.id, { width: nextW, height: nextH });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    setDrag(null);
    onEndTransform?.();
  };

  if (!canInteract) return null;

  return (
    <div
      ref={stageRef}
      className="absolute inset-0 pointer-events-none no-print"
      style={{ zIndex: layer === 'foreground' ? 50 : 1 }}
    >
      {items.map((item) => {
        if (item.locked || item.kind === 'pattern') return null;
        if (!getArtworkImageSrc(item)) return null;
        const isSelected = selectedArtworkId === item.id;
        return (
          <div
            key={item.id}
            onPointerDown={(e) => handlePointerDown(e, item, 'move')}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={(e) => {
              e.stopPropagation();
              onSelectArtwork(item.id);
            }}
            style={{
              left: `${item.x}px`,
              top: `${item.y}px`,
              width: `${item.width}px`,
              height: `${item.height}px`,
              transform: `rotate(${item.rotation || 0}deg)`,
              transformOrigin: 'center center',
            }}
            className={`absolute pointer-events-auto cursor-move touch-none transition-shadow ${
              isSelected
                ? 'ring-2 ring-amber-600 bg-amber-500/5'
                : 'hover:ring-1 hover:ring-amber-600/60'
            }`}
            title={`${item.name} — arraste para mover`}
          >
            {isSelected && (
              <button
                type="button"
                aria-label={`Redimensionar ${item.name}`}
                onPointerDown={(e) => handlePointerDown(e, item, 'resize')}
                className="absolute -bottom-2.5 -right-2.5 w-6 h-6 rounded-full bg-amber-600 border-2 border-white shadow cursor-nwse-resize"
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
