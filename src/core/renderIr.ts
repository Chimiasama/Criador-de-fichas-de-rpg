/**
 * SheetRenderIR — Platform-agnostic intermediate representation in physical mm/pt.
 * Converts any SheetDocument page into crisp geometric primitives + text + images
 * so jsPDF (vector PDF), SVG, and future exporters share exact coordinates and layout.
 */
import { libraryImage } from '../data/artLibrary';
import { PAPER_THEMES } from '../data/presets/themes';
import type {
  PageArtwork,
  SheetDocument,
  SheetPage,
  SheetZone,
  WidgetData,
} from '../types/sheet';
import { attributeValues, resolveDerived } from '../utils/derivedValue';
import { getDocumentCanvasGeometry } from '../utils/paper';
import { getShapeSafeInsets, SHAPE_SVG_POINTS } from '../utils/shapeGeometry';
import {
  type ExtendedPaperSizeId,
  getPaperSizeMm,
  logicalRectToMm,
  pxToPt,
} from './units';

export type ExportProfile = 'fidelity' | 'ink_saver' | 'blank_pencil';

export type IrPrimitive =
  | {
      kind: 'rect';
      x: number;
      y: number;
      w: number;
      h: number;
      fill?: string;
      stroke?: string;
      strokeWidthMm?: number;
      radiusMm?: number;
      dashed?: boolean;
      opacity?: number;
    }
  | {
      kind: 'polygon';
      points: Array<[number, number]>;
      fill?: string;
      stroke?: string;
      strokeWidthMm?: number;
      opacity?: number;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      fill?: string;
      stroke?: string;
      strokeWidthMm?: number;
      opacity?: number;
    }
  | {
      kind: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      stroke: string;
      strokeWidthMm: number;
      dashed?: boolean;
      opacity?: number;
    }
  | {
      kind: 'text';
      x: number;
      y: number;
      maxW?: number;
      text: string;
      fontSizePt: number;
      fontFamily: 'sans' | 'serif' | 'mono';
      fontStyle?: 'normal' | 'bold' | 'italic';
      color: string;
      align?: 'left' | 'center' | 'right';
      opacity?: number;
    }
  | {
      kind: 'image';
      alias: string;
      src: string;
      x: number;
      y: number;
      w: number;
      h: number;
      opacity?: number;
      rotationDeg?: number;
    };

export interface PageRenderIR {
  index: number;
  name: string;
  widthMm: number;
  heightMm: number;
  backgroundColor: string;
  primitives: IrPrimitive[];
}

export interface SheetRenderIR {
  docId: string;
  docName: string;
  profile: ExportProfile;
  pages: PageRenderIR[];
}

export interface BuildRenderIrOptions {
  profile?: ExportProfile;
  paperSizeOverride?: ExtendedPaperSizeId;
  blankFields?: boolean;
  inkSaver?: boolean;
}

function parsePolyPoints(
  pointsStr: string,
  ox: number,
  oy: number,
  ow: number,
  oh: number
): Array<[number, number]> {
  return pointsStr
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [px, py] = pair.split(',').map(Number);
      return [ox + (px / 100) * ow, oy + (py / 100) * oh] as [number, number];
    })
    .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
}

function resolveArtworkSrc(item: PageArtwork): { src: string; alias: string } | null {
  const builtIn = libraryImage(item.assetId);
  if (builtIn) return { src: builtIn, alias: `art-${item.assetId}` };
  if (/^data:image\/(?:png|jpeg|webp|gif|avif|bmp);base64,/i.test(item.dataUrl)) {
    // Simple deterministic alias prefix + length + tail fingerprint for deduplication
    const alias = `img-${item.dataUrl.length}-${item.dataUrl.slice(-16).replace(/[^a-z0-9]/gi, '')}`;
    return { src: item.dataUrl, alias };
  }
  return null;
}

