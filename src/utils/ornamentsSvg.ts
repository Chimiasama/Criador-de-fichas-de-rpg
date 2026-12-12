import { escapeXml } from './xml';
import { CornerOrnament, PageFrameStyle } from '../types/sheet';

export const PAGE_FRAME_LABELS: { id: PageFrameStyle; label: string; desc: string }[] = [
  { id: 'none', label: 'Sem Moldura Externa', desc: 'Folha limpa tradicional' },
  { id: 'classic', label: 'Clássica Editorial', desc: 'Filete duplo e cantos floreados' },
  { id: 'gothic_gate', label: 'Portão de Ferro Gótico', desc: 'Grades antigas e lanças ogivais' },
  { id: 'blood_horror', label: 'Sanguinolência (Terror)', desc: 'Bordas ranhuradas e gotas carmesim' },
  { id: 'eldritch_cthulhu', label: 'Sombrio & Inominável', desc: 'Sigilos arcanos e tentáculos nos cantos' },
  { id: 'art_deco', label: 'Art Déco (Anos 1920)', desc: 'Geometria investigativa clássica' },
  { id: 'cyber_hud', label: 'Circuito / HUD Tático', desc: 'Chanfros 45° e retículas técnicas' },
];

export const CORNER_ORNAMENT_LABELS: { value: CornerOrnament; label: string }[] = [
  { value: 'none', label: 'Nenhuma' },
  { value: 'classic', label: 'Clássica (Grimório)' },
  { value: 'dossier', label: 'Dossiê (Cantos Retos)' },
  { value: 'tech', label: 'Tech (Chanfro Futurista)' },
  { value: 'gothic', label: 'Portão Gótico (Ferro)' },
  { value: 'blood', label: 'Sanguinolência (Terror)' },
  { value: 'eldritch', label: 'Inominável (Cthulhu)' },
  { value: 'deco', label: 'Art Déco (1920)' },
];

/**
 * Shared SVG inner elements for a 20x20 corner ornament (top-left orientation).
 */
export function buildCornerOrnamentInnerSvg(ornament: CornerOrnament, color: string): string {
  switch (ornament) {
    case 'classic':
      return `<path d="M1 14 V3 Q1 1 3 1 H14" fill="none" stroke="${escapeXml(color)}" stroke-width="1.5" /><circle cx="4.5" cy="4.5" r="1.4" fill="${escapeXml(color)}" />`;
    case 'dossier':
      return `<path d="M1 12 V1 H12" fill="none" stroke="${escapeXml(color)}" stroke-width="2" />`;
    case 'tech':
      return `<path d="M1 12 V5 L5 1 H12" fill="none" stroke="${escapeXml(color)}" stroke-width="1.5" /><path d="M1 16 V14 M14 1 H16" fill="none" stroke="${escapeXml(color)}" stroke-width="1.4" />`;
    case 'gothic':
      // Wrought-iron lancet + fleur spike
      return `<path d="M1.5 17 V4.5 L4.5 1.5 H17" fill="none" stroke="${escapeXml(color)}" stroke-width="1.5" />
        <path d="M4.5 13 V5.5 Q4.5 4.5 5.5 4.5 H13" fill="none" stroke="${escapeXml(color)}" stroke-width="1.1" opacity="0.8" />
        <polygon points="1.5,1.5 6.5,2.5 2.5,6.5" fill="${escapeXml(color)}" />
        <circle cx="7.5" cy="7.5" r="1.1" fill="${escapeXml(color)}" />`;
    case 'blood':
      // Jagged horror corner + subtle drip droplets
      return `<path d="M1 14 V2 H14" fill="none" stroke="${escapeXml(color)}" stroke-width="1.7" />
        <path d="M4 2 V8.5 C4 9.7 5.6 9.7 5.6 8.5 V2 Z" fill="${escapeXml(color)}" opacity="0.88" />
        <path d="M8.5 2 V5.8 C8.5 6.8 9.8 6.8 9.8 5.8 V2 Z" fill="${escapeXml(color)}" opacity="0.72" />
        <circle cx="2.5" cy="17" r="1.2" fill="${escapeXml(color)}" opacity="0.7" />`;
    case 'eldritch':
      // Non-Euclidean arc + stylized tendril curl
      return `<path d="M1 15 Q3 3 15 1" fill="none" stroke="${escapeXml(color)}" stroke-width="1.4" />
        <path d="M2 10 C4 6 6 9 9 6 C10.5 4.5 13 3.5 16 2" fill="none" stroke="${escapeXml(color)}" stroke-width="1.2" opacity="0.85" />
        <circle cx="5" cy="5" r="2.2" fill="none" stroke="${escapeXml(color)}" stroke-width="1.1" />
        <circle cx="5" cy="5" r="0.8" fill="${escapeXml(color)}" />`;
    case 'deco':
      // 1920s Art Deco stepped corner
      return `<path d="M1 16 V1 H16 M4 12 V4 H12 M7 9 V7 H9" fill="none" stroke="${escapeXml(color)}" stroke-width="1.4" />`;
    default:
      return '';
  }
}

