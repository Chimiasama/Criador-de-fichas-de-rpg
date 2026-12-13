import { blockAppearance } from '../../utils/blockStyle';
import { FitText } from '../widgets/FitText';
import { imageFrameHeight } from '../../utils/shapeGeometry';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AlertTriangle, GripVertical, Lock, Plus, Trash2, Unlock } from 'lucide-react';
import { SheetFontStyle, SheetWidget, SheetZone, WidgetData } from '../../types/sheet';
import { getFontClass } from '../../data/presets/themes';
import { DiceRollResult } from '../../utils/dice';
import { zonesOverlap } from '../../utils/layoutAutoFit';
import { buildCornerOrnamentInnerSvg } from '../../utils/ornamentsSvg';
import {
  getShapeSafeInsets,
  SHAPE_CLIP_PATHS,
  SHAPE_SVG_POINTS,
} from '../../utils/shapeGeometry';
import { WidgetRenderer } from '../widgets/WidgetRenderer';

export interface SnapGuides {
  x: number[];
  y: number[];
}

interface LiveRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ZoneContainerProps {
  zone: SheetZone;
  attributes?: ReadonlyMap<string, number>;
  otherZones: SheetZone[];
  pageWidth: number;
  pageHeight: number;
  zoom: number;
  contentScale: number;
  snapToGrid: boolean;
  autoFitLayout?: boolean;
  isEditMode: boolean;
  isPrintMode?: boolean;
  isSelected: boolean;
  isBlankPrint?: boolean;
  selectedWidgetId: string | null;
  isDarkPaper: boolean;
  fontStyle: SheetFontStyle;
  swadePenalty?: number;
  externalDelta?: { dx: number; dy: number } | null;
  onSelectZone: (additive?: boolean) => void;
  onSelectWidget: (widgetId: string) => void;
  onBeginTransform?: () => void;
  onEndTransform?: () => void;
  onLiveMoveDelta?: (delta: { dx: number; dy: number } | null) => void;
  onSnapGuides?: (guides: SnapGuides) => void;
  onUpdateZone: (patch: Partial<SheetZone>) => void;
  onDeleteZone: () => void;
  onRequestAddWidget: () => void;
  onRoll?: (res: DiceRollResult) => void;
}

type ResizeHandle = 'se' | 'sw' | 'e' | 'w' | 's';

