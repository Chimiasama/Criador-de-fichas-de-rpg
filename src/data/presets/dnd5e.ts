import { SheetDocument } from '../../types/sheet';
import { uid } from '../../utils/storage';
import { makeZoneStyle } from './themes';

export function createDnd5eDocument(): SheetDocument {
  const theme = 'crisp';
  return {
    id: uid('sheet'),
    name: 'Herói D&D 5e (OGL)',
    systemId: 'dnd5e',
    systemName: 'D&D 5ª Edição (OGL SRD)',
    paperTheme: theme,
    fontStyle: 'modern',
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
            title: 'Personagem (5e)',
            shape: 'banner',
            x: 24,
            y: 20,
            w: 580,
            h: 128,
            zIndex: 1,
            style: makeZoneStyle(theme, { borderWidth: 2 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'f1', label: 'Nome', value: 'Lyra Folha-de-Prata', span: 2 },
                    { id: 'f2', label: 'Classe & Nível', value: 'Patrulheira 5', span: 1 },
                    { id: 'f3', label: 'Espécie / Raça', value: 'Elfa da Floresta', span: 1 },
                    { id: 'f4', label: 'Antecedente', value: 'Forasteira', span: 1 },
                    { id: 'f5', label: 'Bônus Proficiência', value: '+3', span: 1 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Retrato',
            shape: 'circle',
            x: 620,
            y: 16,
            w: 150,
            h: 150,
            zIndex: 2,
            style: makeZoneStyle(theme, { showHeader: false, borderWidth: 2, padding: 6 }),
            widgets: [
              {
                id: uid('w'),
                data: { type: 'image', dataUrl: '', fit: 'cover', caption: 'Retrato' },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Atributos',
            shape: 'rectangle',
            x: 24,
            y: 164,
            w: 224,
            h: 310,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'attributes',
                  mode: 'scoreMod',
                  items: [
                    { id: 'str', name: 'Força', abbr: 'FOR', value: 12 },
                    { id: 'dex', name: 'Destreza', abbr: 'DES', value: 18 },
                    { id: 'con', name: 'Constituição', abbr: 'CON', value: 14 },
                    { id: 'int', name: 'Inteligência', abbr: 'INT', value: 10 },
                    { id: 'wis', name: 'Sabedoria', abbr: 'SAB', value: 16 },
                    { id: 'cha', name: 'Carisma', abbr: 'CAR', value: 10 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Combate & Vida',
            shape: 'rectangle',
            x: 264,
            y: 176,
            w: 506,
            h: 132,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'derived',
                  columns: 4,
                  items: [
                    { id: 'ca', label: 'CA', value: '16', subtitle: 'Couro Batido' },
                    { id: 'init', label: 'Iniciativa', value: '+4', subtitle: 'DES +4' },
                    { id: 'spd', label: 'Deslocamento', value: '10,5m', subtitle: 'Elfa' },
                    { id: 'hp', label: 'PV Máximo', value: '44', subtitle: '5d10 Dados Vida' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Salvaguardas & Testes contra Morte',
            shape: 'rectangle',
            x: 264,
            y: 320,
            w: 506,
            h: 156,
            zIndex: 1,
            style: makeZoneStyle(theme, { padding: 10 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [
                    { id: 'ds_ok', label: 'Sucessos contra Morte', max: 3, current: 0, markerShape: 'circle' },
                    { id: 'ds_fail', label: 'Falhas contra Morte', max: 3, current: 0, markerShape: 'diamond' },
                    { id: 'insp', label: 'Inspiração Heroica', max: 1, current: 1, markerShape: 'box' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Perícias (18)',
            shape: 'rectangle',
            x: 24,
            y: 488,
            w: 264,
            h: 590,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'skills',
                  mode: 'ranks',
                  showAttr: true,
                  showTrained: true,
                  items: [
                    { id: 'k1', name: 'Acrobacia', attr: 'DES', ranks: 3, misc: 0, trained: true },
                    { id: 'k2', name: 'Arcanismo', attr: 'INT', ranks: 0, misc: 0, trained: false },
                    { id: 'k3', name: 'Atletismo', attr: 'FOR', ranks: 3, misc: 0, trained: true },
                    { id: 'k4', name: 'Atuação', attr: 'CAR', ranks: 0, misc: 0, trained: false },
                    { id: 'k5', name: 'Enganação', attr: 'CAR', ranks: 0, misc: 0, trained: false },
                    { id: 'k6', name: 'Furtividade', attr: 'DES', ranks: 3, misc: 0, trained: true },
                    { id: 'k7', name: 'História', attr: 'INT', ranks: 0, misc: 0, trained: false },
                    { id: 'k8', name: 'Intimidação', attr: 'CAR', ranks: 0, misc: 0, trained: false },
                    { id: 'k9', name: 'Intuição', attr: 'SAB', ranks: 0, misc: 0, trained: false },
                    { id: 'k10', name: 'Investigação', attr: 'INT', ranks: 0, misc: 0, trained: false },
                    { id: 'k11', name: 'Lidar com Animais', attr: 'SAB', ranks: 3, misc: 0, trained: true },
                    { id: 'k12', name: 'Medicina', attr: 'SAB', ranks: 0, misc: 0, trained: false },
                    { id: 'k13', name: 'Natureza', attr: 'INT', ranks: 3, misc: 0, trained: true },
                    { id: 'k14', name: 'Percepção', attr: 'SAB', ranks: 3, misc: 0, trained: true },
                    { id: 'k15', name: 'Persuasão', attr: 'CAR', ranks: 0, misc: 0, trained: false },
                    { id: 'k16', name: 'Prestidigitação', attr: 'DES', ranks: 0, misc: 0, trained: false },
                    { id: 'k17', name: 'Religião', attr: 'INT', ranks: 0, misc: 0, trained: false },
                    { id: 'k18', name: 'Sobrevivência', attr: 'SAB', ranks: 3, misc: 0, trained: true },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Ataques & Conjuração',
            shape: 'rectangle',
            x: 304,
            y: 488,
            w: 466,
            h: 220,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'table',
                  columns: ['Ataque / Magia', 'Bônus', 'Dano / Tipo'],
                  rows: [
                    ['Arco Longo', '+9', '1d8+4 Perfurante'],
                    ['Espadas Curtas (2x)', '+7', '1d6+4 Perfurante'],
                    ['Marca do Caçador', 'Conc.', '+1d6 Dano extra'],
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Características & Talentos',
            shape: 'rectangle',
            x: 304,
            y: 724,
            w: 466,
            h: 354,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'traits',
                  items: [
                    { id: 'f1', title: 'Estilo de Luta: Arquearia', category: 'Patrulheiro', description: '+2 nas jogadas de ataque com armas à distância.' },
                    { id: 'f2', title: 'Ataque Extra', category: 'Patrulheiro Nv.5', description: 'Ataca duas vezes ao usar a ação Atacar.' },
                    { id: 'f3', title: 'Atirador Aguçado', category: 'Talento', description: 'Ignora cobertura parcial/três quartos; -5 ataque para +10 dano.' },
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
