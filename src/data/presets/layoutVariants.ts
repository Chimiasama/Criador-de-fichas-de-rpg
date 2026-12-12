import {
  LayoutVariantId,
  RPGSystemId,
  SheetDocument,
  SheetPage,
  SheetZone,
  WidgetData,
} from '../../types/sheet';
import { autoFitPageZones, clampZoneToPage, scaleZonesToCanvas } from '../../utils/layoutAutoFit';
import { getDocumentCanvasGeometry } from '../../utils/paper';

export interface LayoutVariantInfo {
  id: LayoutVariantId;
  name: string;
  subtitle: string;
  description: string;
}

export const SYSTEM_LAYOUT_VARIANTS: LayoutVariantInfo[] = [
  {
    id: 'classic_official',
    name: '1. Padrão Oficial do Sistema',
    subtitle: 'Estrutura clássica nativa',
    description:
      'Disposição tradicional inspirada na ficha impressa oficial de cada sistema (ex.: SWADE, D&D, CoC, Vampiro).',
  },
  {
    id: 'horizontal_top',
    name: '2. Atributos no Topo (Horizontal)',
    subtitle: 'Faixa larga estilo V5 / Digital',
    description:
      'Atributos em grade horizontal logo abaixo do cabeçalho, liberando 2 colunas amplas abaixo para perícias, combate e poderes.',
  },
  {
    id: 'left_stack',
    name: '3. Coluna Esquerda Clássica',
    subtitle: 'Atributos + Perícias à esquerda',
    description:
      'Estilo V20 / D&D 3.5: atributos verticais e perícias empilhados na coluna esquerda, combate e poderes à direita.',
  },
  {
    id: 'combat_first',
    name: '4. Combate & Ação à Esquerda',
    subtitle: 'Alternativo Tático / Mesa',
    description:
      'Coloca PV, Ferimentos, Defesas, Armas e Poderes em destaque na esquerda para consulta imediata e atributos à direita.',
  },
  {
    id: 'three_columns_medallions',
    name: '5. Três Colunas + Medalhões',
    subtitle: 'Painel modular equilibrado',
    description:
      'Distribui atributos, perícias e combate em 3 colunas simétricas com retrato, selo e relógios circulares na base.',
  },
];

type ZoneRole =
  | 'header'
  | 'portrait'
  | 'attributes'
  | 'vitals'
  | 'skills'
  | 'combat_gear'
  | 'traits_powers'
  | 'medallion'
  | 'notes';

function classifyZoneRole(z: SheetZone): ZoneRole {
  const types = new Set(z.widgets.map((w) => w.data.type));
  const title = z.title.toLowerCase();

  if (types.has('header')) return 'header';
  if (types.has('attributes')) return 'attributes';
  if (types.has('skills')) return 'skills';
  if (types.has('clock') || types.has('icon') || types.has('drawing')) {
    if (z.shape === 'circle' || z.shape === 'doubleCircle' || z.shape === 'hexagon') {
      return 'medallion';
    }
  }
  if (types.has('image')) return 'portrait';
  if (
    z.shape === 'circle' ||
    z.shape === 'doubleCircle' ||
    z.shape === 'arched' ||
    z.shape === 'shield'
  ) {
    if (title.includes('retrato') || title.includes('foto') || title.includes('selo') || title.includes('brasão')) {
      return 'portrait';
    }
    if (types.size === 0) return 'medallion';
  }
  if (types.has('derived') || types.has('tracker')) return 'vitals';
  if (types.has('table') || types.has('ammo')) return 'combat_gear';
  if (types.has('powers') || types.has('traits') || types.has('advances')) return 'traits_powers';
  return 'notes';
}

function updateZoneWidgetsForWidth(
  zone: SheetZone,
  targetW: number,
  preferAttrHorizontal: boolean
): SheetZone {
  const nextWidgets = zone.widgets.map((w) => {
    const d: WidgetData = w.data;
    if (d.type === 'attributes') {
      const nextLayout: 'vertical' | 'horizontal' =
        preferAttrHorizontal && targetW >= 320 ? 'horizontal' : 'vertical';
      const cols: 2 | 3 = targetW >= 480 && d.items.length >= 6 ? 3 : d.items.length >= 6 ? 3 : 2;
      return {
        ...w,
        data: {
          ...d,
          layout: nextLayout,
          columns: nextLayout === 'horizontal' ? cols : undefined,
        },
      };
    }
    if (d.type === 'skills') {
      return {
        ...w,
        data: {
          ...d,
          columns: (targetW >= 340 && d.items.length >= 8 ? 2 : 1) as 1 | 2,
        },
      };
    }
    if (d.type === 'derived') {
      const cols = targetW >= 420 ? Math.min(4, Math.max(2, d.items.length)) : targetW >= 240 ? 2 : 1;
      return {
        ...w,
        data: {
          ...d,
          columns: cols as 1 | 2 | 3 | 4,
        },
      };
    }
    return w;
  });

  return { ...zone, widgets: nextWidgets };
}

