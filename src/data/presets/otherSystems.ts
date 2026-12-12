import { SheetDocument } from '../../types/sheet';
import { uid } from '../../utils/storage';
import { makeZoneStyle } from './themes';

export function createCoc7eDocument(): SheetDocument {
  const theme = 'dossier';
  return {
    id: uid('sheet'),
    name: 'Investigador Cthulhu 7e',
    systemId: 'coc7e',
    systemName: 'Chamado de Cthulhu 7ª Ed.',
    paperTheme: theme,
    fontStyle: 'editorial',
    showGrid: false,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Dossiê do Investigador',
        zones: [
          {
            id: uid('zone'),
            title: 'Arquivo Confidencial',
            shape: 'banner',
            x: 24,
            y: 20,
            w: 580,
            h: 130,
            zIndex: 1,
            style: makeZoneStyle(theme, { borderWidth: 2 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'f1', label: 'Nome do Investigador', value: 'Dr. Arthur Pendelton', span: 2 },
                    { id: 'f2', label: 'Idade / Sexo', value: '38 · M', span: 1 },
                    { id: 'f3', label: 'Ocupação', value: 'Arqueólogo / Antropólogo', span: 2 },
                    { id: 'f4', label: 'Residência', value: 'Arkham, MA', span: 1 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Foto 3x4',
            shape: 'arched',
            x: 620,
            y: 18,
            w: 150,
            h: 162,
            zIndex: 2,
            style: makeZoneStyle(theme, { showHeader: false, borderWidth: 2, padding: 6 }),
            widgets: [
              {
                id: uid('w'),
                data: { type: 'image', dataUrl: '', fit: 'cover', caption: 'Foto do Dossiê' },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Características (Valor · 1/2 · 1/5)',
            shape: 'rectangle',
            x: 24,
            y: 166,
            w: 316,
            h: 356,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'attributes',
                  mode: 'percent',
                  items: [
                    { id: 'for', name: 'Força', abbr: 'FOR', value: 50 },
                    { id: 'con', name: 'Constituição', abbr: 'CON', value: 60 },
                    { id: 'tam', name: 'Tamanho', abbr: 'TAM', value: 55 },
                    { id: 'des', name: 'Destreza', abbr: 'DES', value: 65 },
                    { id: 'apa', name: 'Aparência', abbr: 'APA', value: 50 },
                    { id: 'int', name: 'Inteligência', abbr: 'INT', value: 80 },
                    { id: 'pod', name: 'Poder', abbr: 'POD', value: 70 },
                    { id: 'edu', name: 'Educação', abbr: 'EDU', value: 85 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Estado Vital & Sanidade',
            shape: 'rectangle',
            x: 356,
            y: 194,
            w: 414,
            h: 188,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'derived',
                  columns: 3,
                  items: [
                    { id: 'hp', label: 'Pontos de Vida', value: '11 / 11', subtitle: '(CON+TAM)/10' },
                    { id: 'san', label: 'Sanidade', value: '68 / 99', subtitle: 'Inicial = POD' },
                    { id: 'mp', label: 'Pontos Magia', value: '14 / 14', subtitle: 'POD / 5' },
                    { id: 'luck', label: 'Sorte', value: '55', subtitle: 'Testável' },
                    { id: 'db', label: 'Dano Bônus', value: '0', subtitle: 'Corpo 0' },
                    { id: 'mov', label: 'Movimento', value: '8', subtitle: 'Padrão' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Traumas & Condições',
            shape: 'rectangle',
            x: 356,
            y: 396,
            w: 414,
            h: 126,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [
                    { id: 'san_l', label: 'Insanidade Temp. / Indef.', max: 2, current: 0, stepLabels: ['Temp.', 'Indef.'], markerShape: 'box' },
                    { id: 'lw', label: 'Lesão Grave', max: 1, current: 0, stepLabels: ['Grave'], markerShape: 'diamond' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Perícias do Investigador (%)',
            shape: 'rectangle',
            x: 24,
            y: 536,
            w: 360,
            h: 550,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'skills',
                  mode: 'percent',
                  showAttr: false,
                  showTrained: true,
                  items: [
                    { id: 'c1', name: 'Encontrar (Spot Hidden)', attr: '—', base: 70, trained: true },
                    { id: 'c2', name: 'Usar Bibliotecas', attr: '—', base: 75, trained: true },
                    { id: 'c3', name: 'Ouvir (Listen)', attr: '—', base: 55, trained: false },
                    { id: 'c4', name: 'Psicologia', attr: '—', base: 60, trained: true },
                    { id: 'c5', name: 'Arqueologia', attr: '—', base: 70, trained: true },
                    { id: 'c6', name: 'História', attr: '—', base: 65, trained: true },
                    { id: 'c7', name: 'Ocultismo', attr: '—', base: 45, trained: false },
                    { id: 'c8', name: 'Persuasão', attr: '—', base: 50, trained: false },
                    { id: 'c9', name: 'Furtividade', attr: '—', base: 40, trained: false },
                    { id: 'c10', name: 'Esquiva', attr: '—', base: 32, trained: false },
                    { id: 'c11', name: 'Armas de Fogo (Pistola)', attr: '—', base: 45, trained: false },
                    { id: 'c12', name: 'Primeiros Socorros', attr: '—', base: 50, trained: false },
                    { id: 'c13', name: 'Mitos de Cthulhu', attr: '—', base: 4, trained: false },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Armas & Equipamentos',
            shape: 'rectangle',
            x: 400,
            y: 536,
            w: 370,
            h: 210,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'table',
                  columns: ['Arma', 'Perícia', 'Dano', 'Alcance', 'Mun.'],
                  rows: [
                    ['Revólver .38', '45%', '1d10', '15 m', '6'],
                    ['Faca de Campo', '25%', '1d4+DB', 'Toque', '—'],
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Histórico, Crenças & Fobias',
            shape: 'rectangle',
            x: 400,
            y: 760,
            w: 370,
            h: 326,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'richtext',
                  content:
                    'Ideologia: A ciência ainda não explicou as ruínas pré-humanas.\n\nPessoas Significativas: Prof. Henry Armitage (Universidade Miskatonic).\n\nFobias / Manias: Claustrofobia leve em catacumbas.',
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

export function createFateDocument(): SheetDocument {
  const theme = 'crisp';
  return {
    id: uid('sheet'),
    name: 'Personagem Fate Core',
    systemId: 'fate',
    systemName: 'Fate Core (Sistema Básico)',
    paperTheme: theme,
    fontStyle: 'modern',
    showGrid: false,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Ficha Fate',
        zones: [
          {
            id: uid('zone'),
            title: 'Identidade',
            shape: 'banner',
            x: 24,
            y: 20,
            w: 550,
            h: 112,
            zIndex: 1,
            style: makeZoneStyle(theme, { borderWidth: 2 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'f1', label: 'Nome', value: 'Capitão Cassian Vale', span: 2 },
                    { id: 'f2', label: 'Recarga', value: '3', span: 1 },
                    { id: 'f3', label: 'Descrição', value: 'Contrabandista carismático de dirigíveis aéreos', span: 3 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Pontos de Destino',
            shape: 'circle',
            x: 594,
            y: 18,
            w: 172,
            h: 172,
            zIndex: 2,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 18, borderWidth: 2 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [{ id: 'fp', label: 'Destino Atual', max: 5, current: 3, markerShape: 'circle' }],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Aspectos',
            shape: 'rectangle',
            x: 24,
            y: 148,
            w: 550,
            h: 358,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'traits',
                  items: [
                    { id: 'a1', title: 'Piloto Ás do Vento Carmesim', category: 'Conceito Principal', description: 'Melhor navegador das rotas tempestuosas.' },
                    { id: 'a2', title: 'Dívida de Sangue com a Guilda do Ferro', category: 'Dificuldade', description: 'Caçadores aparecem sempre no pior momento.' },
                    { id: 'a3', title: 'Sempre Tenho um Plano B (Arriscado)', category: 'Aspecto', description: 'Improvisa soluções absurdas sob pressão.' },
                    { id: 'a4', title: 'Fiel à Tripulação Acima de Tudo', category: 'Aspecto', description: 'Nunca negocia a segurança de sua equipe.' },
                    { id: 'a5', title: 'Bússola Antiga que Aponta para Segredos', category: 'Aspecto', description: 'Relíquia de família com propriedades misteriosas.' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Pirâmide de Perícias',
            shape: 'rectangle',
            x: 24,
            y: 520,
            w: 360,
            h: 336,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'skills',
                  mode: 'ladder',
                  showAttr: false,
                  showTrained: false,
                  items: [
                    { id: 'fs1', name: 'Condução', attr: '—', ranks: 4 },
                    { id: 'fs2', name: 'Comunicação', attr: '—', ranks: 3 },
                    { id: 'fs3', name: 'Enganar', attr: '—', ranks: 3 },
                    { id: 'fs4', name: 'Atirar', attr: '—', ranks: 2 },
                    { id: 'fs5', name: 'Atletismo', attr: '—', ranks: 2 },
                    { id: 'fs6', name: 'Percepção', attr: '—', ranks: 2 },
                    { id: 'fs7', name: 'Lutar', attr: '—', ranks: 1 },
                    { id: 'fs8', name: 'Recursos', attr: '—', ranks: 1 },
                    { id: 'fs9', name: 'Vontade', attr: '—', ranks: 1 },
                    { id: 'fs10', name: 'Contatos', attr: '—', ranks: 1 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Façanhas & Extras',
            shape: 'rectangle',
            x: 400,
            y: 520,
            w: 370,
            h: 336,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'traits',
                  items: [
                    { id: 'st1', title: 'Manobra Impossível', category: 'Façanha · Condução', description: '+2 em Condução ao voar através de obstáculos perigosos ou tempestades.' },
                    { id: 'st2', title: 'Língua de Prata', category: 'Façanha · Enganar', description: '+2 para criar vantagens sociais em negociações.' },
                    { id: 'st3', title: 'Tiro de Advertência', category: 'Façanha · Atirar', description: 'Usa Atirar para criar vantagem "Intimidado" uma vez por cena.' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Estresse & Consequências',
            shape: 'rectangle',
            x: 24,
            y: 872,
            w: 746,
            h: 224,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [
                    { id: 'st_p', label: 'Estresse Físico (1, 2, 3)', max: 3, current: 0, stepLabels: ['1', '2', '3'], markerShape: 'box' },
                    { id: 'st_m', label: 'Estresse Mental (1, 2, 3)', max: 3, current: 0, stepLabels: ['1', '2', '3'], markerShape: 'box' },
                  ],
                },
              },
              {
                id: uid('w'),
                data: {
                  type: 'table',
                  columns: ['Consequência', 'Grau', 'Descrição'],
                  rows: [
                    ['Suave (2)', 'Cena', ''],
                    ['Moderada (4)', 'Sessão', ''],
                    ['Severa (6)', 'Cenário', ''],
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

export function createBladesDocument(): SheetDocument {
  const theme = 'obsidian';
  return {
    id: uid('sheet'),
    name: 'Canalha Blades in the Dark',
    systemId: 'blades',
    systemName: 'Blades in the Dark',
    paperTheme: theme,
    fontStyle: 'editorial',
    showGrid: false,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Playbook do Canalha',
        zones: [
          {
            id: uid('zone'),
            title: 'Identidade & Playbook',
            shape: 'banner',
            x: 24,
            y: 16,
            w: 746,
            h: 130,
            zIndex: 1,
            style: makeZoneStyle(theme, { borderWidth: 2 }),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'b1', label: 'Nome / Alcunha', value: 'Vesper "Corvo"', span: 2 },
                    { id: 'b2', label: 'Playbook', value: 'Lurk (Furtivo)', span: 1 },
                    { id: 'b3', label: 'Herança & Passado', value: 'Akoros · Submundo', span: 1 },
                    { id: 'b4', label: 'Vício / Fornecedor', value: 'Jogo · Salia', span: 2 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Ações & Atributos (0–4 Pontos)',
            shape: 'rectangle',
            x: 24,
            y: 156,
            w: 290,
            h: 536,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'attributes',
                  mode: 'dots',
                  items: [
                    { id: 'a1', name: 'Caçar (Hunt)', abbr: 'PER', value: 1, max: 4 },
                    { id: 'a2', name: 'Estudar (Study)', abbr: 'PER', value: 1, max: 4 },
                    { id: 'a3', name: 'Sondar (Survey)', abbr: 'PER', value: 2, max: 4 },
                    { id: 'a4', name: 'Engenhar (Tinker)', abbr: 'PER', value: 1, max: 4 },
                    { id: 'a5', name: 'Manejar (Finesse)', abbr: 'PRO', value: 2, max: 4 },
                    { id: 'a6', name: 'Esgueirar (Prowl)', abbr: 'PRO', value: 3, max: 4 },
                    { id: 'a7', name: 'Brigar (Skirmish)', abbr: 'PRO', value: 1, max: 4 },
                    { id: 'a8', name: 'Demolir (Wreck)', abbr: 'PRO', value: 0, max: 4 },
                    { id: 'a9', name: 'Sintonizar (Attune)', abbr: 'DET', value: 1, max: 4 },
                    { id: 'a10', name: 'Comandar (Command)', abbr: 'DET', value: 0, max: 4 },
                    { id: 'a11', name: 'Conviver (Consort)', abbr: 'DET', value: 1, max: 4 },
                    { id: 'a12', name: 'Influenciar (Sway)', abbr: 'DET', value: 1, max: 4 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Estresse & Trauma',
            shape: 'rectangle',
            x: 330,
            y: 156,
            w: 440,
            h: 150,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'tracker',
                  rows: [
                    { id: 'stress', label: 'Estresse (9)', max: 9, current: 2, markerShape: 'box' },
                    { id: 'trauma', label: 'Trauma (4)', max: 4, current: 0, stepLabels: ['Frio', 'Assombr.', 'Obsess.', 'Imprud.'], markerShape: 'diamond' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Habilidades Especiais',
            shape: 'rectangle',
            x: 330,
            y: 322,
            w: 440,
            h: 224,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'traits',
                  items: [
                    { id: 'ba1', title: 'Infiltrador', category: 'Lurk', description: 'Não é afetado por qualidade ou Tier ao contornar medidas de segurança.' },
                    { id: 'ba2', title: 'Reflexos', category: 'Lurk', description: 'Quando há dúvida sobre quem age primeiro, você age antes.' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Dano (Harm) & Carga',
            shape: 'rectangle',
            x: 330,
            y: 562,
            w: 440,
            h: 196,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'table',
                  columns: ['Nível Dano', 'Descrição', 'Efeito'],
                  rows: [
                    ['3 · Fatal', '', 'Precisa de ajuda'],
                    ['2 · Moderado', '', '-1 dado'],
                    ['1 · Leve', 'Tornozelo torcido', 'Efeito reduzido'],
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Relógio de Cura',
            shape: 'circle',
            x: 42,
            y: 780,
            w: 210,
            h: 210,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 16 }),
            widgets: [
              {
                id: uid('w'),
                data: { type: 'clock', segments: 4, filled: 1, caption: 'Recuperação', color: '#D97706' },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Projeto Longo Prazo',
            shape: 'circle',
            x: 292,
            y: 780,
            w: 210,
            h: 210,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 16 }),
            widgets: [
              {
                id: uid('w'),
                data: { type: 'clock', segments: 8, filled: 3, caption: 'Chave Mestra Arcana', color: '#D97706' },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Ameaça / Alerta',
            shape: 'circle',
            x: 542,
            y: 780,
            w: 210,
            h: 210,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 16 }),
            widgets: [
              {
                id: uid('w'),
                data: { type: 'clock', segments: 6, filled: 2, caption: 'Patrulha Bluecoats', color: '#DC2626' },
              },
            ],
          },
        ],
      },
    ],
  };
}

export function createCyberpunkDocument(): SheetDocument {
  const theme = 'cyber';
  return {
    id: uid('sheet'),
    name: 'Mercenário Cyberpunk RED',
    systemId: 'cyberpunk',
    systemName: 'Cyberpunk RED',
    paperTheme: theme,
    fontStyle: 'mono',
    showGrid: false,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Terminal do Mercenário',
        zones: [
          {
            id: uid('zone'),
            title: 'Registro Night City',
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
                    { id: 'c1', label: 'Handle / Nome', value: 'Kestrel-09', span: 2 },
                    { id: 'c2', label: 'Função (Role)', value: 'Solo · Nível 4', span: 1 },
                    { id: 'c3', label: 'Eurodólares (eb)', value: '1.450 eb', span: 1 },
                    { id: 'c4', label: 'Reputação', value: '3', span: 1 },
                    { id: 'c5', label: 'Humanidade', value: '48 / 60', span: 1 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Avatar',
            shape: 'hexagon',
            x: 614,
            y: 16,
            w: 156,
            h: 148,
            zIndex: 2,
            style: makeZoneStyle(theme, { showHeader: false, borderWidth: 2, padding: 12 }),
            widgets: [
              {
                id: uid('w'),
                data: { type: 'image', dataUrl: '', fit: 'cover', caption: 'Avatar' },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Estatísticas (STATS)',
            shape: 'rectangle',
            x: 24,
            y: 156,
            w: 254,
            h: 416,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'attributes',
                  mode: 'value',
                  items: [
                    { id: 'int', name: 'Inteligência', abbr: 'INT', value: 6 },
                    { id: 'ref', name: 'Reflexos', abbr: 'REF', value: 8 },
                    { id: 'des', name: 'Destreza', abbr: 'DES', value: 7 },
                    { id: 'tec', name: 'Técnica', abbr: 'TEC', value: 5 },
                    { id: 'emp', name: 'Empatia', abbr: 'EMP', value: 5 },
                    { id: 'cool', name: 'Sangue Frio', abbr: 'SFR', value: 6 },
                    { id: 'mov', name: 'Movimento', abbr: 'MOV', value: 6 },
                    { id: 'cor', name: 'Corpo', abbr: 'COR', value: 7 },
                    { id: 'sor', name: 'Sorte', abbr: 'SOR', value: 6 },
                    { id: 'von', name: 'Vontade', abbr: 'VON', value: 6 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Blindagem (SP) & PV',
            shape: 'rectangle',
            x: 294,
            y: 176,
            w: 476,
            h: 176,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'derived',
                  columns: 3,
                  items: [
                    { id: 'hp', label: 'Pontos de Vida', value: '45 / 45', subtitle: 'Ferido: 23' },
                    { id: 'sp_h', label: 'Blindagem Cabeça', value: 'SP 11', subtitle: 'Light Armorjack' },
                    { id: 'sp_b', label: 'Blindagem Corpo', value: 'SP 11', subtitle: 'Light Armorjack' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Perícias Principais',
            shape: 'rectangle',
            x: 294,
            y: 368,
            w: 476,
            h: 270,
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
                    { id: 'cp1', name: 'Pistolas (Handgun)', attr: 'REF', ranks: 6, misc: 8 },
                    { id: 'cp2', name: 'Armas de Ombro', attr: 'REF', ranks: 5, misc: 8 },
                    { id: 'cp3', name: 'Evasão', attr: 'DES', ranks: 6, misc: 7 },
                    { id: 'cp4', name: 'Briga (Brawling)', attr: 'DES', ranks: 4, misc: 7 },
                    { id: 'cp5', name: 'Percepção', attr: 'INT', ranks: 5, misc: 6 },
                    { id: 'cp6', name: 'Furtividade', attr: 'DES', ranks: 4, misc: 7 },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Armamento',
            shape: 'rectangle',
            x: 24,
            y: 654,
            w: 380,
            h: 230,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'table',
                  columns: ['Arma', 'Dano', 'CdT', 'Mun.'],
                  rows: [
                    ['Pistola Pesada', '3d6', '2', '8/8'],
                    ['Fuzil de Assalto', '5d6', '1', '25/25'],
                    ['Lâmina Wolvers', '3d6', '2', 'Cibern.'],
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Cibernéticos (Chrome)',
            shape: 'rectangle',
            x: 420,
            y: 654,
            w: 350,
            h: 230,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'traits',
                  items: [
                    { id: 'cy1', title: 'Sandevistan', category: 'Neuralware', description: '+3 Iniciativa por 1 minuto (1h recarga).' },
                    { id: 'cy2', title: 'Olho Cibernético Kiroshi', category: 'Óptico', description: 'Mira telescópica + Visão Noturna.' },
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

export function createCustomGeometricDocument(): SheetDocument {
  const theme = 'crisp';
  return {
    id: uid('sheet'),
    name: 'Ficha Modular Livre',
    systemId: 'custom',
    systemName: 'Sistema Livre / Homebrew',
    paperTheme: theme,
    fontStyle: 'modern',
    showGrid: true,
    snapToGrid: true,
    updatedAt: Date.now(),
    pages: [
      {
        id: uid('page'),
        name: 'Página 1 · Modular',
        zones: [
          {
            id: uid('zone'),
            title: 'Coluna Esquerda · Atributos',
            shape: 'rectangle',
            x: 24,
            y: 24,
            w: 240,
            h: 790,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'attributes',
                  mode: 'die',
                  items: [
                    { id: 'at1', name: 'Corpo', abbr: 'COR', value: 6, die: 'd6' },
                    { id: 'at2', name: 'Mente', abbr: 'MEN', value: 8, die: 'd8' },
                    { id: 'at3', name: 'Espírito', abbr: 'ESP', value: 6, die: 'd6' },
                  ],
                },
              },
              {
                id: uid('w'),
                data: {
                  type: 'richtext',
                  content: 'Adicione qualquer bloco de perícia, texto, tabela ou desenho nesta coluna.',
                  align: 'left',
                  size: 'sm',
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Quadrado Direito · Resumo',
            shape: 'square',
            x: 284,
            y: 24,
            w: 486,
            h: 260,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'header',
                  fields: [
                    { id: 'h1', label: 'Nome', value: 'Novo Personagem', span: 2 },
                    { id: 'h2', label: 'Nível / Posto', value: '1', span: 1 },
                  ],
                },
              },
              {
                id: uid('w'),
                data: {
                  type: 'derived',
                  columns: 3,
                  items: [
                    { id: 'd1', label: 'Vida', value: '20', subtitle: 'Máx.' },
                    { id: 'd2', label: 'Defesa', value: '12', subtitle: 'Base' },
                    { id: 'd3', label: 'Energia', value: '10', subtitle: 'Atual' },
                  ],
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Zona Central · Notas & Desenho',
            shape: 'rectangle',
            x: 284,
            y: 302,
            w: 486,
            h: 512,
            zIndex: 1,
            style: makeZoneStyle(theme),
            widgets: [
              {
                id: uid('w'),
                data: {
                  type: 'drawing',
                  dataUrl: '',
                  height: 220,
                },
              },
              {
                id: uid('w'),
                data: {
                  type: 'richtext',
                  content: 'Use o Modo Edição para arrastar, redimensionar ou mudar o formato de qualquer zona!',
                  align: 'left',
                  size: 'base',
                },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Círculo 1 · Retrato',
            shape: 'circle',
            x: 42,
            y: 840,
            w: 204,
            h: 204,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 14 }),
            widgets: [
              {
                id: uid('w'),
                data: { type: 'image', dataUrl: '', fit: 'cover', caption: 'Imagem' },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Círculo 2 · Símbolo',
            shape: 'circle',
            x: 295,
            y: 840,
            w: 204,
            h: 204,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 14 }),
            widgets: [
              {
                id: uid('w'),
                data: { type: 'icon', iconName: 'Flame', color: '#B43E2B', size: 52, label: 'Emblema' },
              },
            ],
          },
          {
            id: uid('zone'),
            title: 'Círculo 3 · Relógio',
            shape: 'circle',
            x: 548,
            y: 840,
            w: 204,
            h: 204,
            zIndex: 1,
            style: makeZoneStyle(theme, { titleAlign: 'center', padding: 14 }),
            widgets: [
              {
                id: uid('w'),
                data: { type: 'clock', segments: 6, filled: 1, caption: 'Progresso', color: '#B43E2B' },
              },
            ],
          },
        ],
      },
    ],
  };
}
