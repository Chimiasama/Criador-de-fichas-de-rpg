import type { SheetDocument, SheetZone } from '../../types/sheet';
import { isStandaloneExtra, removeSheetExtras } from '../../utils/reclaimSheetSpace';
import { applyReadablePresetLayout } from './readableLayout';
import { addIllustratedPage } from './illustrated';
import { GeometricLayoutTemplate, PaperThemeId, SystemPresetInfo } from '../../types/sheet';
import { createSwadeDocument } from './swade';
import { createDnd35Document } from './dnd35';
import { createDndEdition, createW5Document, createReusable, decorate, reviewPreset } from './expanded';
import {
  createBladesDocument,
  createCoc7eDocument,
  createCustomGeometricDocument,
  createCyberpunkDocument,
  createFateDocument,
} from './otherSystems';
import {
  create3DeTVictoryDocument,
  createA3PanoramaDocument,
  createOsrPocketA5Document,
  createSwadeAllyDocument,
  createTormenta20Document,
  createVampireStorytellerDocument,
} from './extraSystems';
import { makeZoneStyle } from './themes';
import { uid } from '../../utils/storage';

const basePresets: SystemPresetInfo[] = [
  {
    id: 'swade',
    name: 'Savage Worlds — Edição Aventura (SWADE)',
    shortName: 'SWADE',
    edition: 'Edição Aventura',
    description:
      'Ficha completa com os 5 atributos (d4–d12), perícias básicas e catálogo SWADE, Aparar e Resistência automáticos, Ferimentos/Fadiga, Benesses e Dado Selvagem.',
    accentColor: '#9A3412',
    highlights: ['Atributos d4–d12', 'Ferimentos & Fadiga', 'Benesses & Poder', 'Dado Selvagem d6'],
    createDocument: createSwadeDocument,
  },
  {
    id: 'swade_ally',
    name: 'SWADE — Aliado, Montaria ou Veículo (Meio A4)',
    shortName: 'SWADE Aliado',
    edition: 'Meio A4 (A5)',
    description:
      'Cartão compacto em formato Meio A4 para capangas, montarias, aliados ou veículos SWADE com Limite de Carga e caixinhas riscáveis.',
    accentColor: '#9A3412',
    highlights: ['Formato Meio A4', 'Limite Carga', 'Carta Extra', 'Impressão Rápida'],
    createDocument: createSwadeAllyDocument,
  },
  {
    id: 'dnd35',
    name: 'Dungeons & Dragons 3.5 (SRD)',
    shortName: 'D&D 3.5 OGL',
    edition: 'OGL / SRD 3.5',
    description:
      'Licença Aberta clássica com os 6 atributos e modificadores automáticos, Fortitude/Reflexos/Vontade, CA, BBA, Talentos e todas as 36 perícias na Página 2.',
    accentColor: '#B43E2B',
    highlights: ['6 Atributos + Mod.', 'Fort / Ref / Von', '36 Perícias OGL', 'Talentos & Magias'],
    createDocument: createDnd35Document,
  },
  {
    id: 'dnd5e',
    name: 'Dungeons & Dragons 5e · 2014',
    shortName: 'D&D 5e OGL',
    edition: 'SRD 5.1',
    description:
      'Estrutura enxuta com bônus de proficiência, 18 perícias, testes contra a morte, ataques, conjuração e características de classe.',
    accentColor: '#1E3A5F',
    highlights: ['18 Perícias', 'Testes Morte', 'CA & Iniciativa', 'Ataques'],
    createDocument: () => createDndEdition(false),
  },
  {
    id: 'tormenta20',
    name: 'Tormenta20 (Básico SRD)',
    shortName: 'Tormenta20',
    edition: 'Básico',
    description:
      'Ficha para T20 com 6 atributos, PV/PM/Defesa, bloco estruturado de Magias e Poderes, perícias e controle de carga/espaços.',
    accentColor: '#B43E2B',
    highlights: ['PV & PM', 'Poderes & Magias', 'Carga & Espaços', 'Defesa'],
    createDocument: createTormenta20Document,
  },
  {
    id: '3det',
    name: '3DeT Victory',
    shortName: '3DeT Victory',
    edition: 'Victory',
    description:
      'Visual modular com Poder, Habilidade e Resistência em círculo duplo, PA/PM/PV, perícias, vantagens, desvantagens e técnicas.',
    accentColor: '#B43E2B',
    highlights: ['POD · HAB · RES', 'PA / PM / PV', 'Técnicas', 'Círculo Duplo'],
    createDocument: create3DeTVictoryDocument,
  },
  {
    id: 'osr_a5',
    name: 'Old Dragon 2 · Ficha de bolso',
    shortName: 'OSR Meio A4',
    edition: 'Meio A4 (A5)',
    description:
      'Ficha compacta nativa em Meio A4 (148×210 mm) com CA, PV, BA, Jogadas de Proteção (JPD/JPC/JPS), tochas e mochila pautada.',
    accentColor: '#8B7355',
    highlights: ['Nativa Meio A4', 'JPD / JPC / JPS', 'Trilha Tochas', 'Pautada p/ Lápis'],
    createDocument: createOsrPocketA5Document,
  },
  {
    id: 'vampire',
    name: 'Vampiro · A Máscara (5ª edição)',
    shortName: 'Vampiro / Storyteller',
    edition: 'V5',
    description:
      'Atributos em bolinhas (1–5), Vitalidade, Força de Vontade, Humanidade, Fome, Disciplinas e espaço para a crônica em tema Obsidiana.',
    accentColor: '#DC2626',
    highlights: ['Bolinhas 1–5', 'Fome & Humanidade', 'Disciplinas', 'Tema Obsidiana'],
    createDocument: createVampireStorytellerDocument,
  },
  {
    id: 'coc7e',
    name: 'Chamado de Cthulhu (7ª Edição)',
    shortName: 'Cthulhu 7e',
    edition: '7ª Edição',
    description:
      'Dossiê investigativo com cálculo automático de metade (1/2) e quinto (1/5) nas características, Sanidade, Sorte, Lesão Grave e perícias em porcentagem.',
    accentColor: '#3F6212',
    highlights: ['Cálculo 1/2 e 1/5', 'Sanidade & Sorte', 'Perícias em %', 'Dossiê Histórico'],
    createDocument: createCoc7eDocument,
  },
  {
    id: 'fate',
    name: 'Fate Core (Sistema Fate Básico)',
    shortName: 'Fate Core',
    edition: 'Básico',
    description:
      'Ficha narrativa focada em Aspectos (Conceito, Dificuldade), Pirâmide de Perícias (+4 a +1), Façanhas, Pontos de Destino e Estresse.',
    accentColor: '#0F766E',
    highlights: ['Aspectos Livres', 'Pirâmide Perícias', 'Estresse & Conseq.', 'Pontos Destino'],
    createDocument: createFateDocument,
  },
  {
    id: 'blades',
    name: 'Blades in the Dark',
    shortName: 'Blades',
    edition: 'Forged in the Dark',
    description:
      'Playbook com 12 ações, estresse, trauma, dano e carga.',
    accentColor: '#D97706',
    highlights: ['12 Ações (Pontos)', 'Estresse & Trauma', 'Dano & Carga'],
    createDocument: createBladesDocument,
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk RED',
    shortName: 'Cyberpunk RED',
    edition: 'RED',
    description:
      'Terminal brutalista com 10 Estatísticas, Blindagem (SP Cabeça/Corpo), Humanidade, Cibernéticos, Armamento e perícias.',
    accentColor: '#DC2626',
    highlights: ['10 Estatísticas', 'Blindagem SP', 'Cibernéticos', 'Armas & CdT'],
    createDocument: createCyberpunkDocument,
  },
  {
    id: 'a3_panorama',
    name: 'Ficha Panorâmica A3 Paisagem',
    shortName: 'A3 Panorâmica',
    edition: 'A3 (420×297 mm)',
    description:
      'Folha gigante A3 horizontal para campanha aberta com 3 colunas, mapa tático desenhável, munição/carga e um diário de bordo.',
    accentColor: '#1E3A5F',
    highlights: ['A3 Paisagem', 'Mapa Tático', '2 Colunas Perícias'],
    createDocument: createA3PanoramaDocument,
  },
  {
    id: 'custom',
    name: 'Modelo Livre (Zonas Geométricas)',
    shortName: 'Livre',
    edition: 'Modular',
    description:
      'Comece com uma coluna à esquerda, um resumo à direita, área de anotações e retrato para criar seu sistema.',
    accentColor: '#57534E',
    highlights: ['Coluna + Quadrado', 'Notas livres', '100% Customizável'],
    createDocument: createCustomGeometricDocument,
  },
];