function distributeInRects(
  items: SheetZone[],
  rect: { x: number; y: number; w: number; h: number },
  gap: number,
  preferAttrHoriz: boolean
): SheetZone[] {
  if (items.length === 0) return [];
  const totalGap = (items.length - 1) * gap;
  const availH = Math.max(items.length * 64, rect.h - totalGap);
  const rawWeights = items.map((z) => Math.max(72, z.h));
  const weightSum = rawWeights.reduce((a, b) => a + b, 0);

  let cy = rect.y;
  return items.map((z, idx) => {
    const isLast = idx === items.length - 1;
    const h = isLast
      ? Math.max(64, Math.round(rect.y + rect.h - cy))
      : Math.max(64, Math.round((rawWeights[idx] / weightSum) * availH));
    const isSquare = z.shape === 'circle' || z.shape === 'doubleCircle' || z.shape === 'square';
    const finalW = isSquare ? Math.min(rect.w, h) : rect.w;
    const finalH = isSquare ? finalW : h;
    const finalX = isSquare ? rect.x + Math.round((rect.w - finalW) / 2) : rect.x;
    const updated = updateZoneWidgetsForWidth(
      {
        ...z,
        x: finalX,
        y: cy,
        w: finalW,
        h: finalH,
      },
      finalW,
      preferAttrHoriz
    );
    cy += finalH + gap;
    return updated;
  });
}

/**
 * Rearranges a page's existing zones into any of the 5 RPG layout topologies
 * while keeping 100% of user content (names, values, portraits, notes, drawings).
 */
