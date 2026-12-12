import React, { useState } from 'react';
import {
  Activity,
  AlignLeft,
  Award,
  Circle,
  CircleDot,
  Clock,
  Compass,
  Crosshair,
  Diamond,
  Grid,
  Hexagon,
  Image,
  LayoutGrid,
  ListChecks,
  Minus,
  Octagon,
  PenTool,
  Plus,
  RectangleHorizontal,
  Shield,
  ShieldAlert,
  Sparkles,
  Square,
  Table,
  UserSquare2,
  Wand2,
} from 'lucide-react';
import { buildGeometricLayoutTemplates } from '../../data/presets';
import { SYSTEM_LAYOUT_VARIANTS } from '../../data/presets/layoutVariants';
import { SYSTEM_SNIPPETS, SystemSnippet } from '../../data/snippets';
import {
  GeometricLayoutTemplate,
  LayoutVariantId,
  PaperThemeId,
  WidgetData,
  ZoneShape,
} from '../../types/sheet';
import { uid } from '../../utils/storage';

interface LeftToolboxProps {
  paperTheme: PaperThemeId;
  hasSelectedZone: boolean;
  onAddZone: (shape: ZoneShape) => void;
  onAddThreeCircles: () => void;
  onApplyLayoutTemplate: (tpl: GeometricLayoutTemplate) => void;
  onApplySystemLayout: (variantId: LayoutVariantId) => void;
  onAddWidget: (title: string, data: WidgetData) => void;
}

const ZONE_SHAPES: { shape: ZoneShape; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { shape: 'rectangle', label: 'Coluna / Retângulo', desc: 'Listas e tabelas', icon: RectangleHorizontal },
  { shape: 'square', label: 'Quadrado', desc: 'Resumo e status', icon: Square },
  { shape: 'circle', label: 'Círculo', desc: 'Retrato, relógio, ícone', icon: Circle },
  { shape: 'doubleCircle', label: 'Círculo Duplo', desc: 'CA, Aparar e destaque', icon: CircleDot },
  { shape: 'hexagon', label: 'Hexágono', desc: 'Recursos e destaque', icon: Hexagon },
  { shape: 'octagon', label: 'Octógono', desc: 'Moldura clássica', icon: Octagon },
  { shape: 'diamond', label: 'Losango', desc: 'Emblema ou valor', icon: Diamond },
  { shape: 'shield', label: 'Escudo Heráldico', desc: 'Defesa, CA ou brasão', icon: Shield },
  { shape: 'banner', label: 'Faixa / Cabeçalho', desc: 'Nome e título', icon: LayoutGrid },
  { shape: 'arched', label: 'Arco', desc: 'Retrato clássico', icon: UserSquare2 },
];