const extraPresets: [SystemPresetInfo['id'], string, string, () => ReturnType<SystemPresetInfo['createDocument']>][] = [
  ['dnd2024', 'D&D 5e · 2024', 'SRD 5.2', () => createDndEdition(true)],
  ['w5', 'Lobisomem · O Apocalipse', '5ª edição · três páginas ilustradas', createW5Document],
  ['pf2e', 'Pathfinder 2e', 'Remaster', () => createReusable('pf2e')],
  ['dw', 'Dungeon World', 'PbtA', () => createReusable('dw')],
  ['crew', 'Blades in the Dark · Tripulação', 'Ficha de grupo', () => createReusable('crew')],
  ['npc', 'NPC', 'Modelo universal', () => createReusable('npc')],
  ['creature', 'Criatura', 'Modelo universal', () => createReusable('creature')],
  ['party', 'Grupo de aventureiros', 'Modelo universal', () => createReusable('party')],
  ['vehicle', 'Veículo', 'Modelo universal', () => createReusable('vehicle')],
];

const presets: SystemPresetInfo[] = [
  ...basePresets,
  ...extraPresets.map(([id, name, edition, createDocument]) => ({
    id, name, shortName: name, edition, description: edition, accentColor: '#694437', highlights: [], createDocument,
  })),
];