export function arrangeZonesByVariant(
  zones: SheetZone[],
  variant: LayoutVariantId,
  pageW: number,
  pageH: number,
  canonicalZones?: SheetZone[]
): SheetZone[] {
  if (zones.length === 0) return zones;

  // Variant 1: Restore canonical preset layout if available, preserving edited widget data & styles
  if (variant === 'classic_official' && canonicalZones && canonicalZones.length > 0) {
    const usedCanon = new Set<number>();
    const mapped = zones.map((z) => {
      const idx = canonicalZones.findIndex(
        (cz, ci) =>
          !usedCanon.has(ci) &&
          (cz.title === z.title || classifyZoneRole(cz) === classifyZoneRole(z))
      );
      if (idx === -1) return z;
      usedCanon.add(idx);
      const target = canonicalZones[idx];
      const targetWantsHoriz = target.widgets.some(
        (tw) => tw.data.type === 'attributes' && tw.data.layout === 'horizontal'
      );
      const next = updateZoneWidgetsForWidth(
        {
          ...z,
          shape: target.shape,
          x: target.x,
          y: target.y,
          w: target.w,
          h: target.h,
          zIndex: target.zIndex,
        },
        target.w,
        targetWantsHoriz
      );
      return next;
    });
    return autoFitPageZones(mapped, pageW, pageH, 10, 16, false);
  }

  const margin = Math.max(14, Math.round(pageW * 0.025));
  const gap = Math.max(10, Math.round(pageW * 0.016));
  const usableW = pageW - margin * 2;
  const usableH = pageH - margin * 2;

  const unlocked = zones.filter((z) => !z.locked);
  const locked = zones.filter((z) => z.locked);
  if (unlocked.length === 0) return zones;

  // Separate top header, portrait, bottom medallions, and main body blocks
  const headers: SheetZone[] = [];
  const portraits: SheetZone[] = [];
  const medallions: SheetZone[] = [];
  const attributes: SheetZone[] = [];
  const vitals: SheetZone[] = [];
  const skills: SheetZone[] = [];
  const combatGear: SheetZone[] = [];
  const traitsPowers: SheetZone[] = [];
  const notes: SheetZone[] = [];

  for (const z of unlocked) {
    const role = classifyZoneRole(z);
    if (role === 'header') headers.push(z);
    else if (role === 'portrait' && portraits.length === 0) portraits.push(z);
    else if (role === 'medallion') medallions.push(z);
    else if (role === 'attributes') attributes.push(z);
    else if (role === 'vitals') vitals.push(z);
    else if (role === 'skills') skills.push(z);
    else if (role === 'combat_gear') combatGear.push(z);
    else if (role === 'traits_powers') traitsPowers.push(z);
    else notes.push(z);
  }

  const result: SheetZone[] = [...locked];
  let topY = margin;

  // Row 1: Header Banner + Portrait/Seal
  if (headers.length > 0 || portraits.length > 0) {
    const headerH = Math.min(144, Math.max(126, Math.round(usableH * 0.125)));
    const portSide = portraits.length > 0 ? Math.min(156, Math.max(114, headerH + 14)) : 0;
    if (headers.length > 0) {
      const hw = portraits.length > 0 ? usableW - portSide - gap : usableW;
      const hx = variant === 'combat_first' && portraits.length > 0 ? margin + portSide + gap : margin;
      headers.forEach((hz, hi) => {
        const yOff = hi * (headerH + gap);
        result.push(
          updateZoneWidgetsForWidth(
            { ...hz, x: hx, y: topY + yOff, w: hw, h: headerH },
            hw,
            false
          )
        );
      });
    }
    if (portraits.length > 0) {
      const px = variant === 'combat_first' ? margin : pageW - margin - portSide;
      const pz = portraits[0];
      result.push(
        updateZoneWidgetsForWidth(
          { ...pz, x: px, y: topY, w: portSide, h: portSide },
          portSide,
          false
        )
      );
    }
    topY += Math.max(headers.length * (headerH + gap), portSide + gap);
  }

  // Reserve bottom medallion strip if medallions exist (for variants that group circles at bottom)
  const keepMedallionsAtBottom =
    medallions.length > 0 &&
    (variant === 'three_columns_medallions' ||
      variant === 'classic_official' ||
      variant === 'horizontal_top');

  const bottomMedallionH = keepMedallionsAtBottom
    ? Math.min(186, Math.max(120, Math.round(usableH * 0.165)))
    : 0;
  const bodyBottom = pageH - margin - (bottomMedallionH > 0 ? bottomMedallionH + gap : 0);
  const bodyH = Math.max(240, bodyBottom - topY);

  if (!keepMedallionsAtBottom && medallions.length > 0) {
    notes.push(...medallions);
  }

  // Layout strategies for main body
  if (variant === 'horizontal_top') {
    // Attributes horizontal band across top (with optional vitals beside it if narrow, or stacked)
    let innerTopY = topY;
    if (attributes.length > 0) {
      const attrH = Math.min(148, Math.max(108, Math.round(bodyH * 0.22)));
      const hasSideVitals = vitals.length > 0 && usableW >= 680 && attributes[0].widgets[0]?.data.type === 'attributes';
      if (hasSideVitals) {
        const attrW = Math.round(usableW * 0.56);
        const vitW = usableW - attrW - gap;
        result.push(
          ...distributeInRects(attributes, { x: margin, y: innerTopY, w: attrW, h: attrH }, gap, true)
        );
        result.push(
          ...distributeInRects([vitals[0]], { x: margin + attrW + gap, y: innerTopY, w: vitW, h: attrH }, gap, false)
        );
        vitals.shift();
      } else {
        result.push(
          ...distributeInRects(attributes, { x: margin, y: innerTopY, w: usableW, h: attrH }, gap, true)
        );
      }
      innerTopY += attrH + gap;
    }

    const remH = Math.max(160, bodyBottom - innerTopY);
    const colW = Math.floor((usableW - gap) / 2);
    const leftItems = [...skills, ...notes];
    const rightItems = [...vitals, ...combatGear, ...traitsPowers];
    if (leftItems.length === 0 && rightItems.length > 1) {
      leftItems.push(rightItems.pop()!);
    }
    if (rightItems.length === 0 && leftItems.length > 1) {
      rightItems.push(leftItems.pop()!);
    }
    result.push(...distributeInRects(leftItems, { x: margin, y: innerTopY, w: colW, h: remH }, gap, false));
    result.push(
      ...distributeInRects(rightItems, { x: margin + colW + gap, y: innerTopY, w: usableW - colW - gap, h: remH }, gap, false)
    );
  } else if (variant === 'combat_first') {
    // Combat, Vitals, Weapons & Powers prominently on the LEFT; Attributes & Skills on RIGHT
    const leftW = Math.round(usableW * 0.54);
    const rightW = usableW - leftW - gap;
    const leftItems = [...vitals, ...combatGear, ...traitsPowers];
    const rightItems = [...attributes, ...skills, ...notes];
    if (leftItems.length === 0 && rightItems.length > 1) {
      leftItems.push(rightItems.pop()!);
    }
    if (rightItems.length === 0 && leftItems.length > 1) {
      rightItems.push(leftItems.pop()!);
    }
    result.push(...distributeInRects(leftItems, { x: margin, y: topY, w: leftW, h: bodyH }, gap, false));
    result.push(
      ...distributeInRects(rightItems, { x: margin + leftW + gap, y: topY, w: rightW, h: bodyH }, gap, false)
    );
  } else if (variant === 'three_columns_medallions') {
    // 3 balanced columns across page
    const colW = Math.floor((usableW - gap * 2) / 3);
    const col1 = [...attributes, ...traitsPowers];
    const col2 = [...skills];
    const col3 = [...vitals, ...combatGear, ...notes];

    // Balance empty columns if a system lacks skills or traits
    const cols = [col1, col2, col3];
    for (let i = 0; i < 3; i++) {
      if (cols[i].length === 0) {
        const donor = cols.find((c) => c.length > 1);
        if (donor) cols[i].push(donor.pop()!);
      }
    }

    cols.forEach((items, ci) => {
      const cx = margin + ci * (colW + gap);
      const cw = ci === 2 ? usableW - (colW + gap) * 2 : colW;
      result.push(...distributeInRects(items, { x: cx, y: topY, w: cw, h: bodyH }, gap, false));
    });
  } else {
    // 'left_stack' or fallback 'classic_official': Attributes + Skills left, Vitals/Combat/Powers right
    const leftW = Math.round(usableW * 0.36);
    const rightW = usableW - leftW - gap;
    const leftItems = [...attributes, ...skills];
    const rightItems = [...vitals, ...traitsPowers, ...combatGear, ...notes];
    if (leftItems.length === 0 && rightItems.length > 1) {
      leftItems.push(rightItems.pop()!);
    }
    if (rightItems.length === 0 && leftItems.length > 1) {
      rightItems.push(leftItems.pop()!);
    }
    result.push(...distributeInRects(leftItems, { x: margin, y: topY, w: leftW, h: bodyH }, gap, false));
    result.push(
      ...distributeInRects(rightItems, { x: margin + leftW + gap, y: topY, w: rightW, h: bodyH }, gap, false)
    );
  }

  // Place bottom medallions evenly in a row
  if (keepMedallionsAtBottom && medallions.length > 0) {
    const count = medallions.length;
    const slotW = Math.floor((usableW - gap * (count - 1)) / count);
    const side = Math.min(bottomMedallionH, slotW, 200);
    const totalRowW = count * side + (count - 1) * Math.max(gap, 18);
    const startX = Math.max(margin, Math.round((pageW - totalRowW) / 2));
    const spacing = count > 1 ? Math.floor((totalRowW - side) / (count - 1)) : 0;
    const medY = bodyBottom + gap;

    medallions.forEach((mz, mi) => {
      const mx = count === 1 ? Math.round((pageW - side) / 2) : startX + mi * spacing;
      result.push(
        clampZoneToPage(
          { ...mz, x: mx, y: medY, w: side, h: side },
          pageW,
          pageH,
          margin
        )
      );
    });
  }

  return autoFitPageZones(result, pageW, pageH, 10, 14, false);
}