/**
 * Full-page ornamental frame vector SVG markup sized for (width x height) logical page.
 */
export function buildPageFrameSvgInner(
  frame: PageFrameStyle,
  width: number,
  height: number,
  borderColor: string,
  accentColor: string
): string {
  if (!frame || frame === 'none') return '';
  const m = 8;
  const w = width;
  const h = height;

  switch (frame) {
    case 'classic': {
      return `
        <rect x="${m}" y="${m}" width="${w - m * 2}" height="${h - m * 2}" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="1.5" stroke-opacity="0.7" />
        <rect x="${m + 4}" y="${m + 4}" width="${w - (m + 4) * 2}" height="${h - (m + 4) * 2}" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="0.8" stroke-opacity="0.45" />
        <polygon points="${w / 2},${m - 2} ${w / 2 + 8},${m + 4} ${w / 2},${m + 10} ${w / 2 - 8},${m + 4}" fill="${escapeXml(accentColor)}" fill-opacity="0.8" />
        <polygon points="${w / 2},${h - m + 2} ${w / 2 + 8},${h - m - 4} ${w / 2},${h - m - 10} ${w / 2 - 8},${h - m - 4}" fill="${escapeXml(accentColor)}" fill-opacity="0.8" />
      `;
    }

    case 'gothic_gate': {
      // Old wrought-iron gate perimeter with corner lancet finials and vertical spear tips along top/bottom
      const spearCount = Math.max(6, Math.floor((w - 140) / 56));
      const startX = 76;
      const stepX = (w - 152) / Math.max(1, spearCount - 1);
      let spears = '';
      for (let i = 0; i < spearCount; i++) {
        const sx = startX + i * stepX;
        spears += `<path d="M ${sx - 3},${m + 7} L ${sx},${m - 1} L ${sx + 3},${m + 7} Z" fill="${escapeXml(borderColor)}" fill-opacity="0.78" />`;
        spears += `<path d="M ${sx - 3},${h - m - 7} L ${sx},${h - m + 1} L ${sx + 3},${h - m - 7} Z" fill="${escapeXml(borderColor)}" fill-opacity="0.78" />`;
      }
      const corners = [
        `translate(${m},${m})`,
        `translate(${w - m},${m}) scale(-1,1)`,
        `translate(${m},${h - m}) scale(1,-1)`,
        `translate(${w - m},${h - m}) scale(-1,-1)`,
      ];
      const gateCorners = corners
        .map(
          (tf) => `<g transform="${tf}">
            <path d="M0 44 V10 Q0 0 10 0 H44" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="2" />
            <path d="M8 34 V14 Q8 8 14 8 H34" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="1.2" opacity="0.75" />
            <path d="M0 24 Q14 24 24 0" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="1.2" opacity="0.65" />
            <circle cx="11" cy="11" r="2.2" fill="${escapeXml(accentColor)}" opacity="0.85" />
          </g>`
        )
        .join('');
      return `
        <rect x="${m + 2}" y="${m + 5}" width="${w - (m + 2) * 2}" height="${h - (m + 5) * 2}" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="1.6" stroke-opacity="0.75" />
        <rect x="${m + 7}" y="${m + 9}" width="${w - (m + 7) * 2}" height="${h - (m + 9) * 2}" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="0.9" stroke-opacity="0.45" />
        ${spears}
        ${gateCorners}
      `;
    }

    case 'blood_horror': {
      // Scratched border + subtle crimson drips/splotches around the edge (clean ink-friendly vectors)
      const c = accentColor || '#991B1B';
      return `
        <rect x="${m + 2}" y="${m + 2}" width="${w - (m + 2) * 2}" height="${h - (m + 2) * 2}" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="1.4" stroke-opacity="0.75" />
        <path d="M ${m + 18},${m + 2} V ${m + 16} C ${m + 18},${m + 20} ${m + 22},${m + 20} ${m + 22},${m + 16} V ${m + 2} Z" fill="${c}" fill-opacity="0.85" />
        <path d="M ${m + 34},${m + 2} V ${m + 10} C ${m + 34},${m + 13} ${m + 37},${m + 13} ${m + 37},${m + 10} V ${m + 2} Z" fill="${c}" fill-opacity="0.68" />
        <path d="M ${w - m - 28},${m + 2} V ${m + 19} C ${w - m - 28},${m + 23} ${w - m - 23},${m + 23} ${w - m - 23},${m + 19} V ${m + 2} Z" fill="${c}" fill-opacity="0.85" />
        <path d="M ${w - m - 42},${m + 2} V ${m + 11} C ${w - m - 42},${m + 14} ${w - m - 39},${m + 14} ${w - m - 39},${m + 11} V ${m + 2} Z" fill="${c}" fill-opacity="0.62" />
        <circle cx="${m + 14}" cy="${m + 26}" r="2.2" fill="${c}" fill-opacity="0.72" />
        <circle cx="${w - m - 14}" cy="${m + 28}" r="1.8" fill="${c}" fill-opacity="0.68" />
        <path d="M ${m + 24},${h - m - 2} L ${m + 34},${h - m - 14} L ${m + 30},${h - m - 2} Z" fill="${c}" fill-opacity="0.55" />
        <path d="M ${w - m - 38},${h - m - 2} L ${w - m - 20},${h - m - 12} L ${w - m - 25},${h - m - 2} Z" fill="${c}" fill-opacity="0.55" />
        <circle cx="${w - m - 16}" cy="${h - m - 18}" r="2.4" fill="${c}" fill-opacity="0.75" />
        <circle cx="${m + 18}" cy="${h - m - 20}" r="1.6" fill="${c}" fill-opacity="0.65" />
      `;
    }

    case 'eldritch_cthulhu': {
      // Arcane occult border with corner tentacle tendrils & sigil rings
      const corners = [
        `translate(${m + 2},${m + 2})`,
        `translate(${w - m - 2},${m + 2}) scale(-1,1)`,
        `translate(${m + 2},${h - m - 2}) scale(1,-1)`,
        `translate(${w - m - 2},${h - m - 2}) scale(-1,-1)`,
      ];
      const eldritchCorners = corners
        .map(
          (tf) => `<g transform="${tf}">
            <path d="M0 36 C4 20 12 22 14 14 C16 6 26 8 36 0" fill="none" stroke="${escapeXml(accentColor)}" stroke-width="1.6" opacity="0.82" />
            <path d="M0 24 C8 14 12 16 24 0" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="1.1" opacity="0.75" />
            <circle cx="9" cy="9" r="5" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="1.1" opacity="0.75" />
            <polygon points="9,4.5 13,11.5 5,11.5" fill="none" stroke="${escapeXml(accentColor)}" stroke-width="1" opacity="0.85" />
          </g>`
        )
        .join('');
      return `
        <rect x="${m + 3}" y="${m + 3}" width="${w - (m + 3) * 2}" height="${h - (m + 3) * 2}" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="1.3" stroke-dasharray="10 3 2 3" stroke-opacity="0.75" />
        <circle cx="${w / 2}" cy="${m + 6}" r="4.5" fill="none" stroke="${escapeXml(accentColor)}" stroke-width="1.2" opacity="0.8" />
        <circle cx="${w / 2}" cy="${m + 6}" r="1.6" fill="${escapeXml(accentColor)}" opacity="0.85" />
        ${eldritchCorners}
      `;
    }

    case 'art_deco': {
      const corners = [
        `translate(${m + 2},${m + 2})`,
        `translate(${w - m - 2},${m + 2}) scale(-1,1)`,
        `translate(${m + 2},${h - m - 2}) scale(1,-1)`,
        `translate(${w - m - 2},${h - m - 2}) scale(-1,-1)`,
      ];
      const decoCorners = corners
        .map(
          (tf) => `<g transform="${tf}">
            <path d="M0 28 V0 H28 M5 20 V5 H20 M10 14 V10 H14" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="1.5" />
          </g>`
        )
        .join('');
      return `
        <rect x="${m + 5}" y="${m + 5}" width="${w - (m + 5) * 2}" height="${h - (m + 5) * 2}" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="1.2" stroke-opacity="0.65" />
        ${decoCorners}
      `;
    }

    case 'cyber_hud': {
      const cut = 18;
      const x1 = m + 3;
      const y1 = m + 3;
      const x2 = w - m - 3;
      const y2 = h - m - 3;
      const pts = `${x1 + cut},${y1} ${x2 - cut},${y1} ${x2},${y1 + cut} ${x2},${y2 - cut} ${x2 - cut},${y2} ${x1 + cut},${y2} ${x1},${y2 - cut} ${x1},${y1 + cut}`;
      return `
        <polygon points="${pts}" fill="none" stroke="${escapeXml(borderColor)}" stroke-width="1.5" stroke-opacity="0.8" />
        <line x1="${w * 0.35}" y1="${y1}" x2="${w * 0.65}" y2="${y1}" stroke="${escapeXml(accentColor)}" stroke-width="2.4" />
        <line x1="${w * 0.35}" y1="${y2}" x2="${w * 0.65}" y2="${y2}" stroke="${escapeXml(accentColor)}" stroke-width="2.4" />
        <path d="M ${x1 + 6},${h / 2 - 20} V ${h / 2 + 20} M ${x2 - 6},${h / 2 - 20} V ${h / 2 + 20}" stroke="${escapeXml(accentColor)}" stroke-width="1.5" opacity="0.7" />
      `;
    }

    default:
      return '';
  }
}
