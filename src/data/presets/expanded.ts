import type { PageArtwork, RPGSystemId, SheetDocument, SheetPage, SheetZone, WidgetData } from '../../types/sheet';
import { uid } from '../../utils/storage';
import { getDocumentCanvasGeometry } from '../../utils/paper';
import { makeZoneStyle } from './themes';
import { createDnd5eDocument } from './dnd5e';

export function artwork(assetId: string, name: string, x: number, y: number, size: number,
  kind: PageArtwork['kind'] = 'stamp', opacity = 1): PageArtwork {
  return { id: uid('art'), assetId, dataUrl: '', name, x, y, width: size, height: size, kind, opacity, rotation: 0, locked: false };
}

export function decorate(doc: SheetDocument): SheetDocument {
  const designs: Partial<Record<RPGSystemId, string>> = {
    swade: 'compass', swade_ally: 'compass', fate: 'compass', vampire: 'archive', coc7e: 'archive',
    blades: 'archive', cyberpunk: 'circuit', a3_panorama: 'circuit', custom: 'compass',
  };
  const asset = designs[doc.systemId] ?? 'heraldry';
  const { logicalW, logicalH } = getDocumentCanvasGeometry(doc);
  return { ...doc, pages: doc.pages.map(page => page.artwork?.length ? page : {
    ...page, artwork: [
      artwork(asset, 'Marca d’água do modelo', logicalW / 2 - 160, logicalH / 2 - 160, 320, 'watermark', 0.09),
      artwork(asset, 'Textura do papel', 0, 0, 49, 'pattern', 0.025),
      artwork(asset, 'Selo de rodapé', logicalW - 33, logicalH - 33, 24, 'stamp', 0.66),
    ],
  }) };
}

type Block = [string, WidgetData];

const fields = (...labels: string[]): WidgetData => ({
  type: 'header', fields: labels.map(label => ({ id: uid('field'), label, value: '' })),
});
const notes = (content = ''): WidgetData => ({ type: 'richtext', content, align: 'left', size: 'sm', lineStyle: 'lined' });
const table = (...columns: string[]): WidgetData => ({ type: 'table', columns, rows: Array.from({ length: 4 }, () => columns.map(() => '')) });
const track = (...items: [string, number][]): WidgetData => ({
  type: 'tracker',
  rows: items.map(([label, max]) => ({ id: uid('row'), label, max, current: 0, markerShape: 'box' })),
});

function zone([title, data]: Block, x: number, y: number, w: number, h: number): SheetZone {
  return { id: uid('zone'), title, x, y, w, h, zIndex: 1, shape: 'rectangle',
    style: makeZoneStyle('crisp'), widgets: [{ id: uid('widget'), data }] };
}

function page(name: string, blocks: Block[]): SheetPage {
  return { id: uid('page'), name, zones: blocks.map((block, i) =>
    zone(block, 32 + (i % 2) * 374, 48 + Math.floor(i / 2) * 340, 356, 306)) };
}

function document(systemId: RPGSystemId, systemName: string, pages: SheetPage[]): SheetDocument {
  return { id: uid('sheet'), systemId, systemName, name: systemName, pages, paperTheme: 'crisp',
    fontStyle: 'modern', showGrid: false, snapToGrid: true, autoFitLayout: false, updatedAt: Date.now() };
}

