import type { SheetDocument } from '../types/sheet';

export function attributeValues(doc: SheetDocument): ReadonlyMap<string, number> {
  const values = new Map<string, number>();
  for (const page of doc.pages) for (const zone of page.zones) for (const { data } of zone.widgets) {
    if (data.type !== 'attributes') continue;
    for (const item of data.items) {
      const name = item.abbr.trim().toUpperCase();
      if (!values.has(name)) values.set(name, data.mode === 'scoreMod' ? Math.floor((item.value - 10) / 2) : item.value);
    }
  }
  return values;
}

export function resolveDerived(value: string, attributes: ReadonlyMap<string, number>): string {
  if (!value.startsWith('=')) return value;
  const match = /^=\s*([\p{L}]+)\s*(?:([+-])\s*(\d+))?\s*$/u.exec(value);
  if (!match) return 'Fórmula inválida';
  const attribute = attributes.get(match[1].toUpperCase());
  if (attribute === undefined || !Number.isFinite(attribute)) return 'Atributo ausente';
  const adjustment = Number(match[3] ?? 0) * (match[2] === '-' ? -1 : 1);
  return Number.isSafeInteger(attribute + adjustment) ? String(attribute + adjustment) : 'Valor inválido';
}
