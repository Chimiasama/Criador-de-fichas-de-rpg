import { blockAppearance } from './blockStyle';
import { tableColumnWeights, wrapTableText } from './tableLayout';
import { attributeValues, resolveDerived } from './derivedValue';
import { escapeXml } from './xml';
import { saveFile } from './saveFile';
import { pageArtworkSvg, svgOrientation } from './pageArtwork';
import { PAPER_THEMES } from '../data/presets/themes';
import { PageFrameStyle, SheetDocument, SheetPage, SheetZone } from '../types/sheet';
import { buildCornerOrnamentInnerSvg, buildPageFrameSvgInner } from './ornamentsSvg';
import { getDocumentCanvasGeometry } from './paper';
import { buildSvgZoneClipShape, getShapeSafeInsets, imageFrameHeight } from './shapeGeometry';

function renderCornerOrnamentsSvg(zone: SheetZone): string {
  const orn = zone.style.cornerOrnament;
  if (!orn || orn === 'none') return '';
  if (
    zone.shape === 'circle' ||
    zone.shape === 'doubleCircle' ||
    zone.shape === 'hexagon' ||
    zone.shape === 'octagon' ||
    zone.shape === 'diamond' ||
    zone.shape === 'shield' ||
    zone.shape === 'banner'
  ) {
    return '';
  }

  const c = zone.style.borderColor;
  const corners = [
    { tx: zone.x + 4, ty: zone.y + 4, sx: 1, sy: 1 },
    { tx: zone.x + zone.w - 4, ty: zone.y + 4, sx: -1, sy: 1 },
    { tx: zone.x + 4, ty: zone.y + zone.h - 4, sx: 1, sy: -1 },
    { tx: zone.x + zone.w - 4, ty: zone.y + zone.h - 4, sx: -1, sy: -1 },
  ];

  return corners
    .map(({ tx, ty, sx, sy }) => {
      const tf = `translate(${tx}, ${ty}) scale(${sx}, ${sy})`;
      const inner = buildCornerOrnamentInnerSvg(orn, c);
      return inner ? `<g transform="${tf}">${inner}</g>` : '';
    })
    .join('');
}