export function createW5Document(): SheetDocument {
  const identity = page('Personagem', [
    ['Identidade', fields('Nome', 'Tribo', 'Augúrio', 'Matilha', 'Conceito', 'Crônica', 'Ambição', 'Desejo')],
    ['Atributos', fields('Força', 'Destreza', 'Vigor', 'Carisma', 'Manipulação', 'Autocontrole', 'Inteligência', 'Raciocínio', 'Determinação')],
    ['Perícias físicas e sociais', fields('Armas Brancas', 'Armas de Fogo', 'Atletismo', 'Briga', 'Condução', 'Furtividade', 'Ladinagem', 'Ofícios', 'Sobrevivência', 'Empatia', 'Etiqueta', 'Intimidação', 'Liderança', 'Manha', 'Performance', 'Persuasão', 'Subterfúgio', 'Trato com Animais')],
    ['Perícias mentais', fields('Acadêmicos', 'Ciência', 'Finanças', 'Investigação', 'Medicina', 'Ocultismo', 'Política', 'Prontidão', 'Tecnologia')],
    ['Estado', fields('Vitalidade atual', 'Vitalidade máxima', 'Dano superficial', 'Dano agravado', 'Força de Vontade atual', 'Força de Vontade máxima', 'Dano superficial de Vontade', 'Dano agravado de Vontade')],
    ['Fúria e Renome', track(['Fúria', 5], ['Glória', 5], ['Honra', 5], ['Sabedoria', 5])],
  ]);
  identity.artwork = [
    artwork('claws', 'Rasgo de garras', 85, 170, 620, 'watermark', 0.10),
    artwork('wolf', 'Selo de lobo', 695, 10, 76),
    artwork('paw', 'Pegada de rodapé', 31, 1033, 64, 'stamp', 0.5),
  ];
  const forms = [
    ['hominid', 'Hominídea', 'A forma humana.'],
    ['glabro', 'Glabro', 'Hominídeo alto e robusto.'],
    ['crinos', 'Crinos', 'Forma de guerra bípede.'],
    ['hispo', 'Hispo', 'Lobo monstruoso e corpulento.'],
    ['lupus', 'Lupina', 'A forma de lobo.'],
  ];
  const transformations: SheetPage = {
    id: uid('page'), name: 'Cinco formas', zones: forms.map(([, name, description], i) =>
      zone([`${name} · ${description}`, fields('Custo da mudança', 'Alterações e efeitos', 'Limitações', 'Anotações')], 218, 58 + i * 196, 540, 172)),
    artwork: forms.map(([asset, name], i) => artwork(asset, name, 39, 62 + i * 196, 158)),
  };
  const pack = page('Matilha e crônica', [
    ['Dons', table('Dom', 'Custo', 'Efeito')],
    ['Ritos', table('Rito', 'Teste', 'Efeito')],
    ['Pedras de Toque', notes()], ['Favores, Proibições e Trabalho da Matilha', notes()],
    ['Harano e Hauglosk', track(['Harano', 5], ['Hauglosk', 5])],
    ['Princípios da crônica e anotações', notes()],
  ]);
  pack.artwork = [
    artwork('paw', 'Estampa de pegadas', 0, 0, 55, 'pattern', 0.035),
    artwork('wolf', 'Selo da matilha', 693, 1034, 65, 'stamp', 0.6),
  ];
  const example: Record<string, string> = {
    Nome: 'Iara Passos-na-Névoa', Matilha: 'Vigília da Serra', Conceito: 'Guia das trilhas',
    Crônica: 'Sob a Serra', Força: '3', Destreza: '2', Vigor: '3', Sabedoria: '1',
    Ambição: 'Proteger o vale', Desejo: 'Encontrar a trilha perdida',
  };
  for (const block of identity.zones) {
    const data = block.widgets[0].data;
    if (data.type === 'header') {
      for (const field of data.fields) field.value = example[field.label] ?? field.value;
    }
  }
  return document('w5', 'Lobisomem · O Apocalipse (5ª edição)', [identity, transformations, pack]);
}

