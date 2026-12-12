import { BlockAppearanceControls } from './BlockAppearanceControls';
import { ImageTransformControls } from './ImageTransformControls';
import { RPG_ICON_MAP } from '../widgets/MediaWidgets';
import React from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignHorizontalDistributeCenter,
  AlignVerticalDistributeCenter,
  ClipboardCopy,
  ClipboardPaste,
  Copy,
  Layers,
  LayoutGrid,
  Lock,
  Trash2,
  Unlock,
} from 'lucide-react';
import { PAPER_THEMES } from '../../data/presets/themes';
import {
  AttributeMode,
  BorderStyleType,
  CornerOrnament,
  PageFrameStyle,
  PaperOrientation,
  PaperScaleMode,
  PaperSizeId,
  PaperThemeId,
  PrintImposition,
  SheetDocument,
  SheetFontStyle,
  SheetWidget,
  SheetZone,
  SkillMode,
  ZoneShape,
  ZoneStyle,
} from '../../types/sheet';
import { CORNER_ORNAMENT_LABELS, PAGE_FRAME_LABELS } from '../../utils/ornamentsSvg';
import { getDocumentCanvasGeometry, PAPER_SPECS } from '../../utils/paper';

export type MultiAlignAction =
  | 'left'
  | 'centerX'
  | 'right'
  | 'top'
  | 'centerY'
  | 'bottom'
  | 'distH'
  | 'distV';

interface RightInspectorProps {
  doc: SheetDocument;
  activePageIndex: number;
  selectedZone: SheetZone | null;
  selectedZones: SheetZone[];
  selectedWidget: SheetWidget | null;
  copiedStyle: ZoneStyle | null;
  onUpdateDoc: (patch: Partial<SheetDocument>) => void;
  onUpdateZone: (zoneId: string, patch: Partial<SheetZone>) => void;
  onDuplicateZone: (zoneId: string) => void;
  onDeleteZone: (zoneId: string) => void;
  onAlignSelectedZones: (action: MultiAlignAction) => void;
  onDuplicateSelectedZones: () => void;
  onDeleteSelectedZones: () => void;
  onApplyStyleToSelectedZones: (style: ZoneStyle) => void;
  onMoveZoneToPage: (zoneId: string, targetPageIndex: number) => void;
  onCopyStyle: (style: ZoneStyle) => void;
  onUpdateWidget: (zoneId: string, widgetId: string, patch: Partial<SheetWidget>) => void;
  onAutoFitPage: () => void;
}

const SHAPE_OPTIONS: { value: ZoneShape; label: string }[] = [
  { value: 'rectangle', label: 'Retângulo / Coluna' },
  { value: 'square', label: 'Quadrado' },
  { value: 'circle', label: 'Círculo' },
  { value: 'doubleCircle', label: 'Círculo Duplo' },
  { value: 'hexagon', label: 'Hexágono' },
  { value: 'octagon', label: 'Octógono' },
  { value: 'diamond', label: 'Losango / Escudo' },
  { value: 'shield', label: 'Escudo Heráldico' },
  { value: 'banner', label: 'Faixa / Cabeçalho' },
  { value: 'arched', label: 'Arco' },
];

