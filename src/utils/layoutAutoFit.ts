import { SheetDocument, SheetPage, SheetZone, ZoneShape } from '../types/sheet';

const MIN_W = 84;
const MIN_H = 60;

export function isSquareShape(shape: ZoneShape): boolean {
  return shape === 'circle' || shape === 'doubleCircle' || shape === 'square';
}

export function zonesOverlap(
  a: Pick<SheetZone, 'x' | 'y' | 'w' | 'h'>,
  b: Pick<SheetZone, 'x' | 'y' | 'w' | 'h'>,
  gap = 6
): boolean {
  return (
    a.x < b.x + b.w + gap &&
    a.x + a.w + gap > b.x &&
    a.y < b.y + b.h + gap &&
    a.y + a.h + gap > b.y
  );
}

export function hasAnyPageOverlap(zones: SheetZone[], gap = 4): boolean {
  for (let i = 0; i < zones.length; i++) {
    for (let j = i + 1; j < zones.length; j++) {
      if (zonesOverlap(zones[i], zones[j], gap)) {
        return true;
      }
    }
  }
  return false;
}

export function hasOutOfBoundsZones(zones: SheetZone[], pageW: number, pageH: number): boolean {
  return zones.some(
    (z) => z.x < 0 || z.y < 0 || z.x + z.w > pageW || z.y + z.h > pageH
  );
}

export function clampZoneToPage(
  z: SheetZone,
  pageW: number,
  pageH: number,
  margin = 16
): SheetZone {
  const maxW = Math.max(MIN_W, pageW - margin * 2);
  const maxH = Math.max(MIN_H, pageH - margin * 2);
  let w = Math.max(MIN_W, Math.min(maxW, Math.round(z.w)));
  let h = Math.max(MIN_H, Math.min(maxH, Math.round(z.h)));

  if (isSquareShape(z.shape)) {
    const side = Math.max(MIN_W, Math.min(w, h, maxW, maxH));
    w = side;
    h = side;
  }

  const x = Math.max(margin, Math.min(Math.max(margin, pageW - margin - w), Math.round(z.x)));
  const y = Math.max(margin, Math.min(Math.max(margin, pageH - margin - h), Math.round(z.y)));

  return { ...z, x, y, w, h };
}

/**
 * Finds the best non-overlapping slot on the page for a newly added zone.
 */
export function findFreeZoneSlot(
  existingZones: SheetZone[],
  desiredW: number,
  desiredH: number,
  shape: ZoneShape,
  pageW: number,
  pageH: number,
  preferredX = 24,
  preferredY = 24,
  margin = 18,
  gap = 12
): { x: number; y: number; w: number; h: number } {
  const maxW = Math.max(MIN_W, pageW - margin * 2);
  const maxH = Math.max(MIN_H, pageH - margin * 2);
  const square = isSquareShape(shape);

  const tryFit = (w: number, h: number): { x: number; y: number; w: number; h: number } | null => {
    const cw = Math.max(MIN_W, Math.min(maxW, Math.round(w)));
    const ch = Math.max(MIN_H, Math.min(maxH, Math.round(h)));

    // Try preferred spot first
    const px = Math.max(margin, Math.min(pageW - margin - cw, Math.round(preferredX)));
    const py = Math.max(margin, Math.min(pageH - margin - ch, Math.round(preferredY)));
    if (!existingZones.some((z) => zonesOverlap({ x: px, y: py, w: cw, h: ch }, z, gap))) {
      return { x: px, y: py, w: cw, h: ch };
    }

    // Build sorted candidate coordinates from existing zone edges + regular grid
    const xsSet = new Set<number>([margin]);
    const ysSet = new Set<number>([margin]);
    for (const z of existingZones) {
      xsSet.add(Math.max(margin, Math.round(z.x)));
      xsSet.add(Math.max(margin, Math.round(z.x + z.w + gap)));
      ysSet.add(Math.max(margin, Math.round(z.y)));
      ysSet.add(Math.max(margin, Math.round(z.y + z.h + gap)));
    }
    for (let gy = margin; gy <= pageH - margin - ch; gy += 32) ysSet.add(gy);
    for (let gx = margin; gx <= pageW - margin - cw; gx += 32) xsSet.add(gx);

    const ys = Array.from(ysSet).sort((a, b) => a - b);
    const xs = Array.from(xsSet).sort((a, b) => a - b);

    for (const cy of ys) {
      if (cy + ch > pageH - margin) continue;
      for (const cx of xs) {
        if (cx + cw > pageW - margin) continue;
        if (!existingZones.some((z) => zonesOverlap({ x: cx, y: cy, w: cw, h: ch }, z, gap))) {
          return { x: cx, y: cy, w: cw, h: ch };
        }
      }
    }
    return null;
  };

  for (const factor of [1, 0.85, 0.72, 0.58]) {
    let w = desiredW * factor;
    let h = desiredH * factor;
    if (square) {
      const s = Math.min(w, h);
      w = s;
      h = s;
    }
    const found = tryFit(w, h);
    if (found) return found;
  }

  // Fallback inside bounds (collision resolver will make room if autoFit is active)
  const fw = Math.max(MIN_W, Math.min(maxW, Math.round(desiredW * 0.8)));
  const fh = square ? fw : Math.max(MIN_H, Math.min(maxH, Math.round(desiredH * 0.8)));
  return {
    x: Math.max(margin, Math.min(pageW - margin - fw, preferredX)),
    y: Math.max(margin, Math.min(pageH - margin - fh, preferredY)),
    w: fw,
    h: fh,
  };
}

