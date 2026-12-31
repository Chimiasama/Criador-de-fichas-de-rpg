/**
 * Native Vector PDF Exporter powered by jsPDF + SheetRenderIR.
 * Guarantees crisp vector borders/tables/text, exact mm/pt coordinates,
 * image deduplication via alias, and clean PT-BR glyph safety.
 */
import { jsPDF } from 'jspdf';
import type { SheetDocument } from '../types/sheet';
import { saveFile } from '../utils/saveFile';
import { type BuildRenderIrOptions, buildSheetRenderIR, type IrPrimitive } from './renderIr';

/**
 * Ensures text stays clean inside built-in PDF WinAnsi fonts (keeps PT-BR accents
 * like á à â ã é ê í ó ô õ ú ç º ª and replaces unsupported glyphs cleanly).
 */
export function pdfSafeText(text: string): string {
  return text
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/—/g, '-')
    .replace(/–/g, '-')
    .replace(/…/g, '...')
    .replace(/•/g, '-')
    .replace(/[^\x20-\xFF]/g, '');
}

function hexToRgb(hex: string | undefined, fallback: [number, number, number] = [24, 24, 27]): [number, number, number] {
  if (!hex) return fallback;
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if ([r, g, b].every(Number.isFinite)) return [r, g, b];
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if ([r, g, b].every(Number.isFinite)) return [r, g, b];
  }
  return fallback;
}

function mapPdfFont(family: 'sans' | 'serif' | 'mono'): string {
  if (family === 'serif') return 'times';
  if (family === 'mono') return 'courier';
  return 'helvetica';
}

function detectImageFormat(src: string): 'PNG' | 'JPEG' | 'WEBP' | null {
  if (src.startsWith('data:image/png')) return 'PNG';
  if (src.startsWith('data:image/jpeg') || src.startsWith('data:image/jpg')) return 'JPEG';
  if (src.startsWith('data:image/webp')) return 'WEBP';
  return null;
}