const createPreviousPreset = (preset: SystemPresetInfo) => removeSheetExtras(reviewPreset(preset.createDocument()));

export const SYSTEM_PRESETS = presets.map(preset => ({
  ...preset,
  createDocument: () => addIllustratedPage(decorate(applyReadablePresetLayout(createPreviousPreset(preset)))),
}));

const previousLayouts = new Map<string, SheetDocument>();

const originalExtras = new Map<string, SheetZone[]>();

export function updateSavedPreset(doc: SheetDocument): SheetDocument {
  const cleaned = removeUnusedPresetExtras(doc);
  let previous = previousLayouts.get(doc.systemId);
  if (!previous) {
    const preset = presets.find(item => item.id === doc.systemId);
    if (!preset) return cleaned;
    previous = createPreviousPreset(preset);
    previousLayouts.set(doc.systemId, previous);
  }
  return applyReadablePresetLayout(cleaned, previous);
}

export function removeUnusedPresetExtras(doc: SheetDocument): SheetDocument {
  if (!doc.pages.some(page => page.zones.some(isStandaloneExtra))) return doc;
  let defaults = originalExtras.get(doc.systemId);
  if (!defaults) {
    defaults = presets.find(preset => preset.id === doc.systemId)?.createDocument().pages
      .flatMap(page => page.zones.filter(isStandaloneExtra)) ?? [];
    originalExtras.set(doc.systemId, defaults);
  }
  return removeSheetExtras(doc, zone => isStandaloneExtra(zone) && defaults.some(original => {
    const widget = zone.widgets[0];
    const reference = original.widgets[0];
    if (zone.title !== original.title || widget.title !== reference.title) return false;
    const data = reference.data;
    return JSON.stringify(widget.data) === JSON.stringify(data) ||
      (data.type === 'clock' && JSON.stringify(widget.data) === JSON.stringify({ ...data, filled: 0 }));
  }));
}

