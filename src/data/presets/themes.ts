import { PaperThemeId, SheetFontStyle, ZoneStyle } from '../../types/sheet';

export interface PaperThemeConfig {
  id: PaperThemeId;
  name: string;
  pageBg: string;
  pageBorder: string;
  defaultZoneBg: string;
  defaultZoneBorder: string;
  defaultText: string;
  mutedText: string;
  accent: string;
  headerBg: string;
}

export const PAPER_THEMES: Record<PaperThemeId, PaperThemeConfig> = {
  parchment: {
    id: 'parchment',
    name: 'Pergaminho Clássico',
    pageBg: '#F9F5EB',
    pageBorder: '#D8CEB8',
    defaultZoneBg: '#FFFDF8',
    defaultZoneBorder: '#8B7355',
    defaultText: '#292218',
    mutedText: '#6E6251',
    accent: '#9A3412',
    headerBg: '#EFE7D6',
  },
  crisp: {
    id: 'crisp',
    name: 'Papel Técnico Branco',
    pageBg: '#FFFFFF',
    pageBorder: '#D4D4D8',
    defaultZoneBg: '#FAFAFA',
    defaultZoneBorder: '#27272A',
    defaultText: '#18181B',
    mutedText: '#52525B',
    accent: '#B43E2B',
    headerBg: '#F4F4F5',
  },
  dossier: {
    id: 'dossier',
    name: 'Dossiê Investigativo',
    pageBg: '#F1EDE1',
    pageBorder: '#BDB5A2',
    defaultZoneBg: '#F8F5EC',
    defaultZoneBorder: '#44403C',
    defaultText: '#1C1917',
    mutedText: '#57534E',
    accent: '#1E3A5F',
    headerBg: '#E6E0D0',
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidiana Noturna',
    pageBg: '#16181D',
    pageBorder: '#2E3440',
    defaultZoneBg: '#1E222A',
    defaultZoneBorder: '#4C566A',
    defaultText: '#ECEFF4',
    mutedText: '#9BA4B5',
    accent: '#D97706',
    headerBg: '#272C36',
  },
  cyber: {
    id: 'cyber',
    name: 'Terminal Brutalista',
    pageBg: '#121215',
    pageBorder: '#DC2626',
    defaultZoneBg: '#1A1A1F',
    defaultZoneBorder: '#EF4444',
    defaultText: '#F4F4F5',
    mutedText: '#A1A1AA',
    accent: '#EF4444',
    headerBg: '#2A1215',
  },
};

export function makeZoneStyle(
  theme: PaperThemeId,
  overrides: Partial<ZoneStyle> = {}
): ZoneStyle {
  const t = PAPER_THEMES[theme];
  return {
    bgColor: t.defaultZoneBg,
    borderColor: t.defaultZoneBorder,
    borderStyle: 'solid',
    borderWidth: 1.5,
    showHeader: true,
    titleAlign: 'left',
    headerBg: t.headerBg,
    padding: 12,
    textColor: t.defaultText,
    ...overrides,
  };
}

export function getFontClass(fontStyle: SheetFontStyle): string {
  switch (fontStyle) {
    case 'editorial':
      return 'font-editorial';
    case 'mono':
      return 'font-mono-tabular';
    default:
      return 'font-display';
  }
}