function drawPrimitive(
  pdf: jsPDF,
  p: IrPrimitive,
  embeddedAliases: Set<string>
): void {
  switch (p.kind) {
    case 'rect': {
      const hasFill = !!p.fill;
      const hasStroke = !!p.stroke && (p.strokeWidthMm ?? 0.2) > 0;
      if (!hasFill && !hasStroke) return;
      if (hasFill) {
        const [r, g, b] = hexToRgb(p.fill, [255, 255, 255]);
        pdf.setFillColor(r, g, b);
      }
      if (hasStroke) {
        const [r, g, b] = hexToRgb(p.stroke, [39, 39, 42]);
        pdf.setDrawColor(r, g, b);
        pdf.setLineWidth(p.strokeWidthMm ?? 0.2);
        pdf.setLineDashPattern(p.dashed ? [1.2, 1.2] : [], 0);
      }
      const mode = hasFill && hasStroke ? 'FD' : hasFill ? 'F' : 'D';
      if ((p.radiusMm ?? 0) > 0) {
        pdf.roundedRect(p.x, p.y, p.w, p.h, p.radiusMm!, p.radiusMm!, mode);
      } else {
        pdf.rect(p.x, p.y, p.w, p.h, mode);
      }
      if (p.dashed) pdf.setLineDashPattern([], 0);
      break;
    }

    case 'polygon': {
      if (p.points.length < 3) return;
      const hasFill = !!p.fill;
      const hasStroke = !!p.stroke;
      if (!hasFill && !hasStroke) return;
      if (hasFill) {
        const [r, g, b] = hexToRgb(p.fill, [255, 255, 255]);
        pdf.setFillColor(r, g, b);
      }
      if (hasStroke) {
        const [r, g, b] = hexToRgb(p.stroke, [39, 39, 42]);
        pdf.setDrawColor(r, g, b);
        pdf.setLineWidth(p.strokeWidthMm ?? 0.2);
      }
      const deltas: Array<[number, number]> = [];
      for (let i = 1; i < p.points.length; i++) {
        deltas.push([p.points[i][0] - p.points[i - 1][0], p.points[i][1] - p.points[i - 1][1]]);
      }
      const mode = hasFill && hasStroke ? 'FD' : hasFill ? 'F' : 'D';
      pdf.lines(deltas, p.points[0][0], p.points[0][1], [1, 1], mode, true);
      break;
    }

    case 'circle': {
      const hasFill = !!p.fill;
      const hasStroke = !!p.stroke;
      if (!hasFill && !hasStroke) return;
      if (hasFill) {
        const [r, g, b] = hexToRgb(p.fill, [255, 255, 255]);
        pdf.setFillColor(r, g, b);
      }
      if (hasStroke) {
        const [r, g, b] = hexToRgb(p.stroke, [39, 39, 42]);
        pdf.setDrawColor(r, g, b);
        pdf.setLineWidth(p.strokeWidthMm ?? 0.2);
      }
      const mode = hasFill && hasStroke ? 'FD' : hasFill ? 'F' : 'D';
      pdf.circle(p.cx, p.cy, p.r, mode);
      break;
    }

    case 'line': {
      const [r, g, b] = hexToRgb(p.stroke, [63, 63, 70]);
      pdf.setDrawColor(r, g, b);
      pdf.setLineWidth(p.strokeWidthMm);
      pdf.setLineDashPattern(p.dashed ? [0.9, 1.1] : [], 0);
      pdf.line(p.x1, p.y1, p.x2, p.y2);
      if (p.dashed) pdf.setLineDashPattern([], 0);
      break;
    }

    case 'text': {
      const safe = pdfSafeText(p.text);
      if (!safe) return;
      const [r, g, b] = hexToRgb(p.color, [24, 24, 27]);
      pdf.setTextColor(r, g, b);
      pdf.setFont(mapPdfFont(p.fontFamily), p.fontStyle ?? 'normal');
      pdf.setFontSize(Math.max(4, p.fontSizePt));
      const opts: { align?: 'left' | 'center' | 'right'; maxWidth?: number } = {};
      if (p.align) opts.align = p.align;
      if (p.maxW && p.maxW > 1) opts.maxWidth = p.maxW;
      pdf.text(safe, p.x, p.y, opts);
      break;
    }

    case 'image': {
      const fmt = detectImageFormat(p.src);
      if (!fmt) return;
      try {
        // Use alias deduplication so repeated images/backgrounds are stored only once in the PDF.
        pdf.addImage(p.src, fmt, p.x, p.y, p.w, p.h, p.alias, 'FAST');
        embeddedAliases.add(p.alias);
      } catch {
        // Skip unsupported or corrupted image data gracefully
      }
      break;
    }
  }
}

export function generateVectorPdfBytes(
  doc: SheetDocument,
  options: BuildRenderIrOptions = {}
): Uint8Array {
  const ir = buildSheetRenderIR(doc, options);
  const first = ir.pages[0] ?? { widthMm: 210, heightMm: 297 };
  const pdf = new jsPDF({
    unit: 'mm',
    format: [first.widthMm, first.heightMm],
    orientation: first.widthMm > first.heightMm ? 'landscape' : 'portrait',
    compress: true,
  });

  const embeddedAliases = new Set<string>();

  ir.pages.forEach((page, idx) => {
    if (idx > 0) {
      pdf.addPage([page.widthMm, page.heightMm], page.widthMm > page.heightMm ? 'landscape' : 'portrait');
    }
    const [bgR, bgG, bgB] = hexToRgb(page.backgroundColor, [255, 255, 255]);
    pdf.setFillColor(bgR, bgG, bgB);
    pdf.rect(0, 0, page.widthMm, page.heightMm, 'F');

    for (const primitive of page.primitives) {
      drawPrimitive(pdf, primitive, embeddedAliases);
    }
  });

  const arrayBuffer = pdf.output('arraybuffer');
  return new Uint8Array(arrayBuffer);
}

export function exportSheetVectorPdf(
  doc: SheetDocument,
  options: BuildRenderIrOptions = {}
): void {
  const bytes = generateVectorPdfBytes(doc, options);
  const safeBytes = new Uint8Array(bytes.byteLength);
  safeBytes.set(bytes);
  const blob = new Blob([safeBytes], { type: 'application/pdf' });
  const safeName = (doc.name || 'ficha-rpg')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '-');
  const suffix =
    options.profile === 'blank_pencil' || options.blankFields
      ? '-branco'
      : options.profile === 'ink_saver' || options.inkSaver
        ? '-economica'
        : '';
  saveFile(blob, `${safeName}${suffix}.pdf`);
}
