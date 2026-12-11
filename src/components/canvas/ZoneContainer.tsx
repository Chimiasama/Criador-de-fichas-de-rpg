import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, GripVertical, Lock, Plus, Trash2, Unlock } from 'lucide-react';
import { SheetFontStyle, SheetWidget, SheetZone, WidgetData } from '../../types/sheet';
import { getFontClass } from '../../data/presets/themes';
import { DiceRollResult } from '../../utils/dice';
import { WidgetRenderer } from '../widgets/WidgetRenderer';

export interface SnapGuides {
  x: number[];
  y: number[];
}

interface ZoneContainerProps {
  zone: SheetZone;
  otherZones: SheetZone[];
  pageWidth: number;
  pageHeight: number;
  zoom: number;
  contentScale: number;
  snapToGrid: boolean;
  isEditMode: boolean;
  isSelected: boolean;
  isBlankPrint?: boolean;
  selectedWidgetId: string | null;
  isDarkPaper: boolean;
  fontStyle: SheetFontStyle;
  swadePenalty?: number;
  onSelectZone: (additive?: boolean) => void;
  onSelectWidget: (widgetId: string) => void;
  onBeginTransform?: () => void;
  onSnapGuides?: (guides: SnapGuides) => void;
  onUpdateZone: (patch: Partial<SheetZone>) => void;
  onDeleteZone: () => void;
  onRequestAddWidget: () => void;
  onRoll?: (res: DiceRollResult) => void;
}

const SHAPE_CLIP_PATHS: Record<string, string | undefined> = {
  hexagon: 'polygon(25% 2%, 75% 2%, 98% 50%, 75% 98%, 25% 98%, 2% 50%)',
  octagon: 'polygon(30% 2%, 70% 2%, 98% 30%, 98% 70%, 70% 98%, 30% 98%, 2% 70%, 2% 30%)',
  diamond: 'polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)',
  shield: 'polygon(4% 4%, 96% 4%, 96% 48%, 85% 77%, 50% 98%, 15% 77%, 4% 48%)',
  banner: 'polygon(0% 0%, 100% 0%, 100% 88%, 96% 100%, 4% 100%, 0% 88%)',
};

const SHAPE_SVG_POINTS: Record<string, string | undefined> = {
  hexagon: '25,2 75,2 98,50 75,98 25,98 2,50',
  octagon: '30,2 70,2 98,30 98,70 70,98 30,98 2,70 2,30',
  diamond: '50,2 98,50 50,98 2,50',
  banner: '1,1 99,1 99,88 96,99 4,99 1,88',
};