export function buildGeometricLayoutTemplates(theme: PaperThemeId): GeometricLayoutTemplate[] {
  return [
    {
      id: 'col-sq-3circles',
      name: 'Coluna + Quadrado + 3 Círculos',
      description: 'Coluna vertical à esquerda, blocos modulares à direita e 3 medalhões circulares na base.',
      zones: [
        {
          title: 'Cabeçalho',
          shape: 'banner',
          x: 24,
          y: 20,
          w: 746,
          h: 112,
          zIndex: 1,
          style: makeZoneStyle(theme, { borderWidth: 2 }),
          widgets: [
            {
              id: uid('w'),
              data: {
                type: 'header',
                fields: [
                  { id: 'h1', label: 'Nome', value: '', span: 2 },
                  { id: 'h2', label: 'Nível / Posto', value: '', span: 1 },
                ],
              },
            },
          ],
        },
        {
          title: 'Coluna Esquerda',
          shape: 'rectangle',
          x: 24,
          y: 148,
          w: 248,
          h: 688,
          zIndex: 1,
          style: makeZoneStyle(theme),
          widgets: [],
        },
        {
          title: 'Quadrado Direito',
          shape: 'square',
          x: 288,
          y: 148,
          w: 482,
          h: 290,
          zIndex: 1,
          style: makeZoneStyle(theme),
          widgets: [],
        },
        {
          title: 'Área Inferior Direita',
          shape: 'rectangle',
          x: 288,
          y: 454,
          w: 482,
          h: 382,
          zIndex: 1,
          style: makeZoneStyle(theme),
          widgets: [],
        },
        {
          title: 'Círculo Esquerdo',
          shape: 'circle',
          x: 42,
          y: 860,
          w: 210,
          h: 210,
          zIndex: 1,
          style: makeZoneStyle(theme, { titleAlign: 'center', padding: 16 }),
          widgets: [],
        },
        {
          title: 'Círculo Central',
          shape: 'circle',
          x: 292,
          y: 860,
          w: 210,
          h: 210,
          zIndex: 1,
          style: makeZoneStyle(theme, { titleAlign: 'center', padding: 16 }),
          widgets: [],
        },
        {
          title: 'Círculo Direito',
          shape: 'circle',
          x: 542,
          y: 860,
          w: 210,
          h: 210,
          zIndex: 1,
          style: makeZoneStyle(theme, { titleAlign: 'center', padding: 16 }),
          widgets: [],
        },
      ],
    },
    {
      id: 'three-columns',
      name: 'Três Colunas Clássicas',
      description: 'Cabeçalho amplo com 3 colunas verticais simétricas para fichas ricas em listas.',
      zones: [
        {
          title: 'Identidade',
          shape: 'banner',
          x: 24,
          y: 20,
          w: 746,
          h: 118,
          zIndex: 1,
          style: makeZoneStyle(theme, { borderWidth: 2 }),
          widgets: [
            {
              id: uid('w'),
              data: {
                type: 'header',
                fields: [
                  { id: 'h1', label: 'Personagem', value: '', span: 2 },
                  { id: 'h2', label: 'Sistema / Classe', value: '', span: 1 },
                ],
              },
            },
          ],
        },
        {
          title: 'Coluna 1 · Atributos',
          shape: 'rectangle',
          x: 24,
          y: 156,
          w: 238,
          h: 924,
          zIndex: 1,
          style: makeZoneStyle(theme),
          widgets: [],
        },
        {
          title: 'Coluna 2 · Combate',
          shape: 'rectangle',
          x: 278,
          y: 156,
          w: 238,
          h: 924,
          zIndex: 1,
          style: makeZoneStyle(theme),
          widgets: [],
        },
        {
          title: 'Coluna 3 · Talentos & Notas',
          shape: 'rectangle',
          x: 532,
          y: 156,
          w: 238,
          h: 924,
          zIndex: 1,
          style: makeZoneStyle(theme),
          widgets: [],
        },
      ],
    },
    {
      id: 'geometric-mosaic',
      name: 'Mosaico Hexágono, Losango & Arco',
      description: 'Composição variada com retrato em arco, losango central, hexágonos e caixas livres.',
      zones: [
        {
          title: 'Retrato em Arco',
          shape: 'arched',
          x: 24,
          y: 24,
          w: 180,
          h: 220,
          zIndex: 1,
          style: makeZoneStyle(theme, { showHeader: false, borderWidth: 2, padding: 6 }),
          widgets: [{ id: uid('w'), data: { type: 'image', dataUrl: '', fit: 'cover', caption: 'Retrato' } }],
        },
        {
          title: 'Título & Conceito',
          shape: 'banner',
          x: 220,
          y: 24,
          w: 550,
          h: 120,
          zIndex: 1,
          style: makeZoneStyle(theme, { borderWidth: 2 }),
          widgets: [],
        },
        {
          title: 'Núcleo Central',
          shape: 'diamond',
          x: 292,
          y: 170,
          w: 210,
          h: 210,
          zIndex: 2,
          style: makeZoneStyle(theme, { titleAlign: 'center', padding: 18 }),
          widgets: [],
        },
        {
          title: 'Hexágono Superior',
          shape: 'hexagon',
          x: 530,
          y: 164,
          w: 240,
          h: 216,
          zIndex: 1,
          style: makeZoneStyle(theme, { titleAlign: 'center', padding: 16 }),
          widgets: [],
        },
        {
          title: 'Bloco Esquerdo',
          shape: 'rectangle',
          x: 24,
          y: 264,
          w: 252,
          h: 520,
          zIndex: 1,
          style: makeZoneStyle(theme),
          widgets: [],
        },
        {
          title: 'Bloco Direito',
          shape: 'rectangle',
          x: 292,
          y: 400,
          w: 478,
          h: 384,
          zIndex: 1,
          style: makeZoneStyle(theme),
          widgets: [],
        },
        {
          title: 'Rodapé Livre',
          shape: 'rectangle',
          x: 24,
          y: 804,
          w: 746,
          h: 276,
          zIndex: 1,
          style: makeZoneStyle(theme),
          widgets: [],
        },
      ],
    },
  ];
}