export const RightInspector: React.FC<RightInspectorProps> = ({
  doc,
  activePageIndex,
  selectedZone,
  selectedZones,
  selectedWidget,
  copiedStyle,
  onUpdateDoc,
  onUpdateZone,
  onDuplicateZone,
  onDeleteZone,
  onAlignSelectedZones,
  onDuplicateSelectedZones,
  onDeleteSelectedZones,
  onApplyStyleToSelectedZones,
  onMoveZoneToPage,
  onCopyStyle,
  onUpdateWidget,
  onAutoFitPage,
}) => {
  const paperSize: PaperSizeId = doc.paperSize || 'a4';
  const orientation: PaperOrientation = doc.paperOrientation || 'portrait';
  const scaleMode: PaperScaleMode = doc.paperScaleMode || 'proportional';
  const printImposition: PrintImposition = doc.printImposition || 'single';
  const contentScale = doc.contentScale ?? 1;
  const geom = getDocumentCanvasGeometry(doc);

  return (
    <aside className="w-[272px] shrink-0 studio-panel border-l flex flex-col h-full overflow-y-auto p-3.5 space-y-5 select-none no-print">
      {/* Paper Size & Physical Print Format */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold">Formato Físico da Folha</h3>

        <div className="grid grid-cols-3 gap-1">
          {(['a5', 'a4', 'a3'] as PaperSizeId[]).map((sid) => (
            <button
              key={sid}
              type="button"
              onClick={() => onUpdateDoc({ paperSize: sid })}
              className={`py-1.5 px-1 text-[11px] font-semibold rounded border transition-colors ${
                paperSize === sid ? 'studio-accent-btn' : 'studio-input hover:opacity-85'
              }`}
            >
              {sid === 'a5' ? 'Meio A4' : sid.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="text-[10.5px] studio-muted">
          {PAPER_SPECS[paperSize].shortLabel} ·{' '}
          {orientation === 'portrait' ? 'Retrato' : 'Paisagem'}
        </div>

        <div className="grid grid-cols-2 gap-1">
          {(
            [
              { id: 'portrait', label: 'Retrato' },
              { id: 'landscape', label: 'Paisagem' },
            ] as { id: PaperOrientation; label: string }[]
          ).map((ori) => (
            <button
              key={ori.id}
              type="button"
              onClick={() => onUpdateDoc({ paperOrientation: ori.id })}
              className={`py-1 text-[11px] font-medium rounded border transition-colors ${
                orientation === ori.id ? 'studio-accent-btn' : 'studio-input hover:opacity-85'
              }`}
            >
              {ori.label}
            </button>
          ))}
        </div>

        <div className="space-y-1 pt-0.5">
          <label className="text-[11px] font-medium studio-muted block">
            Comportamento do Tamanho
          </label>
          <select
            value={scaleMode}
            onChange={(e) => onUpdateDoc({ paperScaleMode: e.target.value as PaperScaleMode })}
            className="w-full px-2 py-1.5 text-[11px] studio-input border rounded-md focus:outline-none"
          >
            <option value="proportional">Proporcional (encolhe/amplia fonte e blocos)</option>
            <option value="expand">Área livre (mantém fonte, muda espaço da folha)</option>
          </select>
        </div>

        <div className="space-y-1 pt-0.5">
          <div className="flex items-center justify-between text-[11px]">
            <label className="font-medium studio-muted">Escala do Texto / Conteúdo</label>
            <span className="font-mono-tabular font-semibold">
              {Math.round(contentScale * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.75}
            max={1.25}
            step={0.05}
            value={contentScale}
            onChange={(e) => onUpdateDoc({ contentScale: Number(e.target.value) })}
            className="w-full accent-[var(--app-accent)] cursor-pointer"
          />
        </div>

        <div className="space-y-1 pt-0.5">
          <label className="text-[11px] font-medium studio-muted block">
            Imposição na Impressão (PDF)
          </label>
          <select
            value={printImposition}
            onChange={(e) => onUpdateDoc({ printImposition: e.target.value as PrintImposition })}
            className="w-full px-2 py-1.5 text-[11px] studio-input border rounded-md focus:outline-none"
          >
            <option value="single">Normal (1 página por folha)</option>
            <option value="two_up_a4">2× Meio A4 na mesma folha A4 (Paisagem)</option>
            <option value="four_cards_a4">4 Cartões por folha A4 (Recorte 2×2)</option>
          </select>
          {printImposition !== 'single' && (
            <p className="text-[10px] studio-accent-text leading-snug">
              {printImposition === 'two_up_a4'
                ? 'Ao clicar em Imprimir/PDF, 2 páginas ficam lado a lado em 1 folha A4 com guia de corte.'
                : 'Ao clicar em Imprimir/PDF, gera 4 quadros 2×2 em 1 folha A4 com linhas tracejadas de recorte.'}
            </p>
          )}
        </div>
      </section>

      {/* Document Appearance Section */}
      <section className="pt-4 border-t studio-border space-y-3">
        <h3 className="text-xs font-bold">Aparência & Estilo da Ficha</h3>

        <div className="space-y-1">
          <label className="text-[11px] font-medium studio-muted">Nome da Ficha</label>
          <input
            type="text"
            value={doc.name}
            onChange={(e) => onUpdateDoc({ name: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs studio-input border rounded-md focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-medium studio-muted block">
            Tema da Ficha (12 Propostas)
          </label>
          <div className="grid grid-cols-1 gap-1 max-h-56 overflow-y-auto pr-0.5">
            {(Object.keys(PAPER_THEMES) as PaperThemeId[]).map((tid) => {
              const t = PAPER_THEMES[tid];
              const active = doc.paperTheme === tid;
              return (
                <button
                  key={tid}
                  type="button"
                  onClick={() => onUpdateDoc({ paperTheme: tid })}
                  className={`flex items-center justify-between px-2 py-1.5 rounded-md border text-left transition-all ${
                    active ? 'studio-surface ring-2 ring-[var(--app-accent)]' : 'studio-input opacity-90 hover:opacity-100'
                  }`}
                >
                  <div className="min-w-0 pr-1.5">
                    <div className="text-[11px] font-semibold truncate">{t.name}</div>
                    <div className="text-[9.5px] studio-muted truncate">{t.subtitle}</div>
                  </div>
                  <span className="flex items-center gap-1 shrink-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/25"
                      style={{ backgroundColor: t.pageBg }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/25"
                      style={{ backgroundColor: t.accent }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium studio-muted block">
            Moldura Ornamental da Página
          </label>
          <select
            value={doc.pageFrame ?? PAPER_THEMES[doc.paperTheme]?.recommendedFrame ?? 'none'}
            onChange={(e) => onUpdateDoc({ pageFrame: e.target.value as PageFrameStyle })}
            className="w-full px-2 py-1.5 text-[11px] studio-input border rounded-md focus:outline-none"
          >
            {PAGE_FRAME_LABELS.map((pf) => (
              <option key={pf.id} value={pf.id}>
                {pf.label} — {pf.desc}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium studio-muted">Tipografia da Ficha</label>
          <div className="grid grid-cols-2 gap-1">
            {(
              [
                { id: 'editorial', label: 'Clássica' },
                { id: 'gothic', label: 'Gótica / Épica' },
                { id: 'modern', label: 'Moderna' },
                { id: 'mono', label: 'Técnica' },
              ] as { id: SheetFontStyle; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onUpdateDoc({ fontStyle: f.id })}
                className={`py-1.5 text-[11px] font-medium rounded border transition-colors ${
                  doc.fontStyle === f.id ? 'studio-accent-btn' : 'studio-input hover:opacity-85'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="text-xs">Mostrar Grade</label>
          <input
            type="checkbox"
            checked={doc.showGrid}
            onChange={(e) => onUpdateDoc({ showGrid: e.target.checked })}
            className="accent-[var(--app-accent)] w-4 h-4 cursor-pointer"
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="text-xs">Alinhar à Grade (8px)</label>
          <input
            type="checkbox"
            checked={doc.snapToGrid}
            onChange={(e) => onUpdateDoc({ snapToGrid: e.target.checked })}
            className="accent-[var(--app-accent)] w-4 h-4 cursor-pointer"
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="text-xs" title="Empurra ou redimensiona blocos vizinhos para não sobrepor">
            Auto-Encaixe (Sem Sobrepor)
          </label>
          <input
            type="checkbox"
            checked={doc.autoFitLayout !== false}
            onChange={(e) => onUpdateDoc({ autoFitLayout: e.target.checked })}
            className="accent-[var(--app-accent)] w-4 h-4 cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={onAutoFitPage}
          className="w-full mt-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 text-xs font-semibold rounded-md studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] transition-all"
          title="Reorganiza os blocos desta página para caberem na folha sem sobreposição"
        >
          <LayoutGrid className="w-3.5 h-3.5 studio-accent-text" />
          Auto-Ajustar Página
        </button>
      </section>

      {/* Multi-Zone Selection Group Bar */}
      {selectedZones.length > 1 && (
        <section className="pt-4 border-t studio-border space-y-2.5 studio-surface-muted -mx-3.5 px-3.5 py-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold studio-accent-text">
              {selectedZones.length} Zonas Selecionadas
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onDuplicateSelectedZones}
                className="p-1 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)]"
                title="Duplicar seleção (Ctrl+D)"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onDeleteSelectedZones}
                className="p-1 rounded studio-surface border hover:border-red-500 text-red-500"
                title="Excluir selecionadas (Delete)"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10.5px] font-medium studio-muted block">
              Alinhar e Distribuir Seleção
            </label>
            <div className="grid grid-cols-4 gap-1">
              <button type="button" onClick={() => onAlignSelectedZones('left')} className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center" title="Alinhar à esquerda">
                <AlignStartVertical className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => onAlignSelectedZones('centerX')} className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center" title="Centralizar horizontalmente">
                <AlignCenterVertical className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => onAlignSelectedZones('right')} className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center" title="Alinhar à direita">
                <AlignEndVertical className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => onAlignSelectedZones('distH')} className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center" title="Distribuir horizontalmente">
                <AlignHorizontalDistributeCenter className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => onAlignSelectedZones('top')} className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center" title="Alinhar ao topo">
                <AlignStartHorizontal className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => onAlignSelectedZones('centerY')} className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center" title="Centralizar verticalmente">
                <AlignCenterHorizontal className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => onAlignSelectedZones('bottom')} className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center" title="Alinhar à base">
                <AlignEndHorizontal className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => onAlignSelectedZones('distV')} className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center" title="Distribuir verticalmente">
                <AlignVerticalDistributeCenter className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {copiedStyle && (
            <button
              type="button"
              onClick={() => onApplyStyleToSelectedZones(copiedStyle)}
              className="w-full py-1 px-2 text-[11px] font-semibold studio-accent-btn rounded border"
            >
              Colar Estilo em Todas ({selectedZones.length})
            </button>
          )}
          <p className="text-[10px] studio-muted">
            Dica: Use as setas do teclado (ou Shift+Seta) para mover o grupo.
          </p>
        </section>
      )}

      {/* Selected Zone Section */}
      {selectedZone && (
        <section className="pt-4 border-t studio-border space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold">Zona Selecionada</h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onUpdateZone(selectedZone.id, { locked: !selectedZone.locked })}
                className={`p-1 rounded border ${
                  selectedZone.locked
                    ? 'studio-accent-btn'
                    : 'studio-surface hover:ring-1 hover:ring-[var(--app-accent)]'
                }`}
                title={selectedZone.locked ? 'Destravar posição' : 'Travar posição da zona'}
              >
                {selectedZone.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => onDuplicateZone(selectedZone.id)}
                className="p-1 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)]"
                title="Duplicar zona"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onUpdateZone(selectedZone.id, { zIndex: selectedZone.zIndex + 1 })}
                className="p-1 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)]"
                title="Trazer para frente"
              >
                <Layers className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteZone(selectedZone.id)}
                className="p-1 rounded studio-surface border hover:border-red-500 text-red-500"
                title="Excluir zona"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Page Alignment & Copy/Paste Style */}
          <div className="space-y-1.5">
            <label className="text-[10.5px] font-medium studio-muted block">Alinhar na Folha</label>
            <div className="grid grid-cols-6 gap-1">
              <button
                type="button"
                disabled={selectedZone.locked}
                onClick={() => onUpdateZone(selectedZone.id, { x: 24 })}
                className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center disabled:opacity-40"
                title="Alinhar à esquerda (margem 24px)"
              >
                <AlignStartVertical className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={selectedZone.locked}
                onClick={() =>
                  onUpdateZone(selectedZone.id, { x: Math.round((geom.logicalW - selectedZone.w) / 2) })
                }
                className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center disabled:opacity-40"
                title="Centralizar horizontalmente"
              >
                <AlignCenterVertical className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={selectedZone.locked}
                onClick={() =>
                  onUpdateZone(selectedZone.id, { x: Math.max(0, geom.logicalW - selectedZone.w - 24) })
                }
                className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center disabled:opacity-40"
                title="Alinhar à direita"
              >
                <AlignEndVertical className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={selectedZone.locked}
                onClick={() => onUpdateZone(selectedZone.id, { y: 20 })}
                className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center disabled:opacity-40"
                title="Alinhar ao topo"
              >
                <AlignStartHorizontal className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={selectedZone.locked}
                onClick={() =>
                  onUpdateZone(selectedZone.id, { y: Math.round((geom.logicalH - selectedZone.h) / 2) })
                }
                className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center disabled:opacity-40"
                title="Centralizar verticalmente"
              >
                <AlignCenterHorizontal className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={selectedZone.locked}
                onClick={() =>
                  onUpdateZone(selectedZone.id, { y: Math.max(0, geom.logicalH - selectedZone.h - 24) })
                }
                className="p-1.5 rounded studio-surface border hover:ring-1 hover:ring-[var(--app-accent)] flex justify-center disabled:opacity-40"
                title="Alinhar à base"
              >
                <AlignEndHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onCopyStyle(selectedZone.style)}
              className="flex items-center justify-center gap-1 py-1 px-2 text-[11px] font-medium studio-surface border rounded hover:ring-1 hover:ring-[var(--app-accent)]"
            >
              <ClipboardCopy className="w-3 h-3" />
              Copiar Estilo
            </button>
            <button
              type="button"
              disabled={!copiedStyle}
              onClick={() => {
                if (copiedStyle) {
                  onUpdateZone(selectedZone.id, { style: { ...copiedStyle } });
                }
              }}
              className="flex items-center justify-center gap-1 py-1 px-2 text-[11px] font-medium studio-surface border rounded hover:ring-1 hover:ring-[var(--app-accent)] disabled:opacity-40"
            >
              <ClipboardPaste className="w-3 h-3" />
              Colar Estilo
            </button>
          </div>

          {doc.pages.length > 1 && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium studio-muted block">
                Enviar para Outra Página
              </label>
              <select
                value=""
                onChange={(e) => {
                  const targetIdx = Number(e.target.value);
                  if (!Number.isNaN(targetIdx)) {
                    onMoveZoneToPage(selectedZone.id, targetIdx);
                  }
                }}
                className="w-full px-2 py-1 text-xs studio-input border rounded"
              >
                <option value="">Escolher página destino...</option>
                {doc.pages.map((p, idx) =>
                  idx !== activePageIndex ? (
                    <option key={p.id} value={idx}>
                      {p.name}
                    </option>
                  ) : null
                )}
              </select>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-medium studio-muted">Forma da Área</label>
            <select
              value={selectedZone.shape}
              onChange={(e) => {
                const nextShape = e.target.value as ZoneShape;
                const patch: Partial<SheetZone> = { shape: nextShape };
                if (nextShape === 'circle' || nextShape === 'doubleCircle' || nextShape === 'square') {
                  const side = Math.min(selectedZone.w, selectedZone.h, 260);
                  patch.w = Math.max(120, side);
                  patch.h = Math.max(120, side);
                }
                onUpdateZone(selectedZone.id, patch);
              }}
              className="w-full px-2.5 py-1.5 text-xs studio-input border rounded-md focus:outline-none"
            >
              {SHAPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10.5px] studio-muted">Posição X</label>
              <input
                type="number"
                disabled={selectedZone.locked}
                value={selectedZone.x}
                onChange={(e) => onUpdateZone(selectedZone.id, { x: Number(e.target.value) || 0 })}
                className="w-full px-2 py-1 text-xs font-mono-tabular studio-input border rounded disabled:opacity-60"
              />
            </div>
            <div>
              <label className="text-[10.5px] studio-muted">Posição Y</label>
              <input
                type="number"
                disabled={selectedZone.locked}
                value={selectedZone.y}
                onChange={(e) => onUpdateZone(selectedZone.id, { y: Number(e.target.value) || 0 })}
                className="w-full px-2 py-1 text-xs font-mono-tabular studio-input border rounded disabled:opacity-60"
              />
            </div>
            <div>
              <label className="text-[10.5px] studio-muted">Largura</label>
              <input
                type="number"
                disabled={selectedZone.locked}
                value={selectedZone.w}
                onChange={(e) =>
                  onUpdateZone(selectedZone.id, { w: Math.max(80, Number(e.target.value) || 80) })
                }
                className="w-full px-2 py-1 text-xs font-mono-tabular studio-input border rounded disabled:opacity-60"
              />
            </div>
            <div>
              <label className="text-[10.5px] studio-muted">Altura</label>
              <input
                type="number"
                disabled={selectedZone.locked}
                value={selectedZone.h}
                onChange={(e) =>
                  onUpdateZone(selectedZone.id, { h: Math.max(60, Number(e.target.value) || 60) })
                }
                className="w-full px-2 py-1 text-xs font-mono-tabular studio-input border rounded disabled:opacity-60"
              />
            </div>
          </div>

          <BlockAppearanceControls style={selectedZone.style}
            onChange={style => onUpdateZone(selectedZone.id, { style })} />

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10.5px] studio-muted block mb-1">Fundo</label>
              <input
                type="color"
                value={selectedZone.style.bgColor}
                onChange={(e) =>
                  onUpdateZone(selectedZone.id, {
                    style: { ...selectedZone.style, bgColor: e.target.value },
                  })
                }
                className="w-full h-7 rounded cursor-pointer border studio-border"
              />
            </div>
            <div>
              <label className="text-[10.5px] studio-muted block mb-1">Borda</label>
              <input
                type="color"
                value={selectedZone.style.borderColor}
                onChange={(e) =>
                  onUpdateZone(selectedZone.id, {
                    style: { ...selectedZone.style, borderColor: e.target.value },
                  })
                }
                className="w-full h-7 rounded cursor-pointer border studio-border"
              />
            </div>
            <div>
              <label className="text-[10.5px] studio-muted block mb-1">Texto</label>
              <input
                type="color"
                value={selectedZone.style.textColor}
                onChange={(e) =>
                  onUpdateZone(selectedZone.id, {
                    style: { ...selectedZone.style, textColor: e.target.value },
                  })
                }
                className="w-full h-7 rounded cursor-pointer border studio-border"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10.5px] studio-muted">Estilo Borda</label>
              <select
                value={selectedZone.style.borderStyle}
                onChange={(e) =>
                  onUpdateZone(selectedZone.id, {
                    style: { ...selectedZone.style, borderStyle: e.target.value as BorderStyleType },
                  })
                }
                className="w-full px-2 py-1 text-xs studio-input border rounded"
              >
                <option value="solid">Sólida</option>
                <option value="dashed">Tracejada</option>
                <option value="double">Dupla</option>
                <option value="none">Sem borda</option>
              </select>
            </div>
            <div>
              <label className="text-[10.5px] studio-muted">Espessura</label>
              <input
                type="number"
                min={0}
                max={6}
                step={0.5}
                value={selectedZone.style.borderWidth}
                onChange={(e) =>
                  onUpdateZone(selectedZone.id, {
                    style: { ...selectedZone.style, borderWidth: Number(e.target.value) || 0 },
                  })
                }
                className="w-full px-2 py-1 text-xs font-mono-tabular studio-input border rounded"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10.5px] studio-muted block">Cantoneiras Ornamentais</label>
            <select
              value={selectedZone.style.cornerOrnament || 'none'}
              onChange={(e) =>
                onUpdateZone(selectedZone.id, {
                  style: {
                    ...selectedZone.style,
                    cornerOrnament: e.target.value as CornerOrnament,
                  },
                })
              }
              className="w-full px-2 py-1 text-xs studio-input border rounded"
            >
              {CORNER_ORNAMENT_LABELS.map((co) => (
                <option key={co.value} value={co.value}>
                  {co.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <label className="font-medium studio-muted">Escala desta Zona</label>
              <span className="font-mono-tabular font-semibold">
                {Math.round((selectedZone.contentScale ?? 1) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.72}
              max={1.15}
              step={0.03}
              value={selectedZone.contentScale ?? 1}
              onChange={(e) =>
                onUpdateZone(selectedZone.id, { contentScale: Number(e.target.value) })
              }
              className="w-full accent-[var(--app-accent)] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-xs">Mostrar Título da Zona</label>
            <input
              type="checkbox"
              checked={selectedZone.style.showHeader}
              onChange={(e) =>
                onUpdateZone(selectedZone.id, {
                  style: { ...selectedZone.style, showHeader: e.target.checked },
                })
              }
              className="accent-[var(--app-accent)] w-4 h-4 cursor-pointer"
            />
          </div>
        </section>
      )}

      {/* Selected Widget Section */}
      {selectedZone && selectedWidget && (
        <section className="pt-4 border-t studio-border space-y-2.5">
          <h3 className="text-xs font-bold">Configuração do Bloco</h3>

          {selectedWidget.data.type === 'attributes' && (
            <div className="space-y-2">
              <div>
                <label className="text-[11px] font-medium studio-muted block mb-1">
                  Formato dos Atributos
                </label>
                <select
                  value={selectedWidget.data.mode}
                  onChange={(e) =>
                    onUpdateWidget(selectedZone.id, selectedWidget.id, {
                      data: { ...selectedWidget.data, mode: e.target.value as AttributeMode } as typeof selectedWidget.data,
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs studio-input border rounded"
                >
                  <option value="die">Dados (SWADE d4–d12)</option>
                  <option value="scoreMod">Valor + Modificador (D&D)</option>
                  <option value="percent">Porcentagem + 1/2 + 1/5 (CoC)</option>
                  <option value="dots">Pontos 0–4/5 (Blades / Vampiro)</option>
                  <option value="value">Número Simples</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-medium studio-muted block mb-1">
                  Disposição dos Atributos
                </label>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateWidget(selectedZone.id, selectedWidget.id, {
                        data: { ...selectedWidget.data, layout: 'vertical' } as typeof selectedWidget.data,
                      })
                    }
                    className={`py-1 text-[11px] font-medium rounded border ${
                      (selectedWidget.data.layout || 'vertical') === 'vertical'
                        ? 'studio-accent-btn'
                        : 'studio-input'
                    }`}
                  >
                    Vertical (Coluna)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateWidget(selectedZone.id, selectedWidget.id, {
                        data: {
                          ...selectedWidget.data,
                          layout: 'horizontal',
                          columns: selectedWidget.data.type === 'attributes' && selectedWidget.data.items.length >= 6 ? 3 : 2,
                        } as typeof selectedWidget.data,
                      })
                    }
                    className={`py-1 text-[11px] font-medium rounded border ${
                      selectedWidget.data.layout === 'horizontal'
                        ? 'studio-accent-btn'
                        : 'studio-input'
                    }`}
                  >
                    Horizontal (Topo)
                  </button>
                </div>
              </div>
            </div>
          )}

          {selectedWidget.data.type === 'skills' && (
            <div className="space-y-2">
              <div>
                <label className="text-[11px] font-medium studio-muted block mb-1">
                  Formato das Perícias
                </label>
                <select
                  value={selectedWidget.data.mode}
                  onChange={(e) =>
                    onUpdateWidget(selectedZone.id, selectedWidget.id, {
                      data: { ...selectedWidget.data, mode: e.target.value as SkillMode } as typeof selectedWidget.data,
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs studio-input border rounded"
                >
                  <option value="die">Dados (SWADE d4-2 a d12)</option>
                  <option value="ranks">Graduações / Bônus (D&D)</option>
                  <option value="percent">Porcentagem % (CoC)</option>
                  <option value="ladder">Escala Adjetiva (Fate)</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-xs">Colunas</label>
                <div className="flex gap-1">
                  {[1, 2].map((cols) => (
                    <button
                      key={cols}
                      type="button"
                      onClick={() =>
                        onUpdateWidget(selectedZone.id, selectedWidget.id, {
                          data: { ...selectedWidget.data, columns: cols as 1 | 2 } as typeof selectedWidget.data,
                        })
                      }
                      className={`px-2 py-0.5 text-[11px] rounded border ${
                        selectedWidget.data.type === 'skills' && (selectedWidget.data.columns || 1) === cols
                          ? 'studio-accent-btn'
                          : 'studio-input'
                      }`}
                    >
                      {cols}x
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-xs">Exibir Atributo Base</label>
                <input
                  type="checkbox"
                  checked={selectedWidget.data.showAttr}
                  onChange={(e) =>
                    onUpdateWidget(selectedZone.id, selectedWidget.id, {
                      data: { ...selectedWidget.data, showAttr: e.target.checked } as typeof selectedWidget.data,
                    })
                  }
                  className="accent-[var(--app-accent)]"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-xs">Caixa Treinada/Básica</label>
                <input
                  type="checkbox"
                  checked={selectedWidget.data.showTrained}
                  onChange={(e) =>
                    onUpdateWidget(selectedZone.id, selectedWidget.id, {
                      data: { ...selectedWidget.data, showTrained: e.target.checked } as typeof selectedWidget.data,
                    })
                  }
                  className="accent-[var(--app-accent)]"
                />
              </div>
            </div>
          )}

          {selectedWidget.data.type === 'richtext' && (
            <div className="space-y-2">
              <div>
                <label className="text-[11px] font-medium studio-muted block mb-1">
                  Estilo de Folha (Texto Livre)
                </label>
                <select
                  value={selectedWidget.data.lineStyle || 'plain'}
                  onChange={(e) =>
                    onUpdateWidget(selectedZone.id, selectedWidget.id, {
                      data: {
                        ...selectedWidget.data,
                        lineStyle: e.target.value as 'plain' | 'lined' | 'dotted',
                      } as typeof selectedWidget.data,
                    })
                  }
                  className="w-full px-2 py-1.5 text-xs studio-input border rounded"
                >
                  <option value="plain">Lisa (sem linhas)</option>
                  <option value="lined">Pautada (linhas de caderno)</option>
                  <option value="dotted">Pontilhada (pontinhos)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={selectedWidget.data.size}
                  onChange={(e) =>
                    onUpdateWidget(selectedZone.id, selectedWidget.id, {
                      data: { ...selectedWidget.data, size: e.target.value as 'sm' | 'base' | 'lg' } as typeof selectedWidget.data,
                    })
                  }
                  className="px-2 py-1 text-xs studio-input border rounded"
                >
                  <option value="sm">Texto Pequeno</option>
                  <option value="base">Texto Médio</option>
                  <option value="lg">Texto Grande</option>
                </select>
                <select
                  value={selectedWidget.data.align}
                  onChange={(e) =>
                    onUpdateWidget(selectedZone.id, selectedWidget.id, {
                      data: { ...selectedWidget.data, align: e.target.value as 'left' | 'center' } as typeof selectedWidget.data,
                    })
                  }
                  className="px-2 py-1 text-xs studio-input border rounded"
                >
                  <option value="left">Esquerda</option>
                  <option value="center">Centralizado</option>
                </select>
              </div>
            </div>
          )}

          {selectedWidget.data.type === 'divider' && (
            <div>
              <label className="text-[11px] font-medium studio-muted block mb-1">Estilo do Divisor</label>
              <select
                value={selectedWidget.data.style}
                onChange={(e) =>
                  onUpdateWidget(selectedZone.id, selectedWidget.id, {
                    data: {
                      ...selectedWidget.data,
                      style: e.target.value as 'line' | 'double' | 'ornate' | 'dashed',
                    } as typeof selectedWidget.data,
                  })
                }
                className="w-full px-2 py-1.5 text-xs studio-input border rounded"
              >
                <option value="ornate">Ornamentado (Losango)</option>
                <option value="line">Linha Simples</option>
                <option value="double">Linha Dupla</option>
                <option value="dashed">Tracejada</option>
              </select>
            </div>
          )}

          {selectedWidget.data.type === 'ammo' && (
            <div>
              <label className="text-[11px] font-medium studio-muted block mb-1">
                Texto de Limite de Carga
              </label>
              <input
                type="text"
                value={selectedWidget.data.maxLoad || ''}
                onChange={(e) =>
                  onUpdateWidget(selectedZone.id, selectedWidget.id, {
                    data: { ...selectedWidget.data, maxLoad: e.target.value } as typeof selectedWidget.data,
                  })
                }
                placeholder="Ex.: 15 kg"
                className="w-full px-2 py-1 text-xs studio-input border rounded"
              />
            </div>
          )}

          {selectedWidget.data.type === 'derived' && (
            <div>
              <label className="text-[11px] font-medium studio-muted block mb-1">Colunas</label>
              <select
                value={selectedWidget.data.columns}
                onChange={(e) =>
                  onUpdateWidget(selectedZone.id, selectedWidget.id, {
                    data: { ...selectedWidget.data, columns: Number(e.target.value) as 1 | 2 | 3 | 4 } as typeof selectedWidget.data,
                  })
                }
                className="w-full px-2 py-1.5 text-xs studio-input border rounded"
              >
                <option value={1}>1 Coluna</option>
                <option value={2}>2 Colunas</option>
                <option value={3}>3 Colunas</option>
                <option value={4}>4 Colunas</option>
              </select>
            </div>
          )}

          {selectedWidget.data.type === 'icon' && (
            <div className="grid grid-cols-2 gap-2">
              <label className="col-span-2 text-[10.5px] studio-muted">
                Símbolo
                <select value={selectedWidget.data.iconName}
                  className="block w-full rounded border studio-input py-1 px-2"
                  onChange={event => onUpdateWidget(selectedZone.id, selectedWidget.id, {
                    data: { ...selectedWidget.data, iconName: event.target.value } as typeof selectedWidget.data,
                  })}>
                  {Object.keys(RPG_ICON_MAP).map(name => <option key={name}>{name}</option>)}
                </select>
              </label>
              <div>
                <label className="text-[10.5px] studio-muted block mb-1">Cor Ícone</label>
                <input
                  type="color"
                  value={selectedWidget.data.color}
                  onChange={(e) =>
                    onUpdateWidget(selectedZone.id, selectedWidget.id, {
                      data: { ...selectedWidget.data, color: e.target.value } as typeof selectedWidget.data,
                    })
                  }
                  className="w-full h-7 rounded border studio-border cursor-pointer"
                />
              </div>
              <div>
                <label className="text-[10.5px] studio-muted block mb-1">Tamanho (px)</label>
                <input
                  type="number"
                  min={20}
                  max={120}
                  value={selectedWidget.data.size}
                  onChange={(e) =>
                    onUpdateWidget(selectedZone.id, selectedWidget.id, {
                      data: { ...selectedWidget.data, size: Number(e.target.value) || 48 } as typeof selectedWidget.data,
                    })
                  }
                  className="w-full px-2 py-1 text-xs font-mono-tabular studio-input border rounded"
                />
              </div>
            </div>
          )}

          {selectedWidget.data.type === 'drawing' && (
            <div>
              <label className="text-[11px] font-medium studio-muted block mb-1">
                Altura do Quadro (px)
              </label>
              <input
                type="number"
                min={80}
                max={500}
                value={selectedWidget.data.height}
                onChange={(e) =>
                  onUpdateWidget(selectedZone.id, selectedWidget.id, {
                    data: { ...selectedWidget.data, height: Number(e.target.value) || 140 } as typeof selectedWidget.data,
                  })
                }
                className="w-full px-2 py-1 text-xs font-mono-tabular studio-input border rounded"
              />
            </div>
          )}

          {selectedWidget.data.type === 'image' && (
            <div className="space-y-2">
              <ImageTransformControls value={selectedWidget.data} onChange={patch => {
                if (selectedWidget.data.type === 'image') {
                  onUpdateWidget(selectedZone.id, selectedWidget.id, { data: { ...selectedWidget.data, ...patch } });
                }
              }} />
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <label className="font-medium studio-muted">Zoom do Retrato</label>
                  <span className="font-mono-tabular font-semibold">
                    {Math.round((selectedWidget.data.zoom ?? 1) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Zoom do Retrato"
                  min={0.01}
                  max={4}
                  step={0.01}
                  value={selectedWidget.data.zoom ?? 1}
                  onChange={(e) =>
                    onUpdateWidget(selectedZone.id, selectedWidget.id, {
                      data: { ...selectedWidget.data, zoom: Number(e.target.value) } as typeof selectedWidget.data,
                    })
                  }
                  className="w-full accent-[var(--app-accent)] cursor-pointer"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] studio-muted block">Foco Horiz. ({selectedWidget.data.posX ?? 50}%)</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={selectedWidget.data.posX ?? 50}
                    onChange={(e) =>
                      onUpdateWidget(selectedZone.id, selectedWidget.id, {
                        data: { ...selectedWidget.data, posX: Number(e.target.value) } as typeof selectedWidget.data,
                      })
                    }
                    className="w-full accent-[var(--app-accent)] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[10px] studio-muted block">Foco Vert. ({selectedWidget.data.posY ?? 50}%)</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={selectedWidget.data.posY ?? 50}
                    onChange={(e) =>
                      onUpdateWidget(selectedZone.id, selectedWidget.id, {
                        data: { ...selectedWidget.data, posY: Number(e.target.value) } as typeof selectedWidget.data,
                      })
                    }
                    className="w-full accent-[var(--app-accent)] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </aside>
  );
};