export function createDndEdition(revised: boolean): SheetDocument {
  const doc = createDnd5eDocument();
  const year = revised ? '2024' : '2014';
  doc.systemId = revised ? 'dnd2024' : 'dnd5e';
  doc.systemName = `D&D 5e · ${year}`;
  doc.name = `Lyra Folha-de-Prata · ${year}`;
  for (const zone of doc.pages[0].zones) {
    for (const widget of zone.widgets) {
      const data = widget.data;
      if (data.type === 'tracker') {
        const inspiration = data.rows.find(row => row.id === 'insp');
        if (inspiration) inspiration.label = revised ? 'Inspiração Heroica' : 'Inspiração';
      }
      if (data.type === 'traits' && revised) {
        data.items = data.items.filter(item => item.title !== 'Atirador Aguçado');
      }
      if (data.type === 'header' && !revised) {
        const ancestry = data.fields.find(field => field.id === 'f3');
        if (ancestry) ancestry.label = 'Raça';
      }
      if (data.type === 'header' && revised) {
        const ancestry = data.fields.find(field => field.id === 'f3');
        if (ancestry) ancestry.label = 'Espécie';
      }
    }
    if (zone.title === 'Salvaguardas & Testes contra Morte') zone.title = 'Inspiração e testes contra a morte';
    if (zone.title === 'Ataques & Conjuração') zone.title = 'Ataques e efeitos rápidos';
  }
  doc.pages.push(page('Defesas e conjuração', [
    ['Salvaguardas', { type: 'table', keepFirstColumn: true, columns: ['Atributo', 'Proficiente?', 'Bônus total'], rows: [
      ['Força', 'Sim', '+4'], ['Destreza', 'Sim', '+7'], ['Constituição', '', '+2'],
      ['Inteligência', '', '+0'], ['Sabedoria', '', '+3'], ['Carisma', '', '+0'],
    ] }],
    ['Estado e percepção', fields('PV atuais', 'PV máximos', 'PV temporários', 'Dados de Vida restantes', 'Percepção passiva', 'Condições')],
    ['Conjuração', fields('Atributo', 'CD das magias', 'Bônus de ataque mágico', 'Foco')],
    ['Espaços por círculo', { type: 'table', keepFirstColumn: true, columns: ['Círculo', 'Disponíveis', 'Usados'], rows: Array.from({ length: 9 }, (_, i) => [String(i + 1), '', '']) }],
    ['Magias preparadas ou conhecidas', table('Magia', 'Círculo', 'Concentração', 'Notas')],
    ['Equipamentos e proficiências', notes()],
  ]));
  return doc;
}

const reusable: Record<'npc' | 'creature' | 'party' | 'vehicle' | 'crew' | 'pf2e' | 'dw', [string, Block[]]> = {
  npc: ['NPC', [['Identidade', fields('Nome', 'Papel', 'Motivação', 'Localização')], ['Relações e pistas', notes()], ['Recursos e ações', table('Recurso', 'Valor', 'Efeito')], ['Anotações', notes()]]],
  creature: ['Criatura', [['Identidade', fields('Nome', 'Tipo', 'Tamanho', 'Nível', 'Habitat')], ['Defesa', fields('Defesa', 'PV', 'Resistências', 'Deslocamento')], ['Ações', table('Ação', 'Teste', 'Dano ou efeito')], ['Comportamento', notes()]]],
  party: ['Grupo de aventureiros', [['Grupo', fields('Nome', 'Campanha', 'Objetivo', 'Base')], ['Integrantes', table('Personagem', 'Jogador', 'Função')], ['Inventário do grupo', table('Item', 'Quantidade', 'Responsável')], ['Objetivos e contatos', notes()]]],
  vehicle: ['Veículo', [['Identificação', fields('Nome', 'Tipo', 'Tripulação', 'Carga')], ['Estado', fields('Casco atual', 'Casco máximo', 'Blindagem', 'Velocidade')], ['Sistemas', table('Sistema', 'Estado', 'Função')], ['Manobras e reparos', notes()]]],
  crew: ['Blades in the Dark · Tripulação', [['Tripulação', fields('Nome', 'Tipo', 'Covil', 'Tier', 'Domínio', 'Calor', 'Nível de procurado')], ['Recursos', track(['Reputação', 12], ['XP da tripulação', 10], ['Moedas', 4])], ['Melhorias e territórios', table('Melhoria', 'Estado', 'Descrição')], ['Relações e contatos', notes()]]],
  pf2e: ['Pathfinder 2e Remaster', [
    ['Personagem', fields('Nome', 'Nível', 'Classe', 'Ancestralidade', 'Herança', 'Antecedente', 'Pontos heroicos')],
    ['Atributos e defesas', fields('FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR', 'CA', 'PV atuais', 'PV máximos', 'Percepção', 'Deslocamento')],
    ['Testes e proficiências', { type: 'table', keepFirstColumn: true, columns: ['Teste', 'Grau de proficiência', 'Total'], rows: ['Fortitude', 'Reflexos', 'Vontade', 'Percepção', 'Perícia', 'Saber'].map(label => [label, '', '']) }],
    ['Golpes', table('Golpe', 'Ataque', 'Dano', 'Traços')],
    ['Conjuração', fields('Tradição', 'CD', 'Ataque de magia', 'Pontos de foco')],
    ['Condições, talentos e inventário', notes()],
  ]],
  dw: ['Dungeon World · PbtA', [
    ['Identidade', fields('Nome', 'Classe', 'Nível', 'Alinhamento', 'XP')],
    ['Atributos', fields('FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR')],
    ['Em jogo', fields('PV atuais', 'PV máximos', 'Armadura', 'Dano', 'Carga', 'Debilidades')],
    ['Movimentos', table('Movimento', 'Gatilho', 'Resultado')],
    ['Vínculos', notes()], ['Equipamento e anotações', notes()],
  ]],
};