function renderRpgIconSvg(iconName: string, cx: number, cy: number, size: number, color: string): string {
  const s = size / 24;
  const tx = cx - size / 2;
  const ty = cy - size / 2;
  const dicePolys: Record<string, { label: string; pts: string }> = {
    D4: { label: 'd4', pts: '12,3 21,19 3,19' },
    D6: { label: 'd6', pts: '4,4 20,4 20,20 4,20' },
    D8: { label: 'd8', pts: '12,2 21,12 12,22 3,12' },
    D10: { label: 'd10', pts: '12,2 21,10 17,20 7,20 3,10' },
    D12: { label: 'd12', pts: '12,2 20,7 22,15 16,21 8,21 2,15 4,7' },
    D20: { label: 'd20', pts: '12,2 20.5,7 20.5,17 12,22 3.5,17 3.5,7' },
  };
  if (dicePolys[iconName]) {
    const d = dicePolys[iconName];
    return `<g transform="translate(${tx},${ty}) scale(${s})">
      <polygon points="${d.pts}" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" stroke-linejoin="round" />
      <text x="12" y="14.5" text-anchor="middle" fill="${escapeXml(color)}" font-family="monospace" font-size="7" font-weight="700">${d.label}</text>
    </g>`;
  }

  let inner = '';
  switch (iconName) {
    case 'Shield':
    case 'HeraldicShield':
      inner = `<path d="M4 4h16v6c0 5.5-3.4 9.6-8 11-4.6-1.4-8-5.5-8-11V4z" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" />`;
      break;
    case 'Sword':
    case 'CrossedSwords':
      inner = `<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M9.5 17.5L21 6V3h-3L6.5 14.5M11 19l-6-6" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" stroke-linecap="round" />`;
      break;
    case 'Droplet':
      inner = `<path d="M12 2.5C12 2.5 5.5 10.2 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.5 12 2.5z" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" />`;
      break;
    case 'Bullet':
      inner = `<path d="M9 20h6v-3H9v3zM9 17V9c0-2.8 1.5-5.5 3-7 1.5 1.5 3 4.2 3 7v8" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" />`;
      break;
    case 'Flame':
      inner = `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" />`;
      break;
    case 'Crown':
      inner = `<path d="M2 18h20v2H2v-2zm0-2L4 6l5 4 3-6 3 6 5-4 2 10H2z" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" stroke-linejoin="round" />`;
      break;
    case 'Heart':
      inner = `<path d="M12 21s-7.5-4.8-9.5-9.5C1 7.8 3.6 4 7.5 4c2.1 0 3.7 1.1 4.5 2.5C12.8 5.1 14.4 4 16.5 4 20.4 4 23 7.8 21.5 11.5 19.5 16.2 12 21 12 21z" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" />`;
      break;
    case 'Star':
      inner = `<polygon points="12,2 15,8.6 22,9.3 16.8,14 18.4,21 12,17.3 5.6,21 7.2,14 2,9.3 9,8.6" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" stroke-linejoin="round" />`;
      break;
    case 'Moon':
      inner = `<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" />`;
      break;
    case 'Sun':
      inner = `<circle cx="12" cy="12" r="4" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" stroke="${escapeXml(color)}" stroke-width="1.6" />`;
      break;
    case 'Skull':
      inner = `<circle cx="12" cy="10" r="7" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" /><rect x="9" y="16" width="6" height="4" fill="none" stroke="${escapeXml(color)}" stroke-width="1.6" /><circle cx="9.5" cy="10" r="1.3" fill="${escapeXml(color)}" /><circle cx="14.5" cy="10" r="1.3" fill="${escapeXml(color)}" />`;
      break;
    default:
      inner = `<circle cx="12" cy="12" r="9" fill="none" stroke="${escapeXml(color)}" stroke-width="1.8" /><polygon points="12,5 15,12 12,19 9,12" fill="none" stroke="${escapeXml(color)}" stroke-width="1.4" />`;
      break;
  }

  return `<g transform="translate(${tx},${ty}) scale(${s})">${inner}</g>`;
}

