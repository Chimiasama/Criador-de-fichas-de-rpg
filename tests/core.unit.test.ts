import { describe, expect, it } from 'vitest';
import {
  getPaperSizeMm,
  logicalRectToMm,
  mmToPt,
  mmToPx,
  ptToMm,
  pxToMm,
  pxToPt,
} from '../src/core/units';
import {
  evaluateFormula,
  evaluateFormulaGraph,
  formatFormulaValue,
} from '../src/core/formula/engine';
import { resolveDerived } from '../src/utils/derivedValue';
import { SYSTEM_PRESETS } from '../src/data/presets';
import { buildSheetRenderIR } from '../src/core/renderIr';
import { generateVectorPdfBytes, pdfSafeText } from '../src/core/exportPdf';

describe('units.ts', () => {
  it('converts mm, px (96 DPI), and pt round-trip accurately', () => {
    expect(pxToMm(mmToPx(210))).toBeCloseTo(210, 4);
    expect(mmToPt(ptToMm(12))).toBeCloseTo(12, 4);
    expect(pxToPt(16)).toBeCloseTo(12, 4);
  });

  it('returns correct dimensions for A5, A4, Letter, and A3 in portrait and landscape', () => {
    expect(getPaperSizeMm('a5', 'portrait')).toEqual({ w: 148, h: 210 });
    expect(getPaperSizeMm('a4', 'portrait')).toEqual({ w: 210, h: 297 });
    expect(getPaperSizeMm('letter', 'portrait')).toEqual({ w: 215.9, h: 279.4 });
    expect(getPaperSizeMm('a3', 'landscape')).toEqual({ w: 420, h: 297 });
  });

  it('maps logical 794x1123 rectangles onto physical mm', () => {
    const mapped = logicalRectToMm({ x: 0, y: 0, w: 794, h: 1123 }, 794, 1123, 210, 297);
    expect(mapped.w).toBeCloseTo(210, 4);
    expect(mapped.h).toBeCloseTo(297, 4);
  });
});

describe('formula/engine.ts', () => {
  const attrs = new Map<string, number>([
    ['FOR', 3],
    ['DES', 2],
    ['VIG', 8],
    ['LUTAR', 10],
  ]);
  const resolve = (k: string) => attrs.get(k);

  it('preserves legacy =SIGLA±N behavior', () => {
    expect(resolveDerived('=DES+2', attrs)).toBe('4');
    expect(resolveDerived('=FOR-1', attrs)).toBe('2');
    expect(resolveDerived('=des', attrs)).toBe('2');
    expect(resolveDerived('=XXX', attrs)).toBe('Atributo ausente');
    expect(resolveDerived('manual', attrs)).toBe('manual');
  });

  it('evaluates arithmetic, PT-BR functions, and SWADE dice safely', () => {
    expect(formatFormulaValue(evaluateFormula('=2 + PISO(LUTAR / 2)', resolve))).toBe('7');
    expect(formatFormulaValue(evaluateFormula('=SOMA(1, 2, 3, 4)', resolve))).toBe('10');
    expect(formatFormulaValue(evaluateFormula('=MIN(8, 3, 5)', resolve))).toBe('3');
    expect(formatFormulaValue(evaluateFormula('=MAX(8, 3, 5)', resolve))).toBe('8');
    expect(formatFormulaValue(evaluateFormula('=MOD_D20(16)', resolve))).toBe('3');
    expect(formatFormulaValue(evaluateFormula('=SINAL(MOD_D20(14))', resolve))).toBe('+2');
    expect(formatFormulaValue(evaluateFormula('=SE(DES >= 2, "Ágil", "Lento")', resolve))).toBe('Ágil');
    expect(formatFormulaValue(evaluateFormula('=d12 + 2', resolve))).toBe('d12+2');
  });

  it('handles division by zero and syntax errors gracefully without eval', () => {
    expect(formatFormulaValue(evaluateFormula('=10 / 0', resolve))).toBe('#DIV_ZERO');
    expect(formatFormulaValue(evaluateFormula('=1 + (2', resolve))).toBe('#SINTAXE');
    expect(resolveDerived('=10/0', attrs)).toBe('#DIV_ZERO');
  });

  it('detects direct and indirect circular references (#CICLO)', () => {
    const res = evaluateFormulaGraph(
      {
        A: '=B + 1',
        B: '=C + 1',
        C: '=A + 1',
        SELF: '=SELF + 1',
        OK: '=FOR + 5',
      },
      { FOR: 3 }
    );
    expect(formatFormulaValue(res.A)).toBe('#CICLO');
    expect(formatFormulaValue(res.B)).toBe('#CICLO');
    expect(formatFormulaValue(res.C)).toBe('#CICLO');
    expect(formatFormulaValue(res.SELF)).toBe('#CICLO');
    expect(formatFormulaValue(res.OK)).toBe('8');
  });
});

describe('renderIr & exportPdf', () => {
  it('sanitizes PT-BR typography while preserving accents', () => {
    const out = pdfSafeText('Ação, força, bênção — “épico” 1ª/2º');
    expect(out).toBe('Ação, força, bênção - "épico" 1ª/2º');
  });

  it('builds SheetRenderIR and generates valid %PDF- bytes for presets', () => {
    const doc = SYSTEM_PRESETS[0].createDocument();
    const ir = buildSheetRenderIR(doc, { profile: 'fidelity' });
    expect(ir.pages.length).toBeGreaterThan(0);
    expect(ir.pages[0].widthMm).toBeCloseTo(210, 1);

    const bytes = generateVectorPdfBytes(doc, { profile: 'ink_saver' });
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe('%PDF-');
    expect(bytes.byteLength).toBeGreaterThan(500);
  });

  it('supports US Letter override in vector PDF generation', () => {
    const doc = SYSTEM_PRESETS[0].createDocument();
    const ir = buildSheetRenderIR(doc, { paperSizeOverride: 'letter' });
    expect(ir.pages[0].widthMm).toBeCloseTo(215.9, 1);
    expect(ir.pages[0].heightMm).toBeCloseTo(279.4, 1);
  });
});