/**
 * Resolves overlaps cleanly around a modified/moved/resized anchor zone.
 * Pushes or shrinks unlocked neighbors inside page margins without touching locked zones.
 */
export function resolveCollisionsAroundZone(
  zones: SheetZone[],
  anchorId: string,
  pageW: number,
  pageH: number,
  gap = 10,
  margin = 16
): SheetZone[] {
  const working = zones.map((z) =>
    z.locked ? { ...z } : clampZoneToPage(z, pageW, pageH, margin)
  );
  const map = new Map<string, SheetZone>(working.map((z) => [z.id, z]));
  const anchor = map.get(anchorId);
  if (!anchor) return working;

  const lockedZones = working.filter((z) => z.locked && z.id !== anchorId);

  // If anchor was placed over a locked zone, nudge anchor away first
  if (!anchor.locked) {
    for (const lz of lockedZones) {
      if (zonesOverlap(anchor, lz, gap)) {
        const candidates = buildPushCandidates(anchor, lz, pageW, pageH, gap, margin);
        const best = candidates.find(
          (c) => !lockedZones.some((otherL) => zonesOverlap(c, otherL, gap))
        );
        if (best) {
          map.set(anchorId, best);
        }
      }
    }
  }

  const settled = new Set<string>([anchorId, ...lockedZones.map((l) => l.id)]);
  const queue: string[] = [anchorId];
  let safety = 0;

  while (queue.length > 0 && safety < 80) {
    safety++;
    const currId = queue.shift()!;
    const curr = map.get(currId);
    if (!curr) continue;

    for (const candidateTarget of working) {
      const other = map.get(candidateTarget.id);
      if (!other || other.id === currId || other.locked || settled.has(other.id)) continue;
      if (!zonesOverlap(curr, other, gap)) continue;

      const settledOthers = Array.from(settled)
        .map((id) => map.get(id)!)
        .filter(Boolean);

      const candidates = buildPushCandidates(other, curr, pageW, pageH, gap, margin);
      let chosen: SheetZone | null = null;
      let bestScore = Infinity;

      for (const cand of candidates) {
        if (settledOthers.some((s) => zonesOverlap(cand, s, gap))) continue;
        const shrinkW = Math.max(0, other.w - cand.w);
        const shrinkH = Math.max(0, other.h - cand.h);
        const dist = Math.hypot(cand.x - other.x, cand.y - other.y);
        const score = (shrinkW + shrinkH) * 5 + dist;
        if (score < bestScore) {
          bestScore = score;
          chosen = cand;
        }
      }

      if (chosen) {
        map.set(other.id, chosen);
        settled.add(other.id);
        queue.push(other.id);
      }
    }
  }

  const nextZones = working.map((z) => map.get(z.id) || z);
  if (hasAnyPageOverlap(nextZones, Math.max(4, gap - 2))) {
    return autoFitPageZones(nextZones, pageW, pageH, gap, margin, true, anchorId);
  }
  return nextZones;
}

