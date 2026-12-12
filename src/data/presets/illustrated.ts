import type { PageArtwork, RPGSystemId, SheetDocument, SheetPage, SheetZone } from '../../types/sheet';
import { getDocumentCanvasGeometry } from '../../utils/paper';
import { uid } from '../../utils/storage';
import { makeZoneStyle } from './themes';

type Panel = [title: string, ...fields: string[]];
type Illustration = [asset: string, title: string, motif: string, panels: [Panel, Panel, Panel]];

const illustrations = {
  swade: ['frontier', 'Diário da fronteira', 'compass', [
    ['Posto e trajetória', 'Posto', 'Avanço mais recente', 'Próxima vantagem'],
    ['Poderes em cena', 'Poder', 'Manifestação', 'Pontos de Poder'],
    ['Expedição', 'Destino', 'Aliado', 'Perigo no caminho'],
  ]],
  swade_ally: ['saddle', 'Caderno de viagem', 'compass', [
    ['Montaria', 'Nome', 'Carga', 'Cuidados'],
    ['Veículo', 'Combustível', 'Reparos', 'Tripulação'],
    ['Aliado', 'Função', 'Motivação', 'Próxima missão'],
  ]],
  dnd35: ['vault', 'Livro da masmorra', 'heraldry', [
    ['Equipamento de combate', 'Arma principal', 'Arma reserva', 'Proteção'],
    ['Magia e preparação', 'Tradição', 'Círculo', 'Componentes'],
    ['Exploração', 'Fonte de luz', 'Ferramentas', 'Descoberta'],
  ]],
  dnd5e: ['watchtower', 'Crônica da companhia', 'heraldry', [
    ['Vínculos da companhia', 'Aliado', 'Ideal', 'Vínculo'],
    ['Recursos de aventura', 'Carga', 'Poções', 'Tesouro'],
    ['Jornada', 'Destino', 'Pista', 'Objetivo'],
  ]],
  dnd2024: ['dragonstar', 'Crônica da estrela', 'heraldry', [
    ['Origem do herói', 'Antecedente', 'Talento de origem', 'Espécie'],
    ['Domínio de armas', 'Arma', 'Maestria', 'Tática'],
    ['Recursos de classe', 'Recurso', 'Usos restantes', 'Recuperação'],
  ]],
  tormenta20: ['stormgate', 'Expedição por Arton', 'heraldry', [
    ['Devoção e vínculos', 'Divindade', 'Obrigação', 'Aliado'],
    ['Poderes e magias', 'Poder favorito', 'Custo em PM', 'CD'],
    ['Mochila de viagem', 'Espaços livres', 'Suprimentos', 'Tibares'],
  ]],
  '3det': ['impact', 'Painel de técnicas', 'constellation', [
    ['Preparação', 'Prioridade', 'Vantagem', 'Desvantagem'],
    ['Técnica assinatura', 'Nome', 'Custo', 'Descrição'],
    ['Próximo episódio', 'Objetivo', 'Rival', 'Recompensa'],
  ]],
  osr_a5: ['lantern', 'Mapa de bolso', 'compass', [
    ['Marcha', 'Posição', 'Luz', 'Rações'],
    ['Portas e passagens', 'Ponto de referência', 'Risco', 'Rota'],
    ['Retorno', 'Tesouro', 'Carga', 'Saída'],
  ]],
  vampire: ['nocturne', 'Registro da noite', 'wolf', [
    ['Vínculos mortais', 'Convicção', 'Pedra de Toque', 'Ameaça'],
    ['Caçada', 'Território', 'Método', 'Fome'],
    ['Dívidas da noite', 'Credor', 'Favor', 'Prazo'],
  ]],
  coc7e: ['investigation', 'Caderno de evidências', 'archive', [
    ['Cena investigada', 'Local', 'Data', 'Testemunha'],
    ['Evidência', 'Pista material', 'Origem', 'Hipótese'],
    ['Investigação seguinte', 'Pergunta', 'Contato', 'Risco'],
  ]],
  fate: ['constellation', 'Mapa de aspectos', 'compass', [
    ['Identidade em cena', 'Conceito principal', 'Dificuldade', 'Outro aspecto'],
    ['Aspectos em jogo', 'Cena', 'Aspecto', 'Invocação livre'],
    ['Mudanças', 'Marco', 'Novo vínculo', 'Próximo objetivo'],
  ]],
  blades: ['gaslight', 'Caderno do golpe', 'archive', [
    ['Plano', 'Objetivo', 'Detalhe', 'Tipo de operação'],
    ['Durante o golpe', 'Carga', 'Complicação', 'Relógio'],
    ['Depois do golpe', 'Pagamento', 'Calor', 'Atividade de folga'],
  ]],
  cyberpunk: ['neon', 'Terminal de contratos', 'circuit', [
    ['Contrato', 'Cliente', 'Alvo', 'Pagamento'],
    ['Equipamento de campo', 'Implante', 'Blindagem', 'Munição'],
    ['Contatos da cidade', 'Contato', 'Distrito', 'Dívida'],
  ]],
  pf2e: ['wayfinder', 'Diário do explorador', 'compass', [
    ['Origem e formação', 'Ancestralidade', 'Herança', 'Antecedente'],
    ['Durante a exploração', 'Atividade', 'Sentido', 'Perigo'],
    ['Recursos entre encontros', 'Foco', 'Consumível', 'Tarefa'],
  ]],
  dw: ['worldgate', 'Mapa da aventura', 'compass', [
    ['Vínculos em cena', 'Companheiro', 'Vínculo', 'Mudança'],
    ['Movimentos memoráveis', 'Movimento', 'Gatilho', 'Consequência'],
    ['Frentes e descobertas', 'Perigo', 'Presságio', 'Pergunta aberta'],
  ]],
  crew: ['gaslight', 'Mapa da quadrilha', 'archive', [
    ['Território', 'Covil', 'Domínio', 'Fronteira'],
    ['Facções', 'Aliada', 'Rival', 'Favor'],
    ['Próximo golpe', 'Objetivo', 'Alvo', 'Pagamento'],
  ]],
  npc: ['nocturne', 'Perfil em cena', 'archive', [
    ['Presença', 'Nome', 'Aparência', 'Voz'],
    ['Motivação', 'Desejo', 'Medo', 'Segredo'],
    ['Na próxima cena', 'Local', 'Abordagem', 'Pedido'],
  ]],
  creature: ['dragonstar', 'Registro de bestiário', 'paw', [
    ['Sinais', 'Habitat', 'Pegada', 'Comportamento'],
    ['Encontro', 'Alcance', 'Ponto fraco', 'Reação'],
    ['Vestígios', 'Recurso', 'Pista', 'Testemunha'],
  ]],
  party: ['worldgate', 'Mapa da companhia', 'compass', [
    ['Rota', 'Origem', 'Destino', 'Perigo'],
    ['Provisões', 'Responsável', 'Recurso', 'Quantidade'],
    ['Compromissos', 'Aliado', 'Promessa', 'Prazo'],
  ]],
  vehicle: ['saddle', 'Diário de bordo', 'circuit', [
    ['Viagem', 'Partida', 'Destino', 'Tripulação'],
    ['Manutenção', 'Sistema', 'Falha', 'Reparo'],
    ['Carga', 'Item', 'Quantidade', 'Destinatário'],
  ]],
  custom: ['constellation', 'Caderno ilustrado', 'compass', [
    ['Em cena', 'Lugar', 'Personagem', 'Detalhe'],
    ['Recursos', 'Item', 'Valor', 'Uso'],
    ['Anotações', 'Pista', 'Objetivo', 'Próximo passo'],
  ]],
  a3_panorama: ['wayfinder', 'Painel da expedição', 'compass', [
    ['Itinerário', 'Partida', 'Destino', 'Rota'],
    ['Equipe', 'Guia', 'Aliado', 'Recurso'],
    ['Descobertas', 'Pista', 'Perigo', 'Próximo passo'],
  ]],
} satisfies Record<Exclude<RPGSystemId, 'w5'>, Illustration>;

