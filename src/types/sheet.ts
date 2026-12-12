export type ZoneShape =
  | 'rectangle'
  | 'square'
  | 'circle'
  | 'doubleCircle'
  | 'hexagon'
  | 'octagon'
  | 'diamond'
  | 'shield'
  | 'banner'
  | 'arched';

export type BorderStyleType = 'solid' | 'dashed' | 'double' | 'none';

export type CornerOrnament =
  | 'none'
  | 'classic'
  | 'dossier'
  | 'tech'
  | 'gothic'
  | 'blood'
  | 'eldritch'
  | 'deco';

export type PageFrameStyle =
  | 'none'
  | 'classic'
  | 'gothic_gate'
  | 'blood_horror'
  | 'eldritch_cthulhu'
  | 'art_deco'
  | 'cyber_hud';

export type PrintImposition = 'single' | 'two_up_a4' | 'four_cards_a4';

export type PaperThemeId =
  | 'parchment'
  | 'crisp'
  | 'dossier'
  | 'ink_minimal'
  | 'horror_light'
  | 'gothic_iron'
  | 'eldritch_light'
  | 'royal_heraldry'
  | 'cyber_blueprint'
  | 'obsidian'
  | 'cyber'
  | 'abyss_dark';

export type AppThemeId =
  | 'atelier_pergaminho'
  | 'estudio_claro'
  | 'ardosia_noturna'
  | 'carmesim_vampiro'
  | 'abismo_cthulhu'
  | 'oficina_kraft'
  | 'carta_nautica'
  | 'terminal_tatico'
  | 'herbario_musgo'
  | 'grimorio_sangue'
  | 'latao_vapor'
  | 'nanquim_contraste';

export type PaperSizeId = 'a5' | 'a4' | 'a3';

export type PaperOrientation = 'portrait' | 'landscape';

export type PaperScaleMode = 'proportional' | 'expand';

export type SheetFontStyle = 'editorial' | 'modern' | 'mono' | 'gothic';

export type LayoutVariantId =
  | 'classic_official'
  | 'horizontal_top'
  | 'left_stack'
  | 'combat_first'
  | 'three_columns_medallions';

export type RPGSystemId =
  | 'swade'
  | 'swade_ally'
  | 'dnd35'
  | 'dnd5e'
  | 'dnd2024'
  | 'w5'
  | 'pf2e'
  | 'dw'
  | 'npc'
  | 'creature'
  | 'party'
  | 'vehicle'
  | 'crew'
  | 'coc7e'
  | 'fate'
  | 'blades'
  | 'cyberpunk'
  | '3det'
  | 'tormenta20'
  | 'osr_a5'
  | 'vampire'
  | 'a3_panorama'
  | 'custom';

export type WidgetType =
  | 'header'
  | 'attributes'
  | 'skills'
  | 'derived'
  | 'tracker'
  | 'clock'
  | 'traits'
  | 'powers'
  | 'ammo'
  | 'advances'
  | 'divider'
  | 'table'
  | 'richtext'
  | 'image'
  | 'drawing'
  | 'icon';

export interface HeaderField {
  id: string;
  label: string;
  value: string;
  span?: 1 | 2 | 3; // out of 3 columns
}

export type AttributeMode = 'die' | 'scoreMod' | 'percent' | 'dots' | 'value';

export interface AttributeItem {
  id: string;
  name: string;
  abbr: string;
  value: number; // for scoreMod/percent/dots/value
  die?: string; // e.g., 'd4', 'd6', 'd8', 'd10', 'd12', 'd12+1', 'd12+2'
  max?: number; // for dots
  note?: string;
}

export type SkillMode = 'die' | 'ranks' | 'percent' | 'ladder';

export interface SkillItem {
  id: string;
  name: string;
  attr: string; // abbr like AGI, FOR, DES
  die?: string; // for SWADE
  ranks?: number; // for D&D / Fate
  misc?: number; // for D&D
  base?: number; // for CoC %
  trained?: boolean; // class skill or proficient
}

export interface DerivedItem {
  id: string;
  label: string;
  value: string;
  subtitle?: string;
}

export interface TrackerRow {
  id: string;
  label: string;
  max: number;
  current: number;
  stepLabels?: string[];
  markerShape: 'box' | 'circle' | 'diamond';
}

export interface TraitItem {
  id: string;
  title: string;
  category?: string;
  description: string;
}

export interface PowerItem {
  id: string;
  name: string;
  cost: string;
  range: string;
  duration: string;
  summary: string;
}

export interface AmmoItem {
  id: string;
  name: string;
  max: number;
  current: number;
  weight?: number;
}

