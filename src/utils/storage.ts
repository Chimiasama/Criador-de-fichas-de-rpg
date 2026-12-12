import { AppThemeId, SheetDocument, UserTemplate } from '../types/sheet';

const STORAGE_KEY_SHEETS = 'forja_fichas_rpg_sheets_v3';
const STORAGE_KEY_ACTIVE = 'forja_fichas_rpg_active_id_v3';
const STORAGE_KEY_USER_TEMPLATES = 'forja_fichas_rpg_user_templates_v1';
const STORAGE_KEY_APP_THEME = 'forja_fichas_rpg_app_theme_v1';
const STORAGE_KEY_INK_SAVER = 'forja_fichas_rpg_ink_saver_v1';

export function loadAppTheme(): AppThemeId {
  try {
    return (localStorage.getItem(STORAGE_KEY_APP_THEME) as AppThemeId) || 'atelier_pergaminho';
  } catch {
    return 'atelier_pergaminho';
  }
}

export function saveAppTheme(themeId: AppThemeId): void {
  try {
    localStorage.setItem(STORAGE_KEY_APP_THEME, themeId);
  } catch {
    // ignore
  }
}

export function loadInkSaverPrint(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY_INK_SAVER) === '1';
  } catch {
    return false;
  }
}

export function saveInkSaverPrint(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY_INK_SAVER, enabled ? '1' : '0');
  } catch {
    // ignore
  }
}

export function loadSavedSheets(): SheetDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SHEETS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAllSheets(sheets: SheetDocument[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_SHEETS, JSON.stringify(sheets));
  } catch (err) {
    console.error('Erro ao salvar fichas localmente:', err);
  }
}

export function loadUserTemplates(): UserTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER_TEMPLATES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserTemplates(templates: UserTemplate[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_USER_TEMPLATES, JSON.stringify(templates));
  } catch (err) {
    console.error('Erro ao salvar modelos pessoais:', err);
  }
}

export function loadActiveSheetId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY_ACTIVE);
  } catch {
    return null;
  }
}

export function saveActiveSheetId(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEY_ACTIVE, id);
  } catch {
    // ignore
  }
}

export function exportSheetAsJson(doc: SheetDocument): void {
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = (doc.name || 'ficha-rpg').toLowerCase().replace(/[^a-z0-9-_]+/gi, '-');
  link.href = url;
  link.download = `${safeName}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface FullBackupPayload {
  forjaBackupVersion: 1;
  exportedAt: number;
  sheets: SheetDocument[];
  userTemplates: UserTemplate[];
}

export function exportFullBackupJson(
  sheets: SheetDocument[],
  userTemplates: UserTemplate[]
): void {
  const payload: FullBackupPayload = {
    forjaBackupVersion: 1,
    exportedAt: Date.now(),
    sheets,
    userTemplates,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `forja-fichas-backup-${dateTag}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
