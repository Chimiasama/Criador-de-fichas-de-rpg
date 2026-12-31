import { pageArtworkSvg } from '../../utils/pageArtwork';
import React, { useId, useState } from 'react';
import { isDarkPaperTheme, PAPER_THEMES } from '../../data/presets/themes';
import { PageFrameStyle, SheetDocument, SheetPage, SheetZone } from '../../types/sheet';
import { DiceRollResult } from '../../utils/dice';
import { getDocumentCanvasGeometry } from '../../utils/paper';
import { PageFrameOverlay } from './PageFrameOverlay';
import { attributeValues } from "../../utils/derivedValue";
import { ArtworkOverlayLayer } from './ArtworkOverlayLayer';
import { SnapGuides, ZoneContainer } from './ZoneContainer';
import type { PageArtwork } from '../../types/sheet';

export interface SheetLayerState {
  backgroundVisible: boolean;
  frameVisible: boolean;
  zonesVisible: boolean;
  stampsVisible: boolean;
  stampsLocked: boolean;
}

export const DEFAULT_LAYER_STATE: SheetLayerState = {
  backgroundVisible: true,
  frameVisible: true,
  zonesVisible: true,
  stampsVisible: true,
  stampsLocked: true,
};

interface SheetCanvasProps {
  doc: SheetDocument;
  page: SheetPage;
  zoom: number;
  printScaleOverride?: number;
  isPrintMode?: boolean;
  isBlankPrint?: boolean;
  isInkSaverPrint?: boolean;
  isEditMode: boolean;
  selectedZoneIds: string[];
  selectedWidgetId: string | null;
  swadePenalty?: number;
  onSelectZone: (zoneId: string | null, additive?: boolean) => void;
  onSelectWidget: (widgetId: string | null) => void;
  onBeginTransform?: () => void;
  onEndTransform?: () => void;
  onUpdateZone: (zoneId: string, patch: Partial<SheetZone>) => void;
  onDeleteZone: (zoneId: string) => void;
  onRequestAddWidget: (zoneId: string) => void;
  onRoll?: (res: DiceRollResult) => void;
  layerState?: SheetLayerState;
  onUpdateArtwork?: (id: string, patch: Partial<PageArtwork>) => void;
}

