import { SheetDocument } from '../../types/sheet';
import { uid } from '../../utils/storage';
import { makeZoneStyle } from './themes';

export function createSwadeAllyDocument(): SheetDocument {
  const theme = 'parchment';
  return {
    id: uid('sheet'),
    name: 'SWADE — Aliado & Veículo',
    systemId: 'swade_ally',
    systemName: 'SWADE (Aliados & Veículos)',
    paperTheme: theme,
    paperSize: 'a5',
    paperOrientation: 'portrait',
    paperScaleMode: 'expand',
    fontStyle: 'editorial',
    showGrid: false,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Cartão de Aliado / Veículo',
        zones: [
          {
            id: uid('zone'),
            title: 'Aliado / Montaria / Capanga',
            shape: 'banner',
            x: 18,
            y: 12,
            w: 523,
            h: 124,
            zIndex: 1,
            style: makeZoneStyle(theme, { borderWidth: 2, padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'f1', label: 'Nome do Aliado', value: 'Relâmpago (Corcel)', span: 2 },
                    { id: 'f2', label: 'Tipo', value: 'Carta Extra', span: 1 },
                    { id: 'f3', label: 'Mestre / Dono', value: 'Valéria Vance', span: 2 },
                    { id: 'f4', label: 'Tamanho', value: '+2 (Grande)', span: 1 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Atributos & Dados',
            shape: 'rectangle',
            x: 18,
            y: 146,
            w: 248,
            h: 224,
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
                    { id: 'ast', name: 'Astúcia', abbr: 'AST', value: 4, die: 'd4' },
                    { id: 'esp', name: 'Espírito', abbr: 'ESP', value: 6, die: 'd6' },
                    { id: 'for', name: 'Força', abbr: 'FOR', value: 12, die: 'd12' },
                    { id: 'vig', name: 'Vigor', abbr: 'VIG', value: 8, die: 'd8' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Defesas & Combate',
            shape: 'shield',
            x: 278,
            y: 146,
            w: 263,
            h: 224,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'derived',
                  columns: 2,
                  items: [
                    { id: 'pace', label: 'Movimento', value: '12"', subtitle: 'Corrida d8' },
                    { id: 'parry', label: 'Aparar', value: '5', subtitle: '2 + Lutar/2' },
                    { id: 'tough', label: 'Resistência', value: '8', subtitle: 'Vig 8 + Tam 2' },
                    { id: 'load', label: 'Limite Carga', value: '50 kg', subtitle: 'Força d12' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Perícias & Ataques',
            shape: 'rectangle',
            x: 18,
            y: 382,
            w: 248,
            h: 240,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'skills',
                  mode: 'die',
                  showAttr: false,
                  showTrained: false,
                  items: [
                    { id: 's1', name: 'Atletismo', attr: 'AGI', die: 'd8' },
                    { id: 's2', name: 'Lutar', attr: 'AGI', die: 'd6' },
                    { id: 's3', name: 'Perceber', attr: 'AST', die: 'd6' },
                    { id: 's4', name: 'Coice / Mordida (For+d4)', attr: 'FOR', die: 'd12' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Ferimentos / Veículo (Casco)',
            shape: 'rectangle',
            x: 278,
            y: 382,
            w: 263,
            h: 240,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [
                    { id: 'w', label: 'Ferimentos (Carta Extra = 1)', max: 3, current: 0, stepLabels: ['-1', '-2', 'Fora'], markerShape: 'box' },
                  ],
                },
              },
              {
                id: uid('w'),
                data: {
                  type: 'ammo',
                  maxLoad: '50 kg',
                  items: [
                    { id: 'am1', name: 'Alforje / Munição Extra', max: 10, current: 10, weight: 8 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Habilidades Especiais & Notas',
            shape: 'rectangle',
            x: 18,
            y: 634,
            w: 523,
            h: 142,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'richtext',
                  content: 'Pés Ligeiros: dado de corrida d8.\nCoice: Dano For+d4.',
                  align: 'left',
                  size: 'sm',
                  lineStyle: 'lined',
                },
              },
            ],
          },
        ],
      },
    ],
  };
}

export function create3DeTVictoryDocument(): SheetDocument {
  const theme = 'crisp';
  return {
    id: uid('sheet'),
    name: 'Aventureiro 3DeT Victory',
    systemId: '3det',
    systemName: '3DeT Victory',
    paperTheme: theme,
    fontStyle: 'modern',
    showGrid: false,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Página 1 · Ficha 3DeT',
        zones: [
          {
            id: uid('zone'),
            title: 'Identificação',
            shape: 'banner',
            x: 24,
            y: 16,
            w: 576,
            h: 128,
            zIndex: 1,
            style: makeZoneStyle(theme, { borderWidth: 2 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'f1', label: 'Nome do Personagem', value: 'Akira Kurosawa', span: 2 },
                    { id: 'f2', label: 'Pontuação', value: '10 pts (Novato)', span: 1 },
                    { id: 'f3', label: 'Arquétipo / Conceito', value: 'Espadachim Arcano', span: 2 },
                    { id: 'f4', label: 'XP Atual', value: '0', span: 1 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Retrato',
            shape: 'octagon',
            x: 616,
            y: 16,
            w: 154,
            h: 154,
            zIndex: 2,
            style: makeZoneStyle(theme, { showHeader: false, borderWidth: 2, padding: 8 }),
            widgets: [
              { id: uid('w'), data: { type: 'image', dataUrl: '', fit: 'cover', caption: 'Retrato' } },
            ],
          },
          {
            id: uid('zone'),
            title: 'Atributos (3DeT)',
            shape: 'doubleCircle',
            x: 24,
            y: 156,
            w: 248,
            h: 248,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 14, borderWidth: 2 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'attributes',
                  mode: 'value',
                  items: [
                    { id: 'pod', name: 'Poder', abbr: 'POD', value: 3 },
                    { id: 'hab', name: 'Habilidade', abbr: 'HAB', value: 3 },
                    { id: 'res', name: 'Resistência', abbr: 'RES', value: 2 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Recursos & Pontos',
            shape: 'rectangle',
            x: 288,
            y: 184,
            w: 482,
            h: 220,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'derived',
                  columns: 3,
                  items: [
                    { id: 'pa', label: 'Pontos de Ação', value: '3 / 3', subtitle: 'POD' },
                    { id: 'pm', label: 'Pontos de Mana', value: '15 / 15', subtitle: 'HAB × 5' },
                    { id: 'pv', label: 'Pontos de Vida', value: '10 / 10', subtitle: 'RES × 5' },
                  ],
                },
              },
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [
                    { id: 'pa_t', label: 'Pontos de Ação Gastos', max: 3, current: 0, markerShape: 'diamond' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Perícias',
            shape: 'rectangle',
            x: 24,
            y: 422,
            w: 248,
            h: 320,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'traits',
                  items: [
                    { id: 'p1', title: 'Luta', category: 'Perícia', description: 'Combate corpo a corpo e aparar.' },
                    { id: 'p2', title: 'Esporte', category: 'Perícia', description: 'Acrobacias, corrida e saltos.' },
                    { id: 'p3', title: 'Mística', category: 'Perícia', description: 'Magias, rituais e conhecimento arcano.' },
                    { id: 'p4', title: 'Percepção', category: 'Perícia', description: 'Notar emboscadas e detalhes.' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Vantagens & Desvantagens',
            shape: 'rectangle',
            x: 288,
            y: 422,
            w: 482,
            h: 320,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'traits',
                  items: [
                    { id: 'v1', title: 'Ataque Especial (Área)', category: 'Vantagem · 1 pt', description: 'Gasta 2 PM para aumentar Poder em +2 no ataque.' },
                    { id: 'v2', title: 'Magia', category: 'Vantagem · 2 pts', description: 'Conjura técnicas místicas usando PM.' },
                    { id: 'v3', title: 'Código dos Heróis', category: 'Desvantagem · -1 pt', description: 'Nunca recusa ajudar um inocente em perigo.' },
                    { id: 'v4', title: 'Ponto Fraco', category: 'Desvantagem · -1 pt', description: 'Sofre +1 na dificuldade contra ilusões.' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Técnicas, Itens & Anotações',
            shape: 'rectangle',
            x: 24,
            y: 758,
            w: 746,
            h: 332,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'powers',
                  items: [
                    { id: 't1', name: 'Corte Relâmpago', cost: '3 PM', range: 'Perto', duration: 'Inst.', summary: 'Ataque veloz com Ganho (+2D) contra um alvo.' },
                    { id: 't2', name: 'Barreira Espiritual', cost: '2 PM', range: 'Pessoal', duration: 'Cena', summary: 'Recebe +2 em testes de Defesa com Resistência.' },
                  ],
                },
              },
              {
                id: uid('w'),
                data: { type: 'divider', label: 'Inventário & Notas', style: 'ornate' },
              },
              {
                id: uid('w'),
                data: {
                  type: 'richtext',
                  content: 'Katana rúnica (artefato menor), amuleto da academia, 120 créditos.',
                  align: 'left',
                  size: 'sm',
                  lineStyle: 'lined',
                },
              },
            ],
          },
        ],
      },
    ],
  };
}

export function createTormenta20Document(): SheetDocument {
  const theme = 'parchment';
  return {
    id: uid('sheet'),
    name: 'Herói Tormenta20 (SRD)',
    systemId: 'tormenta20',
    systemName: 'Tormenta20 (Básico)',
    paperTheme: theme,
    fontStyle: 'editorial',
    showGrid: false,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Página 1 · Combate & Perícias',
        zones: [
          {
            id: uid('zone'),
            title: 'Identificação',
            shape: 'banner',
            x: 24,
            y: 16,
            w: 580,
            h: 128,
            zIndex: 1,
            style: makeZoneStyle(theme, { borderWidth: 2, padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'f1', label: 'Personagem', value: 'Valkaria Rubi', span: 2 },
                    { id: 'f2', label: 'Nível', value: '3º Nível', span: 1 },
                    { id: 'f3', label: 'Raça & Origem', value: 'Qareen · Herói Camponês', span: 1 },
                    { id: 'f4', label: 'Classe', value: 'Arcanista (Feiticeira)', span: 1 },
                    { id: 'f5', label: 'Divindade', value: 'Wynna', span: 1 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Brasão',
            shape: 'shield',
            x: 618,
            y: 14,
            w: 152,
            h: 152,
            zIndex: 2,
            style: makeZoneStyle(theme, { showHeader: false, borderWidth: 2, padding: 12 }),
            widgets: [
              { id: uid('w'), data: { type: 'icon', iconName: 'Flame', color: '#9A3412', size: 48, label: 'Chama de Wynna' } },
            ],
          },
          {
            id: uid('zone'),
            title: 'Atributos',
            shape: 'rectangle',
            x: 24,
            y: 156,
            w: 240,
            h: 280,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'attributes',
                  mode: 'scoreMod',
                  items: [
                    { id: 'str', name: 'Força', abbr: 'FOR', value: 10 },
                    { id: 'dex', name: 'Destreza', abbr: 'DES', value: 14 },
                    { id: 'con', name: 'Constituição', abbr: 'CON', value: 14 },
                    { id: 'int', name: 'Inteligência', abbr: 'INT', value: 12 },
                    { id: 'wis', name: 'Sabedoria', abbr: 'SAB', value: 10 },
                    { id: 'cha', name: 'Carisma', abbr: 'CAR', value: 18 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Defesa, PV & PM',
            shape: 'rectangle',
            x: 280,
            y: 176,
            w: 490,
            h: 164,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'derived',
                  columns: 4,
                  items: [
                    { id: 'pv', label: 'PV', value: '18 / 18', subtitle: 'Arcanista + CON' },
                    { id: 'pm', label: 'PM', value: '22 / 22', subtitle: 'Atual / máximo' },
                    { id: 'def', label: 'Defesa', value: '12', subtitle: 'Armadura e outros bônus' },
                    { id: 'desl', label: 'Deslocamento', value: '9 m', subtitle: 'Padrão' },
                  ],
                },
              },
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [{ id: 'pm_bar', label: 'Pontos de Mana Rápidos', max: 12, current: 12, markerShape: 'diamond' }],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Ataques & Magias Rápidas',
            shape: 'rectangle',
            x: 280,
            y: 352,
            w: 490,
            h: 170,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'table',
                  columns: ['Ataque / Magia', 'Teste', 'Dano', 'Crítico', 'Alcance'],
                  rows: [
                    ['Adaga', '+3', '1d4', '19/x2', 'Curto'],
                    ['Seta Infalível', 'Autom.', '2d4+2', '—', 'Médio'],
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Perícias Principais',
            shape: 'rectangle',
            x: 24,
            y: 448,
            w: 240,
            h: 642,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'skills',
                  mode: 'ranks',
                  showAttr: true,
                  showTrained: true,
                  items: [
                    { id: 't1', name: 'Misticismo', attr: 'INT', ranks: 4, misc: 1, trained: true },
                    { id: 't2', name: 'Vontade', attr: 'SAB', ranks: 3, misc: 0, trained: true },
                    { id: 't3', name: 'Atuação', attr: 'CAR', ranks: 3, misc: 4, trained: true },
                    { id: 't4', name: 'Enganação', attr: 'CAR', ranks: 3, misc: 4, trained: true },
                    { id: 't5', name: 'Diplomacia', attr: 'CAR', ranks: 3, misc: 4, trained: true },
                    { id: 't6', name: 'Reflexos', attr: 'DES', ranks: 3, misc: 2, trained: true },
                    { id: 't7', name: 'Fortitude', attr: 'CON', ranks: 1, misc: 2, trained: false },
                    { id: 't8', name: 'Iniciativa', attr: 'DES', ranks: 3, misc: 2, trained: true },
                    { id: 't9', name: 'Percepção', attr: 'SAB', ranks: 1, misc: 0, trained: false },
                    { id: 't10', name: 'Furtividade', attr: 'DES', ranks: 1, misc: 2, trained: false },
                    { id: 't11', name: 'Conhecimento', attr: 'INT', ranks: 3, misc: 1, trained: true },
                    { id: 't12', name: 'Acrobacia', attr: 'DES', ranks: 1, misc: 2, trained: false },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Magias & Poderes Conhecidos',
            shape: 'rectangle',
            x: 280,
            y: 534,
            w: 490,
            h: 340,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'powers',
                  items: [
                    { id: 'm1', name: 'Seta Infalível de Talude', cost: '1 PM', range: 'Médio', duration: 'Inst.', summary: 'Duas setas causam 1d4+1 de essência cada sem erro.' },
                    { id: 'm2', name: 'Armadura Arcana', cost: '1 PM', range: 'Pessoal', duration: 'Cena', summary: 'Concede +5 na Defesa até o fim da cena.' },
                    { id: 'm3', name: 'Explosão de Chamas', cost: '1 PM', range: '6m Cone', duration: 'Inst.', summary: '2d6 fogo (Reflexos reduz à metade).' },
                    { id: 'm4', name: 'Tatuagem Mística (Qareen)', cost: '0 PM*', range: 'Variável', duration: '—', summary: '1x por dia reduz custo de magia desejada em -1 PM.' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Equipamento, Tibares & Carga',
            shape: 'rectangle',
            x: 280,
            y: 886,
            w: 490,
            h: 204,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'ammo',
                  maxLoad: '10 espaços',
                  items: [
                    { id: 'a1', name: 'Poções de Mana (Cargas)', max: 4, current: 3, weight: 1 },
                    { id: 'a2', name: 'Espaços Ocupados (Mochila + Grimório)', max: 10, current: 4, weight: 4 },
                  ],
                },
              },
            ],
          },
        ],
      },
    ],
  };
}

export function createOsrPocketA5Document(): SheetDocument {
  const theme = 'parchment';
  return {
    id: uid('sheet'),
    name: 'Ficha de Bolso Meio A4 (OSR)',
    systemId: 'osr_a5',
    systemName: 'OSR / Old Dragon 2 (Meio A4)',
    paperTheme: theme,
    paperSize: 'a5',
    paperOrientation: 'portrait',
    paperScaleMode: 'expand',
    fontStyle: 'editorial',
    showGrid: false,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Frente · Meio A4 (A5)',
        zones: [
          {
            id: uid('zone'),
            title: 'Aventureiro OSR (Meio A4)',
            shape: 'banner',
            x: 16,
            y: 14,
            w: 527,
            h: 112,
            zIndex: 1,
            style: makeZoneStyle(theme, { borderWidth: 2, padding: 8 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'f1', label: 'Nome', value: 'Aldric de Pedra-Alta', span: 2 },
                    { id: 'f2', label: 'Nível / XP', value: '1 (0 XP)', span: 1 },
                    { id: 'f3', label: 'Raça & Classe', value: 'Anão Guerreiro', span: 2 },
                    { id: 'f4', label: 'Alinhamento', value: 'Ordeiro', span: 1 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Atributos',
            shape: 'rectangle',
            x: 16,
            y: 136,
            w: 230,
            h: 266,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 8 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'attributes',
                  mode: 'scoreMod',
                  items: [
                    { id: 'for', name: 'Força', abbr: 'FOR', value: 16 },
                    { id: 'des', name: 'Destreza', abbr: 'DES', value: 12 },
                    { id: 'con', name: 'Constituição', abbr: 'CON', value: 15 },
                    { id: 'int', name: 'Inteligência', abbr: 'INT', value: 10 },
                    { id: 'sab', name: 'Sabedoria', abbr: 'SAB', value: 11 },
                    { id: 'car', name: 'Carisma', abbr: 'CAR', value: 9 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Combate & Jogadas Proteção',
            shape: 'rectangle',
            x: 256,
            y: 136,
            w: 287,
            h: 266,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 8 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'derived',
                  columns: 3,
                  items: [
                    { id: 'ca', label: 'CA', value: '17', subtitle: 'Cota+Escudo' },
                    { id: 'pv', label: 'PV', value: '11 / 11', subtitle: '1d10+1' },
                    { id: 'ba', label: 'BA', value: '+1', subtitle: 'Corpo +4' },
                    { id: 'jpd', label: 'JPD', value: '14', subtitle: 'Destreza' },
                    { id: 'jpc', label: 'JPC', value: '12', subtitle: 'Constit.' },
                    { id: 'jps', label: 'JPS', value: '15', subtitle: 'Sabedoria' },
                  ],
                },
              },
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [{ id: 'torch', label: 'Tochas (6 turnos)', max: 6, current: 4, markerShape: 'box' }],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Armas & Ataques',
            shape: 'rectangle',
            x: 16,
            y: 414,
            w: 527,
            h: 138,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 8 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'table',
                  columns: ['Arma', 'Ataque', 'Dano', 'Notas'],
                  rows: [
                    ['Machado de Batalha', '+4', '1d8+3', '1 mão'],
                    ['Machadinha Arrem.', '+2', '1d6+3', '6/12m'],
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Mochila, Moedas & Notas',
            shape: 'rectangle',
            x: 16,
            y: 564,
            w: 527,
            h: 214,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 8 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'richtext',
                  content: 'Ouro: 35 PO · Rações (4 dias) · Corda 15m · Pé de Cabra\nInfravisão 18m · Detectar armadilhas em pedra (1-2 em 1d6)',
                  align: 'left',
                  size: 'sm',
                  lineStyle: 'lined',
                },
              },
            ],
          },
        ],
      },
    ],
  };
}

export function createVampireStorytellerDocument(): SheetDocument {
  const theme = 'obsidian';
  return {
    id: uid('sheet'),
    name: 'Membro Storyteller / Vampiro',
    systemId: 'vampire',
    systemName: 'Storyteller / Vampiro (d10)',
    paperTheme: theme,
    fontStyle: 'editorial',
    showGrid: false,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Página 1 · Membro da Noite',
        zones: [
          {
            id: uid('zone'),
            title: 'Identidade da Coterie',
            shape: 'banner',
            x: 24,
            y: 16,
            w: 576,
            h: 130,
            zIndex: 1,
            style: makeZoneStyle(theme, { borderWidth: 2 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'v1', label: 'Nome', value: 'Julian Nocturne', span: 2 },
                    { id: 'v2', label: 'Clã', value: 'Toreador', span: 1 },
                    { id: 'v3', label: 'Geração', value: '12ª (Potência 1)', span: 1 },
                    { id: 'v4', label: 'Predador', value: 'Sereia', span: 1 },
                    { id: 'v5', label: 'Ambição', value: 'Controlar a Galeria Central', span: 1 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Selo do Clã',
            shape: 'doubleCircle',
            x: 616,
            y: 16,
            w: 154,
            h: 154,
            zIndex: 2,
            style: makeZoneStyle(theme, { showHeader: false, borderWidth: 2, padding: 14 }),
            widgets: [
              { id: uid('w'), data: { type: 'icon', iconName: 'Droplet', color: '#DC2626', size: 48, label: 'Sangue' } },
            ],
          },
          {
            id: uid('zone'),
            title: 'Atributos (1–5 Pontos)',
            shape: 'rectangle',
            x: 24,
            y: 156,
            w: 312,
            h: 378,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'attributes',
                  mode: 'dots',
                  items: [
                    { id: 'a1', name: 'Força', abbr: 'FÍS', value: 2, max: 5 },
                    { id: 'a2', name: 'Destreza', abbr: 'FÍS', value: 3, max: 5 },
                    { id: 'a3', name: 'Vigor', abbr: 'FÍS', value: 2, max: 5 },
                    { id: 'a4', name: 'Carisma', abbr: 'SOC', value: 4, max: 5 },
                    { id: 'a5', name: 'Manipulação', abbr: 'SOC', value: 3, max: 5 },
                    { id: 'a6', name: 'Autocontrole', abbr: 'SOC', value: 3, max: 5 },
                    { id: 'a7', name: 'Inteligência', abbr: 'MEN', value: 2, max: 5 },
                    { id: 'a8', name: 'Raciocínio', abbr: 'MEN', value: 3, max: 5 },
                    { id: 'a9', name: 'Determinação', abbr: 'MEN', value: 2, max: 5 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Vitalidade, Vontade & Fome',
            shape: 'rectangle',
            x: 352,
            y: 184,
            w: 418,
            h: 230,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [
                    { id: 'vit', label: 'Vitalidade (Vigor + 3)', max: 5, current: 0, markerShape: 'box' },
                    { id: 'fvo', label: 'Força de Vontade', max: 5, current: 5, markerShape: 'circle' },
                    { id: 'hum', label: 'Humanidade', max: 10, current: 7, markerShape: 'box' },
                    { id: 'fom', label: 'Fome (Dados de Sangue)', max: 5, current: 1, markerShape: 'diamond' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Disciplinas & Poderes de Sangue',
            shape: 'rectangle',
            x: 352,
            y: 428,
            w: 418,
            h: 320,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'powers',
                  items: [
                    { id: 'd1', name: 'Presença · Fascínio', cost: 'Grátis', range: 'Cena', duration: 'Cena', summary: 'Soma pontos de Presença em testes sociais de atração.' },
                    { id: 'd2', name: 'Rapidez · Graça Felina', cost: 'Grátis', range: 'Pessoal', duration: 'Passivo', summary: 'Equilíbrio perfeito sobre superfícies estreitas.' },
                    { id: 'd3', name: 'Auspícios · Sentidos Aguçados', cost: 'Grátis', range: 'Pessoal', duration: 'Cena', summary: 'Soma Auspícios à Percepção em testes sensoriais.' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Habilidades Principais',
            shape: 'rectangle',
            x: 24,
            y: 548,
            w: 312,
            h: 350,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'skills',
                  mode: 'ranks',
                  showAttr: true,
                  showTrained: false,
                  items: [
                    { id: 'h1', name: 'Etiqueta', attr: 'SOC', ranks: 3, misc: 0 },
                    { id: 'h2', name: 'Persuasão', attr: 'SOC', ranks: 3, misc: 0 },
                    { id: 'h3', name: 'Performance', attr: 'SOC', ranks: 3, misc: 0 },
                    { id: 'h4', name: 'Sagacidade', attr: 'MEN', ranks: 2, misc: 0 },
                    { id: 'h5', name: 'Furtividade', attr: 'FÍS', ranks: 2, misc: 0 },
                    { id: 'h6', name: 'Armas Fogo', attr: 'FÍS', ranks: 2, misc: 0 },
                    { id: 'h7', name: 'Manha', attr: 'SOC', ranks: 2, misc: 0 },
                    { id: 'h8', name: 'Ocultismo', attr: 'MEN', ranks: 1, misc: 0 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Conhecimentos, Pedras de Toque & Anotações',
            shape: 'rectangle',
            x: 352,
            y: 764,
            w: 418,
            h: 134,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'richtext',
                  content: 'Pedra de Toque: Clara (irmã mais nova).\nRefúgio: Apartamento coberto na Zona Sul.',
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

export function createA3PanoramaDocument(): SheetDocument {
  const theme = 'dossier';
  return {
    id: uid('sheet'),
    name: 'Ficha Panorâmica A3 Paisagem',
    systemId: 'a3_panorama',
    systemName: 'Universal / A3 Panorâmica',
    paperTheme: theme,
    paperSize: 'a3',
    paperOrientation: 'landscape',
    paperScaleMode: 'expand',
    fontStyle: 'editorial',
    showGrid: true,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Folha Única A3 (420×297 mm)',
        zones: [
          {
            id: uid('zone'),
            title: 'Identificação Geral',
            shape: 'banner',
            x: 24,
            y: 18,
            w: 1340,
            h: 132,
            zIndex: 1,
            style: makeZoneStyle(theme, { borderWidth: 2 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'f1', label: 'Nome do Personagem', value: 'Comandante Helena Vance', span: 2 },
                    { id: 'f2', label: 'Sistema / Posto', value: 'Campanha Aberta', span: 1 },
                    { id: 'f3', label: 'Arquétipo / Classe', value: 'Estrategista & Exploradora', span: 2 },
                    { id: 'f4', label: 'Jogador', value: '', span: 1 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Retrato',
            shape: 'arched',
            x: 1384,
            y: 24,
            w: 176,
            h: 184,
            zIndex: 2,
            style: makeZoneStyle(theme, { showHeader: false, borderWidth: 2, padding: 6 }),
            widgets: [
              { id: uid('w'), data: { type: 'image', dataUrl: '', fit: 'cover', caption: 'Retrato' } },
            ],
          },
          {
            id: uid('zone'),
            title: 'Atributos & Perícias',
            shape: 'rectangle',
            x: 24,
            y: 162,
            w: 360,
            h: 710,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'attributes',
                  mode: 'die',
                  items: [
                    { id: 'a1', name: 'Agilidade', abbr: 'AGI', value: 8, die: 'd8' },
                    { id: 'a2', name: 'Astúcia', abbr: 'AST', value: 8, die: 'd8' },
                    { id: 'a3', name: 'Espírito', abbr: 'ESP', value: 6, die: 'd6' },
                    { id: 'a4', name: 'Força', abbr: 'FOR', value: 6, die: 'd6' },
                    { id: 'a5', name: 'Vigor', abbr: 'VIG', value: 6, die: 'd6' },
                  ],
                },
              },
              {
                id: uid('w'),
                data: { type: 'divider', label: 'Perícias', style: 'ornate' },
              },
              {
                id: uid('w'),
                data: {
                  type: 'skills',
                  mode: 'die',
                  showAttr: true,
                  showTrained: true,
                  columns: 2,
                  items: [
                    { id: 's1', name: 'Atletismo', attr: 'AGI', die: 'd6', trained: true },
                    { id: 's2', name: 'Perceber', attr: 'AST', die: 'd8', trained: true },
                    { id: 's3', name: 'Lutar', attr: 'AGI', die: 'd8', trained: false },
                    { id: 's4', name: 'Atirar', attr: 'AGI', die: 'd8', trained: false },
                    { id: 's5', name: 'Persuasão', attr: 'ESP', die: 'd6', trained: true },
                    { id: 's6', name: 'Furtividade', attr: 'AGI', die: 'd6', trained: true },
                    { id: 's7', name: 'Sobrevivência', attr: 'AST', die: 'd6', trained: false },
                    { id: 's8', name: 'Cura', attr: 'AST', die: 'd4', trained: false },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Combate, Poderes & Munição',
            shape: 'rectangle',
            x: 404,
            y: 162,
            w: 560,
            h: 710,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'derived',
                  columns: 4,
                  items: [
                    { id: 'd1', label: 'Movimento', value: '6"', subtitle: 'Base' },
                    { id: 'd2', label: 'Aparar', value: '6', subtitle: 'Escudo' },
                    { id: 'd3', label: 'Resistência', value: '8 (3)', subtitle: 'Armadura' },
                    { id: 'd4', label: 'Carga Máx.', value: '15 kg', subtitle: 'Força d6' },
                  ],
                },
              },
              {
                id: uid('w'),
                data: {
                  type: 'table',
                  columns: ['Arma / Ataque', 'Alcance', 'Dano', 'Notas'],
                  rows: [
                    ['Carabina Tática', '24/48/96', '2d8', 'PA 2'],
                    ['Lâmina de Combate', 'Corpo', 'For+d6', 'Leve'],
                  ],
                },
              },
              {
                id: uid('w'),
                data: {
                  type: 'ammo',
                  maxLoad: '15 kg',
                  items: [
                    { id: 'am1', name: 'Cartuchos Carabina', max: 15, current: 15, weight: 1 },
                    { id: 'am2', name: 'Granadas / Suprimentos', max: 6, current: 4, weight: 2 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Mapa Tático / Esboço Livre & Anotações',
            shape: 'rectangle',
            x: 984,
            y: 224,
            w: 576,
            h: 648,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: { type: 'drawing', dataUrl: '', height: 260 },
              },
              {
                id: uid('w'),
                data: { type: 'divider', label: 'Diário de Bordo', style: 'double' },
              },
              {
                id: uid('w'),
                data: {
                  type: 'richtext',
                  content: 'Espaço panorâmico A3 ideal para esboçar mapas de masmorra, facções e anotações de mesa.',
                  align: 'left',
                  size: 'base',
                  lineStyle: 'dotted',
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Selo da Expedição',
            shape: 'doubleCircle',
            x: 104,
            y: 894,
            w: 204,
            h: 204,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 14 }),
            widgets: [{ id: uid('w'), data: { type: 'icon', iconName: 'D20', color: '#1E3A5F', size: 52, label: 'Dado da Mesa' } }],
          },
          {
            id: uid('zone'),
            title: 'Relógio de Missão',
            shape: 'circle',
            x: 684,
            y: 894,
            w: 204,
            h: 204,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 14 }),
            widgets: [{ id: uid('w'), data: { type: 'clock', segments: 8, filled: 2, caption: 'Objetivo Principal', color: '#1E3A5F' } }],
          },
          {
            id: uid('zone'),
            title: 'Ameaça Global',
            shape: 'circle',
            x: 1264,
            y: 894,
            w: 204,
            h: 204,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 14 }),
            widgets: [{ id: uid('w'), data: { type: 'clock', segments: 6, filled: 1, caption: 'Tensão', color: '#B43E2B' } }],
          },
        ],
      },
    ],
  };
}