const WIDGET_CATALOG: {
  id: string;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  create: () => { title: string; data: WidgetData };
}[] = [
  {
    id: 'header',
    label: 'Identificação',
    desc: 'Campos de nome, classe, nível',
    icon: UserSquare2,
    create: () => ({
      title: 'Identificação',
      data: {
        type: 'header',
        fields: [
          { id: uid('hf'), label: 'Nome', value: '', span: 2 },
          { id: uid('hf'), label: 'Nível / Posto', value: '', span: 1 },
        ],
      },
    }),
  },
  {
    id: 'attributes',
    label: 'Atributos',
    desc: 'Dados, modificadores ou %',
    icon: ShieldAlert,
    create: () => ({
      title: 'Atributos',
      data: {
        type: 'attributes',
        mode: 'die',
        items: [
          { id: uid('a'), name: 'Atributo 1', abbr: 'AT1', value: 10, die: 'd6' },
          { id: uid('a'), name: 'Atributo 2', abbr: 'AT2', value: 10, die: 'd6' },
        ],
      },
    }),
  },
  {
    id: 'skills',
    label: 'Perícias',
    desc: 'Lista editável em 1 ou 2 colunas',
    icon: ListChecks,
    create: () => ({
      title: 'Perícias',
      data: {
        type: 'skills',
        mode: 'die',
        showAttr: true,
        showTrained: true,
        items: [
          { id: uid('s'), name: 'Atletismo', attr: 'AGI', die: 'd6', trained: true },
          { id: uid('s'), name: 'Percepção', attr: 'AST', die: 'd6', trained: true },
        ],
      },
    }),
  },
  {
    id: 'derived',
    label: 'Indicadores (Grade)',
    desc: 'CA, Vida, Aparar, Resistência',
    icon: Grid,
    create: () => ({
      title: 'Indicadores',
      data: {
        type: 'derived',
        columns: 2,
        items: [
          { id: uid('d'), label: 'Defesa', value: '10', subtitle: 'Base' },
          { id: uid('d'), label: 'Movimento', value: '6"', subtitle: 'Padrão' },
        ],
      },
    }),
  },
  {
    id: 'tracker',
    label: 'Trilha / Marcadores',
    desc: 'Ferimentos, Fadiga, Benesses',
    icon: Activity,
    create: () => ({
      title: 'Marcadores',
      data: {
        type: 'tracker',
        rows: [
          { id: uid('r'), label: 'Pontos', max: 5, current: 3, markerShape: 'circle' },
        ],
      },
    }),
  },
  {
    id: 'clock',
    label: 'Relógio Circular',
    desc: 'Fatias clicáveis (4 a 12)',
    icon: Clock,
    create: () => ({
      title: 'Relógio',
      data: { type: 'clock', segments: 6, filled: 0, caption: 'Progresso', color: '#B43E2B' },
    }),
  },
  {
    id: 'traits',
    label: 'Vantagens / Traços',
    desc: 'Talentos, Aspectos, Complicações',
    icon: Sparkles,
    create: () => ({
      title: 'Traços & Habilidades',
      data: {
        type: 'traits',
        items: [{ id: uid('t'), title: 'Nova Habilidade', category: 'Geral', description: '' }],
      },
    }),
  },
  {
    id: 'powers',
    label: 'Poderes & Magias',
    desc: 'Custo, alcance, duração e efeito',
    icon: Wand2,
    create: () => ({
      title: 'Poderes & Magias',
      data: {
        type: 'powers',
        items: [
          { id: uid('pw'), name: 'Raio Arcano', cost: '1 PP', range: '12/24/48', duration: 'Inst.', summary: 'Dano 2d6 no alvo.' },
        ],
      },
    }),
  },
  {
    id: 'ammo',
    label: 'Munição & Carga',
    desc: 'Caixinhas riscáveis e peso total',
    icon: Crosshair,
    create: () => ({
      title: 'Munição & Carga',
      data: {
        type: 'ammo',
        maxLoad: '15 kg',
        items: [{ id: uid('am'), name: 'Munição / Flechas', max: 12, current: 12, weight: 1 }],
      },
    }),
  },
  {
    id: 'advances',
    label: 'Avanços & Postos',
    desc: 'Progressão SWADE (Novato a Lendário)',
    icon: Award,
    create: () => ({
      title: 'Avanços & Progressão',
      data: {
        type: 'advances',
        items: [
          { id: uid('adv'), rank: 'Novato', note: '', done: false },
          { id: uid('adv'), rank: 'Novato', note: '', done: false },
          { id: uid('adv'), rank: 'Novato', note: '', done: false },
          { id: uid('adv'), rank: 'Experiente', note: '', done: false },
        ],
      },
    }),
  },
  {
    id: 'table',
    label: 'Tabela Livre',
    desc: 'Armas, inventário, resistências',
    icon: Table,
    create: () => ({
      title: 'Tabela',
      data: {
        type: 'table',
        columns: ['Nome', 'Valor', 'Notas'],
        rows: [['Item 1', '—', '']],
      },
    }),
  },
  {
    id: 'divider',
    label: 'Divisor Ornamental',
    desc: 'Separador visual entre blocos',
    icon: Minus,
    create: () => ({
      title: 'Divisor',
      data: { type: 'divider', label: 'Seção', style: 'ornate' },
    }),
  },
  {
    id: 'richtext',
    label: 'Texto / Folha Pautada',
    desc: 'Notas livres, pautadas ou pontilhadas',
    icon: AlignLeft,
    create: () => ({
      title: 'Anotações',
      data: { type: 'richtext', content: '', align: 'left', size: 'sm', lineStyle: 'lined' },
    }),
  },
  {
    id: 'image',
    label: 'Imagem / Retrato',
    desc: 'Envio local de arquivo (offline)',
    icon: Image,
    create: () => ({
      title: 'Imagem',
      data: { type: 'image', dataUrl: '', fit: 'cover', caption: 'Carregar imagem' },
    }),
  },
  {
    id: 'drawing',
    label: 'Desenho Livre',
    desc: 'Quadro para desenhar à mão',
    icon: PenTool,
    create: () => ({
      title: 'Desenho',
      data: { type: 'drawing', dataUrl: '', height: 140 },
    }),
  },
  {
    id: 'icon',
    label: 'Ícone / Dado SVG',
    desc: 'Dados (d4–d20) e brasões RPG',
    icon: Compass,
    create: () => ({
      title: 'Brasão',
      data: { type: 'icon', iconName: 'D20', color: '#B43E2B', size: 48, label: 'Símbolo' },
    }),
  },
];

