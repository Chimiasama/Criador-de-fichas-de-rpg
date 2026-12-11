import { SheetDocument } from '../../types/sheet';
import { uid } from '../../utils/storage';
import { makeZoneStyle } from './themes';

export const SWADE_SKILL_CATALOG: { name: string; attr: string; core?: boolean }[] = [
  { name: 'Atletismo', attr: 'AGI', core: true },
  { name: 'Conhecimento Geral', attr: 'AST', core: true },
  { name: 'Perceber', attr: 'AST', core: true },
  { name: 'Persuasão', attr: 'ESP', core: true },
  { name: 'Furtividade', attr: 'AGI', core: true },
  { name: 'Lutar', attr: 'AGI' },
  { name: 'Atirar', attr: 'AGI' },
  { name: 'Intimidação', attr: 'ESP' },
  { name: 'Sobrevivência', attr: 'AST' },
  { name: 'Cura', attr: 'AST' },
  { name: 'Conjuração', attr: 'AST' },
  { name: 'Fé', attr: 'ESP' },
  { name: 'Foco', attr: 'ESP' },
  { name: 'Ciência Estranha', attr: 'AST' },
  { name: 'Psionismo', attr: 'AST' },
  { name: 'Ocultismo', attr: 'AST' },
  { name: 'Consertar', attr: 'AST' },
  { name: 'Condução', attr: 'AGI' },
  { name: 'Cavalgar', attr: 'AGI' },
  { name: 'Pilotar', attr: 'AGI' },
  { name: 'Navegação', attr: 'AGI' },
  { name: 'Ladinagem', attr: 'AGI' },
  { name: 'Provocar', attr: 'AST' },
  { name: 'Pesquisar', attr: 'AST' },
  { name: 'Acadêmicos', attr: 'AST' },
  { name: 'Batalha', attr: 'AST' },
  { name: 'Ciências', attr: 'AST' },
  { name: 'Eletrônica', attr: 'AST' },
  { name: 'Hackear', attr: 'AST' },
  { name: 'Jogatina', attr: 'AST' },
  { name: 'Performance', attr: 'ESP' },
  { name: 'Idiomas', attr: 'AST' },
];