function renderShapeSvg(zone: SheetZone): string {
  const { x, y, w, h, shape, style } = zone;
  const stroke = style.borderStyle === 'none' ? 'none' : style.borderColor;
  const sw = style.borderStyle === 'none' ? 0 : style.borderWidth;
  const dash = style.borderStyle === 'dashed' ? 'stroke-dasharray="5 4"' : '';

  let shapeSvg = '';
  if (shape === 'circle' || shape === 'doubleCircle') {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const rx = w / 2;
    const ry = h / 2;
    shapeSvg = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${escapeXml(style.bgColor)}" stroke="${escapeXml(stroke)}" stroke-width="${sw}" ${dash} />`;
    if (shape === 'doubleCircle' && sw > 0) {
      shapeSvg += `<ellipse cx="${cx}" cy="${cy}" rx="${Math.max(4, rx - 6)}" ry="${Math.max(4, ry - 6)}" fill="none" stroke="${escapeXml(stroke)}" stroke-width="1" stroke-opacity="0.65" />`;
    }
  } else if (shape === 'hexagon') {
    const pts = `${x + w * 0.25},${y + 2} ${x + w * 0.75},${y + 2} ${x + w - 2},${y + h * 0.5} ${x + w * 0.75},${y + h - 2} ${x + w * 0.25},${y + h - 2} ${x + 2},${y + h * 0.5}`;
    shapeSvg = `<polygon points="${pts}" fill="${escapeXml(style.bgColor)}" stroke="${escapeXml(stroke)}" stroke-width="${sw}" ${dash} />`;
  } else if (shape === 'octagon') {
    const pts = `${x + w * 0.3},${y + 2} ${x + w * 0.7},${y + 2} ${x + w - 2},${y + h * 0.3} ${x + w - 2},${y + h * 0.7} ${x + w * 0.7},${y + h - 2} ${x + w * 0.3},${y + h - 2} ${x + 2},${y + h * 0.7} ${x + 2},${y + h * 0.3}`;
    shapeSvg = `<polygon points="${pts}" fill="${escapeXml(style.bgColor)}" stroke="${escapeXml(stroke)}" stroke-width="${sw}" ${dash} />`;
  } else if (shape === 'diamond') {
    const pts = `${x + w * 0.5},${y + 2} ${x + w - 2},${y + h * 0.5} ${x + w * 0.5},${y + h - 2} ${x + 2},${y + h * 0.5}`;
    shapeSvg = `<polygon points="${pts}" fill="${escapeXml(style.bgColor)}" stroke="${escapeXml(stroke)}" stroke-width="${sw}" ${dash} />`;
  } else if (shape === 'shield') {
    const d = `M ${x + 4},${y + 4} L ${x + w - 4},${y + 4} L ${x + w - 4},${y + h * 0.48} C ${x + w - 4},${y + h * 0.74} ${x + w * 0.72},${y + h * 0.92} ${x + w * 0.5},${y + h - 2} C ${x + w * 0.28},${y + h * 0.92} ${x + 4},${y + h * 0.74} ${x + 4},${y + h * 0.48} Z`;
    shapeSvg = `<path d="${d}" fill="${escapeXml(style.bgColor)}" stroke="${escapeXml(stroke)}" stroke-width="${sw}" ${dash} />`;
  } else if (shape === 'banner') {
    const pts = `${x + 1},${y + 1} ${x + w - 1},${y + 1} ${x + w - 1},${y + h * 0.88} ${x + w * 0.96},${y + h - 1} ${x + w * 0.04},${y + h - 1} ${x + 1},${y + h * 0.88}`;
    shapeSvg = `<polygon points="${pts}" fill="${escapeXml(style.bgColor)}" stroke="${escapeXml(stroke)}" stroke-width="${sw}" ${dash} />`;
  } else {
    const rx = shape === 'arched' ? Math.min(w / 2, 60) : 6;
    shapeSvg = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${escapeXml(style.bgColor)}" stroke="${escapeXml(stroke)}" stroke-width="${sw}" ${dash} />`;
  }

  return shapeSvg + renderCornerOrnamentsSvg(zone);
}

