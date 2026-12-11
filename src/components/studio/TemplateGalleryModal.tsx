import React, { useRef } from 'react';
import { BookmarkPlus, Download, FileUp, FolderOpen, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { SYSTEM_PRESETS } from '../../data/presets';
import { SheetDocument, SystemPresetInfo, UserTemplate } from '../../types/sheet';
import { FullBackupPayload } from '../../utils/storage';

interface TemplateGalleryModalProps {
  isOpen: boolean;
  savedSheets: SheetDocument[];
  userTemplates: UserTemplate[];
  activeSheetId: string;
  onClose: () => void;
  onSelectPreset: (preset: SystemPresetInfo) => void;
  onOpenSavedSheet: (id: string) => void;
  onDeleteSavedSheet: (id: string) => void;
  onSaveAsUserTemplate: () => void;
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
  onOpenSavedSheet,
  onDeleteSavedSheet,
  onSaveAsUserTemplate,
  onCreateFromUserTemplate,
  onDeleteUserTemplate,
  onExportFullBackup,
  onImportJson,
  onImportFullBackup,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && parsed.forjaBackupVersion && Array.isArray(parsed.sheets)) {
          onImportFullBackup(parsed as FullBackupPayload);
          onClose();
        } else if (parsed && Array.isArray(parsed.pages)) {
          onImportJson(parsed as SheetDocument);
          onClose();
        }
      } catch {
        // invalid json ignored
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/55 backdrop-blur-[2px] flex items-center justify-center p-4 no-print">
      <div className="bg-[#FAF8F4] border border-stone-300 rounded-xl shadow-2xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div>
            <h2 className="text-lg font-bold text-stone-900">Modelos Nativos, Meus Modelos & Fichas</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Crie novas fichas, salve seu sistema próprio como modelo ou faça backup completo offline.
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
              onClick={onSaveAsUserTemplate}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#B43E2B]/40 bg-amber-50/60 hover:bg-amber-100/70 text-xs font-semibold text-[#B43E2B]"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Salvar Ficha como Modelo
            </button>
            <button
              type="button"
              onClick={onExportFullBackup}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700"
            >
              <Download className="w-3.5 h-3.5" />
              Backup Completo
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700"
            >
              <FileUp className="w-3.5 h-3.5" />
              Importar JSON
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-600"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-7">
          {/* User Personal Reusable Templates */}
          {userTemplates.length > 0 && (
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
                Meus Modelos Reutilizáveis ({userTemplates.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {userTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="p-3.5 rounded-lg border border-amber-300/80 bg-white flex items-start justify-between gap-2 hover:border-[#B43E2B] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onCreateFromUserTemplate(tpl);
                        onClose();
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="text-xs font-bold text-stone-900 truncate flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#B43E2B] shrink-0" />
                        {tpl.name}
                      </div>
                      <div className="text-[11px] text-stone-500 mt-1">
                        {tpl.systemName} · Criar nova ficha
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteUserTemplate(tpl.id)}
                      className="p-1 text-stone-400 hover:text-red-600 shrink-0"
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
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
                Fichas Salvas neste Navegador ({savedSheets.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {savedSheets.map((s) => {
                  const isCurrent = s.id === activeSheetId;
                  return (
                    <div
                      key={s.id}
                      className={`p-3.5 rounded-lg border bg-white flex items-start justify-between gap-2 transition-colors ${
                        isCurrent ? 'border-[#B43E2B] ring-1 ring-[#B43E2B]/30' : 'border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onOpenSavedSheet(s.id);
                          onClose();
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="text-xs font-bold text-stone-900 truncate flex items-center gap-1.5">
                          <FolderOpen className="w-3.5 h-3.5 text-[#B43E2B] shrink-0" />
                          {s.name}
                        </div>
                        <div className="text-[11px] text-stone-500 mt-1 flex items-center gap-1.5">
                          <span>{s.systemName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{s.pages.length} pág.</span>
                        </div>
                      </button>
                      {savedSheets.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteSavedSheet(s.id)}
                          className="p-1 text-stone-400 hover:text-red-600 shrink-0"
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

          {/* Native System Presets */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
              Criar Nova Ficha a partir de Sistema Nativo ({SYSTEM_PRESETS.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {SYSTEM_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onSelectPreset(preset);
                    onClose();
                  }}
                  className="group p-4 rounded-xl bg-white border border-stone-200 hover:border-[#B43E2B] text-left transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-stone-900 group-hover:text-[#B43E2B] transition-colors">
                        {preset.name}
                      </span>
                      <Plus className="w-4 h-4 text-stone-400 group-hover:text-[#B43E2B] shrink-0" />
                    </div>
                    <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
                      {preset.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-stone-500 pt-2 border-t border-stone-100">
                    {preset.highlights.map((h, i) => (
                      <React.Fragment key={h}>
                        {i > 0 && <span aria-hidden="true">·</span>}
                        <span>{h}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
