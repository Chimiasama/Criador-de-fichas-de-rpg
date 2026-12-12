import type { SheetDocument, WidgetData } from '../types/sheet';

function clearWidget(data: WidgetData): WidgetData {
  switch (data.type) {
    case 'header': return { ...data, fields: data.fields.map(field => ({ ...field, value: '' })) };
    case 'attributes': return { ...data, items: data.items.map(item => ({
      ...item, value: 0, note: undefined, die: item.die ? 'd4' : undefined,
    })) };
    case 'skills': return { ...data, items: data.items.map(item => ({
      ...item, ranks: 0, misc: 0, base: 0, trained: false, die: item.die ? 'd4-2' : undefined,
    })) };
    case 'derived': return { ...data, items: data.items.map(item => ({ ...item, value: '' })) };
    case 'tracker': return { ...data, rows: data.rows.map(row => ({ ...row, current: 0 })) };
    case 'clock': return { ...data, filled: 0 };
    case 'traits':
    case 'powers': return { ...data, items: [] };
    case 'ammo': return { ...data, items: data.items.map(item => ({ ...item, current: 0 })) };
    case 'advances': return { ...data, items: data.items.map(item => ({ ...item, done: false, note: '' })) };
    case 'table': return { ...data, rows: data.rows.map(row => row.map((value, index) => data.keepFirstColumn && index === 0 ? value : '')) };
    case 'richtext': return { ...data, content: '' };
    case 'image':
    case 'drawing': return { ...data, dataUrl: '' };
    default: return data;
  }
}

export function clearCharacterData(document: SheetDocument): SheetDocument {
  return {
    ...document,
    pages: document.pages.map(page => ({
      ...page,
      zones: page.zones.map(zone => ({
        ...zone,
        widgets: zone.widgets.map(widget => ({ ...widget, data: clearWidget(widget.data) })),
      })),
    })),
  };
}
