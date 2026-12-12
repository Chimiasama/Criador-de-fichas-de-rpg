import { SheetZone } from '../types/sheet';

export const SHAPE_CLIP_PATHS: Record<string, string | undefined> = {
  hexagon: 'polygon(25% 2%, 75% 2%, 98% 50%, 75% 98%, 25% 98%, 2% 50%)',
  octagon: 'polygon(30% 2%, 70% 2%, 98% 30%, 98% 70%, 70% 98%, 30% 98%, 2% 70%, 2% 30%)',
  diamond: 'polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)',
  shield: 'polygon(4% 4%, 96% 4%, 96% 48%, 85% 77%, 50% 98%, 15% 77%, 4% 48%)',
  banner: 'polygon(0% 0%, 100% 0%, 100% 88%, 96% 100%, 4% 100%, 0% 88%)',
};

export const SHAPE_SVG_POINTS: Record<string, string | undefined> = {
  hexagon: '25,2 75,2 98,50 75,98 25,98 2,50',
  octagon: '30,2 70,2 98,30 98,70 70,98 30,98 2,70 2,30',
  diamond: '50,2 98,50 50,98 2,50',
  banner: '1,1 99,1 99,88 96,99 4,99 1,88',
};

export interface ShapeSafeInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
  headerCenterRecommended: boolean;
}

/**
 * Computes geometry-safe content padding inside any ZoneShape so text, titles,
 * and inputs never collide with chamfered corners, tapered bottoms, or curved edges.
 */
export function getShapeSafeInsets(zone: SheetZone): ShapeSafeInsets {
  const { shape, w, h, style, widgets } = zone;
  const p = Math.max(0, style.padding ?? 12);
  const isPureMedia =
    !style.showHeader &&
    widgets.length === 1 &&
    (widgets[0].data.type === 'image' || widgets[0].data.type === 'drawing');

  if (isPureMedia) {
    const mediaPad = Math.min(p, 8);
    return {
      top: mediaPad,
      right: mediaPad,
      bottom: shape === 'banner' ? Math.max(mediaPad, Math.round(h * 0.1)) : mediaPad,
      left: mediaPad,
      headerCenterRecommended: false,
    };
  }

  let top = p;
  let right = p;
  let bottom = p;
  let left = p;
  let headerCenterRecommended = false;

  switch (shape) {
    case 'banner': {
      top = Math.max(6, p - 4);
      left = Math.max(p + 10, Math.round(w * 0.048));
      right = Math.max(p + 10, Math.round(w * 0.048));
      bottom = Math.max(p + 6, Math.round(h * 0.14));
      break;
    }
    case 'circle': {
      const ix = Math.max(p + 12, Math.round(w * 0.155));
      const iy = Math.max(p + 12, Math.round(h * 0.155));
      top = iy;
      bottom = iy;
      left = ix;
      right = ix;
      headerCenterRecommended = true;
      break;
    }
    case 'doubleCircle': {
      const ix = Math.max(p + 14, Math.round(w * 0.175));
      const iy = Math.max(p + 14, Math.round(h * 0.175));
      top = iy;
      bottom = iy;
      left = ix;
      right = ix;
      headerCenterRecommended = true;
      break;
    }
    case 'octagon': {
      const ix = Math.max(p + 12, Math.round(w * 0.175));
      const iy = Math.max(p + 12, Math.round(h * 0.175));
      top = iy;
      bottom = iy;
      left = ix;
      right = ix;
      headerCenterRecommended = true;
      break;
    }
    case 'hexagon': {
      const ix = Math.max(p + 14, Math.round(w * 0.2));
      const iy = Math.max(p + 10, Math.round(h * 0.145));
      top = iy;
      bottom = iy;
      left = ix;
      right = ix;
      headerCenterRecommended = true;
      break;
    }
    case 'diamond': {
      const ix = Math.max(p + 14, Math.round(w * 0.265));
      const iy = Math.max(p + 14, Math.round(h * 0.265));
      top = iy;
      bottom = iy;
      left = ix;
      right = ix;
      headerCenterRecommended = true;
      break;
    }
    case 'shield': {
      top = Math.max(p + 4, Math.round(h * 0.065));
      left = Math.max(p + 10, Math.round(w * 0.15));
      right = Math.max(p + 10, Math.round(w * 0.15));
      bottom = Math.max(p + 16, Math.round(h * 0.23));
      headerCenterRecommended = true;
      break;
    }
    case 'arched': {
      top = Math.max(p + 8, Math.round(Math.min(w, h) * 0.16));
      left = Math.max(p + 8, Math.round(w * 0.1));
      right = Math.max(p + 8, Math.round(w * 0.1));
      bottom = Math.max(p, 8);
      headerCenterRecommended = true;
      break;
    }
    default: {
      if (style.cornerOrnament && style.cornerOrnament !== 'none') {
        top = Math.max(p, 11);
        bottom = Math.max(p, 11);
        left = Math.max(p, 12);
        right = Math.max(p, 12);
      }
      break;
    }
  }

  // Ensure even very tiny zones preserve at least a usable inner core
  const maxTotalX = Math.max(0, w - 44);
  if (left + right > maxTotalX) {
    const scaleX = maxTotalX / Math.max(1, left + right);
    left = Math.floor(left * scaleX);
    right = Math.floor(right * scaleX);
  }
  const maxTotalY = Math.max(0, h - 40);
  if (top + bottom > maxTotalY) {
    const scaleY = maxTotalY / Math.max(1, top + bottom);
    top = Math.floor(top * scaleY);
    bottom = Math.floor(bottom * scaleY);
  }

  return { top, right, bottom, left, headerCenterRecommended };
}