function renderZoneContentSvg(zone: SheetZone, fontFamily: string, blank: boolean, attributes: ReadonlyMap<string, number>): string {
  const insets = getShapeSafeInsets(zone);
  const centerTitle = zone.style.titleAlign === 'center' || insets.headerCenterRecommended;

  let curY = zone.y + insets.top + 12;
  const xStart = zone.x + insets.left;
  const maxW = Math.max(1, zone.w - insets.left - insets.right);
  const appearance = blockAppearance(zone.style);
  const fieldGap = appearance.spacing === 'airy' ? 7 : 3;
  const stroke = escapeXml(zone.style.borderColor);
  const clipId = `clip-${escapeXml(zone.id)}`;
  let lines = '';

  const textLines = (value: string, x: number, y: number, width = maxW, size = 10,
    anchor = 'start', bold = false, family = 'sans-serif') => {
    const wrapped = wrapTableText(value, Math.max(1, Math.floor(width / (size * 0.64))));
    const lineHeight = size + 3;
    wrapped.forEach((line, index) => {
      lines += `<text x="${x}" y="${y + index * lineHeight}" text-anchor="${anchor}" fill="${escapeXml(zone.style.textColor)}" font-family="${family}" font-size="${size}"${bold ? ' font-weight="700"' : ''}>${escapeXml(line)}</text>`;
    });
    return wrapped.length * lineHeight;
  };

  const line = (value: string, size = 10, bold = false, indent = 0) => {
    curY += textLines(value, xStart + indent, curY, maxW - indent, size, 'start', bold);
  };


  if (zone.style.showHeader) {
    const titleX = centerTitle ? zone.x + zone.w / 2 : xStart;
    const anchor = centerTitle ? 'middle' : 'start';
    curY += textLines(zone.title.toUpperCase(), titleX, curY, maxW, 11.5, anchor, true, fontFamily) - 8;
    lines += `<line x1="${xStart}" y1="${curY}" x2="${xStart + maxW}" y2="${curY}" stroke="${escapeXml(zone.style.borderColor)}" stroke-opacity="0.45" stroke-width="1" />`;
    curY += 14;
  }

  for (const w of zone.widgets) {
    const d = w.data;
    if (d.type === 'header') {
      for (const f of d.fields) {
        const val = blank ? '________________' : f.value || '—';
        line(`${f.label}: ${val}`);
      }
    } else if (d.type === 'attributes') {
      const preferredColumns = d.columns ?? (d.items.length >= 6 ? 3 : 2);
      const cols = d.layout !== 'horizontal' || maxW < 294 ? 1 : preferredColumns === 3 && maxW >= 448 ? 3 : 2;
      const colW = maxW / cols;
      let rowHeight = 0;
      d.items.forEach((it, idx) => {
        const col = idx % cols;
        const ax = xStart + col * colW;
        const score = Math.floor((it.value - 10) / 2);
        const rightVal = blank ? '[    ]'
          : d.mode === 'die' ? it.die || 'd6'
          : d.mode === 'scoreMod' ? `${it.value} (${score >= 0 ? '+' : ''}${score})`
          : d.mode === 'percent' ? `${it.value}% (${Math.floor(it.value / 2)}/${Math.floor(it.value / 5)})`
          : String(it.value);
        const valueWidth = Math.min(colW * 0.48, Math.max(30, rightVal.length * 7));
        const end = ax + colW - 5;
        const label = appearance.attributeLabel === 'abbr' && it.abbr ? it.abbr
          : appearance.attributeLabel === 'both' && it.abbr ? `${it.abbr}\n${it.name}`
          : it.name;
        const stack = colW - valueWidth - 12 < Math.max(...label.split('\n').map(value => value.length)) * 6.4;
        const before = lines;
        lines = '';
        const labelHeight = textLines(label, ax + 4, curY, stack ? colW - 9 : colW - valueWidth - 12, 10, 'start', true);
        const valueHeight = textLines(rightVal, end, curY + (stack ? labelHeight : 0), valueWidth, 10, 'end', true, 'monospace');
        const cellHeight = stack ? labelHeight + valueHeight : Math.max(labelHeight, valueHeight);
        const look = appearance.fieldLook;
        const card = look === 'plain' ? '' : `<rect x="${ax}" y="${curY - 10}" width="${colW - 2}" height="${cellHeight + 1}" rx="${look === 'pill' ? 8 : 3}" fill="${look === 'outline' ? 'none' : escapeXml(zone.style.textColor)}" fill-opacity=".08" stroke="${look === 'pill' ? 'none' : stroke}" stroke-opacity=".55" />`;
        lines = before + card + lines;
        rowHeight = Math.max(rowHeight, cellHeight);
        if (col === cols - 1 || idx === d.items.length - 1) {
          curY += rowHeight + fieldGap;
          rowHeight = 0;
        }
      });
    } else if (d.type === 'skills') {
      const cols = d.columns === 2 ? 2 : 1;
      const colW = maxW / cols;
      let rowHeight = 0;
      d.items.forEach((sk, idx) => {
        const col = cols === 2 ? idx % 2 : 0;
        const sx = xStart + col * colW;
        const val = blank
          ? '[  ]'
          : d.mode === 'die'
            ? sk.die || 'd4-2'
            : d.mode === 'ranks'
              ? `${(sk.ranks || 0) + (sk.misc || 0) >= 0 ? '+' : ''}${(sk.ranks || 0) + (sk.misc || 0)}`
              : d.mode === 'percent'
                ? `${sk.base ?? 0}% · ${Math.floor((sk.base ?? 0) / 2)} / ${Math.floor((sk.base ?? 0) / 5)}`
                : `+${sk.ranks || 0}`;
        const valueWidth = Math.min(colW * 0.49, Math.max(29, val.length * 6.5));
        rowHeight = Math.max(rowHeight,
          textLines(sk.name, sx, curY, colW - valueWidth - 8),
          textLines(val, sx + colW - 6, curY, valueWidth, 10, 'end', true, 'monospace'));
        if (col === cols - 1 || idx === d.items.length - 1) {
          curY += rowHeight + 1;
          rowHeight = 0;
        }
      });
    } else if (d.type === 'derived') {
      const cols = d.columns || 2;
      const cellW = maxW / cols;
      let rowHeight = 0;
      d.items.forEach((it, idx) => {
        const col = idx % cols;
        const cx = xStart + col * cellW + cellW / 2;
        let y = curY;
        y += textLines(it.label, cx, y, cellW - 8, 9, 'middle');
        y += textLines(blank ? '____' : resolveDerived(it.value, attributes), cx, y, cellW - 8, 12, 'middle', true);
        if (it.subtitle) y += textLines(it.subtitle, cx, y, cellW - 8, 9, 'middle');
        rowHeight = Math.max(rowHeight, y - curY);
        if (col === cols - 1 || idx === d.items.length - 1) {
          curY += rowHeight + 5;
          rowHeight = 0;
        }
      });
    } else if (d.type === 'tracker') {
      for (const r of d.rows) {
        line(`${r.label} (${blank ? '__' : r.current}/${r.max})`, 10, true);
        curY -= 6;
        for (let i = 0; i < r.max; i++) {
          const bx = xStart + i * 16;
          const active = !blank && i < r.current;
          lines += `<rect x="${bx}" y="${curY}" width="12" height="12" rx="${r.markerShape === 'circle' ? 6 : 2}" fill="${active ? '#B43E2B' : 'none'}" stroke="${escapeXml(zone.style.borderColor)}" stroke-width="1" />`;
        }
        curY += 24;
      }
    } else if (d.type === 'ammo') {
      for (const it of d.items) {
        line(it.name, 10, true);
        curY -= 7;
        for (let i = 0; i < Math.min(it.max, 24); i++) {
          const bx = xStart + i * 14;
          const active = !blank && i < it.current;
          lines += `<rect x="${bx}" y="${curY}" width="10" height="10" rx="1.5" fill="${active ? '#B43E2B' : 'none'}" stroke="${escapeXml(zone.style.borderColor)}" stroke-width="1" />`;
        }
        curY += 20;
      }
    } else if (d.type === 'advances') {
      d.items.forEach((adv, idx) => {
        const active = !blank && adv.done;
        lines += `<rect x="${xStart}" y="${curY - 9}" width="10" height="10" rx="1.5" fill="${active ? '#B43E2B' : 'none'}" stroke="${escapeXml(zone.style.borderColor)}" stroke-width="1" />`;
        line(`${idx + 1}. ${adv.rank}: ${blank ? '____________' : adv.note || '—'}`, 9.5, false, 15);
      });
    } else if (d.type === 'clock') {
      const cx = zone.x + zone.w / 2;
      const cy = curY + 34;
      const r = 34;
      lines += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${escapeXml(zone.style.textColor)}" stroke-width="1.5" />`;
      for (let i = 0; i < d.segments; i++) {
        const a1 = (i * 2 * Math.PI) / d.segments - Math.PI / 2;
        const a2 = ((i + 1) * 2 * Math.PI) / d.segments - Math.PI / 2;
        const x1 = cx + r * Math.cos(a1);
        const y1 = cy + r * Math.sin(a1);
        const x2 = cx + r * Math.cos(a2);
        const y2 = cy + r * Math.sin(a2);
        const fill = !blank && i < d.filled ? d.color : 'none';
        lines += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z" fill="${escapeXml(fill)}" stroke="${escapeXml(zone.style.textColor)}" stroke-width="1" />`;
      }
      curY += 84;
      curY += textLines(d.caption, cx, curY, maxW, 10, 'middle');
    } else if (d.type === 'traits') {
      for (const it of d.items) {
        line(blank ? '________________________' : it.title, 10.5, true);
        if (!blank && it.description) {
          line(it.description, 9.5);
        }
      }
    } else if (d.type === 'powers') {
      for (const pw of d.items) {
        const title = blank ? '____________________' : `${pw.name} (${pw.cost})`;
        line(title, 10, true);
        if (!blank && pw.summary) {
          line(pw.summary, 9.5);
        }
      }
    } else if (d.type === 'table') {
      const weights = tableColumnWeights(d.columns, d.rows);
      const total = weights.reduce((sum, weight) => sum + weight, 0);
      const widths = weights.map(weight => weight / total * maxW);
      const tableTop = curY - 10;
      const renderRow = (cells: string[], header = false) => {
        let x = xStart;
        let lineCount = 1;
        widths.forEach((width, index) => {
          const content = wrapTableText(cells[index] ?? '', Math.max(1, Math.floor((width - 8) / 6)));
          lineCount = Math.max(lineCount, content.length);
          content.forEach((line, lineIndex) => {
            lines += `<text x="${x + 3}" y="${curY + lineIndex * 12}" fill="${escapeXml(zone.style.textColor)}" font-family="monospace" font-size="9.5"${header ? ' font-weight="700"' : ''}>${escapeXml(line)}</text>`;
          });
          x += width;
        });
        curY += lineCount * 12 + fieldGap;
      };
      renderRow(d.columns, true);
      for (const row of d.rows) {
        if (appearance.tableLines !== 'none') lines += `<path d="M${xStart} ${curY - 10}h${maxW}" stroke="${stroke}" stroke-opacity=".5" />`;
        renderRow(d.columns.map((_, index) => blank && !(d.keepFirstColumn && index === 0) ? '___' : row[index] ?? ''));
      }
      const tableHeight = curY - 10 - tableTop;
      if (appearance.tableOutline) lines += `<rect x="${xStart}" y="${tableTop}" width="${maxW}" height="${tableHeight}" fill="none" stroke="${stroke}" />`;
      if (appearance.tableLines === 'grid') {
        let x = xStart;
        for (const width of widths.slice(0, -1)) {
          x += width;
          lines += `<path d="M${x} ${tableTop}v${tableHeight}" stroke="${stroke}" stroke-opacity=".5" />`;
        }
      }
    } else if (d.type === 'divider') {
      lines += `<line x1="${xStart}" y1="${curY}" x2="${xStart + maxW}" y2="${curY}" stroke="${escapeXml(zone.style.borderColor)}" stroke-width="1" />`;
      curY += 14;
    } else if (d.type === 'richtext') {
      const availRows = Math.max(4, Math.floor((zone.y + zone.h - curY - insets.bottom) / 18));
      if (d.lineStyle === 'dotted') {
        for (let r = 0; r < availRows; r++) {
          for (let dx = 4; dx < maxW - 4; dx += 14) {
            lines += `<circle cx="${xStart + dx}" cy="${curY + r * 18 - 4}" r="0.9" fill="${escapeXml(zone.style.borderColor)}" fill-opacity="0.35" />`;
          }
        }
      } else if (blank || d.lineStyle === 'lined') {
        for (let r = 0; r < availRows; r++) {
          lines += `<line x1="${xStart}" y1="${curY + r * 18}" x2="${xStart + maxW}" y2="${curY + r * 18}" stroke="${escapeXml(zone.style.borderColor)}" stroke-opacity="0.3" stroke-width="1" />`;
        }
      }
      if (!blank && d.content) {
        const noteLines = wrapTableText(d.content, Math.max(1, Math.floor(maxW / 6.4)));
        let textY = curY;
        for (const tl of noteLines) {
          lines += `<text x="${xStart}" y="${textY}" fill="${escapeXml(zone.style.textColor)}" font-family="sans-serif" font-size="10">${escapeXml(tl)}</text>`;
          textY += 18;
        }
      }
      curY += availRows * 18;
    } else if ((d.type === 'image' || d.type === 'drawing') && !blank && d.dataUrl) {
      const top = curY - 10;
      const height = d.type === 'image' ? imageFrameHeight(zone) : d.height;
      const href = escapeXml(d.dataUrl);
      if (d.type === 'image') {
        const focusX = (d.posX ?? 50) / 100;
        const focusY = (d.posY ?? 50) / 100;
        const zoom = d.zoom ?? 1;
        const width = maxW * zoom;
        const imageHeight = height * zoom;
        let imageMarkup: string;
        if (d.imageWidth && d.imageHeight) {
          const ratio = d.fit === 'cover'
            ? Math.max(width / d.imageWidth, imageHeight / d.imageHeight)
            : Math.min(width / d.imageWidth, imageHeight / d.imageHeight);
          const scaledWidth = d.imageWidth * ratio;
          const scaledHeight = d.imageHeight * ratio;
          imageMarkup = `<image href="${href}" x="${(maxW - scaledWidth) * focusX}" y="${(height - scaledHeight) * focusY}" width="${scaledWidth}" height="${scaledHeight}" />`;
        } else {
          const alignX = focusX < 1 / 3 ? 'Min' : focusX > 2 / 3 ? 'Max' : 'Mid';
          const alignY = focusY < 1 / 3 ? 'Min' : focusY > 2 / 3 ? 'Max' : 'Mid';
          imageMarkup = `<image href="${href}" x="${(maxW - width) * focusX}" y="${(height - imageHeight) * focusY}" width="${width}" height="${imageHeight}" preserveAspectRatio="x${alignX}Y${alignY} ${d.fit === 'cover' ? 'slice' : 'meet'}" />`;
        }
        lines += `<svg x="${xStart}" y="${top}" width="${maxW}" height="${height}" overflow="hidden"><g transform="${svgOrientation(d, maxW / 2, height / 2)}">${imageMarkup}</g></svg>`;
      } else {
        lines += `<image href="${href}" x="${xStart}" y="${top}" width="${maxW}" height="${height}" preserveAspectRatio="xMidYMid meet" />`;
      }
      curY += height;
    } else if (d.type === 'icon') {
      const cx = zone.x + zone.w / 2;
      const cy = zone.y + zone.h / 2 - 6;
      lines += renderRpgIconSvg(d.iconName, cx, cy, Math.min(d.size || 48, 72), d.color || zone.style.textColor);
      textLines(d.label, cx, cy + Math.min(d.size || 48, 72) / 2 + 16, maxW, 11, 'middle', true);
    }
  }

  return `<defs><clipPath id="${clipId}">${buildSvgZoneClipShape(zone)}</clipPath></defs><g clip-path="url(#${clipId})">${lines}</g>`;
}