function buildPushCandidates(
  target: SheetZone,
  blocker: SheetZone,
  pageW: number,
  pageH: number,
  gap: number,
  margin: number
): SheetZone[] {
  const maxRight = pageW - margin;
  const maxBottom = pageH - margin;
  const square = isSquareShape(target.shape);
  const out: SheetZone[] = [];

  const pushClamp = (x: number, y: number, w: number, h: number) => {
    let fw = Math.round(w);
    let fh = Math.round(h);
    if (square) {
      const s = Math.min(fw, fh);
      fw = s;
      fh = s;
    }
    if (fw < MIN_W || fh < MIN_H) return;
    const fx = Math.round(x);
    const fy = Math.round(y);
    if (fx < margin || fy < margin || fx + fw > maxRight || fy + fh > maxBottom) return;
    out.push({ ...target, x: fx, y: fy, w: fw, h: fh });
  };

  // 1. Push down (with optional vertical shrink if near bottom)
  const downY = blocker.y + blocker.h + gap;
  pushClamp(target.x, downY, target.w, target.h);
  if (downY + MIN_H <= maxBottom && downY + target.h > maxBottom) {
    pushClamp(target.x, downY, target.w, maxBottom - downY);
  }

  // 2. Push right (with optional horizontal shrink if near right edge)
  const rightX = blocker.x + blocker.w + gap;
  pushClamp(rightX, target.y, target.w, target.h);
  if (rightX + MIN_W <= maxRight && rightX + target.w > maxRight) {
    pushClamp(rightX, target.y, maxRight - rightX, target.h);
  }

  // 3. Push up (with optional shrink if near top)
  const upY = blocker.y - target.h - gap;
  pushClamp(target.x, upY, target.w, target.h);
  if (blocker.y - gap - MIN_H >= margin && upY < margin) {
    pushClamp(target.x, margin, target.w, blocker.y - gap - margin);
  }

  // 4. Push left (with optional shrink if near left edge)
  const leftX = blocker.x - target.w - gap;
  pushClamp(leftX, target.y, target.w, target.h);
  if (blocker.x - gap - MIN_W >= margin && leftX < margin) {
    pushClamp(margin, target.y, blocker.x - gap - margin, target.h);
  }

  // 5. Fallback: scan free grid slot nearby
  const free = findFreeZoneSlot([blocker], target.w, target.h, target.shape, pageW, pageH, target.x, target.y, margin, gap);
  pushClamp(free.x, free.y, free.w, free.h);

  return out;
}

/**
 * Proportionally scales unlocked zones when switching paper size or orientation,
 * then resolves any resulting overlaps so everything fits cleanly.
 */
export function scaleZonesToCanvas(
  zones: SheetZone[],
  oldW: number,
  oldH: number,
  newW: number,
  newH: number,
  gap = 10,
  margin = 16
): SheetZone[] {
  if (oldW === newW && oldH === newH) {
    return autoFitPageZones(zones, newW, newH, gap, margin, false);
  }
  const rx = newW / Math.max(1, oldW);
  const ry = newH / Math.max(1, oldH);

  const scaled = zones.map((z) => {
    if (z.locked) return z;
    let w = Math.max(MIN_W, Math.round(z.w * rx));
    let h = Math.max(MIN_H, Math.round(z.h * ry));
    if (isSquareShape(z.shape)) {
      const s = Math.max(MIN_W, Math.round(z.w * Math.min(rx, ry)));
      w = s;
      h = s;
    }
    return clampZoneToPage(
      {
        ...z,
        x: Math.round(z.x * rx),
        y: Math.round(z.y * ry),
        w,
        h,
      },
      newW,
      newH,
      margin
    );
  });

  return autoFitPageZones(scaled, newW, newH, gap, margin, false);
}

/**
 * Guarantees a page has zero overlapping zones and fits inside physical sheet margins.
 * If forcePack=false and layout is already clean, preserves exact coordinates untouched.
 */
