import type { SheetDocument, SheetZone } from '../types/sheet';
import { isSquareShape, zonesOverlap } from './layoutAutoFit';
import { getDocumentCanvasGeometry } from './paper';

export function isStandaloneExtra(zone: SheetZone): boolean {
  const data = zone.widgets[0]?.data;
  return zone.widgets.length === 1 && !!data &&
    (data.type === 'icon' || data.type === 'clock' || (data.type === 'drawing' && !data.dataUrl));
}

function reclaim(zones: SheetZone[], removed: SheetZone[], width: number, height: number): SheetZone[] {
  const margin = 16;
  const gap = 10;
  const resized = new Map(zones.map(zone => [zone.id, zone]));
  for (const original of [...zones].sort((a, b) => b.y + b.h - a.y - a.h)) {
    if (original.locked || isSquareShape(original.shape)) continue;
    let zone = original;
    const others = [...resized.values()].filter(item => item.id !== zone.id);
    const grow = (added: Pick<SheetZone, 'x' | 'y' | 'w' | 'h'>) => {
      if (added.w < 1 || added.h < 1 ||
          !removed.some(item => zonesOverlap(added, item, 0)) ||
          others.some(item => zonesOverlap(added, item, gap))) return;
      const x = Math.min(zone.x, added.x);
      const y = Math.min(zone.y, added.y);
      zone = { ...zone, x, y, w: Math.max(zone.x + zone.w, added.x + added.w) - x,
        h: Math.max(zone.y + zone.h, added.y + added.h) - y };
    };
    const across = others.filter(item => item.x < zone.x + zone.w + gap && item.x + item.w > zone.x - gap);
    const bottom = zone.y + zone.h;
    const down = Math.min(height - margin, ...across.filter(item => item.y >= bottom).map(item => item.y - gap));
    grow({ x: zone.x, y: bottom, w: zone.w, h: down - bottom });
    const up = Math.max(margin, ...across.filter(item => item.y + item.h <= zone.y).map(item => item.y + item.h + gap));
    grow({ x: zone.x, y: up, w: zone.w, h: zone.y - up });

    const alongside = others.filter(item => item.y < zone.y + zone.h + gap && item.y + item.h > zone.y - gap);
    const edge = zone.x + zone.w;
    const right = Math.min(width - margin, ...alongside.filter(item => item.x >= edge).map(item => item.x - gap));
    grow({ x: edge, y: zone.y, w: right - edge, h: zone.h });
    const left = Math.max(margin, ...alongside.filter(item => item.x + item.w <= zone.x).map(item => item.x + item.w + gap));
    grow({ x: left, y: zone.y, w: zone.x - left, h: zone.h });
    resized.set(zone.id, zone);
  }
  return zones.map(zone => resized.get(zone.id)!);
}

export function removeSheetExtras(doc: SheetDocument, shouldRemove = isStandaloneExtra): SheetDocument {
  const geometry = getDocumentCanvasGeometry(doc);
  let changed = false;
  const pages = doc.pages.map(page => {
    const removed = page.zones.filter(zone => !zone.locked && shouldRemove(zone));
    if (!removed.length) return page;
    changed = true;
    const ids = new Set(removed.map(zone => zone.id));
    const remaining = page.zones.filter(zone => !ids.has(zone.id));
    return { ...page, zones: reclaim(remaining, removed, geometry.logicalW, geometry.logicalH) };
  });
  return changed ? { ...doc, pages } : doc;
}