/**
 * Applies a chosen LayoutVariantId to a freshly created preset document (or active page),
 * ensuring clean adaptation to the current paper geometry.
 */
export function applyLayoutVariantToPage(
  page: SheetPage,
  variant: LayoutVariantId,
  pageW: number,
  pageH: number,
  canonicalBaseDoc?: SheetDocument
): SheetPage {
  let canonicalZones: SheetZone[] | undefined;
  if (variant === 'classic_official' && canonicalBaseDoc?.pages[0]) {
    const baseGeom = getDocumentCanvasGeometry(canonicalBaseDoc);
    canonicalZones =
      baseGeom.logicalW === pageW && baseGeom.logicalH === pageH
        ? canonicalBaseDoc.pages[0].zones
        : scaleZonesToCanvas(
            canonicalBaseDoc.pages[0].zones,
            baseGeom.logicalW,
            baseGeom.logicalH,
            pageW,
            pageH
          );
  }

  return {
    ...page,
    zones: arrangeZonesByVariant(page.zones, variant, pageW, pageH, canonicalZones),
  };
}

export function getCanonicalPresetPageZones(
  systemId: RPGSystemId,
  createFn: (() => SheetDocument) | undefined
): SheetDocument | undefined {
  if (!createFn || systemId === 'custom') return undefined;
  return createFn();
}