export const SheetCanvas: React.FC<SheetCanvasProps> = ({
  doc,
  page,
  zoom,
  printScaleOverride,
  isPrintMode = false,
  isBlankPrint = false,
  isInkSaverPrint = false,
  isEditMode,
  selectedZoneIds,
  selectedWidgetId,
  swadePenalty = 0,
  onSelectZone,
  onSelectWidget,
  onBeginTransform,
  onEndTransform,
  onUpdateZone,
  onDeleteZone,
  onRequestAddWidget,
  onRoll,
  layerState = DEFAULT_LAYER_STATE,
  onUpdateArtwork,
}) => {
  const [guides, setGuides] = useState<SnapGuides>({ x: [], y: [] });
  const [selectedArtworkId, setSelectedArtworkId] = useState<string | null>(null);
  const [groupDragDelta, setGroupDragDelta] = useState<{
    zoneId: string;
    dx: number;
    dy: number;
  } | null>(null);
  const rawTheme = PAPER_THEMES[doc.paperTheme] || PAPER_THEMES.crisp;
  const inkSaverActive = isInkSaverPrint && isPrintMode;
  const theme = inkSaverActive && rawTheme.isDark ? PAPER_THEMES.ink_minimal : rawTheme;
  const isDarkPaper = !inkSaverActive && isDarkPaperTheme(doc.paperTheme);
  const geom = getDocumentCanvasGeometry(doc);
  const pageFrame: PageFrameStyle = doc.pageFrame ?? rawTheme.recommendedFrame ?? 'none';

  const effectiveScale =
    printScaleOverride ?? (isPrintMode ? geom.physicalRatio : geom.physicalRatio * zoom);
  const contentScale = doc.contentScale ?? 1;
  const artworkId = useId().replace(/[^a-z0-9-]/gi, '');
  const attributes = attributeValues(doc);
  const artwork = page.artwork ?? [];
  const artworkLayer = (layer: 'background' | 'foreground') => {
    const markup = pageArtworkSvg(artwork, layer, geom.logicalW, geom.logicalH, artworkId);
    return markup && (
      <svg aria-hidden="true" className="absolute inset-0 pointer-events-none"
        style={{ zIndex: layer === 'foreground' ? 49 : 0 }}
        width={geom.logicalW} height={geom.logicalH} dangerouslySetInnerHTML={{ __html: markup }} />
    );
  };

  return (
    <div
      style={{
        width: `${isPrintMode ? Math.floor(geom.logicalW * effectiveScale) : geom.logicalW * effectiveScale}px`,
        height: `${isPrintMode ? Math.floor(geom.logicalH * effectiveScale) - 1 : geom.logicalH * effectiveScale}px`,
      }}
      className={`relative mx-auto shrink-0 transition-[width,height] duration-150 ${
        isPrintMode ? 'sheet-page-canvas overflow-hidden' : ''
      }`}
    >
      <div
        data-paper-theme={theme.id}
        onClick={() => {
          onSelectZone(null);
          onSelectWidget(null);
        }}
        style={{
          width: `${geom.logicalW}px`,
          height: `${geom.logicalH}px`,
          transform: `scale(${effectiveScale})`,
          transformOrigin: 'top left',
          backgroundColor: theme.pageBg,
          borderColor: theme.pageBorder,
          backgroundImage:
            isEditMode && doc.showGrid
              ? `linear-gradient(to right, ${isDarkPaper ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'} 1px, transparent 1px), linear-gradient(to bottom, ${isDarkPaper ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'} 1px, transparent 1px)`
              : undefined,
          backgroundSize: isEditMode && doc.showGrid ? '24px 24px' : undefined,
        }}
        className={`relative rounded-xs ${
          isPrintMode || !isEditMode ? 'overflow-hidden' : 'overflow-visible'
        } ${isPrintMode ? '' : 'border shadow-[0_14px_40px_rgba(24,24,27,0.12)]'}`}
      >
        {layerState.frameVisible && (
          <PageFrameOverlay
            frame={pageFrame}
            width={geom.logicalW}
            height={geom.logicalH}
            borderColor={inkSaverActive ? '#27272A' : theme.defaultZoneBorder}
            accentColor={inkSaverActive ? '#7F1D1D' : theme.accent}
          />
        )}

        {layerState.backgroundVisible && artworkLayer('background')}
        {layerState.zonesVisible && page.zones.map((rawZone) => {
          const zone: SheetZone =
            inkSaverActive && rawTheme.isDark
              ? {
                  ...rawZone,
                  style: {
                    ...rawZone.style,
                    bgColor: '#FFFFFF',
                    borderColor: '#27272A',
                    headerBg: '#F4F4F5',
                    textColor: '#18181B',
                  },
                }
              : rawZone;
          const isZoneSelected = selectedZoneIds.includes(zone.id);
          const externalDelta =
            groupDragDelta &&
            groupDragDelta.zoneId !== zone.id &&
            isZoneSelected &&
            !zone.locked
              ? { dx: groupDragDelta.dx, dy: groupDragDelta.dy }
              : null;

          return (
            <ZoneContainer
              attributes={attributes}
              key={zone.id}
              zone={zone}
              otherZones={page.zones.filter((z) => z.id !== zone.id)}
              pageWidth={geom.logicalW}
              pageHeight={geom.logicalH}
              zoom={effectiveScale}
              contentScale={contentScale}
              snapToGrid={doc.snapToGrid}
              autoFitLayout={doc.autoFitLayout !== false}
              isEditMode={isEditMode}
              isPrintMode={isPrintMode}
              isSelected={isZoneSelected}
              isBlankPrint={isBlankPrint}
              selectedWidgetId={selectedWidgetId}
              isDarkPaper={isDarkPaper}
              fontStyle={doc.fontStyle}
              swadePenalty={swadePenalty}
              externalDelta={externalDelta}
              onSelectZone={(additive) => {
                onSelectZone(zone.id, additive);
                onSelectWidget(null);
              }}
              onSelectWidget={(wid) => onSelectWidget(wid)}
              onBeginTransform={onBeginTransform}
              onEndTransform={onEndTransform}
              onLiveMoveDelta={
                selectedZoneIds.length > 1 && isZoneSelected
                  ? (delta) => setGroupDragDelta(delta ? { zoneId: zone.id, ...delta } : null)
                  : undefined
              }
              onSnapGuides={setGuides}
              onUpdateZone={(patch) => onUpdateZone(zone.id, patch)}
              onDeleteZone={() => onDeleteZone(zone.id)}
              onRequestAddWidget={() => onRequestAddWidget(zone.id)}
              onRoll={onRoll}
            />
          );
        })}
        {layerState.stampsVisible && artworkLayer('foreground')}
        {isEditMode && !isPrintMode && onUpdateArtwork && layerState.stampsVisible && (
          <ArtworkOverlayLayer
            artwork={artwork}
            layer="foreground"
            scale={effectiveScale}
            pageWidth={geom.logicalW}
            pageHeight={geom.logicalH}
            interactive={true}
            locked={layerState.stampsLocked}
            selectedArtworkId={selectedArtworkId}
            onSelectArtwork={(id) => {
              setSelectedArtworkId(id);
              if (id) {
                onSelectZone(null);
                onSelectWidget(null);
              }
            }}
            onUpdateArtwork={onUpdateArtwork}
            onBeginTransform={onBeginTransform}
            onEndTransform={onEndTransform}
          />
        )}

        {/* Magnetic Smart Alignment Guides (Edit Mode only) */}
        {isEditMode &&
          guides.x.map((gx, i) => (
            <div
              key={`gx-${i}`}
              style={{ left: `${gx}px` }}
              className="absolute top-0 bottom-0 w-px border-l border-dashed border-[#B43E2B] pointer-events-none z-50 no-print"
            />
          ))}
        {isEditMode &&
          guides.y.map((gy, i) => (
            <div
              key={`gy-${i}`}
              style={{ top: `${gy}px` }}
              className="absolute left-0 right-0 h-px border-t border-dashed border-[#B43E2B] pointer-events-none z-50 no-print"
            />
          ))}
      </div>
    </div>
  );
};