function renderZoneFrame(
  zone: SheetZone,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke: string,
  strokeWidthMm: number,
  dashed: boolean
): IrPrimitive[] {
  const out: IrPrimitive[] = [];
  if (zone.shape === 'circle' || zone.shape === 'doubleCircle') {
    const r = Math.min(w, h) / 2;
    const cx = x + w / 2;
    const cy = y + h / 2;
    out.push({ kind: 'circle', cx, cy, r, fill, stroke, strokeWidthMm });
    if (zone.shape === 'doubleCircle') {
      out.push({ kind: 'circle', cx, cy, r: Math.max(1, r - 1.4), stroke, strokeWidthMm: strokeWidthMm * 0.65 });
    }
    return out;
  }

  const pts = SHAPE_SVG_POINTS[zone.shape];
  if (pts) {
    out.push({
      kind: 'polygon',
      points: parsePolyPoints(pts, x, y, w, h),
      fill,
      stroke,
      strokeWidthMm,
    });
    return out;
  }

  out.push({
    kind: 'rect',
    x,
    y,
    w,
    h,
    fill,
    stroke,
    strokeWidthMm,
    radiusMm: zone.shape === 'arched' ? Math.min(w, h) * 0.14 : 1.2,
    dashed,
  });
  return out;
}

function pushWidgetPrimitives(
  out: IrPrimitive[],
  data: WidgetData,
  x: number,
  y: number,
  w: number,
  maxY: number,
  scale: number,
  textColor: string,
  accentColor: string,
  borderColor: string,
  mutedColor: string,
  fontFamily: 'sans' | 'serif' | 'mono',
  attributes: ReadonlyMap<string, number>,
  blank: boolean
): number {
  let cy = y;
  const lineGap = Math.max(3.2, 4.2 * scale);
  const bodyPt = Math.max(5.5, pxToPt(10.5 * scale));
  const labelPt = Math.max(4.6, pxToPt(7.8 * scale));

  if (cy >= maxY - 1) return cy;

  switch (data.type) {
    case 'header': {
      const cols = Math.min(data.fields.length || 1, Math.max(1, Math.floor(w / 26)));
      const colW = w / cols;
      data.fields.forEach((field, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const fx = x + col * colW;
        const fy = cy + row * (lineGap * 1.9);
        if (fy + 3 > maxY) return;
        out.push({
          kind: 'text',
          x: fx,
          y: fy + 2,
          maxW: colW - 2,
          text: field.label.toUpperCase(),
          fontSizePt: labelPt,
          fontFamily,
          fontStyle: 'bold',
          color: mutedColor,
        });
        const val = blank ? '' : field.value;
        out.push({
          kind: 'text',
          x: fx,
          y: fy + 5.2,
          maxW: colW - 2,
          text: val,
          fontSizePt: bodyPt,
          fontFamily,
          fontStyle: 'bold',
          color: textColor,
        });
        out.push({
          kind: 'line',
          x1: fx,
          y1: fy + 6.2,
          x2: fx + colW - 2,
          y2: fy + 6.2,
          stroke: borderColor,
          strokeWidthMm: 0.2,
        });
      });
      const rows = Math.ceil(data.fields.length / cols);
      return cy + rows * (lineGap * 1.9) + 1;
    }

    case 'attributes': {
      const cols = Math.min(data.items.length || 1, Math.max(1, Math.floor(w / 16)));
      const gap = 1.6;
      const boxW = (w - gap * (cols - 1)) / cols;
      const boxH = Math.min(14 * scale, Math.max(9, maxY - cy - 1));
      data.items.forEach((item, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const bx = x + col * (boxW + gap);
        const by = cy + row * (boxH + gap);
        if (by + boxH > maxY + 0.5) return;
        out.push({
          kind: 'rect',
          x: bx,
          y: by,
          w: boxW,
          h: boxH,
          fill: '#FFFFFF',
          stroke: borderColor,
          strokeWidthMm: 0.25,
          radiusMm: 1,
        });
        out.push({
          kind: 'text',
          x: bx + boxW / 2,
          y: by + 2.8,
          maxW: boxW - 1,
          text: (item.abbr || item.name).toUpperCase(),
          fontSizePt: labelPt,
          fontFamily,
          fontStyle: 'bold',
          color: mutedColor,
          align: 'center',
        });
        const display = blank
          ? ''
          : data.mode === 'die'
            ? item.die || 'd6'
            : data.mode === 'scoreMod'
              ? `${item.value} (${Math.floor((item.value - 10) / 2) >= 0 ? '+' : ''}${Math.floor((item.value - 10) / 2)})`
              : String(item.value);
        out.push({
          kind: 'text',
          x: bx + boxW / 2,
          y: by + boxH - 2.6,
          maxW: boxW - 1,
          text: display,
          fontSizePt: Math.max(bodyPt, pxToPt(12 * scale)),
          fontFamily,
          fontStyle: 'bold',
          color: textColor,
          align: 'center',
        });
      });
      const rows = Math.ceil(data.items.length / cols);
      return cy + rows * (boxH + gap) + 1;
    }

    case 'derived': {
      const cols = Math.min(data.items.length || 1, Math.max(1, Math.floor(w / 22)));
      const gap = 1.6;
      const boxW = (w - gap * (cols - 1)) / cols;
      const boxH = 10.5 * scale;
      data.items.forEach((item, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const bx = x + col * (boxW + gap);
        const by = cy + row * (boxH + gap);
        if (by + 4 > maxY) return;
        out.push({
          kind: 'rect',
          x: bx,
          y: by,
          w: boxW,
          h: boxH,
          stroke: borderColor,
          strokeWidthMm: 0.25,
          radiusMm: 1,
        });
        out.push({
          kind: 'text',
          x: bx + boxW / 2,
          y: by + 3,
          maxW: boxW - 1,
          text: item.label.toUpperCase(),
          fontSizePt: labelPt,
          fontFamily,
          fontStyle: 'bold',
          color: mutedColor,
          align: 'center',
        });
        const resolved = item.value.startsWith('=')
          ? resolveDerived(item.value, attributes)
          : blank
            ? ''
            : item.value;
        out.push({
          kind: 'text',
          x: bx + boxW / 2,
          y: by + boxH - 2.3,
          maxW: boxW - 1,
          text: resolved,
          fontSizePt: bodyPt,
          fontFamily: 'mono',
          fontStyle: 'bold',
          color: accentColor,
          align: 'center',
        });
      });
      const rows = Math.ceil(data.items.length / cols);
      return cy + rows * (boxH + gap) + 1;
    }

    case 'skills': {
      const rowH = Math.max(3.6, 4.4 * scale);
      for (const sk of data.items) {
        if (cy + rowH > maxY) break;
        // Checkbox / dot
        out.push({
          kind: 'rect',
          x,
          y: cy + 0.8,
          w: 2.3,
          h: 2.3,
          fill: !blank && sk.trained ? accentColor : undefined,
          stroke: borderColor,
          strokeWidthMm: 0.22,
          radiusMm: 0.4,
        });
        out.push({
          kind: 'text',
          x: x + 3.4,
          y: cy + 2.8,
          maxW: w - 18,
          text: `${sk.name}${data.showAttr && sk.attr ? ` (${sk.attr})` : ''}`,
          fontSizePt: bodyPt - 0.5,
          fontFamily,
          color: textColor,
        });
        const totalMod = (sk.ranks ?? 0) + (sk.misc ?? 0);
        const val = blank
          ? ''
          : data.mode === 'die'
            ? sk.die || 'd4'
            : data.mode === 'percent'
              ? `${(sk.base ?? 0) + totalMod}%`
              : sk.ranks !== undefined || sk.misc !== undefined
                ? `${totalMod >= 0 ? '+' : ''}${totalMod}`
                : '';
        out.push({
          kind: 'text',
          x: x + w,
          y: cy + 2.8,
          text: val,
          fontSizePt: bodyPt - 0.4,
          fontFamily: 'mono',
          fontStyle: 'bold',
          color: textColor,
          align: 'right',
        });
        out.push({
          kind: 'line',
          x1: x,
          y1: cy + rowH - 0.4,
          x2: x + w,
          y2: cy + rowH - 0.4,
          stroke: borderColor,
          strokeWidthMm: 0.12,
          opacity: 0.55,
        });
        cy += rowH;
      }
      return cy + 1;
    }

    case 'tracker': {
      for (const row of data.rows) {
        if (cy + 5 > maxY) break;
        out.push({
          kind: 'text',
          x,
          y: cy + 2.8,
          maxW: w,
          text: row.label,
          fontSizePt: labelPt + 0.4,
          fontFamily,
          fontStyle: 'bold',
          color: textColor,
        });
        cy += 3.8;
        const maxMarkers = Math.min(row.max, 24);
        const step = Math.min(4.6, (w - 1) / Math.max(1, maxMarkers));
        const r = Math.min(1.6, step * 0.36);
        for (let i = 0; i < maxMarkers; i++) {
          const mx = x + r + i * step;
          const my = cy + r;
          const filled = !blank && i < row.current;
          if (row.markerShape === 'diamond') {
            out.push({
              kind: 'polygon',
              points: [
                [mx, my - r],
                [mx + r, my],
                [mx, my + r],
                [mx - r, my],
              ],
              fill: filled ? accentColor : undefined,
              stroke: filled ? accentColor : borderColor,
              strokeWidthMm: 0.25,
            });
          } else if (row.markerShape === 'box') {
            out.push({
              kind: 'rect',
              x: mx - r,
              y: my - r,
              w: r * 2,
              h: r * 2,
              fill: filled ? accentColor : undefined,
              stroke: filled ? accentColor : borderColor,
              strokeWidthMm: 0.25,
            });
          } else {
            out.push({
              kind: 'circle',
              cx: mx,
              cy: my,
              r,
              fill: filled ? accentColor : undefined,
              stroke: filled ? accentColor : borderColor,
              strokeWidthMm: 0.25,
            });
          }
        }
        cy += r * 2 + 2.2;
      }
      return cy;
    }

    case 'clock': {
      const size = Math.min(w, maxY - cy - 4, 24);
      if (size < 6) return cy;
      const r = size / 2 - 1;
      const cx = x + w / 2;
      const mcy = cy + r + 1;
      out.push({
        kind: 'circle',
        cx,
        cy: mcy,
        r,
        stroke: borderColor,
        strokeWidthMm: 0.35,
      });
      const segs = Math.max(2, data.segments);
      for (let i = 0; i < segs; i++) {
        const angle = (i / segs) * Math.PI * 2 - Math.PI / 2;
        out.push({
          kind: 'line',
          x1: cx,
          y1: mcy,
          x2: cx + Math.cos(angle) * r,
          y2: mcy + Math.sin(angle) * r,
          stroke: borderColor,
          strokeWidthMm: 0.25,
        });
      }
      if (!blank && data.filled > 0) {
        out.push({
          kind: 'text',
          x: cx,
          y: mcy + 1,
          text: `${data.filled}/${segs}`,
          fontSizePt: labelPt + 0.5,
          fontFamily: 'mono',
          fontStyle: 'bold',
          color: accentColor,
          align: 'center',
        });
      }
      if (data.caption) {
        out.push({
          kind: 'text',
          x: cx,
          y: mcy + r + 3.2,
          maxW: w,
          text: data.caption,
          fontSizePt: labelPt,
          fontFamily,
          color: mutedColor,
          align: 'center',
        });
      }
      return mcy + r + 4.5;
    }

    case 'table': {
      const colCount = Math.max(1, data.columns.length);
      const colW = w / colCount;
      const rowH = Math.max(4.4, 5.2 * scale);
      // Header bar
      out.push({
        kind: 'rect',
        x,
        y: cy,
        w,
        h: rowH,
        fill: '#F1F5F9',
        stroke: borderColor,
        strokeWidthMm: 0.2,
      });
      data.columns.forEach((col, i) => {
        out.push({
          kind: 'text',
          x: x + i * colW + 1,
          y: cy + rowH - 1.5,
          maxW: colW - 2,
          text: col.toUpperCase(),
          fontSizePt: labelPt,
          fontFamily,
          fontStyle: 'bold',
          color: textColor,
        });
      });
      cy += rowH;
      for (const row of data.rows) {
        if (cy + rowH > maxY) break;
        out.push({
          kind: 'rect',
          x,
          y: cy,
          w,
          h: rowH,
          stroke: borderColor,
          strokeWidthMm: 0.16,
        });
        row.forEach((cell, i) => {
          out.push({
            kind: 'text',
            x: x + i * colW + 1,
            y: cy + rowH - 1.5,
            maxW: colW - 2,
            text: blank ? '' : cell,
            fontSizePt: bodyPt - 0.6,
            fontFamily,
            color: textColor,
          });
        });
        cy += rowH;
      }
      return cy + 1;
    }

    case 'traits': {
      for (const item of data.items) {
        if (cy + 4.2 > maxY) break;
        out.push({
          kind: 'text',
          x,
          y: cy + 3,
          maxW: w,
          text: blank ? '• ____________________' : `• ${item.title}${item.description ? ` — ${item.description}` : ''}`,
          fontSizePt: bodyPt - 0.5,
          fontFamily,
          color: textColor,
        });
        cy += 4.2;
      }
      return cy + 1;
    }

    case 'powers': {
      for (const pw of data.items) {
        if (cy + 6 > maxY) break;
        out.push({
          kind: 'text',
          x,
          y: cy + 3,
          maxW: w,
          text: blank ? '____________________' : `${pw.name}${pw.cost ? ` (${pw.cost})` : ''}`,
          fontSizePt: bodyPt - 0.2,
          fontFamily,
          fontStyle: 'bold',
          color: accentColor,
        });
        cy += 3.6;
        if (!blank && pw.summary && cy + 3.2 <= maxY) {
          out.push({
            kind: 'text',
            x,
            y: cy + 2.4,
            maxW: w,
            text: pw.summary,
            fontSizePt: labelPt + 0.3,
            fontFamily,
            color: textColor,
          });
          cy += 3.6;
        }
      }
      return cy + 1;
    }

    case 'ammo': {
      for (const item of data.items) {
        if (cy + 5 > maxY) break;
        out.push({
          kind: 'text',
          x,
          y: cy + 2.8,
          maxW: w,
          text: `${item.name} (${blank ? 0 : item.current}/${item.max})`,
          fontSizePt: labelPt + 0.3,
          fontFamily,
          fontStyle: 'bold',
          color: textColor,
        });
        cy += 4.2;
      }
      return cy + 1;
    }

    case 'advances': {
      for (const adv of data.items) {
        if (cy + 4.4 > maxY) break;
        out.push({
          kind: 'rect',
          x,
          y: cy + 0.8,
          w: 2.3,
          h: 2.3,
          fill: !blank && adv.done ? accentColor : undefined,
          stroke: borderColor,
          strokeWidthMm: 0.2,
        });
        out.push({
          kind: 'text',
          x: x + 3.4,
          y: cy + 2.8,
          maxW: w - 4,
          text: `${adv.rank}: ${blank ? '' : adv.note}`,
          fontSizePt: bodyPt - 0.6,
          fontFamily,
          color: textColor,
        });
        cy += 4.4;
      }
      return cy + 1;
    }

    case 'divider': {
      const midY = cy + 2.2;
      out.push({
        kind: 'line',
        x1: x,
        y1: midY,
        x2: x + w,
        y2: midY,
        stroke: accentColor,
        strokeWidthMm: 0.3,
      });
      if (data.label) {
        out.push({
          kind: 'text',
          x: x + w / 2,
          y: midY - 0.8,
          text: data.label.toUpperCase(),
          fontSizePt: labelPt,
          fontFamily,
          fontStyle: 'bold',
          color: accentColor,
          align: 'center',
        });
      }
      return cy + 4.2;
    }

    case 'richtext': {
      const text = blank ? '' : data.content;
      const lines = text ? text.split('\n') : [];
      const rowH = Math.max(4.4, 5.2 * scale);
      if (lines.length === 0 || data.lineStyle === 'lined' || data.lineStyle === 'dotted') {
        const totalRows = Math.max(1, Math.min(20, Math.floor((maxY - cy) / rowH)));
        for (let i = 0; i < totalRows; i++) {
          const ly = cy + i * rowH;
          if (lines[i]) {
            out.push({
              kind: 'text',
              x,
              y: ly + rowH - 1.5,
              maxW: w,
              text: lines[i],
              fontSizePt: bodyPt - 0.4,
              fontFamily,
              color: textColor,
            });
          }
          if (data.lineStyle === 'lined' || data.lineStyle === 'dotted') {
            out.push({
              kind: 'line',
              x1: x,
              y1: ly + rowH - 0.6,
              x2: x + w,
              y2: ly + rowH - 0.6,
              stroke: borderColor,
              strokeWidthMm: 0.14,
              dashed: data.lineStyle === 'dotted',
              opacity: 0.65,
            });
          }
        }
        return cy + totalRows * rowH;
      }

      for (const line of lines) {
        if (cy + rowH > maxY) break;
        out.push({
          kind: 'text',
          x,
          y: cy + rowH - 1.5,
          maxW: w,
          text: line,
          fontSizePt: bodyPt - 0.4,
          fontFamily,
          color: textColor,
        });
        cy += rowH;
      }
      return cy + 1;
    }

    case 'image':
    case 'drawing': {
      if (!data.dataUrl) return cy;
      const imgH = Math.min(maxY - cy - 1, data.type === 'drawing' ? Math.max(12, data.height * 0.264) : 45);
      if (imgH < 6) return cy;
      const alias = `wimg-${data.dataUrl.length}-${data.dataUrl.slice(-12).replace(/[^a-z0-9]/gi, '')}`;
      out.push({
        kind: 'image',
        alias,
        src: data.dataUrl,
        x,
        y: cy,
        w,
        h: imgH,
      });
      return cy + imgH + 2;
    }

    case 'icon': {
      out.push({
        kind: 'text',
        x: x + w / 2,
        y: cy + 5,
        text: data.label || data.iconName,
        fontSizePt: bodyPt,
        fontFamily,
        fontStyle: 'bold',
        color: data.color || accentColor,
        align: 'center',
      });
      return cy + 7;
    }
  }
}