function mark(assetId: string, name: string, x: number, y: number, size: number, opacity = 1): PageArtwork {
  return { id: uid('art'), assetId, dataUrl: '', name, x, y, width: size, height: size,
    kind: 'stamp', rotation: 0, opacity, locked: false };
}

export function addIllustratedPage(doc: SheetDocument): SheetDocument {
  if (doc.systemId === 'w5') return doc;
  const [hero, title, motif, panels] = illustrations[doc.systemId];
  const { logicalW: width, logicalH: height } = getDocumentCanvasGeometry(doc);
  const size = Math.round(Math.min(width * 0.3, height * 0.22));
  const margin = Math.round(width * 0.06);
  const contentTop = margin + size + 15;
  const gap = 13;
  const rowHeight = Math.floor((height - contentTop - margin - gap * 2) / 3);
  const zones: SheetZone[] = panels.map(([label, ...fields], index) => ({
    id: uid('zone'), title: label, x: margin, y: contentTop + index * (rowHeight + gap),
    w: width - margin * 2, h: rowHeight, zIndex: 1, shape: 'rectangle',
    style: makeZoneStyle(doc.paperTheme), widgets: [{
      id: uid('widget'),
      data: { type: 'header', fields: fields.map(field => ({ id: uid('field'), label: field, value: '' })) },
    }],
  }));
  const sheet: SheetPage = {
    id: uid('page'), name: title, zones,
    artwork: [
      mark(hero, title, (width - size) / 2, margin, size),
      mark(motif, 'Ornamento esquerdo', margin + size * 0.12, margin + size * 0.35, size * 0.29, 0.7),
      mark(motif, 'Ornamento direito', width - margin - size * 0.41, margin + size * 0.35, size * 0.29, 0.7),
    ],
  };
  return { ...doc, pages: [...doc.pages, sheet] };
}