export function createReusable(id: keyof typeof reusable): SheetDocument {
  const [name, blocks] = reusable[id];
  return document(id, name, [page('Principal', blocks)]);
}

export function reviewPreset(doc: SheetDocument): SheetDocument {
  switch (doc.systemId) {
    case 'swade_ally':
      return { ...doc, pages: [...doc.pages, {
        id: uid('page'), name: 'Montaria ou veículo',
        zones: [
          zone(['Montaria', fields('Nome', 'Deslocamento', 'Corrida', 'Carga', 'Ferimentos')], 25, 40, 506, 200),
          zone(['Veículo', fields('Tipo', 'Tripulação', 'Manobrabilidade', 'Velocidade', 'Resistência', 'Blindagem', 'Casco')], 25, 255, 506, 245),
          zone(['Ações e equipamentos', table('Ação ou equipamento', 'Valor', 'Notas')], 25, 515, 506, 225),
        ],
      }] };
    case 'vampire':
      return { ...doc, systemName: 'Vampiro · A Máscara (5ª edição)', pages: [...doc.pages, page('Coterie e convicções', [
        ['Convicções e Pedras de Toque', table('Convicção', 'Pedra de Toque', 'Notas')],
        ['Coterie e domínio', fields('Nome', 'Tipo', 'Domínio', 'Refúgio', 'Objetivo')],
        ['Disciplinas e poderes', table('Disciplina', 'Nível', 'Poder', 'Custo')],
        ['Humanidade', fields('Humanidade', 'Manchas', 'Remorso', 'Preceitos da crônica')],
      ])] };
    case 'coc7e':
      return { ...doc, pages: [...doc.pages, page('Desenvolvimento', [
        ['Testes bem-sucedidos para melhoria', table('Perícia', 'Sessão', 'Melhoria')],
        ['Notas do investigador', notes()],
      ])] };
    case 'cyberpunk':
      return { ...doc, pages: [...doc.pages, page('Combate e blindagem', [
        ['Combate', { type: 'derived', columns: 2, items: [
          { id: uid('derived'), label: 'Bônus de Iniciativa', value: '=REF' },
          { id: uid('derived'), label: 'PV atuais', value: '45' },
        ] }],
        ['Blindagem por localização', { type: 'table', keepFirstColumn: true, columns: ['Local', 'SP original', 'SP atual', 'Redução'], rows: [['Cabeça', '11', '11', '0'], ['Corpo', '11', '11', '0']] }],
        ['Condições e ferimentos críticos', notes()], ['Munição e equipamentos', table('Item', 'Atual', 'Máximo')],
      ])] };
    case 'osr_a5':
      return { ...doc, systemName: 'Old Dragon 2 · Ficha de bolso', pages: [...doc.pages, {
        id: uid('page'), name: 'Inventário e expedição',
        zones: [
          zone(['Inventário', table('Item', 'Quant.', 'Carga')], 28, 42, 500, 225),
          zone(['Recursos e exploração', fields('Moedas', 'Tochas', 'Rações', 'Carga total')], 28, 286, 500, 142),
          zone(['Notas da sessão', notes()], 28, 442, 500, 261),
        ],
      }] };
    default:
      return doc;
  }
}
