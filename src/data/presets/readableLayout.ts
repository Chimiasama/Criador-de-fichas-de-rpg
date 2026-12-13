import type { SheetDocument, SheetZone } from '../../types/sheet';

type Box = Partial<Pick<SheetZone, 'x' | 'y' | 'w' | 'h' | 'shape'>>;
type Layout = Record<string, Box>;

const fifthEdition: Layout = {
  'Personagem (5e)': { h: 142 },
  'Atributos': { y: 174, w: 264, h: 366 },
  'Combate & Vida': { x: 304, w: 466, h: 140 },
  'Inspiração e testes contra a morte': { x: 304, y: 328, w: 466, h: 218 },
  'Perícias (18)': { y: 554, h: 524 },
  'Ataques e efeitos rápidos': { y: 558, h: 190 },
  'Características & Talentos': { y: 760, h: 318 },
};

const layouts: Record<string, Layout> = {
  swade: {
    'Identidade do Selvagem': { h: 138 },
    'Estatísticas Derivadas': { h: 192 },
    'Benesses & Poder': { h: 192 },
    'Ferimentos & Fadiga': { y: 380, h: 170 },
    'Vantagens & Complicações': { y: 562, h: 208 },
    'Armas & Ataques': { y: 782, h: 325 },
  },
  swade_ally: {
    'Aliado / Montaria / Capanga': { h: 140 },
    'Atributos & Dados': { y: 155, h: 236 },
    'Defesas & Combate': { y: 155, h: 236 },
    'Perícias & Ataques': { y: 400, h: 220 },
    'Ferimentos / Veículo (Casco)': { y: 400, h: 220 },
    'Habilidades Especiais & Notas': { y: 626, h: 164 },
  },
  dnd35: {
    'Identificação (OGL 3.5)': { h: 142 },
    'Atributos (Habilidades)': { w: 268, h: 348 },
    'Combate & Defesa': { x: 304, w: 474, h: 192 },
    'Testes de Resistência': { x: 304, y: 364, w: 474, h: 172 },
    'Ataques & Armas': { y: 548, h: 190 },
    'Talentos & Habilidades de Classe': { y: 548, h: 342 },
    'Proteção & Carga': { y: 750, h: 140 },
    'Pontos de Ação / Uso Diário': { x: 24, y: 902, w: 420, h: 202, shape: 'rectangle' },
    'Moedas & Riquezas': { x: 460, y: 902, w: 310, h: 202, shape: 'rectangle' },
  },
  dnd5e: fifthEdition,
  dnd2024: fifthEdition,
  tormenta20: {
    'Identificação': { h: 140 },
    'Atributos': { y: 168, h: 272 },
    'Defesa, PV & PM': { y: 168, h: 220 },
    'Ataques & Magias Rápidas': { y: 400, h: 140 },
    'Magias & Poderes Conhecidos': { y: 552, h: 322 },
  },
  '3det': {
    'Identificação': { h: 142 },
    'Atributos (3DeT)': { y: 170, w: 304, h: 304 },
    'Recursos & Pontos': { x: 340, w: 430 },
    'Perícias': { y: 486, h: 256 },
    'Vantagens & Desvantagens': { y: 486, h: 256 },
  },
  osr_a5: {
    'Aventureiro OSR (Meio A4)': { h: 137 },
    'Atributos': { y: 161, w: 253, h: 279 },
    'Combate & Jogadas Proteção': { x: 281, y: 161, w: 262, h: 279 },
    'Armas & Ataques': { y: 452, h: 142 },
    'Mochila, Moedas & Notas': { y: 606, h: 172 },
  },
  vampire: {
    'Identidade da Coterie': { h: 142 },
    'Atributos (1–5 Pontos)': { y: 170, h: 364 },
    'Vitalidade, Vontade & Fome': { y: 170, h: 252 },
    'Disciplinas & Poderes de Sangue': { y: 434, h: 314 },
    'Conhecimentos, Pedras de Toque & Anotações': { h: 320 },
    'Habilidades Principais': { h: 536 },
  },
  coc7e: {
    'Arquivo Confidencial': { h: 142 },
    'Características (Valor · 1/2 · 1/5)': { y: 174, h: 348 },
    'Estado Vital & Sanidade': { y: 192, h: 196 },
    'Traumas & Condições': { y: 400, h: 172 },
    'Perícias do Investigador (%)': { y: 584, h: 502 },
    'Armas & Equipamentos': { y: 584, h: 164 },
  },
  fate: {
    'Identidade': { h: 142 },
    'Aspectos': { y: 174, h: 304 },
    'Pontos de Destino': { h: 172, shape: 'rectangle' },
    'Pirâmide de Perícias': { y: 490, h: 326 },
    'Façanhas & Extras': { y: 490, h: 326 },
    'Estresse & Consequências': { y: 828, h: 274 },
  },
  blades: {
    'Identidade & Playbook': { h: 142 },
    'Ações & Atributos (0–4 Pontos)': { y: 170, h: 937 },
    'Estresse & Trauma': { y: 170, h: 172 },
    'Habilidades Especiais': { y: 354, h: 196 },
  },
  cyberpunk: {
    'Registro Night City': { h: 142 },
    'Estatísticas (STATS)': { y: 170, h: 402 },
  },
  a3_panorama: { 'Identificação Geral': { h: 144 } },
};

export function applyReadablePresetLayout(document: SheetDocument, previous = document): SheetDocument {
  const layout = layouts[document.systemId];
  const page = document.pages[0];
  const reference = previous.pages[0];
  if (!layout || !page || !reference || page.zones.length !== reference.zones.length) return document;

  // Apply the revision only when the original arrangement is still intact.
  const matches = page.zones.every((zone, index) => {
    const original = reference.zones[index];
    return zone.title === original.title && zone.shape === original.shape &&
      zone.x === original.x && zone.y === original.y && zone.w === original.w && zone.h === original.h;
  });
  if (!matches || page.zones.some(zone => zone.locked)) return document;

  return {
    ...document,
    pages: [
      { ...page, zones: page.zones.map(zone => ({ ...zone, ...layout[zone.title] })) },
      ...document.pages.slice(1),
    ],
  };
}