export const ZoneContainer: React.FC<ZoneContainerProps> = ({
  zone,
  attributes,
  otherZones,
  pageWidth,
  pageHeight,
  zoom,
  contentScale,
  snapToGrid,
  autoFitLayout = true,
  isEditMode,
  isPrintMode = false,
  isSelected,
  isBlankPrint = false,
  selectedWidgetId,
  isDarkPaper,
  fontStyle,
  swadePenalty = 0,
  externalDelta = null,
  onSelectZone,
  onSelectWidget,
  onBeginTransform,
  onEndTransform,
  onLiveMoveDelta,
  onSnapGuides,
  onUpdateZone,
  onDeleteZone,
  onRequestAddWidget,
  onRoll,
}) => {
  const innerRef = useRef<HTMLDivElement>(null);
  const contentWrapRef = useRef<HTMLDivElement>(null);
  const [overflowDelta, setOverflowDelta] = useState(0);
  const [liveRect, setLiveRect] = useState<LiveRect | null>(null);
  const [isColliding, setIsColliding] = useState(false);
  const liveRectRef = useRef<LiveRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingGuidesRef = useRef<SnapGuides>({ x: [], y: [] });
  const snapTargetRef = useRef<{ x?: number; y?: number }>({});

  const dragRef = useRef<{
    type: 'move' | 'resize';
    handle?: ResizeHandle;
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    historyCaptured: boolean;
    moved: boolean;
  } | null>(null);

  const runOverflowCheck = () => {
    if (dragRef.current) return;
    const container = innerRef.current;
    const content = contentWrapRef.current;
    if (!container || !content) return;
    const containerStyle = window.getComputedStyle(container);
    const padTop = parseFloat(containerStyle.paddingTop) || 0;
    const padBottom = parseFloat(containerStyle.paddingBottom) || 0;
    const available = container.clientHeight - padTop - padBottom;
    const measureContent = () => content.getBoundingClientRect().height / Math.max(0.1, zoom);
    content.removeAttribute('data-fit-spacing');
    let needed = measureContent();
    if (content.dataset.fieldSpacing === 'airy' && needed > available) {
      content.dataset.fitSpacing = 'compact';
      needed = measureContent();
    }
    const diff = Math.ceil(needed - available);
    setOverflowDelta(diff > 3 ? diff : 0);
  };

  // Prefer the chosen spacing, then recover padding before reporting a cut.
  useLayoutEffect(() => {
    runOverflowCheck();
    const ro = new ResizeObserver(() => {
      if (!dragRef.current) runOverflowCheck();
    });
    if (innerRef.current) ro.observe(innerRef.current);
    if (contentWrapRef.current) ro.observe(contentWrapRef.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zone.w, zone.h, zone.widgets, zone.contentScale, zoom, contentScale, isEditMode, isPrintMode, isBlankPrint, zone.style, zone.title]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const computeSmartSnap = (rawX: number, rawY: number, w: number, h: number) => {
    const guidesX: number[] = [];
    const guidesY: number[] = [];
    let snapX: number | undefined;
    let snapY: number | undefined;

    const thresh = 5;
    const myCenterX = rawX + w / 2;
    const myRight = rawX + w;
    const myCenterY = rawY + h / 2;
    const myBottom = rawY + h;

    if (Math.abs(myCenterX - pageWidth / 2) <= thresh) {
      snapX = Math.round(pageWidth / 2 - w / 2);
      guidesX.push(Math.round(pageWidth / 2));
    }

    for (const other of otherZones) {
      const oLeft = other.x;
      const oCenterX = other.x + other.w / 2;
      const oRight = other.x + other.w;
      const oTop = other.y;
      const oCenterY = other.y + other.h / 2;
      const oBottom = other.y + other.h;

      if (snapX === undefined) {
        if (Math.abs(rawX - oLeft) <= thresh) {
          snapX = oLeft;
          guidesX.push(oLeft);
        } else if (Math.abs(myRight - oRight) <= thresh) {
          snapX = oRight - w;
          guidesX.push(oRight);
        } else if (Math.abs(myCenterX - oCenterX) <= thresh) {
          snapX = Math.round(oCenterX - w / 2);
          guidesX.push(oCenterX);
        } else if (Math.abs(rawX - oRight) <= thresh) {
          snapX = oRight;
          guidesX.push(oRight);
        } else if (Math.abs(myRight - oLeft) <= thresh) {
          snapX = oLeft - w;
          guidesX.push(oLeft);
        }
      }

      if (snapY === undefined) {
        if (Math.abs(rawY - oTop) <= thresh) {
          snapY = oTop;
          guidesY.push(oTop);
        } else if (Math.abs(myBottom - oBottom) <= thresh) {
          snapY = oBottom - h;
          guidesY.push(oBottom);
        } else if (Math.abs(myCenterY - oCenterY) <= thresh) {
          snapY = Math.round(oCenterY - h / 2);
          guidesY.push(oCenterY);
        } else if (Math.abs(rawY - oBottom) <= thresh) {
          snapY = oBottom;
          guidesY.push(oBottom);
        } else if (Math.abs(myBottom - oTop) <= thresh) {
          snapY = oTop - h;
          guidesY.push(oTop);
        }
      }
    }

    return { guidesX, guidesY, snapX, snapY };
  };

  const scheduleFrameFlush = () => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      if (liveRectRef.current) {
        const cur = liveRectRef.current;
        setLiveRect({ ...cur });
        setIsColliding(
          autoFitLayout && otherZones.some((o) => zonesOverlap(cur, o, 6))
        );
      }
      const st = dragRef.current;
      if (st?.type === 'move' && liveRectRef.current) {
        onSnapGuides?.(pendingGuidesRef.current);
        onLiveMoveDelta?.({
          dx: liveRectRef.current.x - st.origX,
          dy: liveRectRef.current.y - st.origY,
        });
      }
    });
  };

  const startPointer = (
    e: React.PointerEvent,
    type: 'move' | 'resize',
    handle?: ResizeHandle
  ) => {
    if (!isEditMode || zone.locked) return;
    e.stopPropagation();
    e.preventDefault();
    if (!isSelected) {
      onSelectZone(e.shiftKey || e.ctrlKey || e.metaKey);
    }
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic/touch pointer capture edge cases
    }
    const initRect: LiveRect = { x: zone.x, y: zone.y, w: zone.w, h: zone.h };
    liveRectRef.current = initRect;
    snapTargetRef.current = {};
    pendingGuidesRef.current = { x: [], y: [] };
    dragRef.current = {
      type,
      handle,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: zone.x,
      origY: zone.y,
      origW: zone.w,
      origH: zone.h,
      historyCaptured: false,
      moved: false,
    };
    setLiveRect(initRect);
  };

  const movePointer = (e: React.PointerEvent) => {
    const st = dragRef.current;
    if (!st || st.pointerId !== e.pointerId || zone.locked) return;
    e.stopPropagation();
    const safeZoom = Math.max(0.15, zoom);
    const dx = (e.clientX - st.startX) / safeZoom;
    const dy = (e.clientY - st.startY) / safeZoom;

    if (!st.historyCaptured && (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5)) {
      st.historyCaptured = true;
      st.moved = true;
      onBeginTransform?.();
    }

    if (st.type === 'move') {
      // Pure smooth continuous gliding under finger — NO 8px jumps while moving!
      const nextX = Math.max(0, Math.min(pageWidth - st.origW, st.origX + dx));
      const nextY = Math.max(0, Math.min(pageHeight - st.origH, st.origY + dy));

      const smart = computeSmartSnap(nextX, nextY, st.origW, st.origH);
      pendingGuidesRef.current = { x: smart.guidesX, y: smart.guidesY };
      snapTargetRef.current = { x: smart.snapX, y: smart.snapY };

      liveRectRef.current = { x: nextX, y: nextY, w: st.origW, h: st.origH };
      scheduleFrameFlush();
    } else {
      // Pure smooth continuous 1px resize — never snaps or jumps in steps while dragging
      const minW = 88;
      const minH = 64;
      let nextX = st.origX;
      let nextW = st.origW;
      let nextH = st.origH;
      const hdl = st.handle || 'se';

      if (hdl === 'e' || hdl === 'se') {
        nextW = Math.max(minW, Math.min(pageWidth - st.origX, st.origW + dx));
      }
      if (hdl === 'w' || hdl === 'sw') {
        const clampedDx = Math.max(-st.origX, Math.min(st.origW - minW, dx));
        nextX = st.origX + clampedDx;
        nextW = st.origW - clampedDx;
      }
      if (hdl === 's' || hdl === 'se' || hdl === 'sw') {
        nextH = Math.max(minH, Math.min(pageHeight - st.origY, st.origH + dy));
      }

      if (zone.shape === 'circle' || zone.shape === 'doubleCircle' || zone.shape === 'square') {
        if (hdl === 'se') {
          const maxSide = Math.min(pageWidth - nextX, pageHeight - st.origY);
          const side = Math.min(maxSide, Math.max(minW, nextW, nextH));
          nextW = side;
          nextH = side;
        } else if (hdl === 'sw') {
          const maxRight = st.origX + st.origW;
          const maxSide = Math.min(maxRight, pageHeight - st.origY);
          const side = Math.min(maxSide, Math.max(minW, nextW, nextH));
          nextW = side;
          nextH = side;
          nextX = maxRight - side;
        }
      }

      liveRectRef.current = { x: nextX, y: st.origY, w: nextW, h: nextH };
      scheduleFrameFlush();
    }
  };

  const endPointer = (e: React.PointerEvent) => {
    const st = dragRef.current;
    if (!st || st.pointerId !== e.pointerId) return;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const finalRect = liveRectRef.current;
    dragRef.current = null;
    liveRectRef.current = null;
    setLiveRect(null);
    setIsColliding(false);
    onLiveMoveDelta?.(null);
    onSnapGuides?.({ x: [], y: [] });

    if (finalRect && st.moved) {
      if (st.type === 'move') {
        // Gently apply active smart guide or 8px grid alignment ONLY upon finger release
        let finalX = snapTargetRef.current.x ?? finalRect.x;
        let finalY = snapTargetRef.current.y ?? finalRect.y;
        if (snapToGrid) {
          if (snapTargetRef.current.x === undefined) finalX = Math.round(finalX / 8) * 8;
          if (snapTargetRef.current.y === undefined) finalY = Math.round(finalY / 8) * 8;
        }
        onUpdateZone({
          x: Math.max(0, Math.min(pageWidth - zone.w, Math.round(finalX))),
          y: Math.max(0, Math.min(pageHeight - zone.h, Math.round(finalY))),
        });
      } else {
        // Resize stays exact 1px continuous so fine column sizing never snaps back!
        const patch: Partial<SheetZone> = {
          w: Math.round(finalRect.w),
          h: Math.round(finalRect.h),
        };
        if (Math.round(finalRect.x) !== zone.x) {
          patch.x = Math.round(finalRect.x);
        }
        onUpdateZone(patch);
      }
    }

    if (st.historyCaptured) {
      onEndTransform?.();
    }

    snapTargetRef.current = {};
    pendingGuidesRef.current = { x: [], y: [] };
    requestAnimationFrame(runOverflowCheck);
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

  const insets = getShapeSafeInsets(zone);
  const centerTitle = style.titleAlign === 'center' || insets.headerCenterRecommended;

  const appearance = blockAppearance(style);
  const safeContentScale = Math.max(0.68, Math.min(1.3, (contentScale || 1) * (zone.contentScale || 1)));
  const cornerOrnament = style.cornerOrnament || 'none';

  const activeRect = liveRect ?? { x: zone.x, y: zone.y, w: zone.w, h: zone.h };
  const extDx = !liveRect && externalDelta ? externalDelta.dx : 0;
  const extDy = !liveRect && externalDelta ? externalDelta.dy : 0;
  const displayX = Math.max(0, Math.min(pageWidth - activeRect.w, activeRect.x + extDx));
  const displayY = Math.max(0, Math.min(pageHeight - activeRect.h, activeRect.y + extDy));
  const isTransforming = liveRect !== null;

  const safeScale = Math.max(0.35, Math.min(1.2, zoom));
  const handleVisualScale = Math.min(1.85, Math.max(1, 0.88 / safeScale));
  const touchHitPx = Math.round(38 / safeScale);
  const barHeight = Math.round(20 * Math.min(1.6, Math.max(1, 0.82 / safeScale)));
  const barInsideTop = displayY < barHeight + 4;

  return (
    <div
      data-zone-id={zone.id}
      onClick={(e) => {
        if (isEditMode) {
          e.stopPropagation();
          onSelectZone(e.shiftKey || e.ctrlKey || e.metaKey);
        }
      }}
      style={{
        left: `${displayX}px`,
        top: `${displayY}px`,
        width: `${activeRect.w}px`,
        height: `${activeRect.h}px`,
        zIndex: isTransforming || isSelected ? 50 : zone.zIndex,
        color: style.textColor,
        willChange: isTransforming ? 'left, top, width, height' : undefined,
      }}
      className={`absolute group ${isTransforming ? '' : 'transition-shadow'} ${
        isEditMode && isSelected
          ? isColliding
            ? 'ring-2 ring-amber-500 ring-offset-2'
            : 'ring-2 ring-[#B43E2B] ring-offset-2'
          : ''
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
              dangerouslySetInnerHTML={{
                __html: buildCornerOrnamentInnerSvg(cornerOrnament, style.borderColor),
              }}
            />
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
          style={{
            height: `${barHeight}px`,
            top: barInsideTop ? '2px' : `${-barHeight}px`,
            fontSize: `${Math.round(10 * Math.min(1.3, Math.max(1, 0.85 / safeScale)))}px`,
          }}
          className={`absolute left-0 right-0 flex items-center justify-between px-2 ${
            barInsideTop ? 'rounded' : 'rounded-t'
          } bg-stone-900/95 text-white opacity-0 group-hover:opacity-100 data-[selected=true]:opacity-100 z-20 touch-none select-none no-print ${
            zone.locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
          data-selected={isSelected}
        >
          <span className="flex items-center gap-1 truncate font-medium">
            {zone.locked ? (
              <Lock className="w-3 h-3 text-amber-300 shrink-0" />
            ) : (
              <GripVertical className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">{zone.title}</span>
            {isTransforming && (
              <span className="ml-1 font-mono-tabular text-amber-300 shrink-0">
                {Math.round(activeRect.w)}×{Math.round(activeRect.h)}
                {isColliding ? ' · Encaixar' : ''}
              </span>
            )}
          </span>
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="flex items-center gap-1.5 shrink-0"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateZone({ locked: !zone.locked });
              }}
              className="p-0.5 hover:text-amber-300"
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
              className="px-1 py-0.5 hover:text-amber-300"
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
              className="p-0.5 hover:text-red-400"
              title="Excluir zona"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Print keeps the authored dimensions. The editor can scroll within a full zone. */}
      <div
        ref={innerRef}
        style={{
          clipPath: SHAPE_CLIP_PATHS[shape],
          paddingTop: `${insets.top}px`,
          paddingRight: `${insets.right}px`,
          paddingBottom: `${insets.bottom}px`,
          paddingLeft: `${insets.left}px`,
        }}
        className={`relative w-full h-full ${isPrintMode ? 'overflow-hidden' : 'overflow-x-hidden overflow-y-auto'} ${
          !isSvgPolygon ? roundedClass : ''
        }`}
      >
        <div
          ref={contentWrapRef}
          style={
            safeContentScale !== 1
              ? { zoom: safeContentScale }
              : undefined
          }
          className="sheet-block-content flex flex-col"
          data-field-look={appearance.fieldLook}
          data-field-spacing={appearance.spacing}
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
              className={`shrink-0 ${
                shape === 'banner' ? 'mb-1 pb-0.5' : 'mb-1.5 pb-1'
              } border-b flex items-center ${
                centerTitle ? 'justify-center text-center' : 'justify-between text-left'
              } ${
                shape === 'rectangle' || shape === 'square'
                  ? '-mx-1 px-1.5 pt-0.5 rounded-t-sm'
                  : shape === 'banner'
                    ? 'px-1.5 pt-0.5 rounded-t-sm'
                    : ''
              }`}
            >
              <FitText
                value={zone.title}
                onChange={(e) => onUpdateZone({ title: e.target.value })}
                className={`w-full bg-transparent text-[11.5px] font-bold tracking-wide uppercase focus:outline-none ${fontHeadingCls} ${
                  centerTitle ? 'text-center' : 'text-left'
                }`}
              />
            </div>
          )}

          <div className="space-y-2 min-h-0">
            {zone.widgets.map((widget, idx) => (
              <WidgetRenderer
                appearance={appearance}
                attributes={attributes}
                key={widget.id}
                widget={widget}
                index={idx}
                totalCount={zone.widgets.length}
                imageFrameHeight={imageFrameHeight(zone, safeContentScale)}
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

      {!isEditMode && overflowDelta > 0 && (
        <span className="preview-cut-warning no-print absolute top-0 right-0 z-40 hidden bg-amber-200 px-1 text-xs text-stone-900">
          Corte (+{overflowDelta}px)
        </span>
      )}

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
                onUpdateZone({ contentScale: Math.min(cur, Math.max(0.85, Number((cur - 0.06).toFixed(2)))) });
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
                const nextH = Math.min(pageHeight - 16 - zone.y, zone.h + overflowDelta + 8);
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

      {/* Touch-Friendly Zoom-Compensated Resize Handles in Edit Mode (only if not locked) */}
      {isEditMode && !zone.locked && (
        <>
          {/* Right Edge (E) */}
          <div
            onPointerDown={(e) => startPointer(e, 'resize', 'e')}
            onPointerMove={movePointer}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            style={{ width: `${touchHitPx}px`, height: `${Math.max(touchHitPx, 48)}px` }}
            className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 flex items-center justify-center opacity-0 group-hover:opacity-100 data-[selected=true]:opacity-100 cursor-ew-resize touch-none select-none z-30 no-print"
            data-selected={isSelected}
          >
            <div
              style={{ transform: `scale(${handleVisualScale})` }}
              className="w-3 h-7 rounded-full bg-white border border-stone-500 shadow-sm pointer-events-none"
            />
          </div>

          {/* Left Edge (W) */}
          <div
            onPointerDown={(e) => startPointer(e, 'resize', 'w')}
            onPointerMove={movePointer}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            style={{ width: `${touchHitPx}px`, height: `${Math.max(touchHitPx, 48)}px` }}
            className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center opacity-0 group-hover:opacity-100 data-[selected=true]:opacity-100 cursor-ew-resize touch-none select-none z-30 no-print"
            data-selected={isSelected}
          >
            <div
              style={{ transform: `scale(${handleVisualScale})` }}
              className="w-3 h-7 rounded-full bg-white border border-stone-500 shadow-sm pointer-events-none"
            />
          </div>

          {/* Bottom Edge (S) */}
          <div
            onPointerDown={(e) => startPointer(e, 'resize', 's')}
            onPointerMove={movePointer}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            style={{ width: `${Math.max(touchHitPx, 48)}px`, height: `${touchHitPx}px` }}
            className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 flex items-center justify-center opacity-0 group-hover:opacity-100 data-[selected=true]:opacity-100 cursor-ns-resize touch-none select-none z-30 no-print"
            data-selected={isSelected}
          >
            <div
              style={{ transform: `scale(${handleVisualScale})` }}
              className="w-7 h-3 rounded-full bg-white border border-stone-500 shadow-sm pointer-events-none"
            />
          </div>

          {/* Bottom-Left Corner (SW) */}
          <div
            onPointerDown={(e) => startPointer(e, 'resize', 'sw')}
            onPointerMove={movePointer}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            style={{ width: `${touchHitPx}px`, height: `${touchHitPx}px` }}
            className="absolute bottom-0 left-0 -translate-x-1/2 translate-y-1/2 flex items-center justify-center opacity-0 group-hover:opacity-100 data-[selected=true]:opacity-100 cursor-nesw-resize touch-none select-none z-30 no-print"
            data-selected={isSelected}
            title="Arraste para redimensionar"
          >
            <div
              style={{ transform: `scale(${handleVisualScale})` }}
              className="w-3.5 h-3.5 rounded-full bg-white border-2 border-[#B43E2B] shadow pointer-events-none"
            />
          </div>

          {/* Bottom-Right Corner (SE) */}
          <div
            onPointerDown={(e) => startPointer(e, 'resize', 'se')}
            onPointerMove={movePointer}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            style={{ width: `${touchHitPx}px`, height: `${touchHitPx}px` }}
            className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 flex items-center justify-center opacity-0 group-hover:opacity-100 data-[selected=true]:opacity-100 cursor-nwse-resize touch-none select-none z-30 no-print"
            data-selected={isSelected}
            title="Arraste para redimensionar"
          >
            <div
              style={{ transform: `scale(${handleVisualScale})` }}
              className="w-4 h-4 rounded-full bg-[#B43E2B] border-2 border-white shadow pointer-events-none"
            />
          </div>
        </>
      )}
    </div>
  );
};