export interface AdvanceItem {
  id: string;
  rank: 'Novato' | 'Experiente' | 'Veterano' | 'Heroico' | 'Lendário';
  note: string;
  done: boolean;
}

export interface ImageTransform {
  rotation?: number;
  flipX?: boolean;
  flipY?: boolean;
}

export type WidgetData =
  | { type: 'header'; fields: HeaderField[] }
  | { type: 'attributes'; mode: AttributeMode; layout?: 'vertical' | 'horizontal'; columns?: 2 | 3; items: AttributeItem[] }
  | {
      type: 'skills';
      mode: SkillMode;
      items: SkillItem[];
      showAttr: boolean;
      showTrained: boolean;
      columns?: 1 | 2;
    }
  | { type: 'derived'; columns: 1 | 2 | 3 | 4; items: DerivedItem[] }
  | { type: 'tracker'; rows: TrackerRow[] }
  | { type: 'clock'; segments: number; filled: number; caption: string; color: string }
  | { type: 'traits'; items: TraitItem[] }
  | { type: 'powers'; items: PowerItem[] }
  | { type: 'ammo'; items: AmmoItem[]; maxLoad?: string }
  | { type: 'advances'; items: AdvanceItem[] }
  | { type: 'divider'; label: string; style: 'line' | 'double' | 'ornate' | 'dashed' }
  | { type: 'table'; columns: string[]; rows: string[][]; keepFirstColumn?: boolean }
  | {
      type: 'richtext';
      content: string;
      align: 'left' | 'center';
      size: 'sm' | 'base' | 'lg';
      lineStyle?: 'plain' | 'lined' | 'dotted';
    }
  | (ImageTransform & {
      type: 'image';
      dataUrl: string;
      fit: 'cover' | 'contain';
      caption: string;
      zoom?: number;
      posX?: number;
      posY?: number;
      imageWidth?: number;
      imageHeight?: number;
    })
  | { type: 'drawing'; dataUrl: string; height: number }
  | { type: 'icon'; iconName: string; color: string; size: number; label: string };

export interface SheetWidget {
  id: string;
  title?: string;
  showTitle?: boolean;
  data: WidgetData;
}

export interface BlockAppearance {
  tableLines: 'grid' | 'rows' | 'none';
  tableOutline: boolean;
  attributeLabel: 'full' | 'abbr' | 'both';
  fieldLook: 'plain' | 'outline' | 'pill' | 'button';
  spacing: 'compact' | 'airy';
}

export interface ZoneStyle {
  appearance?: BlockAppearance;
  bgColor: string;
  borderColor: string;
  borderStyle: BorderStyleType;
  borderWidth: number;
  cornerOrnament?: CornerOrnament;
  showHeader: boolean;
  titleAlign?: 'left' | 'center';
  headerBg?: string;
  padding: number;
  textColor: string;
}

export interface SheetZone {
  id: string;
  title: string;
  shape: ZoneShape;
  x: number;
  y: number;
  w: number;
  h: number;
  zIndex: number;
  locked?: boolean;
  contentScale?: number;
  style: ZoneStyle;
  widgets: SheetWidget[];
}

export interface PageArtwork extends ImageTransform {
  id: string;
  name: string;
  kind: 'stamp' | 'watermark' | 'pattern';
  assetId?: string;
  dataUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  spacing?: number;
  locked: boolean;
}

export interface SheetPage {
  id: string;
  name: string;
  zones: SheetZone[];
  artwork?: PageArtwork[];
}

export interface SheetDocument {
  id: string;
  name: string;
  systemId: RPGSystemId;
  systemName: string;
  paperTheme: PaperThemeId;
  pageFrame?: PageFrameStyle;
  paperSize?: PaperSizeId;
  paperOrientation?: PaperOrientation;
  paperScaleMode?: PaperScaleMode;
  printImposition?: PrintImposition;
  contentScale?: number;
  fontStyle: SheetFontStyle;
  showGrid: boolean;
  snapToGrid: boolean;
  autoFitLayout?: boolean;
  pages: SheetPage[];
  updatedAt: number;
}

export interface UserTemplate {
  id: string;
  name: string;
  systemName: string;
  createdAt: number;
  document: SheetDocument;
}

export interface SystemPresetInfo {
  id: RPGSystemId;
  name: string;
  shortName: string;
  edition: string;
  description: string;
  accentColor: string;
  highlights: string[];
  createDocument: () => SheetDocument;
}

export interface GeometricLayoutTemplate {
  id: string;
  name: string;
  description: string;
  zones: Omit<SheetZone, 'id'>[];
}