export function buildSheetRenderIR(
  doc: SheetDocument,
  options: BuildRenderIrOptions = {}
): SheetRenderIR {
  const profile: ExportProfile =
    options.profile ??
    (options.blankFields ? 'blank_pencil' : options.inkSaver ? 'ink_saver' : 'fidelity');
  const inkSaver = profile === 'ink_saver' || !!options.inkSaver;
  const blank = profile === 'blank_pencil' || !!options.blankFields;

  const rawTheme = PAPER_THEMES[doc.paperTheme] || PAPER_THEMES.crisp;
  const theme = inkSaver && rawTheme.isDark ? PAPER_THEMES.ink_minimal : rawTheme;
  const geom = getDocumentCanvasGeometry(doc);
  const paperSize = (options.paperSizeOverride ?? doc.paperSize ?? 'a4') as ExtendedPaperSizeId;
  const targetMm = getPaperSizeMm(paperSize, doc.paperOrientation || 'portrait');

  const fontFamily: 'sans' | 'serif' | 'mono' =
    doc.fontStyle === 'mono'
      ? 'mono'
      : doc.fontStyle === 'editorial' || doc.fontStyle === 'gothic'
        ? 'serif'
        : 'sans';

  const attributes = attributeValues(doc);

  const renderPage = (page: SheetPage, idx: number): PageRenderIR => {
    const primitives: IrPrimitive[] = [];
    const artwork = page.artwork ?? [];

    // L0: Background artwork (watermarks & patterns)
    if (!inkSaver) {
      for (const item of artwork) {
        if (item.kind === 'stamp') continue;
        const resolved = resolveArtworkSrc(item);
        if (!resolved) continue;
        const r = logicalRectToMm(
          { x: item.x, y: item.y, w: item.width, h: item.height },
          geom.logicalW,
          geom.logicalH,
          targetMm.w,
          targetMm.h
        );
        primitives.push({
          kind: 'image',
          alias: resolved.alias,
          src: resolved.src,
          x: r.x,
          y: r.y,
          w: r.w,
          h: r.h,
          opacity: item.opacity,
          rotationDeg: item.rotation,
        });
      }
    }

    // L1: Subtle page frame border
    const pageFrame = doc.pageFrame ?? rawTheme.recommendedFrame ?? 'none';
    if (pageFrame !== 'none') {
      const m = 3;
      const borderColor = inkSaver ? '#27272A' : theme.defaultZoneBorder;
      primitives.push({
        kind: 'rect',
        x: m,
        y: m,
        w: targetMm.w - m * 2,
        h: targetMm.h - m * 2,
        stroke: borderColor,
        strokeWidthMm: 0.45,
      });
      if (pageFrame === 'classic' || pageFrame === 'gothic_gate' || pageFrame === 'art_deco') {
        primitives.push({
          kind: 'rect',
          x: m + 1.4,
          y: m + 1.4,
          w: targetMm.w - (m + 1.4) * 2,
          h: targetMm.h - (m + 1.4) * 2,
          stroke: borderColor,
          strokeWidthMm: 0.2,
          opacity: 0.65,
        });
      }
    }

    // L2: Zones sorted by zIndex
    const sortedZones = [...page.zones].sort((a, b) => a.zIndex - b.zIndex);
    const sx = targetMm.w / geom.logicalW;
    const sy = targetMm.h / geom.logicalH;

    for (const rawZone of sortedZones) {
      const rect = logicalRectToMm(
        { x: rawZone.x, y: rawZone.y, w: rawZone.w, h: rawZone.h },
        geom.logicalW,
        geom.logicalH,
        targetMm.w,
        targetMm.h
      );
      const fill = inkSaver && rawTheme.isDark ? '#FFFFFF' : rawZone.style.bgColor;
      const stroke = inkSaver && rawTheme.isDark ? '#27272A' : rawZone.style.borderColor;
      const textColor = inkSaver && rawTheme.isDark ? '#18181B' : rawZone.style.textColor;
      const accentColor = inkSaver ? '#7F1D1D' : theme.accent;
      const mutedColor = inkSaver ? '#52525B' : theme.isDark ? '#A1A1AA' : '#57534E';
      const strokeWidthMm = Math.max(0.18, (rawZone.style.borderWidth || 1) * 0.26);

      primitives.push(
        ...renderZoneFrame(
          rawZone,
          rect.x,
          rect.y,
          rect.w,
          rect.h,
          fill,
          stroke,
          strokeWidthMm,
          rawZone.style.borderStyle === 'dashed'
        )
      );

      const insets = getShapeSafeInsets(rawZone);
      const ix = rect.x + insets.left * sx;
      const iy = rect.y + insets.top * sy;
      const iw = Math.max(6, rect.w - (insets.left + insets.right) * sx);
      const maxY = rect.y + rect.h - insets.bottom * sy;
      const scale = (doc.contentScale ?? 1) * (rawZone.contentScale ?? 1);

      let cy = iy;
      if (rawZone.style.showHeader !== false && rawZone.title) {
        const centerTitle = rawZone.style.titleAlign === 'center' || insets.headerCenterRecommended;
        primitives.push({
          kind: 'text',
          x: centerTitle ? ix + iw / 2 : ix,
          y: cy + 3,
          maxW: iw,
          text: rawZone.title.toUpperCase(),
          fontSizePt: Math.max(5.5, pxToPt(9.2 * scale)),
          fontFamily,
          fontStyle: 'bold',
          color: accentColor,
          align: centerTitle ? 'center' : 'left',
        });
        primitives.push({
          kind: 'line',
          x1: ix,
          y1: cy + 4,
          x2: ix + iw,
          y2: cy + 4,
          stroke: stroke,
          strokeWidthMm: 0.25,
          opacity: 0.7,
        });
        cy += 5.4;
      }

      for (const widget of rawZone.widgets) {
        cy = pushWidgetPrimitives(
          primitives,
          widget.data,
          ix,
          cy,
          iw,
          maxY,
          scale,
          textColor,
          accentColor,
          stroke,
          mutedColor,
          fontFamily,
          attributes,
          blank
        );
      }
    }

    // L3: Foreground stamps
    if (!inkSaver) {
      for (const item of artwork) {
        if (item.kind !== 'stamp') continue;
        const resolved = resolveArtworkSrc(item);
        if (!resolved) continue;
        const r = logicalRectToMm(
          { x: item.x, y: item.y, w: item.width, h: item.height },
          geom.logicalW,
          geom.logicalH,
          targetMm.w,
          targetMm.h
        );
        primitives.push({
          kind: 'image',
          alias: resolved.alias,
          src: resolved.src,
          x: r.x,
          y: r.y,
          w: r.w,
          h: r.h,
          opacity: item.opacity,
          rotationDeg: item.rotation,
        });
      }
    }

    return {
      index: idx,
      name: page.name,
      widthMm: targetMm.w,
      heightMm: targetMm.h,
      backgroundColor: inkSaver ? '#FFFFFF' : theme.pageBg,
      primitives,
    };
  };

  return {
    docId: doc.id,
    docName: doc.name,
    profile,
    pages: doc.pages.map(renderPage),
  };
}
