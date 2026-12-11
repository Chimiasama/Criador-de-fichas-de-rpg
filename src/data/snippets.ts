import { WidgetData } from '../types/sheet';
import { uid } from '../utils/storage';

export interface SystemSnippet {
  id: string;
  systemTag: string;
  title: string;
  description: string;
  createWidget: () => { title: string; data: WidgetData };
}

export const SYSTEM_SNIPPETS: SystemSnippet[] = [
  {
    id: 'swade-attrs',
    systemTag: 'SWADE',
    title: '5 Atributos SWADE (d4–d12)',
    description: 'Agilidade, Astúcia, Espírito, Força e Vigor',
    createWidget: () => ({
      title: 'Atributos SWADE',
      data: {
        type: 'attributes',
        mode: 'die',
        items: [
          { id: uid('a'), name: 'Agilidade', abbr: 'AGI', value: 6, die: 'd6' },
          { id: uid('a'), name: 'Astúcia', abbr: 'AST', value: 6, die: 'd6' },
          { id: uid('a'), name: 'Espírito', abbr: 'ESP', value: 6, die: 'd6' },
          { id: uid('a'), name: 'Força', abbr: 'FOR', value: 6, die: 'd6' },
          { id: uid('a'), name: 'Vigor', abbr: 'VIG', value: 6, die: 'd6' },
        ],
      },
    }),
  },
  {
    id: 'swade-core-skills',
    systemTag: 'SWADE',
    title: 'Perícias Básicas & Combate SWADE',
    description: '5 Perícias Básicas (d4) + Lutar, Atirar, Cura, Intimidação, etc.',
    createWidget: () => ({
      title: 'Perícias SWADE',
      data: {
        type: 'skills',
        mode: 'die',
        showAttr: true,
        showTrained: true,
        items: [
          { id: uid('s'), name: 'Atletismo', attr: 'AGI', die: 'd4', trained: true },
          { id: uid('s'), name: 'Conhecimento Geral', attr: 'AST', die: 'd4', trained: true },
          { id: uid('s'), name: 'Perceber', attr: 'AST', die: 'd4', trained: true },
          { id: uid('s'), name: 'Persuasão', attr: 'ESP', die: 'd4', trained: true },
          { id: uid('s'), name: 'Furtividade', attr: 'AGI', die: 'd4', trained: true },
          { id: uid('s'), name: 'Lutar', attr: 'AGI', die: 'd6', trained: false },
          { id: uid('s'), name: 'Atirar', attr: 'AGI', die: 'd6', trained: false },
          { id: uid('s'), name: 'Conjuração', attr: 'AST', die: 'd4-2', trained: false },
          { id: uid('s'), name: 'Cura', attr: 'AST', die: 'd4-2', trained: false },
          { id: uid('s'), name: 'Intimidação', attr: 'ESP', die: 'd4-2', trained: false },
          { id: uid('s'), name: 'Ocultismo', attr: 'AST', die: 'd4-2', trained: false },
          { id: uid('s'), name: 'Sobrevivência', attr: 'AST', die: 'd4-2', trained: false },
        ],
      },
    }),
  },
  {
    id: 'swade-wounds',
    systemTag: 'SWADE',
    title: 'Ferimentos, Fadiga & Benesses',
    description: 'Trilhas oficiais SWADE (-1, -2, -3, Incap.) e contadores de Benesses',
    createWidget: () => ({
      title: 'Condição & Benesses',
      data: {
        type: 'tracker',
        rows: [
          { id: uid('r'), label: 'Ferimentos', max: 4, current: 0, stepLabels: ['-1', '-2', '-3', 'Incap.'], markerShape: 'box' },
          { id: uid('r'), label: 'Fadiga', max: 3, current: 0, stepLabels: ['-1', '-2', 'Incap.'], markerShape: 'circle' },
          { id: uid('r'), label: 'Benesses', max: 5, current: 3, markerShape: 'circle' },
        ],
      },
    }),
  },
  {
    id: 'swade-derived',
    systemTag: 'SWADE',
    title: 'Derivados SWADE (Mov/Aparar/Resist.)',
    description: 'Movimentação, Aparar, Resistência (Armadura) e Tamanho',
    createWidget: () => ({
      title: 'Estatísticas Derivadas',
      data: {
        type: 'derived',
        columns: 2,
        items: [
          { id: uid('d'), label: 'Movimentação', value: '6"', subtitle: 'Corrida d6' },
          { id: uid('d'), label: 'Aparar', value: '5', subtitle: '2 + Lutar/2' },
          { id: uid('d'), label: 'Resistência', value: '5 (0)', subtitle: '2 + Vig/2 + Arm' },
          { id: uid('d'), label: 'Tamanho', value: '0', subtitle: 'Padrão' },
        ],
      },
    }),
  },
  {
    id: 'dnd35-attrs',
    systemTag: 'D&D 3.5 OGL',
    title: '6 Atributos D&D (FOR a CAR)',
    description: 'Força, Destreza, Constituição, Inteligência, Sabedoria, Carisma',
    createWidget: () => ({
      title: 'Atributos D&D',
      data: {
        type: 'attributes',
        mode: 'scoreMod',
        items: [
          { id: uid('a'), name: 'Força', abbr: 'FOR', value: 10 },
          { id: uid('a'), name: 'Destreza', abbr: 'DES', value: 10 },
          { id: uid('a'), name: 'Constituição', abbr: 'CON', value: 10 },
          { id: uid('a'), name: 'Inteligência', abbr: 'INT', value: 10 },
          { id: uid('a'), name: 'Sabedoria', abbr: 'SAB', value: 10 },
          { id: uid('a'), name: 'Carisma', abbr: 'CAR', value: 10 },
        ],
      },
    }),
  },
  {
    id: 'dnd35-saves',
    systemTag: 'D&D 3.5 OGL',
    title: 'Resistências (Fort / Ref / Von)',
    description: 'Tabela Fortitude, Reflexos e Vontade com Base + Atrib + Mág',
    createWidget: () => ({
      title: 'Testes de Resistência',
      data: {
        type: 'table',
        columns: ['Resistência', 'Total', 'Base', 'Atrib.', 'Mág.', 'Outros'],
        rows: [
          ['Fortitude (CON)', '+0', '0', '0', '0', '0'],
          ['Reflexos (DES)', '+0', '0', '0', '0', '0'],
          ['Vontade (SAB)', '+0', '0', '0', '0', '0'],
        ],
      },
    }),
  },
  {
    id: 'coc-chars',
    systemTag: 'Cthulhu 7e',
    title: '8 Características CoC 7e (1/2 e 1/5)',
    description: 'FOR, CON, TAM, DES, APA, INT, POD, EDU com limiares automáticos',
    createWidget: () => ({
      title: 'Características',
      data: {
        type: 'attributes',
        mode: 'percent',
        items: [
          { id: uid('a'), name: 'Força', abbr: 'FOR', value: 50 },
          { id: uid('a'), name: 'Constituição', abbr: 'CON', value: 50 },
          { id: uid('a'), name: 'Tamanho', abbr: 'TAM', value: 50 },
          { id: uid('a'), name: 'Destreza', abbr: 'DES', value: 50 },
          { id: uid('a'), name: 'Aparência', abbr: 'APA', value: 50 },
          { id: uid('a'), name: 'Inteligência', abbr: 'INT', value: 60 },
          { id: uid('a'), name: 'Poder', abbr: 'POD', value: 50 },
          { id: uid('a'), name: 'Educação', abbr: 'EDU', value: 60 },
        ],
      },
    }),
  },
  {
    id: 'blades-clock',
    systemTag: 'Blades / Universal',
    title: 'Relógio de Progresso Circular',
    description: 'Relógio interativo de 6 fatias clicáveis',
    createWidget: () => ({
      title: 'Relógio de Progresso',
      data: {
        type: 'clock',
        segments: 6,
        filled: 0,
        caption: 'Objetivo / Ameaça',
        color: '#B43E2B',
      },
    }),
  },
  {
    id: 'swade-powers',
    systemTag: 'SWADE / Fantasia',
    title: 'Poderes & Magias Estruturados',
    description: 'Lista com Nome, Custo (PP), Alcance, Duração e Efeito',
    createWidget: () => ({
      title: 'Poderes & Magias',
      data: {
        type: 'powers',
        items: [
          { id: uid('pw'), name: 'Raio (Bolt)', cost: '1 PP', range: '24/48/96', duration: 'Inst.', summary: 'Dano 2d6 (3d6 com +1 PP) ou 3 raios.' },
          { id: uid('pw'), name: 'Deflexão', cost: '3 PP', range: 'Toque', duration: '5 rod.', summary: '-2 nos ataques recebidos (-4 com Ampliação).' },
        ],
      },
    }),
  },
  {
    id: 'ammo-load',
    systemTag: 'Universal / Combate',
    title: 'Munição, Cargas & Limite de Peso',
    description: 'Caixinhas riscáveis para balas/flechas + somatório de peso',
    createWidget: () => ({
      title: 'Munição & Carga',
      data: {
        type: 'ammo',
        maxLoad: '15 kg',
        items: [
          { id: uid('am'), name: 'Revólver .45 (Tambor)', max: 6, current: 6, weight: 1.5 },
          { id: uid('am'), name: 'Munição Reserva', max: 18, current: 18, weight: 0.5 },
          { id: uid('am'), name: 'Rações de Viagem', max: 5, current: 5, weight: 2 },
        ],
      },
    }),
  },
  {
    id: '3det-attrs',
    systemTag: '3DeT Victory',
    title: 'Atributos 3DeT (Poder, Hab., Resist.)',
    description: 'Os 3 atributos centrais + PV, PM e PA',
    createWidget: () => ({
      title: 'Atributos 3DeT',
      data: {
        type: 'attributes',
        mode: 'value',
        items: [
          { id: uid('a'), name: 'Poder', abbr: 'POD', value: 2 },
          { id: uid('a'), name: 'Habilidade', abbr: 'HAB', value: 3 },
          { id: uid('a'), name: 'Resistência', abbr: 'RES', value: 2 },
        ],
      },
    }),
  },
  {
    id: 'vampire-tracks',
    systemTag: 'Vampiro / Storyteller',
    title: 'Trilhas Vitalidade, Vontade & Fome',
    description: 'Marcadores clicáveis para mesas Storyteller / V5',
    createWidget: () => ({
      title: 'Condição & Sangue',
      data: {
        type: 'tracker',
        rows: [
          { id: uid('r'), label: 'Vitalidade', max: 7, current: 0, markerShape: 'box' },
          { id: uid('r'), label: 'Força de Vontade', max: 7, current: 5, markerShape: 'circle' },
          { id: uid('r'), label: 'Fome', max: 5, current: 1, markerShape: 'diamond' },
        ],
      },
    }),
  },
  {
    id: 'swade-advances',
    systemTag: 'SWADE',
    title: 'Avanços & Postos (Novato a Lendário)',
    description: 'Caixinhas clicáveis de progressão por Posto no SWADE',
    createWidget: () => ({
      title: 'Avanços & Postos',
      data: {
        type: 'advances',
        items: [
          { id: uid('adv'), rank: 'Novato', note: '', done: false },
          { id: uid('adv'), rank: 'Novato', note: '', done: false },
          { id: uid('adv'), rank: 'Novato', note: '', done: false },
          { id: uid('adv'), rank: 'Experiente', note: '', done: false },
          { id: uid('adv'), rank: 'Experiente', note: '', done: false },
        ],
      },
    }),
  },
];