export function autoFitPageZones(
  zones: SheetZone[],
  pageW: number,
  pageH: number,
  gap = 10,
  margin = 16,
  forcePack = false,
  priorityId?: string
): SheetZone[] {
  if (zones.length === 0) return zones;

  const checkGap = forcePack ? Math.min(gap, 6) : 2;
  const alreadyClean =
    !forcePack &&
    !hasOutOfBoundsZones(zones, pageW, pageH) &&
    !hasAnyPageOverlap(zones, checkGap);

  if (alreadyClean) return zones;

  let working = zones.map((z) =>
    z.locked ? { ...z } : clampZoneToPage(z, pageW, pageH, margin)
  );

  // If zones still overlap after clamping, first try proportional shrink if content bbox exceeds bounds
  const unlocked = working.filter((z) => !z.locked);
  if (unlocked.length > 0 && hasAnyPageOverlap(working, checkGap)) {
    const availW = pageW - margin * 2;
    const availH = pageH - margin * 2;
    const totalArea = unlocked.reduce((acc, z) => acc + z.w * z.h, 0);
    const maxArea = availW * availH * 0.88;
    if (totalArea > maxArea) {
      const factor = Math.max(0.65, Math.sqrt(maxArea / totalArea));
      working = working.map((z) => {
        if (z.locked || z.id === priorityId) return z;
        const w = Math.max(MIN_W, Math.round(z.w * factor));
        const h = isSquareShape(z.shape) ? w : Math.max(MIN_H, Math.round(z.h * factor));
        return clampZoneToPage({ ...z, w, h }, pageW, pageH, margin);
      });
    }
  }

  // Pairwise iterative push/shrink pass preserving relative order
  const orderedIds = [...working]
    .sort((a, b) => {
      if (a.locked && !b.locked) return -1;
      if (!a.locked && b.locked) return 1;
      if (a.id === priorityId) return -1;
      if (b.id === priorityId) return 1;
      const rowDiff = Math.round(a.y / 36) - Math.round(b.y / 36);
      return rowDiff !== 0 ? rowDiff : a.x - b.x;
    })
    .map((z) => z.id);

  const byId = new Map<string, SheetZone>(working.map((z) => [z.id, z]));
  const placed: SheetZone[] = [];

  for (const id of orderedIds) {
    const z = byId.get(id)!;
    if (z.locked || z.id === priorityId) {
      placed.push(z);
      continue;
    }

    let current = { ...z };
    let attempts = 0;
    while (attempts < 12 && placed.some((p) => zonesOverlap(current, p, gap))) {
      attempts++;
      const blocker = placed.find((p) => zonesOverlap(current, p, gap))!;
      const cands = buildPushCandidates(current, blocker, pageW, pageH, gap, margin);
      const valid = cands
        .filter((c) => !placed.some((p) => zonesOverlap(c, p, gap)))
        .sort((a, b) => {
          const sa = (current.w - a.w + (current.h - a.h)) * 5 + Math.hypot(a.x - current.x, a.y - current.y);
          const sb = (current.w - b.w + (current.h - b.h)) * 5 + Math.hypot(b.x - current.x, b.y - current.y);
          return sa - sb;
        });

      if (valid.length > 0) {
        current = valid[0];
        break;
      } else if (cands.length > 0) {
        current = cands[0];
      } else {
        break;
      }
    }

    byId.set(id, current);
    placed.push(current);
  }

  const afterPairwise = working.map((z) => byId.get(z.id)!);
  if (!hasAnyPageOverlap(afterPairwise, Math.max(2, gap - 2)) && !hasOutOfBoundsZones(afterPairwise, pageW, pageH)) {
    return afterPairwise;
  }

  // Guaranteed row-preserving shelf pack fallback if pairwise pushing couldn't fit all blocks
  return shelfPackZones(afterPairwise, pageW, pageH, gap, margin);
}

/**
 * Cleanly arranges all unlocked zones in visual reading order (rows & columns)
 * inside page margins, guaranteeing 0 overlaps and 0 out-of-bounds clipping.
 */
