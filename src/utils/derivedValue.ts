import type { SheetDocument } from '../types/sheet';
import { evaluateFormula, formatFormulaValue, normalizeKey } from '../core/formula/engine';

export function attributeValues(doc: SheetDocument): ReadonlyMap<string, number> {
  const values = new Map<string, number>();
  for (const page of doc.pages) for (const zone of page.zones) for (const { data } of zone.widgets) {
    if (data.type !== 'attributes') continue;
    for (const item of data.items) {
      const name = normalizeKey(item.abbr);
      if (!values.has(name)) values.set(name, data.mode === 'scoreMod' ? Math.floor((item.value - 10) / 2) : item.value);
    }
  }
  return values;
}

export function resolveDerived(value: string, attributes: ReadonlyMap<string, number>): string {
  if (!value.startsWith('=')) return value;
  const legacyMatch = /^=\s*([\p{L}]+)\s*(?:([+-])\s*(\d+))?\s*$/u.exec(value);
  if (legacyMatch) {
    const attribute = attributes.get(normalizeKey(legacyMatch[1]));
    if (attribute === undefined || !Number.isFinite(attribute)) return 'Atributo ausente';
    const adjustment = Number(legacyMatch[3] ?? 0) * (legacyMatch[2] === '-' ? -1 : 1);
    return Number.isSafeInteger(attribute + adjustment) ? String(attribute + adjustment) : 'Valor inválido';
  }

  const result = evaluateFormula(value, (name) => attributes.get(name));
  if (result.kind === 'error') {
    if (result.code === '#CAMPO_AUSENTE') return 'Atributo ausente';
    if (result.code === '#SINTAXE') return 'Fórmula inválida';
    return result.code;
  }
  return formatFormulaValue(result);
}

