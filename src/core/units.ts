/**
 * Canonical unit conversion module bridging the logical 794×1123 canvas (96 DPI A4)
 * with physical millimeters (mm) and typographic points (pt) for jsPDF and exports.
 */

export const MM_TO_PX_96 = 96 / 25.4; // ≈ 3.7795275591 px/mm
export const PT_TO_MM = 25.4 / 72; // ≈ 0.3527777778 mm/pt
export const PX_96_TO_PT = 72 / 96; // 0.75 pt/px

export type ExtendedPaperSizeId = 'a5' | 'a4' | 'letter' | 'a3';
export type Orientation = 'portrait' | 'landscape';

export interface PhysicalPaperSpec {
  id: ExtendedPaperSizeId;
  label: string;
  widthMm: number;
  heightMm: number;
  pxPortrait: { w: number; h: number };
}

export const PHYSICAL_PAPER_SPECS: Record<ExtendedPaperSizeId, PhysicalPaperSpec> = {
  a5: {
    id: 'a5',
    label: 'Meio A4 (A5 · 148×210 mm)',
    widthMm: 148,
    heightMm: 210,
    pxPortrait: { w: 559, h: 794 },
  },
  a4: {
    id: 'a4',
    label: 'A4 (210×297 mm)',
    widthMm: 210,
    heightMm: 297,
    pxPortrait: { w: 794, h: 1123 },
  },
  letter: {
    id: 'letter',
    label: 'Carta / US Letter (215,9×279,4 mm)',
    widthMm: 215.9,
    heightMm: 279.4,
    pxPortrait: { w: 816, h: 1056 },
  },
  a3: {
    id: 'a3',
    label: 'A3 (297×420 mm)',
    widthMm: 297,
    heightMm: 420,
    pxPortrait: { w: 1123, h: 1587 },
  },
};

export function pxToMm(px: number): number {
  return px / MM_TO_PX_96;
}

export function mmToPx(mm: number, viewZoom = 1): number {
  return mm * MM_TO_PX_96 * viewZoom;
}

export function ptToMm(pt: number): number {
  return pt * PT_TO_MM;
}

export function mmToPt(mm: number): number {
  return mm / PT_TO_MM;
}

export function pxToPt(px: number): number {
  return px * PX_96_TO_PT;
}

export function getPaperSizeMm(
  sizeId: ExtendedPaperSizeId = 'a4',
  orientation: Orientation = 'portrait'
): { w: number; h: number } {
  const spec = PHYSICAL_PAPER_SPECS[sizeId] ?? PHYSICAL_PAPER_SPECS.a4;
  return orientation === 'portrait'
    ? { w: spec.widthMm, h: spec.heightMm }
    : { w: spec.heightMm, h: spec.widthMm };
}

export interface RectMm {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Projects a rectangle from logical canvas coordinates (logicalW × logicalH)
 * into target physical millimeter coordinates (targetW × targetH).
 * Supports proportional scaling (A4 logical mapped onto A5/A3/Letter) and exact 1:1 expand mode.
 */
export function logicalRectToMm(
  rect: { x: number; y: number; w: number; h: number },
  logicalW: number,
  logicalH: number,
  targetWidthMm: number,
  targetHeightMm: number
): RectMm {
  const sx = targetWidthMm / Math.max(1, logicalW);
  const sy = targetHeightMm / Math.max(1, logicalH);
  return {
    x: rect.x * sx,
    y: rect.y * sy,
    w: rect.w * sx,
    h: rect.h * sy,
  };
}

/**
 * Converts a viewport client pointer position to logical sheet coordinates.
 */
export function clientToLogicalPx(
  clientX: number,
  clientY: number,
  stageRect: { left: number; top: number },
  effectiveScale: number
): { x: number; y: number } {
  const safeScale = effectiveScale > 0 ? effectiveScale : 1;
  return {
    x: (clientX - stageRect.left) / safeScale,
    y: (clientY - stageRect.top) / safeScale,
  };
}
