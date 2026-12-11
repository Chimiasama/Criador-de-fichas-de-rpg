import React, { useState } from 'react';
import { PAPER_THEMES } from '../../data/presets/themes';
import { SheetDocument, SheetPage, SheetZone } from '../../types/sheet';
import { DiceRollResult } from '../../utils/dice';
import { getDocumentCanvasGeometry } from '../../utils/paper';
import { SnapGuides, ZoneContainer } from './ZoneContainer';

interface SheetCanvasProps {
  doc: SheetDocument;
  page: SheetPage;
  zoom: number;
  printScaleOverride?: number;
  isPrintMode?: boolean;
  isBlankPrint?: boolean;
  isEditMode: boolean;
  selectedZoneIds: string[];
  selectedWidgetId: string | null;
  swadePenalty?: number;
  onSelectZone: (zoneId: string | null, additive?: boolean) => void;
  onSelectWidget: (widgetId: string | null) => void;
  onBeginTransform?: () => void;
  onUpdateZone: (zoneId: string, patch: Partial<SheetZone>) => void;
  onDeleteZone: (zoneId: string) => void;
  onRequestAddWidget: (zoneId: string) => void;
  onRoll?: (res: DiceRollResult) => void;
}

export const SheetCanvas: React.FC<SheetCanvasProps> = ({
  doc,
  page,
  zoom,
  printScaleOverride,
  isPrintMode = false,
  isBlankPrint = false,
  isEditMode,
  selectedZoneIds,
  selectedWidgetId,
  swadePenalty = 0,
  onSelectZone,
  onSelectWidget,
  onBeginTransform,
  onUpdateZone,
  onDeleteZone,
  onRequestAddWidget,
  onRoll,
}) => {
  const [guides, setGuides] = useState<SnapGuides>({ x: [], y: [] });
  const theme = PAPER_THEMES[doc.paperTheme] || PAPER_THEMES.crisp;
  const isDarkPaper = doc.paperTheme === 'obsidian' || doc.paperTheme === 'cyber';
  const geom = getDocumentCanvasGeometry(doc);

  const effectiveScale =
    printScaleOverride ?? (isPrintMode ? geom.physicalRatio : geom.physicalRatio * zoom);
  const contentScale = doc.contentScale ?? 1;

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
        className={`relative rounded-xs overflow-hidden ${
          isPrintMode ? '' : 'border shadow-[0_14px_40px_rgba(24,24,27,0.12)]'
        }`}
      >
        {page.zones.map((zone) => (
          <ZoneContainer
            key={zone.id}
            zone={zone}
            otherZones={page.zones.filter((z) => z.id !== zone.id)}
            pageWidth={geom.logicalW}
            pageHeight={geom.logicalH}
            zoom={effectiveScale}
            contentScale={contentScale}
            snapToGrid={doc.snapToGrid}
            isEditMode={isEditMode}
            isSelected={selectedZoneIds.includes(zone.id)}
            isBlankPrint={isBlankPrint}
            selectedWidgetId={selectedWidgetId}
            isDarkPaper={isDarkPaper}
            fontStyle={doc.fontStyle}
            swadePenalty={swadePenalty}
            onSelectZone={(additive) => {
              onSelectZone(zone.id, additive);
              onSelectWidget(null);
            }}
            onSelectWidget={(wid) => onSelectWidget(wid)}
            onBeginTransform={onBeginTransform}
            onSnapGuides={setGuides}
            onUpdateZone={(patch) => onUpdateZone(zone.id, patch)}
            onDeleteZone={() => onDeleteZone(zone.id)}
            onRequestAddWidget={() => onRequestAddWidget(zone.id)}
            onRoll={onRoll}
          />
        ))}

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
