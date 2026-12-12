import { saveFile } from './saveFile';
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

export function loadActiveSheetId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY_ACTIVE);
  } catch {
    return null;
  }
}

export function exportSheetAsJson(doc: SheetDocument): void {
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const safeName = (doc.name || 'ficha-rpg').toLowerCase().replace(/[^a-z0-9-_]+/gi, '-');
  saveFile(blob, `${safeName}.json`);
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
  const dateTag = new Date().toISOString().slice(0, 10);
  saveFile(blob, `forja-fichas-backup-${dateTag}.json`);
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export interface Collection {
  sheets: SheetDocument[];
  userTemplates: UserTemplate[];
  activeId: string | null;
}

function openCollection(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('forja-de-fichas', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('collections');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Armazenamento bloqueado por outra aba.'));
  });
}

export async function loadCollection(): Promise<Collection> {
  const database = await openCollection();
  try {
    const saved = await new Promise<Collection | undefined>((resolve, reject) => {
      const request = database.transaction('collections').objectStore('collections').get('current');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return saved ?? {
      sheets: loadSavedSheets(),
      userTemplates: loadUserTemplates(),
      activeId: loadActiveSheetId(),
    };
  } finally {
    database.close();
  }
}

let pendingWrite = Promise.resolve();

export function saveCollection(collection: Collection): Promise<void> {
  const write = pendingWrite.then(async () => {
    const database = await openCollection();
    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction('collections', 'readwrite');
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error);
        transaction.objectStore('collections').put(collection, 'current');
      });
    } finally {
      database.close();
    }
  });
  pendingWrite = write.catch(() => {});
  return write;
}