export function createSwadeDocument(): SheetDocument {
  const theme = 'parchment';
  return {
    id: uid('sheet'),
    name: 'Herói SWADE — Savage Worlds',
    systemId: 'swade',
    systemName: 'Savage Worlds (SWADE)',
    paperTheme: theme,
    fontStyle: 'editorial',
    showGrid: false,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Página 1 · Principal',
        zones: [
          {
            id: uid('zone'),
            title: 'Identidade do Selvagem',
            shape: 'banner',
            x: 24,
            y: 16,
            w: 572,
            h: 132,
            zIndex: 1,
            style: makeZoneStyle(theme, { borderWidth: 2, padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'f1', label: 'Nome do Personagem', value: 'Valéria "Faísca" Vance', span: 2 },
                    { id: 'f2', label: 'Posto / XP', value: 'Novato (0 XP)', span: 1 },
                    { id: 'f3', label: 'Ancestralidade', value: 'Humana', span: 1 },
                    { id: 'f4', label: 'Cenário / Campanha', value: 'Aventura Clássica', span: 1 },
                    { id: 'f5', label: 'Jogador', value: '', span: 1 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Retrato',
            shape: 'circle',
            x: 614,
            y: 14,
            w: 156,
            h: 156,
            zIndex: 2,
            style: makeZoneStyle(theme, { showHeader: false, borderWidth: 2, padding: 6 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'image',
                  dataUrl: '',
                  fit: 'cover',
                  caption: 'Retrato',
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Atributos',
            shape: 'rectangle',
            x: 24,
            y: 158,
            w: 252,
            h: 234,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'attributes',
                  mode: 'die',
                  items: [
                    { id: 'agi', name: 'Agilidade', abbr: 'AGI', value: 8, die: 'd8' },
                    { id: 'ast', name: 'Astúcia', abbr: 'AST', value: 6, die: 'd6' },
                    { id: 'esp', name: 'Espírito', abbr: 'ESP', value: 6, die: 'd6' },
                    { id: 'for', name: 'Força', abbr: 'FOR', value: 6, die: 'd6' },
                    { id: 'vig', name: 'Vigor', abbr: 'VIG', value: 8, die: 'd8' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Estatísticas Derivadas',
            shape: 'square',
            x: 292,
            y: 176,
            w: 254,
            h: 176,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'derived',
                  columns: 2,
                  items: [
                    { id: 'pace', label: 'Movimentação', value: '6"', subtitle: 'Corrida d6' },
                    { id: 'parry', label: 'Aparar', value: '6', subtitle: '2 + Lutar/2' },
                    { id: 'tough', label: 'Resistência', value: '8 (2)', subtitle: '2 + Vig/2 + Arm' },
                    { id: 'size', label: 'Tamanho', value: '0', subtitle: 'Padrão' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Benesses & Poder',
            shape: 'square',
            x: 558,
            y: 176,
            w: 212,
            h: 176,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [
                    { id: 'bennies', label: 'Benesses', max: 5, current: 3, markerShape: 'circle' },
                    { id: 'pp', label: 'Pontos de Poder', max: 10, current: 10, markerShape: 'diamond' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Ferimentos & Fadiga',
            shape: 'rectangle',
            x: 292,
            y: 364,
            w: 478,
            h: 142,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [
                    {
                      id: 'wounds',
                      label: 'Ferimentos',
                      max: 4,
                      current: 0,
                      stepLabels: ['-1', '-2', '-3', 'Incap.'],
                      markerShape: 'box',
                    },
                    {
                      id: 'fatigue',
                      label: 'Fadiga',
                      max: 3,
                      current: 0,
                      stepLabels: ['-1', '-2', 'Incap.'],
                      markerShape: 'circle',
                    },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Perícias (Básicas e Gerais)',
            shape: 'rectangle',
            x: 24,
            y: 404,
            w: 252,
            h: 482,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'skills',
                  mode: 'die',
                  showAttr: true,
                  showTrained: true,
                  items: [
                    { id: 's1', name: 'Atletismo', attr: 'AGI', die: 'd6', trained: true },
                    { id: 's2', name: 'Conhecimento Geral', attr: 'AST', die: 'd4', trained: true },
                    { id: 's3', name: 'Perceber', attr: 'AST', die: 'd6', trained: true },
                    { id: 's4', name: 'Persuasão', attr: 'ESP', die: 'd4', trained: true },
                    { id: 's5', name: 'Furtividade', attr: 'AGI', die: 'd6', trained: true },
                    { id: 's6', name: 'Lutar', attr: 'AGI', die: 'd8', trained: false },
                    { id: 's7', name: 'Atirar', attr: 'AGI', die: 'd8', trained: false },
                    { id: 's8', name: 'Intimidação', attr: 'ESP', die: 'd6', trained: false },
                    { id: 's9', name: 'Sobrevivência', attr: 'AST', die: 'd4', trained: false },
                    { id: 's10', name: 'Cura', attr: 'AST', die: 'd4-2', trained: false },
                    { id: 's11', name: 'Consertar', attr: 'AST', die: 'd4-2', trained: false },
                    { id: 's12', name: 'Condução', attr: 'AGI', die: 'd4', trained: false },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Vantagens & Complicações',
            shape: 'rectangle',
            x: 292,
            y: 518,
            w: 478,
            h: 214,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'traits',
                  items: [
                    {
                      id: 'tr1',
                      title: 'Saque Rápido',
                      category: 'Vantagem · Combate',
                      description: 'Saca armas como ação livre e ignora penalidade de ação múltipla ao sacar.',
                    },
                    {
                      id: 'tr2',
                      title: 'Nervos de Aço',
                      category: 'Vantagem · Combate',
                      description: 'Ignora 1 ponto de penalidade de Ferimentos em todas as rolagens.',
                    },
                    {
                      id: 'tr3',
                      title: 'Curioso (Maior)',
                      category: 'Complicação · Maior',
                      description: 'Não resiste a investigar qualquer mistério ou porta trancada.',
                    },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Armas & Ataques',
            shape: 'rectangle',
            x: 292,
            y: 744,
            w: 478,
            h: 142,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'table',
                  columns: ['Arma', 'Alcance', 'Dano', 'PA', 'CdT', 'Notas'],
                  rows: [
                    ['Revólver Peacemaker', '12/24/48', '2d6+1', '1', '1', '6 tiros'],
                    ['Sabre de Cavalaria', 'Corpo', 'For+d6', '0', '—', 'Aparar +1'],
                    ['Faca de Arremesso', '3/6/12', 'For+d4', '0', '1', 'Leve'],
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Brasão',
            shape: 'circle',
            x: 44,
            y: 902,
            w: 198,
            h: 198,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 16 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'icon',
                  iconName: 'Compass',
                  color: '#9A3412',
                  size: 50,
                  label: 'Estrela do Desbravador',
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Marca / Esboço',
            shape: 'circle',
            x: 298,
            y: 902,
            w: 198,
            h: 198,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 14 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'drawing',
                  dataUrl: '',
                  height: 90,
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Relógio de Missão',
            shape: 'circle',
            x: 552,
            y: 902,
            w: 198,
            h: 198,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 14 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'clock',
                  segments: 6,
                  filled: 2,
                  caption: 'Progresso da Cena',
                  color: '#9A3412',
                },
              },
            ],
          },
        ],
      },
      {
        id: uid('page'),
        name: 'Página 2 · Poderes & Mochila',
        zones: [
          {
            id: uid('zone'),
            title: 'Poderes Arcanos & Milagres',
            shape: 'rectangle',
            x: 24,
            y: 24,
            w: 746,
            h: 340,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'table',
                  columns: ['Poder', 'PP', 'Alcance', 'Duração', 'Efeito / Manifestação'],
                  rows: [
                    ['Raio', '1–3', 'Astúcia x2', 'Instantânea', '2d6 de dano (ou 3d6 por +2 PP)'],
                    ['Proteção', '1', 'Toque', '5 rodadas', '+2 Armadura (+4 com ampliação)'],
                    ['Cura', '3', 'Toque', 'Instantânea', 'Remove 1 ferimento (2 com ampliação)'],
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Equipamento & Carga',
            shape: 'rectangle',
            x: 24,
            y: 382,
            w: 364,
            h: 390,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'table',
                  columns: ['Item', 'Qtd', 'Peso'],
                  rows: [
                    ['Sobretudo de Couro (+2 Arm)', '1', '4 kg'],
                    ['Munição .45', '36', '1 kg'],
                    ['Cantil & Rações', '3', '2 kg'],
                    ['Kit de Primeiros Socorros', '1', '1 kg'],
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Histórico & Anotações',
            shape: 'rectangle',
            x: 406,
            y: 382,
            w: 364,
            h: 390,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'richtext',
                  content:
                    'Objetivo atual: Descobrir quem sabotou o trem da Companhia Ferroviária.\n\nAliados:\n• Xerife Morgan\n• Dra. Helena\n\nAvanços:\n1. Novato — Lutar + Atirar',
                  align: 'left',
                  size: 'sm',
                },
              },
            ],
          },
        ],
      },
    ],
  };
}