function shelfPackZones(
  zones: SheetZone[],
  pageW: number,
  pageH: number,
  gap: number,
  margin: number
): SheetZone[] {
  const availW = Math.max(200, pageW - margin * 2);
  const availH = Math.max(240, pageH - margin * 2);
  const locked = zones.filter((z) => z.locked);
  const unlocked = zones
    .filter((z) => !z.locked)
    .sort((a, b) => {
      const bandA = Math.round(a.y / 60);
      const bandB = Math.round(b.y / 60);
      return bandA !== bandB ? bandA - bandB : a.x - b.x;
    });

  if (unlocked.length === 0) return zones;

  // Group into rows based on vertical overlap in original layout
  const rows: SheetZone[][] = [];
  for (const z of unlocked) {
    const lastRow = rows[rows.length - 1];
    if (!lastRow) {
      rows.push([z]);
      continue;
    }
    const avgTop = lastRow.reduce((s, r) => s + r.y, 0) / lastRow.length;
    const avgBottom = lastRow.reduce((s, r) => s + r.y + r.h, 0) / lastRow.length;
    const zMid = z.y + z.h / 2;
    const rowSumW = lastRow.reduce((s, r) => s + r.w, 0) + lastRow.length * gap;
    if (z.y < avgBottom - 16 && zMid >= avgTop - 20 && rowSumW + z.w <= availW * 1.18) {
      lastRow.push(z);
    } else {
      rows.push([z]);
    }
  }

  // Normalize each row horizontally to fit availW
  const placedRows: { items: SheetZone[]; rowH: number }[] = [];
  for (const row of rows) {
    const sorted = [...row].sort((a, b) => a.x - b.x);
    const totalGaps = Math.max(0, (sorted.length - 1) * gap);
    const sumW = sorted.reduce((s, z) => s + z.w, 0);
    const scaleX = sumW + totalGaps > availW ? (availW - totalGaps) / Math.max(1, sumW) : 1;

    let cursorX = margin;
    let rowH = 0;
    const items: SheetZone[] = [];

    for (const item of sorted) {
      let w = Math.max(MIN_W, Math.round(item.w * scaleX));
      let h = isSquareShape(item.shape) ? w : Math.max(MIN_H, Math.round(item.h));
      // Avoid overlapping locked zones horizontally if any
      while (
        cursorX + w <= pageW - margin &&
        locked.some((lz) => zonesOverlap({ x: cursorX, y: margin, w, h }, lz, gap))
      ) {
        cursorX += 24;
      }
      if (cursorX + w > pageW - margin) {
        w = Math.max(MIN_W, pageW - margin - cursorX);
        if (isSquareShape(item.shape)) h = w;
      }
      items.push({ ...item, x: cursorX, y: margin, w, h });
      cursorX += w + gap;
      rowH = Math.max(rowH, h);
    }
    placedRows.push({ items, rowH });
  }

  const rawSumH = placedRows.reduce((s, r) => s + r.rowH, 0);
  const rawTotalWithGap = rawSumH + Math.max(0, (placedRows.length - 1) * gap);
  const effectiveGap = rawTotalWithGap > availH ? Math.max(4, Math.min(gap, 6)) : gap;
  const availForRows = Math.max(120, availH - Math.max(0, (placedRows.length - 1) * effectiveGap));
  const minRowH = placedRows.length * MIN_H > availForRows ? Math.max(36, Math.floor(availForRows / Math.max(1, placedRows.length))) : MIN_H;
  const scaleY = rawSumH > availForRows ? availForRows / Math.max(1, rawSumH) : 1;

  let cursorY = margin;
  const resultMap = new Map<string, SheetZone>(locked.map((z) => [z.id, z]));

  for (let rIdx = 0; rIdx < placedRows.length; rIdx++) {
    const row = placedRows[rIdx];
    const remainingRows = placedRows.length - rIdx - 1;
    const maxAllowedForRow = Math.max(
      minRowH,
      pageH - margin - cursorY - remainingRows * (minRowH + effectiveGap)
    );
    const scaledRowH = Math.min(maxAllowedForRow, Math.max(minRowH, Math.floor(row.rowH * scaleY)));

    for (const item of row.items) {
      let w = item.w;
      let h = Math.max(minRowH, Math.min(scaledRowH, Math.floor(item.h * scaleY)));
      if (isSquareShape(item.shape)) {
        const s = Math.max(MIN_W, Math.min(w, h));
        w = s;
        h = s;
      }
      // Shift down if colliding with a locked zone
      let y = cursorY;
      for (const lz of locked) {
        if (zonesOverlap({ x: item.x, y, w, h }, lz, effectiveGap)) {
          y = Math.min(pageH - margin - h, lz.y + lz.h + effectiveGap);
        }
      }
      resultMap.set(item.id, clampZoneToPage({ ...item, y, w, h }, pageW, pageH, margin));
    }
    cursorY += scaledRowH + effectiveGap;
  }

  return zones.map((z) => resultMap.get(z.id) || z);
}

/**
 * Ensures every page in a SheetDocument passes non-overlap & bounds sanitization on load/creation.
 */
export function sanitizeDocumentLayout(
  doc: SheetDocument,
  pageW: number,
  pageH: number
): SheetDocument {
  if (doc.autoFitLayout === false) return doc;
  let changed = false;
  const nextPages: SheetPage[] = doc.pages.map((p) => {
    const fitted = autoFitPageZones(p.zones, pageW, pageH, 10, 16, false);
    if (fitted !== p.zones) changed = true;
    return fitted === p.zones ? p : { ...p, zones: fitted };
  });
  return changed ? { ...doc, pages: nextPages } : doc;
}
