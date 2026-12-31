import { libraryImage } from '../../data/artLibrary';
import { pageArtworkSvg } from '../../utils/pageArtwork';
import type { PaperSizeId } from '../../types/sheet';
import React, { useMemo, useRef, useState } from 'react';
import { BookmarkPlus, Download, FileUp, FolderOpen, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { SYSTEM_PRESETS } from '../../data/presets';
import { applyLayoutVariantToPage, SYSTEM_LAYOUT_VARIANTS } from '../../data/presets/layoutVariants';
import { PAPER_THEMES } from '../../data/presets/themes';
import {
  LayoutVariantId,
  PaperThemeId,
  SheetDocument,
  SystemPresetInfo,
  UserTemplate,
} from '../../types/sheet';
import { FullBackupPayload } from '../../utils/storage';
import { getDocumentCanvasGeometry } from '../../utils/paper';
import { isFullBackup, isSheet } from '../../utils/importSheet';

interface TemplateGalleryModalProps {
  isOpen: boolean;
  savedSheets: SheetDocument[];
  userTemplates: UserTemplate[];
  activeSheetId: string;
  onClose: () => void;
  onApplyPaperTheme: (theme: PaperThemeId) => void;
  onSelectPreset: (
    preset: SystemPresetInfo,
    layoutVariant?: LayoutVariantId,
    themeOverride?: PaperThemeId | 'preset_default',
    keepExample?: boolean,
    paperSize?: PaperSizeId
  ) => void;
  onOpenSavedSheet: (id: string) => void;
  onDeleteSavedSheet: (id: string) => void;
  onSaveAsUserTemplate: (keepValues: boolean) => void;
  onCreateBlank: () => void;
  onExportSheet: () => void;
  onCreateFromUserTemplate: (tpl: UserTemplate) => void;
  onDeleteUserTemplate: (id: string) => void;
  onExportFullBackup: () => void;
  onImportJson: (doc: SheetDocument) => void;
  onImportFullBackup: (backup: FullBackupPayload) => void;
}

export const TemplateGalleryModal: React.FC<TemplateGalleryModalProps> = ({
  isOpen,
  savedSheets,
  userTemplates,
  activeSheetId,
  onClose,
  onSelectPreset,
  onApplyPaperTheme,
  onOpenSavedSheet,
  onDeleteSavedSheet,
  onSaveAsUserTemplate,
  onCreateBlank,
  onExportSheet,
  onCreateFromUserTemplate,
  onDeleteUserTemplate,
  onExportFullBackup,
  onImportJson,
  onImportFullBackup,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [chosenLayout, setChosenLayout] = useState<LayoutVariantId>('classic_official');
  const [search, setSearch] = useState('');
  const [keepExample, setKeepExample] = useState(true);
  const [paperSize, setPaperSize] = useState<PaperSizeId | ''>('');
  const [chosenPaperTheme, setChosenPaperTheme] = useState<PaperThemeId | 'preset_default'>(
    'preset_default'
  );

  const [importError, setImportError] = useState('');
  const [pendingBackup, setPendingBackup] = useState<FullBackupPayload | null>(null);
  const [keepValues, setKeepValues] = useState(false);

  const previews = useMemo(() => {
    if (!isOpen) return [];
    return SYSTEM_PRESETS.map(preset => {
      const doc = preset.createDocument();
      const geometry = getDocumentCanvasGeometry(doc);
      const page = chosenLayout === 'classic_official'
        ? doc.pages[0]
        : applyLayoutVariantToPage(doc.pages[0], chosenLayout, geometry.logicalW, geometry.logicalH);
      return { doc, geometry, page };
    });
  }, [isOpen, chosenLayout]);

  if (!isOpen) return null;

  const close = () => {
    setPendingBackup(null);
    setImportError('');
    onClose();
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setImportError('');
    setPendingBackup(null);
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (isFullBackup(parsed)) {
        setPendingBackup(parsed);
      } else if (isSheet(parsed)) {
        onImportJson(parsed);
        close();
      } else {
        setImportError('O arquivo não contém uma ficha ou um backup válido da Forja.');
      }
    } catch {
      setImportError('Não foi possível ler o arquivo JSON.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 no-print">
      <div role="dialog" aria-modal="true" aria-labelledby="gallery-title" className="studio-panel border rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b studio-border flex flex-wrap items-center justify-between gap-3 studio-header">
          <div>
            <h2 id="gallery-title" className="text-lg font-bold">Nova ficha e biblioteca</h2>
            <p className="text-xs studio-muted mt-0.5">
              Escolha o estilo visual e uma das 5 disposições de ficha ao criar para qualquer sistema offline.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => onSaveAsUserTemplate(keepValues)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border studio-surface text-xs font-semibold studio-accent-text hover:opacity-90"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Salvar Ficha como Modelo
            </button>
            <button
              type="button"
              onClick={onExportFullBackup}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border studio-surface text-xs font-semibold hover:opacity-90"
            >
              <Download className="w-3.5 h-3.5" />
              Backup Completo
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border studio-surface text-xs font-semibold hover:opacity-90"
            >
              <FileUp className="w-3.5 h-3.5" />
              Importar JSON
            </button>
            <button
              type="button"
              onClick={close}
              className="p-1.5 rounded-lg studio-surface border hover:opacity-80"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-7">
          {importError && <p role="alert" className="rounded border border-red-500 p-3">{importError}</p>}
          {pendingBackup && (
            <section aria-label="Restaurar backup" className="space-y-2 rounded border border-amber-500 p-3">
              <p>Restaurar {pendingBackup.sheets.length} ficha(s) substituirá todas as fichas e moldes atuais.</p>
              <button type="button" className="studio-accent-btn rounded px-3 py-1" onClick={() => {
                onImportFullBackup(pendingBackup);
                close();
              }}>Substituir coleção</button>
              <button type="button" className="ml-3 underline" onClick={() => setPendingBackup(null)}>Cancelar</button>
            </section>
          )}
          <nav aria-label="Começar uma ficha" className="flex flex-wrap gap-2">
            <button type="button" className="studio-accent-btn rounded px-3 py-2" onClick={() => {
              onCreateBlank();
              close();
            }}>Começar em branco</button>
            <button type="button" className="studio-surface rounded border px-3 py-2" onClick={() =>
              document.getElementById('gallery-systems')?.scrollIntoView({ block: 'start' })}>Escolher sistema</button>
            <button type="button" className="studio-surface rounded border px-3 py-2" onClick={() =>
              document.getElementById('gallery-layouts')?.scrollIntoView({ block: 'start' })}>Escolher layout</button>
            <button type="button" className="studio-surface rounded border px-3 py-2" onClick={onExportSheet}>Exportar ficha JSON</button>
          </nav>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={keepValues} onChange={event => setKeepValues(event.target.checked)} />
            Manter os dados do personagem ao salvar como molde
          </label>
          {/* User Personal Reusable Templates */}
          {userTemplates.length > 0 && (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider studio-muted mb-3">
                Meus Modelos Reutilizáveis ({userTemplates.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {userTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="p-3.5 rounded-lg border studio-surface flex items-start justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onCreateFromUserTemplate(tpl);
                        close();
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="text-xs font-bold truncate flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 studio-accent-text shrink-0" />
                        {tpl.name}
                      </div>
                      <div className="text-[11px] studio-muted mt-1">
                        {tpl.systemName} · Criar nova ficha
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteUserTemplate(tpl.id)}
                      className="p-1 studio-muted hover:text-red-500 shrink-0"
                      title="Excluir modelo pessoal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Saved Sheets */}
          {savedSheets.length > 0 && (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider studio-muted mb-3">
                Fichas Salvas neste Navegador ({savedSheets.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {savedSheets.map((s) => {
                  const isCurrent = s.id === activeSheetId;
                  return (
                    <div
                      key={s.id}
                      className={`p-3.5 rounded-lg border studio-surface flex items-start justify-between gap-2 transition-colors ${
                        isCurrent ? 'ring-2 ring-[var(--app-accent)]' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onOpenSavedSheet(s.id);
                          close();
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="text-xs font-bold truncate flex items-center gap-1.5">
                          <FolderOpen className="w-3.5 h-3.5 studio-accent-text shrink-0" />
                          {s.name}
                        </div>
                        <div className="text-[11px] studio-muted mt-1 flex items-center gap-1.5">
                          <span>{s.systemName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{s.pages.length} pág.</span>
                        </div>
                      </button>
                      {savedSheets.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteSavedSheet(s.id)}
                          className="p-1 studio-muted hover:text-red-500 shrink-0"
                          title="Excluir ficha salva"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Native System Presets with 5 Layout Variants + 12 Paper Themes selector */}
          <section className="space-y-4" id="gallery-systems">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider studio-muted">
                  Criar Nova Ficha a partir de Sistema Nativo ({SYSTEM_PRESETS.length})
                </h3>
                <p className="text-[11px] studio-muted mt-0.5">
                  Personalize abaixo a disposição dos blocos e o tema de papel antes de clicar no sistema desejado.
                </p>
              </div>
            </div>

            <div id="gallery-layouts" className="p-3.5 rounded-xl border studio-surface grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-bold block mb-1.5">
                  Disposição Inicial dos Blocos (5 Modelos por Sistema)
                </label>
                <div className="grid grid-cols-1 gap-1">
                  {SYSTEM_LAYOUT_VARIANTS.map((lv) => {
                    const active = chosenLayout === lv.id;
                    return (
                      <button
                        key={lv.id}
                        type="button"
                        onClick={() => setChosenLayout(lv.id)}
                        className={`px-2.5 py-1.5 rounded-md border text-left transition-colors ${
                          active
                            ? 'studio-accent-btn font-semibold'
                            : 'studio-input hover:opacity-85'
                        }`}
                      >
                        <div className="text-[11px] leading-tight">{lv.name}</div>
                        <div
                          className={`text-[10px] leading-tight mt-0.5 ${
                            active ? 'opacity-90' : 'studio-muted'
                          }`}
                        >
                          {lv.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <button type="button" className="studio-accent-btn rounded px-3 py-1.5 mt-2 text-xs" onClick={() => {
                  const preset = SYSTEM_PRESETS.find(item => item.id === 'custom')!;
                  onSelectPreset(preset, chosenLayout, chosenPaperTheme, keepExample, paperSize || undefined);
                  close();
                }}>Criar ficha com este layout</button>
              </div>

              <div className="flex flex-col justify-between gap-2">
                <div>
                  <label className="text-[11px] font-bold block mb-1.5">
                    Tema da nova ficha e moldura
                  </label>
                  <select
                    aria-label="Tema da nova ficha"
                    value={chosenPaperTheme}
                    onChange={(e) =>
                      setChosenPaperTheme(e.target.value as PaperThemeId | 'preset_default')
                    }
                    className="w-full px-2.5 py-2 text-xs rounded-md border studio-input focus:outline-none"
                  >
                    <option value="preset_default">Usar tema padrão de cada sistema</option>
                    {(Object.keys(PAPER_THEMES) as PaperThemeId[]).map((tid) => {
                      const pt = PAPER_THEMES[tid];
                      return (
                        <option key={tid} value={tid}>
                          {pt.name} — {pt.subtitle}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <button type="button" className="studio-input rounded border px-2 py-1.5 text-xs disabled:opacity-50"
                  disabled={chosenPaperTheme === 'preset_default'}
                  onClick={() => {
                    if (chosenPaperTheme === 'preset_default') return;
                    onApplyPaperTheme(chosenPaperTheme);
                    close();
                  }}>
                  Aplicar tema à ficha aberta
                </button>

                <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 pt-1">
                  {(Object.keys(PAPER_THEMES) as PaperThemeId[]).map((tid) => {
                    const pt = PAPER_THEMES[tid];
                    const selected = chosenPaperTheme === tid;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => setChosenPaperTheme(tid)}
                        title={`${pt.name} (${pt.subtitle})`}
                        className={`p-1.5 rounded border text-left transition-all ${
                          selected
                            ? 'ring-2 ring-[var(--app-accent)] studio-surface'
                            : 'studio-input opacity-85 hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: pt.pageBg }}
                          />
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: pt.accent }}
                          />
                        </div>
                        <div className="text-[9.5px] font-medium truncate mt-1">
                          {pt.name.split(' ')[0]}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 items-center text-sm">
              <input className="studio-input rounded border p-2" aria-label="Buscar modelos" placeholder="Buscar sistema ou modelo"
                value={search} onChange={event => setSearch(event.target.value)} />
              <label>Formato do papel <select className="studio-input rounded border p-2" value={paperSize}
                onChange={event => setPaperSize(event.target.value as PaperSizeId | '')}>
                <option value="">Padrão do modelo</option>
                <option value="a5">A5</option><option value="a4">A4</option><option value="a3">A3</option>
              </select></label>
              <label>Preenchimento <select className="studio-input rounded border p-2" value={keepExample ? 'example' : 'blank'}
                onChange={event => setKeepExample(event.target.value === 'example')}>
                <option value="example">Personagem de exemplo, quando disponível</option>
                <option value="blank">Ficha em branco com arte</option>
              </select></label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {SYSTEM_PRESETS.map((preset, index) => {
                const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
                if (!normalize(`${preset.name} ${preset.edition}`).includes(normalize(search.trim()))) return null;
                const { geometry, doc, page } = previews[index];
                const illustration = doc.systemId === 'w5'
                  ? doc.pages.find(sheet => sheet.name === 'Cinco formas')?.artwork?.[2]
                  : doc.pages.at(-1)?.artwork?.[0];
                const paper = PAPER_THEMES[chosenPaperTheme === 'preset_default' ? doc.paperTheme : chosenPaperTheme];
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onSelectPreset(preset, chosenLayout, chosenPaperTheme, keepExample, paperSize || undefined);
                      close();
                    }}
                    className="group p-4 rounded-xl studio-surface border hover:ring-2 hover:ring-[var(--app-accent)] text-left transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <svg aria-hidden="true" className="w-14 h-20 shrink-0 rounded border studio-border"
                        viewBox={`0 0 ${geometry.logicalW} ${geometry.logicalH}`}>
                        <rect width={geometry.logicalW} height={geometry.logicalH} fill={paper.pageBg} />
                        {page.zones.map(zone => (
                          <rect key={zone.id} x={zone.x} y={zone.y} width={zone.w} height={zone.h}
                            rx={8} fill={paper.defaultZoneBg} stroke={paper.defaultZoneBorder} strokeWidth={6} />
                        ))}
                        <g dangerouslySetInnerHTML={{ __html: pageArtworkSvg(page.artwork ?? [], 'foreground', geometry.logicalW, geometry.logicalH, `gallery-${index}`) }} />
                      </svg>
                      {illustration?.assetId && (
                        <img src={libraryImage(illustration.assetId)} alt=""
                          className="w-12 h-20 object-contain shrink-0" />
                      )}
                      <div className="min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold group-hover:underline">
                          {preset.name}
                        </span>
                        <Plus className="w-4 h-4 studio-muted shrink-0" />
                      </div>
                      <p className="text-xs studio-muted mt-1.5 leading-relaxed">
                        {preset.description}
                      </p>
                      <span className="text-[10px] studio-muted">{doc.paperSize?.toUpperCase() ?? 'A4'} · {doc.pages.length} pág.</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] studio-muted pt-2 border-t studio-border">
                      {preset.highlights.map((h, i) => (
                        <React.Fragment key={h}>
                          {i > 0 && <span aria-hidden="true">·</span>}
                          <span>{h}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