export const ZoneContainer: React.FC<ZoneContainerProps> = ({
  zone,
  otherZones,
  pageWidth,
  pageHeight,
  zoom,
  contentScale,
  snapToGrid,
  isEditMode,
  isSelected,
  isBlankPrint = false,
  selectedWidgetId,
  isDarkPaper,
  fontStyle,
  swadePenalty = 0,
  onSelectZone,
  onSelectWidget,
  onBeginTransform,
  onSnapGuides,
  onUpdateZone,
  onDeleteZone,
  onRequestAddWidget,
  onRoll,
}) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const contentWrapRef = useRef<HTMLDivElement>(null);
  const [overflowDelta, setOverflowDelta] = useState(0);

  const dragRef = useRef<{
    type: 'move' | 'resize';
    handle?: 'se' | 'e' | 's';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    historyCaptured: boolean;
  } | null>(null);

  // Measure whether widgets overflow the physical box so nothing is silently hidden on print
  useEffect(() => {
    const checkOverflow = () => {
      const container = innerRef.current;
      const content = contentWrapRef.current;
      if (!container || !content) return;
      const containerStyle = window.getComputedStyle(container);
      const padTop = parseFloat(containerStyle.paddingTop) || 0;
      const padBottom = parseFloat(containerStyle.paddingBottom) || 0;
      const available = container.clientHeight - padTop - padBottom;
      const needed = content.getBoundingClientRect().height / Math.max(0.1, zoom);
      const diff = Math.ceil(needed - available);
      setOverflowDelta(diff > 3 ? diff : 0);
    };

    checkOverflow();
    const ro = new ResizeObserver(checkOverflow);
    if (innerRef.current) ro.observe(innerRef.current);
    if (contentWrapRef.current) ro.observe(contentWrapRef.current);
    return () => ro.disconnect();
  }, [zone.w, zone.h, zone.widgets, zone.contentScale, zoom, contentScale, isEditMode]);

  const snap = (val: number) => (snapToGrid ? Math.round(val / 8) * 8 : Math.round(val));

  const startPointer = (
    e: React.PointerEvent,
    type: 'move' | 'resize',
    handle?: 'se' | 'e' | 's'
  ) => {
    if (!isEditMode || zone.locked) return;
    e.stopPropagation();
    if (!isSelected) {
      onSelectZone(e.shiftKey || e.ctrlKey || e.metaKey);
    }
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      type,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      origX: zone.x,
      origY: zone.y,
      origW: zone.w,
      origH: zone.h,
      historyCaptured: false,
    };
  };

  const movePointer = (e: React.PointerEvent) => {
    const st = dragRef.current;
    if (!st || zone.locked) return;
    e.stopPropagation();
    const dx = (e.clientX - st.startX) / zoom;
    const dy = (e.clientY - st.startY) / zoom;

    if (!st.historyCaptured && (Math.abs(dx) > 1 || Math.abs(dy) > 1)) {
      st.historyCaptured = true;
      onBeginTransform?.();
    }

    if (st.type === 'move') {
      let nextX = Math.max(0, Math.min(pageWidth - zone.w, snap(st.origX + dx)));
      let nextY = Math.max(0, Math.min(pageHeight - zone.h, snap(st.origY + dy)));
      const guidesX: number[] = [];
      const guidesY: number[] = [];

      // Magnetic smart guides against neighbor edges and centers
      const thresh = 6;
      const myCenterX = nextX + zone.w / 2;
      const myRight = nextX + zone.w;
      const myCenterY = nextY + zone.h / 2;
      const myBottom = nextY + zone.h;

      // Page center vertical guide
      if (Math.abs(myCenterX - pageWidth / 2) <= thresh) {
        nextX = Math.round(pageWidth / 2 - zone.w / 2);
        guidesX.push(Math.round(pageWidth / 2));
      }

      for (const other of otherZones) {
        const oLeft = other.x;
        const oCenterX = other.x + other.w / 2;
        const oRight = other.x + other.w;
        const oTop = other.y;
        const oCenterY = other.y + other.h / 2;
        const oBottom = other.y + other.h;

        if (Math.abs(nextX - oLeft) <= thresh) {
          nextX = oLeft;
          guidesX.push(oLeft);
        } else if (Math.abs(myRight - oRight) <= thresh) {
          nextX = oRight - zone.w;
          guidesX.push(oRight);
        } else if (Math.abs(myCenterX - oCenterX) <= thresh) {
          nextX = Math.round(oCenterX - zone.w / 2);
          guidesX.push(oCenterX);
        } else if (Math.abs(nextX - oRight) <= thresh) {
          nextX = oRight;
          guidesX.push(oRight);
        } else if (Math.abs(myRight - oLeft) <= thresh) {
          nextX = oLeft - zone.w;
          guidesX.push(oLeft);
        }

        if (Math.abs(nextY - oTop) <= thresh) {
          nextY = oTop;
          guidesY.push(oTop);
        } else if (Math.abs(myBottom - oBottom) <= thresh) {
          nextY = oBottom - zone.h;
          guidesY.push(oBottom);
        } else if (Math.abs(myCenterY - oCenterY) <= thresh) {
          nextY = Math.round(oCenterY - zone.h / 2);
          guidesY.push(oCenterY);
        } else if (Math.abs(nextY - oBottom) <= thresh) {
          nextY = oBottom;
          guidesY.push(oBottom);
        } else if (Math.abs(myBottom - oTop) <= thresh) {
          nextY = oTop - zone.h;
          guidesY.push(oTop);
        }
      }

      onSnapGuides?.({ x: guidesX, y: guidesY });
      onUpdateZone({
        x: Math.max(0, Math.min(pageWidth - zone.w, nextX)),
        y: Math.max(0, Math.min(pageHeight - zone.h, nextY)),
      });
    } else {
      let nextW = st.origW;
      let nextH = st.origH;
      if (st.handle === 'se' || st.handle === 'e') {
        nextW = Math.max(96, Math.min(pageWidth - zone.x, snap(st.origW + dx)));
      }
      if (st.handle === 'se' || st.handle === 's') {
        nextH = Math.max(72, Math.min(pageHeight - zone.y, snap(st.origH + dy)));
      }
      if (zone.shape === 'circle' || zone.shape === 'doubleCircle' || zone.shape === 'square') {
        if (st.handle === 'se') {
          const side = Math.max(nextW, nextH);
          nextW = Math.min(side, pageWidth - zone.x);
          nextH = Math.min(side, pageHeight - zone.y);
        }
      }
      onUpdateZone({ w: nextW, h: nextH });
    }
  };

  const endPointer = () => {
    dragRef.current = null;
    onSnapGuides?.({ x: [], y: [] });
  };

  const { style, shape } = zone;
  const isSvgPolygon =
    shape === 'hexagon' ||
    shape === 'octagon' ||
    shape === 'diamond' ||
    shape === 'shield' ||
    shape === 'banner';
  const isCircleLike = shape === 'circle' || shape === 'doubleCircle';
  const roundedClass = isCircleLike
    ? 'rounded-full'
    : shape === 'arched'
      ? 'rounded-t-full rounded-b-lg'
      : 'rounded-md';

  const dashArray = style.borderStyle === 'dashed' ? '5 4' : undefined;
  const strokeWidth = style.borderStyle === 'none' ? 0 : style.borderWidth;
  const fontHeadingCls = getFontClass(fontStyle);

  const handleUpdateWidgetData = (widgetId: string, nextData: WidgetData) => {
    onUpdateZone({
      widgets: zone.widgets.map((w) => (w.id === widgetId ? { ...w, data: nextData } : w)),
    });
  };

  const handleUpdateWidget = (widgetId: string, patch: Partial<SheetWidget>) => {
    onUpdateZone({
      widgets: zone.widgets.map((w) => (w.id === widgetId ? { ...w, ...patch } : w)),
    });
  };

  const handleMoveWidget = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= zone.widgets.length) return;
    const copy = [...zone.widgets];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    onUpdateZone({ widgets: copy });
  };

  const handleDeleteWidget = (widgetId: string) => {
    onUpdateZone({
      widgets: zone.widgets.filter((w) => w.id !== widgetId),
    });
  };

  const shapeInset =
    shape === 'circle' || shape === 'doubleCircle'
      ? style.padding + 12
      : shape === 'diamond'
        ? style.padding + 18
        : shape === 'hexagon' || shape === 'octagon' || shape === 'shield'
          ? style.padding + 14
          : style.padding;

  const safeContentScale = Math.max(0.68, Math.min(1.3, (contentScale || 1) * (zone.contentScale || 1)));
  const cornerOrnament = style.cornerOrnament || 'none';

  return (
    <div
      onClick={(e) => {
        if (isEditMode) {
          e.stopPropagation();
          onSelectZone(e.shiftKey || e.ctrlKey || e.metaKey);
        }
      }}
      style={{
        left: `${zone.x}px`,
        top: `${zone.y}px`,
        width: `${zone.w}px`,
        height: `${zone.h}px`,
        zIndex: isSelected ? 50 : zone.zIndex,
        color: style.textColor,
      }}
      className={`absolute group transition-shadow ${
        isEditMode && isSelected ? 'ring-2 ring-[#B43E2B] ring-offset-2' : ''
      }`}
    >
      {/* Background & Border Layer */}
      {isSvgPolygon ? (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {shape === 'shield' ? (
            <>
              <path
                d="M 4,4 L 96,4 L 96,48 C 96,74 72,92 50,98 C 28,92 4,74 4,48 Z"
                fill={style.bgColor}
                stroke={style.borderColor}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                vectorEffect="non-scaling-stroke"
              />
              {style.borderStyle === 'double' && (
                <path
                  d="M 8,8 L 92,8 L 92,47 C 92,70 70,87 50,93 C 30,87 8,70 8,47 Z"
                  fill="none"
                  stroke={style.borderColor}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </>
          ) : (
            <>
              <polygon
                points={SHAPE_SVG_POINTS[shape]}
                fill={style.bgColor}
                stroke={style.borderColor}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                vectorEffect="non-scaling-stroke"
              />
              {style.borderStyle === 'double' && (
                <polygon
                  points={SHAPE_SVG_POINTS[shape]}
                  fill="none"
                  stroke={style.borderColor}
                  strokeWidth={1}
                  transform="translate(3,3) scale(0.94)"
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </>
          )}
        </svg>
      ) : (
        <>
          <div
            style={{
              backgroundColor: style.bgColor,
              borderColor: style.borderColor,
              borderStyle: style.borderStyle === 'none' ? 'none' : style.borderStyle,
              borderWidth: style.borderStyle === 'none' ? 0 : `${style.borderWidth}px`,
            }}
            className={`absolute inset-0 pointer-events-none ${roundedClass}`}
          />
          {shape === 'doubleCircle' && style.borderStyle !== 'none' && (
            <div
              style={{ borderColor: style.borderColor }}
              className="absolute inset-1.5 rounded-full border pointer-events-none opacity-65"
            />
          )}
        </>
      )}

      {/* Ornamental Corner Accents */}
      {cornerOrnament !== 'none' && !isSvgPolygon && !isCircleLike && (
        <div className="absolute inset-0 pointer-events-none z-10">
          {(
            [
              'top-1 left-1',
              'top-1 right-1 scale-x-[-1]',
              'bottom-1 left-1 scale-y-[-1]',
              'bottom-1 right-1 scale-[-1]',
            ] as const
          ).map((posCls, ci) => (
            <svg
              key={ci}
              viewBox="0 0 20 20"
              className={`absolute w-4 h-4 ${posCls}`}
              fill="none"
              stroke={style.borderColor}
              strokeWidth="1.6"
            >
              {cornerOrnament === 'classic' && (
                <>
                  <path d="M1 14 V3 Q1 1 3 1 H14" />
                  <circle cx="4.5" cy="4.5" r="1.4" fill={style.borderColor} />
                </>
              )}
              {cornerOrnament === 'dossier' && <path d="M1 12 V1 H12" strokeWidth="2.2" />}
              {cornerOrnament === 'tech' && (
                <>
                  <path d="M1 12 V5 L5 1 H12" />
                  <path d="M1 16 V14 M14 1 H16" />
                </>
              )}
            </svg>
          ))}
        </div>
      )}

      {/* Drag & Action Bar in Edit Mode */}
      {isEditMode && (
        <div
          onPointerDown={(e) => startPointer(e, 'move')}
          onPointerMove={movePointer}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          className={`absolute -top-5 left-0 right-0 h-5 flex items-center justify-between px-1.5 rounded-t bg-stone-900 text-white text-[10px] opacity-0 group-hover:opacity-100 data-[selected=true]:opacity-100 z-20 no-print ${
            zone.locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
          data-selected={isSelected}
        >
          <span className="flex items-center gap-1 truncate font-medium">
            {zone.locked ? (
              <Lock className="w-2.5 h-2.5 text-amber-300 shrink-0" />
            ) : (
              <GripVertical className="w-3 h-3 shrink-0" />
            )}
            {zone.title}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateZone({ locked: !zone.locked });
              }}
              className="hover:text-amber-300"
              title={zone.locked ? 'Destravar zona' : 'Travar posição da zona'}
            >
              {zone.locked ? <Lock className="w-3 h-3 text-amber-300" /> : <Unlock className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectZone();
                onRequestAddWidget();
              }}
              className="px-1 hover:text-amber-300"
              title="Adicionar bloco nesta zona"
            >
              + Bloco
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteZone();
              }}
              className="hover:text-red-400"
              title="Excluir zona"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Inner Content Area — NO internal scrollbars (100% print fidelity) */}
      <div
        ref={innerRef}
        style={{
          clipPath: SHAPE_CLIP_PATHS[shape],
          padding: `${shapeInset}px`,
        }}
        className={`relative w-full h-full overflow-hidden ${
          !isSvgPolygon ? roundedClass : ''
        }`}
      >
        <div
          ref={contentWrapRef}
          style={
            safeContentScale !== 1
              ? {
                  transform: `scale(${safeContentScale})`,
                  transformOrigin: 'top left',
                  width: `${100 / safeContentScale}%`,
                }
              : undefined
          }
          className="flex flex-col"
        >
          {style.showHeader && (
            <div
              style={{
                backgroundColor:
                  isCircleLike || shape === 'diamond' || shape === 'hexagon' || shape === 'octagon' || shape === 'shield'
                    ? 'transparent'
                    : style.headerBg,
                borderColor: style.borderColor,
              }}
              className={`shrink-0 mb-1.5 pb-1 border-b flex items-center ${
                style.titleAlign === 'center'
                  ? 'justify-center text-center'
                  : 'justify-between text-left'
              } ${
                shape === 'rectangle' || shape === 'square' || shape === 'banner'
                  ? '-mx-1 px-1.5 pt-0.5 rounded-t-sm'
                  : ''
              }`}
            >
              <input
                type="text"
                value={zone.title}
                onChange={(e) => onUpdateZone({ title: e.target.value })}
                className={`w-full bg-transparent text-[11.5px] font-bold tracking-wide uppercase focus:outline-none ${fontHeadingCls} ${
                  style.titleAlign === 'center' ? 'text-center' : 'text-left'
                }`}
              />
            </div>
          )}

          <div className="space-y-2 min-h-0">
            {zone.widgets.map((widget, idx) => (
              <WidgetRenderer
                key={widget.id}
                widget={widget}
                index={idx}
                totalCount={zone.widgets.length}
                isEditMode={isEditMode}
                isSelected={selectedWidgetId === widget.id}
                isDarkPaper={isDarkPaper}
                isBlankPrint={isBlankPrint}
                swadePenalty={swadePenalty}
                onSelect={() => {
                  onSelectZone();
                  onSelectWidget(widget.id);
                }}
                onUpdateData={(nextData) => handleUpdateWidgetData(widget.id, nextData)}
                onUpdateWidget={(patch) => handleUpdateWidget(widget.id, patch)}
                onMove={(dir) => handleMoveWidget(idx, dir)}
                onDelete={() => handleDeleteWidget(widget.id)}
                onRoll={onRoll}
              />
            ))}

            {isEditMode && zone.widgets.length === 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectZone();
                  onRequestAddWidget();
                }}
                className="w-full h-full min-h-[56px] flex flex-col items-center justify-center gap-1 rounded border border-dashed border-stone-400/60 text-stone-500 hover:border-[#B43E2B] hover:text-[#B43E2B] transition-colors text-[11px] font-medium no-print"
              >
                <Plus className="w-4 h-4" />
                Inserir Bloco
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Overflow Warning & 1-Click Auto-Fit / Compact Text in Edit Mode */}
      {isEditMode && overflowDelta > 0 && (
        <div className="absolute -bottom-5 left-0 right-0 h-5 flex items-center justify-between gap-1 bg-amber-600 text-white text-[10px] font-semibold rounded-b shadow z-30 px-1.5 no-print">
          <span className="flex items-center gap-1 truncate">
            <AlertTriangle className="w-3 h-3 shrink-0" />
            Corte (+{overflowDelta}px)
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBeginTransform?.();
                const cur = zone.contentScale ?? 1;
                onUpdateZone({ contentScale: Math.max(0.72, Number((cur - 0.06).toFixed(2))) });
              }}
              className="px-1.5 py-0 rounded bg-black/25 hover:bg-black/40"
              title="Reduzir levemente a escala apenas desta zona"
            >
              Compactar
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBeginTransform?.();
                const nextH = Math.min(pageHeight - zone.y, zone.h + overflowDelta + 8);
                onUpdateZone({ h: nextH });
              }}
              className="px-1.5 py-0 rounded bg-white/25 hover:bg-white/40"
              title="Aumentar altura da zona para caber tudo na impressão"
            >
              Ajustar
            </button>
          </div>
        </div>
      )}

      {/* Resize Handles in Edit Mode (only if not locked) */}
      {isEditMode && !zone.locked && (
        <>
          <div
            onPointerDown={(e) => startPointer(e, 'resize', 'e')}
            onPointerMove={movePointer}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-3 h-7 rounded-full bg-white border border-stone-400 shadow-sm opacity-0 group-hover:opacity-100 data-[selected=true]:opacity-100 cursor-ew-resize z-30 no-print"
            data-selected={isSelected}
          />
          <div
            onPointerDown={(e) => startPointer(e, 'resize', 's')}
            onPointerMove={movePointer}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-7 h-3 rounded-full bg-white border border-stone-400 shadow-sm opacity-0 group-hover:opacity-100 data-[selected=true]:opacity-100 cursor-ns-resize z-30 no-print"
            data-selected={isSelected}
          />
          <div
            onPointerDown={(e) => startPointer(e, 'resize', 'se')}
            onPointerMove={movePointer}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#B43E2B] border-2 border-white shadow cursor-nwse-resize opacity-0 group-hover:opacity-100 data-[selected=true]:opacity-100 z-30 no-print"
            data-selected={isSelected}
            title="Arraste para redimensionar"
          />
        </>
      )}
    </div>
  );
};
