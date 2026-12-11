import { PaperOrientation, PaperSizeId, SheetDocument } from '../types/sheet';

export interface PaperSpec {
  id: PaperSizeId;
  name: string;
  shortLabel: string;
  mmPortrait: { w: number; h: number };
  pxPortrait: { w: number; h: number };
  proportionalScale: number; // relative to A4 (794x1123)
}

export const PAPER_SPECS: Record<PaperSizeId, PaperSpec> = {
  a5: {
    id: 'a5',
    name: 'Meio A4 (A5 · Compacta)',
    shortLabel: 'Meio A4 (148×210 mm)',
    mmPortrait: { w: 148, h: 210 },
    pxPortrait: { w: 559, h: 794 },
    proportionalScale: 0.704,
  },
  a4: {
    id: 'a4',
    name: 'A4 Padrão',
    shortLabel: 'A4 (210×297 mm)',
    mmPortrait: { w: 210, h: 297 },
    pxPortrait: { w: 794, h: 1123 },
    proportionalScale: 1,
  },
  a3: {
    id: 'a3',
    name: 'A3 (Grande)',
    shortLabel: 'A3 (297×420 mm)',
    mmPortrait: { w: 297, h: 420 },
    pxPortrait: { w: 1123, h: 1587 },
    proportionalScale: 1.414,
  },
};

export function getDocumentCanvasGeometry(doc: SheetDocument): {
  logicalW: number;
  logicalH: number;
  physicalW: number;
  physicalH: number;
  physicalRatio: number;
  cssPageSize: string;
} {
  const sizeId: PaperSizeId = doc.paperSize || 'a4';
  const orientation: PaperOrientation = doc.paperOrientation || 'portrait';
  const scaleMode = doc.paperScaleMode || 'proportional';
  const spec = PAPER_SPECS[sizeId];

  const physW = orientation === 'portrait' ? spec.pxPortrait.w : spec.pxPortrait.h;
  const physH = orientation === 'portrait' ? spec.pxPortrait.h : spec.pxPortrait.w;

  // In 'proportional' mode, logical page keeps A4 dimensions (or A4 landscape)
  // and scales proportionally onto A5 (smaller text/zones) or A3 (larger text/zones).
  // In 'expand' mode, logical page expands/shrinks directly to the paper's native pixels at 1:1 font size.
  const logicalW =
    scaleMode === 'expand'
      ? physW
      : orientation === 'portrait'
        ? 794
        : 1123;
  const logicalH =
    scaleMode === 'expand'
      ? physH
      : orientation === 'portrait'
        ? 1123
        : 794;

  const physicalRatio = scaleMode === 'expand' ? 1 : spec.proportionalScale;
  const cssSizeName = sizeId.toUpperCase();
  const cssPageSize = `${cssSizeName} ${orientation}`;

  return {
    logicalW,
    logicalH,
    physicalW: physW,
    physicalH: physH,
    physicalRatio,
    cssPageSize,
  };
}