/**
 * Generates an SVG <clipPath> inner element matching the exact perimeter of `zone.shape`.
 */
export function buildSvgZoneClipShape(zone: SheetZone): string {
  const { x, y, w, h, shape } = zone;
  if (shape === 'circle' || shape === 'doubleCircle') {
    return `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" />`;
  }
  if (shape === 'hexagon') {
    const pts = `${x + w * 0.25},${y + 2} ${x + w * 0.75},${y + 2} ${x + w - 2},${y + h * 0.5} ${x + w * 0.75},${y + h - 2} ${x + w * 0.25},${y + h - 2} ${x + 2},${y + h * 0.5}`;
    return `<polygon points="${pts}" />`;
  }
  if (shape === 'octagon') {
    const pts = `${x + w * 0.3},${y + 2} ${x + w * 0.7},${y + 2} ${x + w - 2},${y + h * 0.3} ${x + w - 2},${y + h * 0.7} ${x + w * 0.7},${y + h - 2} ${x + w * 0.3},${y + h - 2} ${x + 2},${y + h * 0.7} ${x + 2},${y + h * 0.3}`;
    return `<polygon points="${pts}" />`;
  }
  if (shape === 'diamond') {
    const pts = `${x + w * 0.5},${y + 2} ${x + w - 2},${y + h * 0.5} ${x + w * 0.5},${y + h - 2} ${x + 2},${y + h * 0.5}`;
    return `<polygon points="${pts}" />`;
  }
  if (shape === 'shield') {
    const d = `M ${x + 4},${y + 4} L ${x + w - 4},${y + 4} L ${x + w - 4},${y + h * 0.48} C ${x + w - 4},${y + h * 0.74} ${x + w * 0.72},${y + h * 0.92} ${x + w * 0.5},${y + h - 2} C ${x + w * 0.28},${y + h * 0.92} ${x + 4},${y + h * 0.74} ${x + 4},${y + h * 0.48} Z`;
    return `<path d="${d}" />`;
  }
  if (shape === 'banner') {
    const pts = `${x + 1},${y + 1} ${x + w - 1},${y + 1} ${x + w - 1},${y + h * 0.88} ${x + w * 0.96},${y + h - 1} ${x + w * 0.04},${y + h - 1} ${x + 1},${y + h * 0.88}`;
    return `<polygon points="${pts}" />`;
  }
  const rx = shape === 'arched' ? Math.min(w / 2, 60) : 6;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" />`;
}

export function imageFrameHeight(zone: SheetZone, scale = 1): number {
  const insets = getShapeSafeInsets(zone);
  const available = (zone.h - insets.top - insets.bottom) / scale - (zone.style.showHeader ? 26 : 0);
  return Math.max(20, zone.widgets.length > 1 ? Math.min(available, 120) : available);
}