export const LeftToolbox: React.FC<LeftToolboxProps> = ({
  paperTheme,
  hasSelectedZone,
  onAddZone,
  onAddThreeCircles,
  onApplyLayoutTemplate,
  onApplySystemLayout,
  onAddWidget,
}) => {
  const [tab, setTab] = useState<'zones' | 'blocks' | 'systems'>('zones');
  const layouts = buildGeometricLayoutTemplates(paperTheme);

  const handleSnippet = (snippet: SystemSnippet) => {
    const built = snippet.createWidget();
    onAddWidget(built.title, built.data);
  };

  return (
    <aside className="w-[272px] shrink-0 studio-panel border-r flex flex-col h-full select-none no-print">
      <div className="p-2.5 border-b studio-border">
        <div className="grid grid-cols-3 gap-1 p-1 studio-surface-muted rounded-lg">
          <button
            type="button"
            onClick={() => setTab('zones')}
            className={`py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'zones' ? 'studio-surface shadow-xs' : 'studio-muted hover:opacity-90'
            }`}
          >
            Zonas
          </button>
          <button
            type="button"
            onClick={() => setTab('blocks')}
            className={`py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'blocks' ? 'studio-surface shadow-xs' : 'studio-muted hover:opacity-90'
            }`}
          >
            Blocos
          </button>
          <button
            type="button"
            onClick={() => setTab('systems')}
            className={`py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'systems' ? 'studio-surface shadow-xs' : 'studio-muted hover:opacity-90'
            }`}
          >
            Sistemas
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        {tab === 'zones' && (
          <>
            <div>
              <h3 className="text-xs font-bold mb-1.5">Disposições desta Ficha (5 Modelos)</h3>
              <p className="text-[10.5px] studio-muted mb-2 leading-snug">
                Reorganiza os blocos atuais da página sem perder seus dados preenchidos.
              </p>
              <div className="space-y-1.5">
                {SYSTEM_LAYOUT_VARIANTS.map((lv) => (
                  <button
                    key={lv.id}
                    type="button"
                    onClick={() => onApplySystemLayout(lv.id)}
                    className="w-full p-2 rounded-lg studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] text-left transition-all"
                  >
                    <div className="text-[11.5px] font-semibold leading-tight">{lv.name}</div>
                    <div className="text-[10px] studio-muted mt-0.5 leading-snug">{lv.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t studio-border">
              <h3 className="text-xs font-bold mb-2">Adicionar Nova Forma</h3>
              <div className="grid grid-cols-1 gap-1.5">
                {ZONE_SHAPES.map(({ shape, label, desc, icon: Icon }) => (
                  <button
                    key={shape}
                    type="button"
                    onClick={() => onAddZone(shape)}
                    className="flex items-center gap-2.5 p-2 rounded-lg studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] text-left transition-all group"
                  >
                    <div className="w-8 h-8 rounded-md studio-surface-muted flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 studio-accent-text" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate">{label}</div>
                      <div className="text-[11px] studio-muted truncate">{desc}</div>
                    </div>
                    <Plus className="w-3.5 h-3.5 studio-muted shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t studio-border">
              <h3 className="text-xs font-bold mb-2">Combos Geométricos Rápidos</h3>
              <button
                type="button"
                onClick={onAddThreeCircles}
                className="w-full mb-2.5 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg studio-accent-btn text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                <Circle className="w-3.5 h-3.5" />
                Inserir 3 Círculos na Base
              </button>

              <div className="space-y-1.5">
                {layouts.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onApplyLayoutTemplate(tpl)}
                    className="w-full p-2.5 rounded-lg studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] text-left transition-all"
                  >
                    <div className="text-xs font-semibold">{tpl.name}</div>
                    <div className="text-[11px] studio-muted mt-0.5 leading-snug">{tpl.description}</div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'blocks' && (
          <div>
            <p className="text-[11px] studio-muted mb-2.5 leading-snug">
              {hasSelectedZone
                ? 'Clique para inserir dentro da zona selecionada.'
                : 'Nenhuma zona selecionada: criaremos uma nova zona automaticamente para o bloco.'}
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {WIDGET_CATALOG.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      const built = item.create();
                      onAddWidget(built.title, built.data);
                    }}
                    className="flex items-center gap-2.5 p-2 rounded-lg studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] text-left transition-all group"
                  >
                    <div className="w-7 h-7 rounded studio-surface-muted flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5 studio-accent-text" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate">{item.label}</div>
                      <div className="text-[10.5px] studio-muted truncate">{item.desc}</div>
                    </div>
                    <Plus className="w-3.5 h-3.5 studio-muted shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'systems' && (
          <div className="space-y-2">
            <p className="text-[11px] studio-muted leading-snug">
              Blocos prontos com atributos, perícias e regras de sistemas clássicos para misturar na sua ficha.
            </p>
            {SYSTEM_SNIPPETS.map((snippet) => (
              <button
                key={snippet.id}
                type="button"
                onClick={() => handleSnippet(snippet)}
                className="w-full p-2.5 rounded-lg studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] text-left transition-all"
              >
                <div className="text-[10.5px] font-semibold studio-accent-text">{snippet.systemTag}</div>
                <div className="text-xs font-semibold mt-0.5">{snippet.title}</div>
                <div className="text-[11px] studio-muted mt-0.5 leading-snug">{snippet.description}</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