export function buildPageSvgString(
  doc: SheetDocument,
  page: SheetPage,
  blank = false,
  inkSaver = false
): string {
  const attributes = attributeValues(doc);
  const geom = getDocumentCanvasGeometry(doc);
  const rawTheme = PAPER_THEMES[doc.paperTheme] || PAPER_THEMES.crisp;
  const theme = inkSaver && rawTheme.isDark ? PAPER_THEMES.ink_minimal : rawTheme;
  const fontFamily =
    doc.fontStyle === 'editorial' || doc.fontStyle === 'gothic'
      ? 'Georgia, serif'
      : doc.fontStyle === 'mono'
        ? 'monospace'
        : 'sans-serif';

  const frame: PageFrameStyle = doc.pageFrame ?? rawTheme.recommendedFrame ?? 'none';
  const frameSvg = buildPageFrameSvgInner(
    frame,
    geom.logicalW,
    geom.logicalH,
    inkSaver ? '#27272A' : theme.defaultZoneBorder,
    inkSaver ? '#7F1D1D' : theme.accent
  );

  const body = [...page.zones]
    .sort((a, b) => a.zIndex - b.zIndex)
    .map((rawZ) => {
      const z: SheetZone =
        inkSaver && rawTheme.isDark
          ? {
              ...rawZ,
              style: {
                ...rawZ.style,
                bgColor: '#FFFFFF',
                borderColor: '#27272A',
                headerBg: '#F4F4F5',
                textColor: '#18181B',
              },
            }
          : rawZ;
      return `${renderShapeSvg(z)}\n${renderZoneContentSvg(z, fontFamily, blank, attributes)}`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${geom.physicalW}" height="${geom.physicalH}" viewBox="0 0 ${geom.logicalW} ${geom.logicalH}">
  <rect x="0" y="0" width="${geom.logicalW}" height="${geom.logicalH}" fill="${theme.pageBg}" />
  ${frameSvg}
  ${pageArtworkSvg(page.artwork ?? [], 'background', geom.logicalW, geom.logicalH, 'background')}
  ${body}
  ${pageArtworkSvg(page.artwork ?? [], 'foreground', geom.logicalW, geom.logicalH, 'foreground')}
</svg>`;
}

export function exportPageAsSvg(
  doc: SheetDocument,
  page: SheetPage,
  blank = false,
  suffix = '',
  inkSaver = false
): void {
  const svg = buildPageSvgString(doc, page, blank, inkSaver);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const safeName = (doc.name || 'ficha').toLowerCase().replace(/[^a-z0-9-_]+/gi, '-');
  saveFile(blob, `${safeName}${suffix}-${blank ? 'em-branco' : 'pagina'}.svg`);
}

export function exportPageAsPng(
  doc: SheetDocument,
  page: SheetPage,
  blank = false,
  suffix = '',
  inkSaver = false
): void {
  const geom = getDocumentCanvasGeometry(doc);
  const svg = buildPageSvgString(doc, page, blank, inkSaver);
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const scale = 2; // 2x crisp high-DPI PNG
    const canvas = document.createElement('canvas');
    canvas.width = geom.physicalW * scale;
    canvas.height = geom.physicalH * scale;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const safeName = (doc.name || 'ficha').toLowerCase().replace(/[^a-z0-9-_]+/gi, '-');
      canvas.toBlob(blob => {
        if (blob) saveFile(blob, `${safeName}${suffix}-${blank ? 'em-branco' : 'pagina'}.png`);
        else window.alert('Não foi possível gerar a imagem PNG.');
      });
    }
    URL.revokeObjectURL(url);
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    window.alert('Não foi possível gerar a imagem PNG.');
  };
  img.src = url;
}

export function exportAllPagesAsPng(doc: SheetDocument, blank = false, inkSaver = false): void {
  doc.pages.forEach((p, idx) => {
    setTimeout(() => {
      exportPageAsPng(doc, p, blank, `-p${idx + 1}`, inkSaver);
    }, idx * 240);
  });
}

export function exportAllPagesAsSvg(doc: SheetDocument, blank = false, inkSaver = false): void {
  doc.pages.forEach((p, idx) => {
    setTimeout(() => {
      exportPageAsSvg(doc, p, blank, `-p${idx + 1}`, inkSaver);
    }, idx * 180);
  });
}
