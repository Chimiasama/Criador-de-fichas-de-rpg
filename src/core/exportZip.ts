/**
 * Batch ZIP exporter for multi-page SVG exports using fflate (offline, zero server).
 */
import { strToU8, zipSync } from 'fflate';
import type { SheetDocument } from '../types/sheet';
import { buildPageSvgString } from '../utils/exportImage';
import { saveFile } from '../utils/saveFile';

export function exportAllPagesAsSvgZip(
  doc: SheetDocument,
  isBlankPrint = false,
  isInkSaverPrint = false
): void {
  const files: Record<string, Uint8Array> = {};
  const baseName = (doc.name || 'ficha-rpg')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '-');

  doc.pages.forEach((page, idx) => {
    const svg = buildPageSvgString(doc, page, isBlankPrint, isInkSaverPrint);
    const pageTag = String(idx + 1).padStart(2, '0');
    files[`${baseName}-pag-${pageTag}.svg`] = strToU8(svg);
  });

  const zipped = zipSync(files, { level: 6 });
  const safeBytes = new Uint8Array(zipped.byteLength);
  safeBytes.set(zipped);
  saveFile(new Blob([safeBytes], { type: 'application/zip' }), `${baseName}-paginas-svg.zip`);
}
