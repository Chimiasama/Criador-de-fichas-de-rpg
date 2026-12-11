import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Eraser,
  Eye,
  FileCode2,
  FileImage,
  FolderOpen,
  Maximize2,
  PanelLeft,
  PanelRight,
  Pencil,
  Plus,
  Printer,
  Redo2,
  Trash2,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SheetCanvas } from './components/canvas/SheetCanvas';
import { DiceTrayToast } from './components/studio/DiceTrayToast';
import { LeftToolbox } from './components/studio/LeftToolbox';
import { MultiAlignAction, RightInspector } from './components/studio/RightInspector';
import { TemplateGalleryModal } from './components/studio/TemplateGalleryModal';
import { SYSTEM_PRESETS } from './data/presets';
import { makeZoneStyle, PAPER_THEMES } from './data/presets/themes';
import {
  GeometricLayoutTemplate,
  PrintImposition,
  SheetDocument,
  SheetPage,
  SheetWidget,
  SheetZone,
  SystemPresetInfo,
  UserTemplate,
  WidgetData,
  ZoneShape,
  ZoneStyle,
} from './types/sheet';
import { calcSwadeHalfDiePlusTwo, DiceRollResult, rollSwadeTrait } from './utils/dice';
import { exportAllPagesAsPng, exportPageAsPng, exportPageAsSvg } from './utils/exportImage';
import { getDocumentCanvasGeometry, PAPER_SPECS } from './utils/paper';
import {
  exportFullBackupJson,
  exportSheetAsJson,
  FullBackupPayload,
  loadActiveSheetId,
  loadSavedSheets,
  loadUserTemplates,
  saveActiveSheetId,
  saveAllSheets,
  saveUserTemplates,
  uid,
} from './utils/storage';

const MAX_HISTORY = 35;

function calcSwadeLoadLimitKg(dieString?: string): number | null {
  if (!dieString) return null;
  const clean = dieString.trim().toLowerCase();
  const baseMap: Record<string, number> = {
    'd4-2': 5,
    d4: 10,
    d6: 15,
    d8: 20,
    d10: 25,
    d12: 30,
    'd12+1': 35,
    'd12+2': 40,
    'd12+3': 45,
    'd12+4': 50,
  };
  return baseMap[clean] ?? null;
}

function getFitZoomForDoc(doc?: SheetDocument): number {
  if (typeof window === 'undefined') return 0.85;
  const geom = doc ? getDocumentCanvasGeometry(doc) : { physicalW: 794 };
  const targetWidth = geom.physicalW;
  const w = window.innerWidth;
  if (w < 1024) {
    return Number(Math.max(0.35, Math.min(1.05, (w - 28) / targetWidth)).toFixed(2));
  }
  const available = w - 544 - 64;
  return Number(Math.max(0.45, Math.min(1.1, available / targetWidth)).toFixed(2));
}

function getInitialState(): { sheets: SheetDocument[]; activeId: string; userTemplates: UserTemplate[] } {
  const saved = loadSavedSheets();
  const userTemplates = loadUserTemplates();
  if (saved.length > 0) {
    const activeSaved = loadActiveSheetId();
    const match = saved.find((s) => s.id === activeSaved);
    return { sheets: saved, activeId: match ? match.id : saved[0].id, userTemplates };
  }
  const swade = SYSTEM_PRESETS[0].createDocument();
  return { sheets: [swade], activeId: swade.id, userTemplates };
}

function cloneZoneFresh(src: SheetZone, offsetX = 20, offsetY = 20, maxW = 794, maxH = 1123): SheetZone {
  const copy: SheetZone = {
    ...JSON.parse(JSON.stringify(src)),
    id: uid('zone'),
    locked: false,
    x: Math.max(0, Math.min(maxW - src.w, src.x + offsetX)),
    y: Math.max(0, Math.min(maxH - src.h, src.y + offsetY)),
  };
  copy.widgets = copy.widgets.map((w) => ({ ...w, id: uid('w') }));
  return copy;
}

export default function App() {
  const initial = useMemo(() => getInitialState(), []);
  const [sheets, setSheets] = useState<SheetDocument[]>(initial.sheets);
  const [userTemplates, setUserTemplates] = useState<UserTemplate[]>(initial.userTemplates);
  const [activeSheetId, setActiveSheetId] = useState<string>(initial.activeId);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [mode, setMode] = useState<'edit' | 'play'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 1024 ? 'play' : 'edit'
  );
  const [zoom, setZoom] = useState<number>(() => {
    const doc = initial.sheets.find((s) => s.id === initial.activeId) || initial.sheets[0];
    return getFitZoomForDoc(doc);
  });
  const [selectedZoneIds, setSelectedZoneIds] = useState<string[]>([]);
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [copiedStyle, setCopiedStyle] = useState<ZoneStyle | null>(null);
  const [copiedZones, setCopiedZones] = useState<SheetZone[]>([]);
  const [blankPrint, setBlankPrint] = useState<boolean>(false);
  const [galleryOpen, setGalleryOpen] = useState<boolean>(false);
  const [quickAddZoneId, setQuickAddZoneId] = useState<string | null>(null);
  const [lastRoll, setLastRoll] = useState<DiceRollResult | null>(null);
  const [mobileLeftOpen, setMobileLeftOpen] = useState<boolean>(false);
  const [mobileRightOpen, setMobileRightOpen] = useState<boolean>(false);

  // Page inline rename state
  const [editingPageIndex, setEditingPageIndex] = useState<number | null>(null);
  const [editingPageName, setEditingPageName] = useState<string>('');

  // Local Undo / Redo stacks
  const [historyPast, setHistoryPast] = useState<SheetDocument[][]>([]);
  const [historyFuture, setHistoryFuture] = useState<SheetDocument[][]>([]);
  const sheetsRef = useRef<SheetDocument[]>(sheets);
  sheetsRef.current = sheets;
  const lastWidgetHistoryAtRef = useRef<number>(0);
  const isTransformingRef = useRef<boolean>(false);

  const activeDoc = useMemo(
    () => sheets.find((s) => s.id === activeSheetId) || sheets[0],
    [sheets, activeSheetId]
  );

  const activeGeom = useMemo(() => getDocumentCanvasGeometry(activeDoc), [activeDoc]);
  const safePageIndex = Math.min(activePageIndex, Math.max(0, activeDoc.pages.length - 1));
  const activePage: SheetPage = activeDoc.pages[safePageIndex] || activeDoc.pages[0];

  const selectedZones = useMemo(
    () => activePage.zones.filter((z) => selectedZoneIds.includes(z.id)),
    [activePage, selectedZoneIds]
  );

  const selectedZone = useMemo(
    () => (selectedZones.length === 1 ? selectedZones[0] : selectedZones[0] || null),
    [selectedZones]
  );

  const selectedWidget = useMemo(
    () => selectedZone?.widgets.find((w) => w.id === selectedWidgetId) || null,
    [selectedZone, selectedWidgetId]
  );

  const pushHistorySnapshot = useCallback((snapshot?: SheetDocument[]) => {
    const snap = snapshot ?? sheetsRef.current;
    setHistoryPast((prev) => [...prev.slice(-(MAX_HISTORY - 1)), snap]);
    setHistoryFuture([]);
  }, []);

  const handleUndo = useCallback(() => {
    setHistoryPast((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setHistoryFuture((f) => [sheetsRef.current, ...f.slice(0, MAX_HISTORY - 1)]);
      setSheets(previous);
      return prev.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setHistoryFuture((prev) => {
      if (prev.length === 0) return prev;
      const [next, ...rest] = prev;
      setHistoryPast((p) => [...p.slice(-(MAX_HISTORY - 1)), sheetsRef.current]);
      setSheets(next);
      return rest;
    });
  }, []);

  // SWADE live mechanics: Wounds + Fatigue penalty & Bennies (Benesses) count
  const { swadePenalty, benniesAvailable } = useMemo(() => {
    if (activeDoc.systemId !== 'swade' && activeDoc.systemId !== 'swade_ally') {
      return { swadePenalty: 0, benniesAvailable: 0 };
    }
    let wounds = 0;
    let fatigue = 0;
    let bennies = 0;

    for (const page of activeDoc.pages) {
      for (const zone of page.zones) {
        for (const w of zone.widgets) {
          if (w.data.type === 'tracker') {
            for (const row of w.data.rows) {
              const lower = row.label.toLowerCase();
              if (lower.includes('ferimento')) {
                wounds = Math.min(3, row.current);
              } else if (lower.includes('fadiga')) {
                fatigue = Math.min(2, row.current);
              } else if (lower.includes('beness') || lower.includes('benn')) {
                bennies = row.current;
              }
            }
          }
        }
      }
    }
    return { swadePenalty: wounds + fatigue, benniesAvailable: bennies };
  }, [activeDoc]);

  useEffect(() => {
    saveAllSheets(sheets);
  }, [sheets]);

  useEffect(() => {
    saveUserTemplates(userTemplates);
  }, [userTemplates]);

  useEffect(() => {
    saveActiveSheetId(activeSheetId);
  }, [activeSheetId]);

  const updateActiveDoc = useCallback(
    (updater: (doc: SheetDocument) => SheetDocument, recordHistory = false) => {
      if (recordHistory) {
        pushHistorySnapshot();
      }
      setSheets((prev) =>
        prev.map((doc) =>
          doc.id === activeDoc.id ? { ...updater(doc), updatedAt: Date.now() } : doc
        )
      );
    },
    [activeDoc.id, pushHistorySnapshot]
  );

  const updateActivePage = useCallback(
    (updater: (page: SheetPage) => SheetPage, recordHistory = false) => {
      updateActiveDoc(
        (doc) => ({
          ...doc,
          pages: doc.pages.map((p, idx) => (idx === safePageIndex ? updater(p) : p)),
        }),
        recordHistory
      );
    },
    [safePageIndex, updateActiveDoc]
  );

  const handleSelectZone = useCallback((zoneId: string | null, additive = false) => {
    if (!zoneId) {
      setSelectedZoneIds([]);
      return;
    }
    if (additive) {
      setSelectedZoneIds((prev) =>
        prev.includes(zoneId) ? prev.filter((id) => id !== zoneId) : [...prev, zoneId]
      );
    } else {
      setSelectedZoneIds([zoneId]);
    }
  }, []);

  const handleBeginTransform = useCallback(() => {
    isTransformingRef.current = true;
    pushHistorySnapshot();
  }, [pushHistorySnapshot]);

  const handleDuplicateSelectedZones = useCallback(() => {
    if (selectedZoneIds.length === 0) return;
    const sources = activePage.zones.filter((z) => selectedZoneIds.includes(z.id));
    if (sources.length === 0) return;
    const clones = sources.map((s) =>
      cloneZoneFresh(s, 24, 24, activeGeom.logicalW, activeGeom.logicalH)
    );
    updateActivePage((page) => ({ ...page, zones: [...page.zones, ...clones] }), true);
    setSelectedZoneIds(clones.map((c) => c.id));
    setSelectedWidgetId(null);
  }, [activeGeom.logicalH, activeGeom.logicalW, activePage.zones, selectedZoneIds, updateActivePage]);

  const handleDeleteSelectedZones = useCallback(() => {
    if (selectedZoneIds.length === 0) return;
    updateActivePage(
      (page) => ({
        ...page,
        zones: page.zones.filter((z) => !(selectedZoneIds.includes(z.id) && !z.locked)),
      }),
      true
    );
    setSelectedZoneIds([]);
    setSelectedWidgetId(null);
  }, [selectedZoneIds, updateActivePage]);

  // Keyboard shortcuts: Undo/Redo, Copy/Paste Zones, Duplicate, Delete, Arrow Nudge
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (mode !== 'edit') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && selectedZoneIds.length > 0) {
        const picked = activePage.zones.filter((z) => selectedZoneIds.includes(z.id));
        if (picked.length > 0) {
          setCopiedZones(JSON.parse(JSON.stringify(picked)));
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v' && copiedZones.length > 0) {
        e.preventDefault();
        const clones = copiedZones.map((cz, i) =>
          cloneZoneFresh(cz, 20 + i * 8, 20 + i * 8, activeGeom.logicalW, activeGeom.logicalH)
        );
        updateActivePage((page) => ({ ...page, zones: [...page.zones, ...clones] }), true);
        setSelectedZoneIds(clones.map((c) => c.id));
        setSelectedWidgetId(null);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedZoneIds.length > 0) {
        e.preventDefault();
        handleDuplicateSelectedZones();
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedZoneIds.length > 0) {
        e.preventDefault();
        handleDeleteSelectedZones();
        return;
      }

      if (
        selectedZoneIds.length > 0 &&
        (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 8 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        const now = Date.now();
        const shouldRecord = now - lastWidgetHistoryAtRef.current > 450;
        if (shouldRecord) lastWidgetHistoryAtRef.current = now;
        updateActivePage(
          (page) => ({
            ...page,
            zones: page.zones.map((z) => {
              if (!selectedZoneIds.includes(z.id) || z.locked) return z;
              return {
                ...z,
                x: Math.max(0, Math.min(activeGeom.logicalW - z.w, z.x + dx)),
                y: Math.max(0, Math.min(activeGeom.logicalH - z.h, z.y + dy)),
              };
            }),
          }),
          shouldRecord
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeGeom.logicalH,
    activeGeom.logicalW,
    activePage.zones,
    copiedZones,
    handleDeleteSelectedZones,
    handleDuplicateSelectedZones,
    handleRedo,
    handleUndo,
    mode,
    selectedZoneIds,
    updateActivePage,
  ]);

  const handleUpdateZone = (zoneId: string, patch: Partial<SheetZone>) => {
    const keys = Object.keys(patch);
    const isCoordOnly = keys.length > 0 && keys.every((k) => k === 'x' || k === 'y' || k === 'w' || k === 'h');
    const isMoveOnly = keys.length > 0 && keys.every((k) => k === 'x' || k === 'y');

    if (isCoordOnly && isTransformingRef.current) {
      // Snapshot already captured via handleBeginTransform
    } else if (patch.widgets && keys.length === 1) {
      const now = Date.now();
      if (now - lastWidgetHistoryAtRef.current > 650) {
        pushHistorySnapshot();
        lastWidgetHistoryAtRef.current = now;
      }
    } else if (!isCoordOnly) {
      isTransformingRef.current = false;
      pushHistorySnapshot();
    }

    updateActiveDoc((doc) => {
      const prevPage = doc.pages[safePageIndex] || doc.pages[0];
      const prevZone = prevPage.zones.find((z) => z.id === zoneId);

      // Compute relative move delta when dragging a multi-selected group
      const moveDx =
        isMoveOnly && prevZone && patch.x !== undefined ? patch.x - prevZone.x : 0;
      const moveDy =
        isMoveOnly && prevZone && patch.y !== undefined ? patch.y - prevZone.y : 0;
      const applyGroupMove =
        isMoveOnly &&
        selectedZoneIds.length > 1 &&
        selectedZoneIds.includes(zoneId) &&
        (moveDx !== 0 || moveDy !== 0);

      // Build attribute mod deltas for D&D 3.5 / 5e / Tormenta20
      const modDeltas: Record<string, number> = {};
      if (
        (doc.systemId === 'dnd35' || doc.systemId === 'dnd5e' || doc.systemId === 'tormenta20') &&
        patch.widgets &&
        prevZone
      ) {
        for (const newW of patch.widgets) {
          if (newW.data.type !== 'attributes' || newW.data.mode !== 'scoreMod') continue;
          const oldW = prevZone.widgets.find((ow) => ow.id === newW.id);
          if (!oldW || oldW.data.type !== 'attributes') continue;
          for (const item of newW.data.items) {
            const oldItem = oldW.data.items.find((oi) => oi.id === item.id);
            if (!oldItem) continue;
            const oldMod = Math.floor(((oldItem.value ?? 10) - 10) / 2);
            const newMod = Math.floor(((item.value ?? 10) - 10) / 2);
            if (oldMod !== newMod && item.abbr) {
              modDeltas[item.abbr.toUpperCase()] = newMod - oldMod;
            }
          }
        }
      }

      let nextPages = doc.pages.map((p, idx) =>
        idx === safePageIndex
          ? {
              ...p,
              zones: p.zones.map((z) => {
                if (z.id === zoneId) return { ...z, ...patch };
                if (applyGroupMove && selectedZoneIds.includes(z.id) && !z.locked) {
                  return {
                    ...z,
                    x: Math.max(0, Math.min(activeGeom.logicalW - z.w, z.x + moveDx)),
                    y: Math.max(0, Math.min(activeGeom.logicalH - z.h, z.y + moveDy)),
                  };
                }
                return z;
              }),
            }
          : p
      );

      // Sync D&D 3.5 / 5e / Tormenta20 skill misc modifiers across all pages when attributes change
      if (Object.keys(modDeltas).length > 0) {
        nextPages = nextPages.map((p) => ({
          ...p,
          zones: p.zones.map((z) => ({
            ...z,
            widgets: z.widgets.map((w) => {
              if (w.data.type !== 'skills' || w.data.mode !== 'ranks') return w;
              return {
                ...w,
                data: {
                  ...w.data,
                  items: w.data.items.map((sk) => {
                    const delta = modDeltas[sk.attr.toUpperCase()];
                    if (!delta) return sk;
                    return { ...sk, misc: (sk.misc ?? 0) + delta };
                  }),
                },
              };
            }),
          })),
        }));
      }

      // Auto-sync SWADE Aparar, Resistência & Limite de Carga across pages
      if ((doc.systemId === 'swade' || doc.systemId === 'swade_ally') && patch.widgets) {
        let vigorDie: string | undefined;
        let lutarDie: string | undefined;
        let forcaDie: string | undefined;

        for (const p of nextPages) {
          for (const z of p.zones) {
            for (const w of z.widgets) {
              if (w.data.type === 'attributes') {
                const vig = w.data.items.find((a) => a.name.toLowerCase().includes('vigor'));
                if (vig) vigorDie = vig.die;
                const frc = w.data.items.find(
                  (a) => a.name.toLowerCase().includes('força') || a.abbr.toUpperCase() === 'FOR'
                );
                if (frc) forcaDie = frc.die;
              }
              if (w.data.type === 'skills') {
                const lut = w.data.items.find((s) => s.name.toLowerCase().includes('lutar'));
                if (lut) lutarDie = lut.die;
              }
            }
          }
        }

        const loadKg = doc.systemId === 'swade' ? calcSwadeLoadLimitKg(forcaDie) : null;

        if (vigorDie || lutarDie || loadKg !== null) {
          nextPages = nextPages.map((p) => ({
            ...p,
            zones: p.zones.map((z) => ({
              ...z,
              widgets: z.widgets.map((w) => {
                if (w.data.type === 'ammo' && loadKg !== null) {
                  return { ...w, data: { ...w.data, maxLoad: `${loadKg} kg` } };
                }
                if (w.data.type !== 'derived') return w;
                return {
                  ...w,
                  data: {
                    ...w.data,
                    items: w.data.items.map((item) => {
                      const lbl = item.label.toLowerCase();
                      if (lutarDie && lbl.includes('aparar')) {
                        return { ...item, value: String(calcSwadeHalfDiePlusTwo(lutarDie)) };
                      }
                      if (vigorDie && lbl.includes('resist')) {
                        const base = calcSwadeHalfDiePlusTwo(vigorDie);
                        const armorMatch = item.value.match(/\((\d+)\)/);
                        const armor = armorMatch ? Number(armorMatch[1]) : 0;
                        return {
                          ...item,
                          value: armor > 0 ? `${base + armor} (${armor})` : String(base),
                        };
                      }
                      if (loadKg !== null && lbl.includes('carga')) {
                        return { ...item, value: `${loadKg} kg` };
                      }
                      return item;
                    }),
                  },
                };
              }),
            })),
          }));
        }
      }

      return { ...doc, pages: nextPages };
    });
  };

  const handleAlignSelectedZones = (action: MultiAlignAction) => {
    const targets = activePage.zones.filter((z) => selectedZoneIds.includes(z.id) && !z.locked);
    if (targets.length < 2) return;

    const minX = Math.min(...targets.map((z) => z.x));
    const maxR = Math.max(...targets.map((z) => z.x + z.w));
    const midX = (minX + maxR) / 2;
    const minY = Math.min(...targets.map((z) => z.y));
    const maxB = Math.max(...targets.map((z) => z.y + z.h));
    const midY = (minY + maxB) / 2;

    const posMap: Record<string, { x?: number; y?: number }> = {};

    if (action === 'distH' && targets.length >= 3) {
      const sorted = [...targets].sort((a, b) => a.x - b.x);
      const totalW = sorted.reduce((acc, z) => acc + z.w, 0);
      const span = sorted[sorted.length - 1].x + sorted[sorted.length - 1].w - sorted[0].x;
      const gap = (span - totalW) / (sorted.length - 1);
      let cursor = sorted[0].x;
      sorted.forEach((z) => {
        posMap[z.id] = { x: Math.round(cursor) };
        cursor += z.w + gap;
      });
    } else if (action === 'distV' && targets.length >= 3) {
      const sorted = [...targets].sort((a, b) => a.y - b.y);
      const totalH = sorted.reduce((acc, z) => acc + z.h, 0);
      const span = sorted[sorted.length - 1].y + sorted[sorted.length - 1].h - sorted[0].y;
      const gap = (span - totalH) / (sorted.length - 1);
      let cursor = sorted[0].y;
      sorted.forEach((z) => {
        posMap[z.id] = { y: Math.round(cursor) };
        cursor += z.h + gap;
      });
    } else {
      targets.forEach((z) => {
        if (action === 'left') posMap[z.id] = { x: minX };
        else if (action === 'right') posMap[z.id] = { x: maxR - z.w };
        else if (action === 'centerX') posMap[z.id] = { x: Math.round(midX - z.w / 2) };
        else if (action === 'top') posMap[z.id] = { y: minY };
        else if (action === 'bottom') posMap[z.id] = { y: maxB - z.h };
        else if (action === 'centerY') posMap[z.id] = { y: Math.round(midY - z.h / 2) };
      });
    }

    updateActivePage(
      (page) => ({
        ...page,
        zones: page.zones.map((z) => (posMap[z.id] ? { ...z, ...posMap[z.id] } : z)),
      }),
      true
    );
  };

  const handleApplyStyleToSelectedZones = (style: ZoneStyle) => {
    if (selectedZoneIds.length === 0) return;
    updateActivePage(
      (page) => ({
        ...page,
        zones: page.zones.map((z) =>
          selectedZoneIds.includes(z.id) ? { ...z, style: { ...style } } : z
        ),
      }),
      true
    );
  };

  const handleSpendBennyReroll = () => {
    if (!lastRoll || !lastRoll.dieString || benniesAvailable <= 0) return;
    let spent = false;
    updateActiveDoc(
      (doc) => ({
        ...doc,
        pages: doc.pages.map((p) => ({
          ...p,
          zones: p.zones.map((z) => ({
            ...z,
            widgets: z.widgets.map((w) => {
              if (spent || w.data.type !== 'tracker') return w;
              return {
                ...w,
                data: {
                  ...w.data,
                  rows: w.data.rows.map((r) => {
                    const lower = r.label.toLowerCase();
                    if (
                      !spent &&
                      (lower.includes('beness') || lower.includes('benn')) &&
                      r.current > 0
                    ) {
                      spent = true;
                      return { ...r, current: r.current - 1 };
                    }
                    return r;
                  }),
                },
              };
            }),
          })),
        })),
      }),
      true
    );
    setLastRoll(
      rollSwadeTrait(
        `${lastRoll.label} (Benesse)`,
        lastRoll.dieString,
        true,
        swadePenalty
      )
    );
  };

  const handleDeleteZone = (zoneId: string) => {
    updateActivePage(
      (page) => ({
        ...page,
        zones: page.zones.filter((z) => z.id !== zoneId),
      }),
      true
    );
    setSelectedZoneIds((prev) => prev.filter((id) => id !== zoneId));
    setSelectedWidgetId(null);
  };

  const handleDuplicateZone = (zoneId: string) => {
    const src = activePage.zones.find((z) => z.id === zoneId);
    if (!src) return;
    const copy = cloneZoneFresh(src, 24, 24, activeGeom.logicalW, activeGeom.logicalH);
    copy.title = `${src.title} (Cópia)`;
    updateActivePage((page) => ({ ...page, zones: [...page.zones, copy] }), true);
    setSelectedZoneIds([copy.id]);
  };

  const handleMoveZoneToPage = (zoneId: string, targetPageIndex: number) => {
    if (targetPageIndex === safePageIndex) return;
    const zoneToMove = activePage.zones.find((z) => z.id === zoneId);
    if (!zoneToMove) return;

    updateActiveDoc(
      (doc) => ({
        ...doc,
        pages: doc.pages.map((p, idx) => {
          if (idx === safePageIndex) {
            return { ...p, zones: p.zones.filter((z) => z.id !== zoneId) };
          }
          if (idx === targetPageIndex) {
            return {
              ...p,
              zones: [...p.zones, { ...zoneToMove, zIndex: p.zones.length + 1 }],
            };
          }
          return p;
        }),
      }),
      true
    );
    setActivePageIndex(targetPageIndex);
    setSelectedZoneIds([zoneId]);
  };

  const handleAddZone = (shape: ZoneShape) => {
    const isRound =
      shape === 'circle' ||
      shape === 'doubleCircle' ||
      shape === 'square' ||
      shape === 'diamond' ||
      shape === 'hexagon' ||
      shape === 'octagon' ||
      shape === 'shield';
    const w = shape === 'banner' ? 560 : isRound ? 200 : 280;
    const h = shape === 'banner' ? 120 : isRound ? 200 : 240;
    const offset = (activePage.zones.length % 6) * 20;
    const titleMap: Record<ZoneShape, string> = {
      circle: 'Círculo',
      doubleCircle: 'Círculo Duplo',
      hexagon: 'Hexágono',
      octagon: 'Octógono',
      diamond: 'Losango',
      shield: 'Escudo',
      square: 'Quadrado',
      banner: 'Faixa',
      arched: 'Arco',
      rectangle: 'Nova Coluna',
    };
    const newZone: SheetZone = {
      id: uid('zone'),
      title: titleMap[shape] || 'Zona',
      shape,
      x: 40 + offset,
      y: 40 + offset,
      w,
      h,
      zIndex: activePage.zones.length + 1,
      style: makeZoneStyle(activeDoc.paperTheme, {
        titleAlign: isRound ? 'center' : 'left',
        padding: isRound ? 16 : 12,
      }),
      widgets: [],
    };
    updateActivePage((page) => ({ ...page, zones: [...page.zones, newZone] }), true);
    setSelectedZoneIds([newZone.id]);
    setSelectedWidgetId(null);
    setMode('edit');
    setMobileLeftOpen(false);
  };

  const handleAddThreeCircles = () => {
    const baseStyle = makeZoneStyle(activeDoc.paperTheme, { titleAlign: 'center', padding: 16 });
    const bottomY = Math.max(40, activeGeom.logicalH - 220);
    const circles: SheetZone[] = [
      {
        id: uid('zone'),
        title: 'Círculo 1',
        shape: 'circle',
        x: 44,
        y: bottomY,
        w: 198,
        h: 198,
        zIndex: 3,
        style: baseStyle,
        widgets: [],
      },
      {
        id: uid('zone'),
        title: 'Círculo 2',
        shape: 'circle',
        x: Math.round(activeGeom.logicalW / 2 - 99),
        y: bottomY,
        w: 198,
        h: 198,
        zIndex: 3,
        style: baseStyle,
        widgets: [],
      },
      {
        id: uid('zone'),
        title: 'Círculo 3',
        shape: 'circle',
        x: Math.max(44, activeGeom.logicalW - 242),
        y: bottomY,
        w: 198,
        h: 198,
        zIndex: 3,
        style: baseStyle,
        widgets: [],
      },
    ];
    updateActivePage((page) => ({ ...page, zones: [...page.zones, ...circles] }), true);
    setSelectedZoneIds([circles[0].id]);
    setMobileLeftOpen(false);
  };

  const handleApplyLayoutTemplate = (tpl: GeometricLayoutTemplate) => {
    const newZones: SheetZone[] = tpl.zones.map((z) => ({
      ...JSON.parse(JSON.stringify(z)),
      id: uid('zone'),
    }));
    updateActivePage((page) => ({ ...page, zones: newZones }), true);
    setSelectedZoneIds([]);
    setSelectedWidgetId(null);
    setMobileLeftOpen(false);
  };

  const handleAddWidget = (title: string, data: WidgetData, targetZoneId?: string) => {
    const widget: SheetWidget = { id: uid('w'), title, showTitle: false, data };
    const zoneId = targetZoneId || selectedZone?.id;

    if (zoneId && activePage.zones.some((z) => z.id === zoneId)) {
      updateActivePage(
        (page) => ({
          ...page,
          zones: page.zones.map((z) =>
            z.id === zoneId ? { ...z, widgets: [...z.widgets, widget] } : z
          ),
        }),
        true
      );
      setSelectedZoneIds([zoneId]);
      setSelectedWidgetId(widget.id);
      setMobileLeftOpen(false);
      return;
    }

    const shape: ZoneShape =
      data.type === 'clock' || data.type === 'icon'
        ? 'circle'
        : data.type === 'header'
          ? 'banner'
          : 'rectangle';
    const w = shape === 'circle' ? 210 : shape === 'banner' ? 540 : 300;
    const h =
      shape === 'circle'
        ? 210
        : shape === 'banner'
          ? 124
          : data.type === 'divider'
            ? 84
            : 260;
    const newZone: SheetZone = {
      id: uid('zone'),
      title,
      shape,
      x: 48,
      y: 48,
      w,
      h,
      zIndex: activePage.zones.length + 1,
      style: makeZoneStyle(activeDoc.paperTheme, {
        titleAlign: shape === 'circle' ? 'center' : 'left',
        showHeader: data.type !== 'divider',
      }),
      widgets: [widget],
    };
    updateActivePage((page) => ({ ...page, zones: [...page.zones, newZone] }), true);
    setSelectedZoneIds([newZone.id]);
    setSelectedWidgetId(widget.id);
    setMobileLeftOpen(false);
  };

  const handleUpdateWidget = (zoneId: string, widgetId: string, patch: Partial<SheetWidget>) => {
    updateActivePage(
      (page) => ({
        ...page,
        zones: page.zones.map((z) =>
          z.id === zoneId
            ? { ...z, widgets: z.widgets.map((w) => (w.id === widgetId ? { ...w, ...patch } : w)) }
            : z
        ),
      }),
      true
    );
  };

  const handleCreateFromPreset = (preset: SystemPresetInfo) => {
    const newDoc = preset.createDocument();
    setSheets((prev) => [newDoc, ...prev]);
    setActiveSheetId(newDoc.id);
    setActivePageIndex(0);
    setSelectedZoneIds([]);
    setSelectedWidgetId(null);
    setZoom(getFitZoomForDoc(newDoc));
  };

  const handleQuickSystemSwitch = (presetId: string) => {
    const existing = sheets.find((s) => s.systemId === presetId);
    if (existing) {
      setActiveSheetId(existing.id);
      setActivePageIndex(0);
      setSelectedZoneIds([]);
      setZoom(getFitZoomForDoc(existing));
      return;
    }
    const preset = SYSTEM_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      handleCreateFromPreset(preset);
    }
  };

  const handleSaveAsUserTemplate = () => {
    const clone: SheetDocument = JSON.parse(JSON.stringify(activeDoc));
    const tpl: UserTemplate = {
      id: uid('utpl'),
      name: `${activeDoc.name} (Modelo)`,
      systemName: activeDoc.systemName || 'Sistema Próprio',
      createdAt: Date.now(),
      document: clone,
    };
    setUserTemplates((prev) => [tpl, ...prev]);
  };

  const handleCreateFromUserTemplate = (tpl: UserTemplate) => {
    const clone: SheetDocument = {
      ...JSON.parse(JSON.stringify(tpl.document)),
      id: uid('sheet'),
      name: tpl.name.replace(/ \(Modelo\)$/, ''),
      updatedAt: Date.now(),
    };
    setSheets((prev) => [clone, ...prev]);
    setActiveSheetId(clone.id);
    setActivePageIndex(0);
    setSelectedZoneIds([]);
    setSelectedWidgetId(null);
    setZoom(getFitZoomForDoc(clone));
  };

  const handleDeleteUserTemplate = (id: string) => {
    setUserTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const handleImportFullBackup = (backup: FullBackupPayload) => {
    if (!Array.isArray(backup.sheets) || backup.sheets.length === 0) return;
    pushHistorySnapshot();
    setSheets(backup.sheets);
    setActiveSheetId(backup.sheets[0].id);
    setActivePageIndex(0);
    setSelectedZoneIds([]);
    setSelectedWidgetId(null);
    if (Array.isArray(backup.userTemplates)) {
      setUserTemplates(backup.userTemplates);
    }
  };

  const handleAddPage = () => {
    const newPage: SheetPage = {
      id: uid('page'),
      name: `Página ${activeDoc.pages.length + 1}`,
      zones: [],
    };
    updateActiveDoc((doc) => ({ ...doc, pages: [...doc.pages, newPage] }), true);
    setActivePageIndex(activeDoc.pages.length);
    setSelectedZoneIds([]);
    setMode('edit');
  };

  const handleDuplicatePage = (idx: number) => {
    const src = activeDoc.pages[idx];
    if (!src) return;
    const clonedPage: SheetPage = {
      id: uid('page'),
      name: `${src.name} (Cópia)`,
      zones: src.zones.map((z) => cloneZoneFresh(z, 0, 0, activeGeom.logicalW, activeGeom.logicalH)),
    };
    updateActiveDoc(
      (doc) => ({
        ...doc,
        pages: [...doc.pages.slice(0, idx + 1), clonedPage, ...doc.pages.slice(idx + 1)],
      }),
      true
    );
    setActivePageIndex(idx + 1);
    setSelectedZoneIds([]);
  };

  const handleMovePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= activeDoc.pages.length) return;
    updateActiveDoc((doc) => {
      const copy = [...doc.pages];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return { ...doc, pages: copy };
    }, true);
    setActivePageIndex(target);
  };

  const commitPageRename = () => {
    if (editingPageIndex === null) return;
    const trimmed = editingPageName.trim();
    if (trimmed) {
      updateActiveDoc(
        (doc) => ({
          ...doc,
          pages: doc.pages.map((p, i) => (i === editingPageIndex ? { ...p, name: trimmed } : p)),
        }),
        true
      );
    }
    setEditingPageIndex(null);
  };

  const handleDeletePage = (idx: number) => {
    if (activeDoc.pages.length <= 1) return;
    updateActiveDoc(
      (doc) => ({
        ...doc,
        pages: doc.pages.filter((_, i) => i !== idx),
      }),
      true
    );
    setActivePageIndex(Math.max(0, idx - 1));
    setSelectedZoneIds([]);
  };

  const handleInspectorDocUpdate = (patch: Partial<SheetDocument>) => {
    updateActiveDoc((doc) => {
      if (patch.paperTheme && patch.paperTheme !== doc.paperTheme) {
        const nextTheme = PAPER_THEMES[patch.paperTheme];
        return {
          ...doc,
          ...patch,
          pages: doc.pages.map((p) => ({
            ...p,
            zones: p.zones.map((z) => ({
              ...z,
              style: {
                ...z.style,
                bgColor: nextTheme.defaultZoneBg,
                borderColor: nextTheme.defaultZoneBorder,
                headerBg: nextTheme.headerBg,
                textColor: nextTheme.defaultText,
              },
            })),
          })),
        };
      }
      return { ...doc, ...patch };
    }, true);
  };

  const activePaperSpec = PAPER_SPECS[activeDoc.paperSize || 'a4'];
  const printImposition: PrintImposition = activeDoc.printImposition || 'single';
  const effectiveCssPageSize =
    printImposition === 'two_up_a4'
      ? 'A4 landscape'
      : printImposition === 'four_cards_a4'
        ? 'A4 portrait'
        : activeGeom.cssPageSize;

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#EDEAE2] text-stone-900">
      {/* Dynamic @page physical size for browser Print / PDF export */}
      <style media="print">{`@page { size: ${effectiveCssPageSize}; margin: 0; }`}</style>

      {/* Top Bar (3-zone contract) */}
      <header className="h-14 shrink-0 bg-white border-b border-stone-300/90 px-3 sm:px-5 flex items-center justify-between gap-3 sm:gap-6 no-print">
        <span className="text-base sm:text-lg font-bold tracking-tight text-stone-900 font-display whitespace-nowrap shrink-0">
          Forja de Fichas
        </span>

        <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-stone-600">
          <button
            type="button"
            onClick={() => handleQuickSystemSwitch('swade')}
            className={`hover:text-stone-950 transition-colors whitespace-nowrap shrink-0 ${
              activeDoc.systemId === 'swade' ? 'text-[#B43E2B] font-semibold underline underline-offset-4' : ''
            }`}
          >
            SWADE
          </button>
          <button
            type="button"
            onClick={() => handleQuickSystemSwitch('dnd35')}
            className={`hover:text-stone-950 transition-colors whitespace-nowrap shrink-0 ${
              activeDoc.systemId === 'dnd35' ? 'text-[#B43E2B] font-semibold underline underline-offset-4' : ''
            }`}
          >
            D&D 3.5 OGL
          </button>
          <button
            type="button"
            onClick={() => setGalleryOpen(true)}
            className="hover:text-stone-950 transition-colors whitespace-nowrap shrink-0"
          >
            Modelos & Fichas
          </button>
          <button
            type="button"
            onClick={() => exportSheetAsJson(activeDoc)}
            className="hover:text-stone-950 transition-colors whitespace-nowrap shrink-0"
          >
            Exportar JSON
          </button>
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setBlankPrint((v) => !v)}
            className={`hidden sm:flex items-center gap-1 px-2.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              blankPrint
                ? 'bg-amber-50 border-[#B43E2B] text-[#B43E2B]'
                : 'bg-white border-stone-300 text-stone-700 hover:border-stone-400'
            }`}
            title="Alternar ficha virgem (esconde valores preenchidos para imprimir e escrever a lápis)"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Em Branco</span>
          </button>

          <button
            type="button"
            onClick={() => exportPageAsPng(activeDoc, activePage, blankPrint)}
            className="hidden sm:flex items-center gap-1 px-2.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            title="Exportar página atual como imagem PNG em alta resolução (offline)"
          >
            <FileImage className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>

          <button
            type="button"
            onClick={() => exportPageAsSvg(activeDoc, activePage, blankPrint)}
            className="hidden lg:flex items-center gap-1 px-2.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            title="Exportar página atual como vetor SVG editável (offline)"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>SVG</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-[#B43E2B] hover:bg-[#993221] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </header>

      {/* Secondary Workspace Toolbar — Responsive Wrap, Zero Overlap */}
      <div className="shrink-0 bg-[#F7F5F0] border-b border-stone-300/80 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 no-print">
        {/* Left Group: Mode Switch + Undo/Redo + Mobile Drawers + Active Sheet Title */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="flex items-center gap-1 p-0.5 bg-stone-200/80 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setMode('edit')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                mode === 'edit' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('play');
                setSelectedZoneIds([]);
                setSelectedWidgetId(null);
                setMobileLeftOpen(false);
                setMobileRightOpen(false);
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                mode === 'play' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Ficha</span>
            </button>
          </div>

          {mode === 'edit' && (
            <div className="flex items-center gap-0.5 bg-white border border-stone-300 rounded-md px-1 py-0.5 shrink-0">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyPast.length === 0}
                className="p-1 text-stone-700 hover:text-stone-950 disabled:opacity-35 disabled:pointer-events-none"
                title="Desfazer (Ctrl+Z)"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyFuture.length === 0}
                className="p-1 text-stone-700 hover:text-stone-950 disabled:opacity-35 disabled:pointer-events-none"
                title="Refazer (Ctrl+Y)"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Mobile / Tablet Drawer Toggles when in Edit Mode */}
          {mode === 'edit' && (
            <div className="flex lg:hidden items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMobileRightOpen(false);
                  setMobileLeftOpen(true);
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-stone-300 text-xs font-semibold text-stone-800 whitespace-nowrap"
              >
                <PanelLeft className="w-3.5 h-3.5 text-[#B43E2B]" />
                Zonas / Blocos
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileLeftOpen(false);
                  setMobileRightOpen(true);
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-stone-300 text-xs font-semibold text-stone-800 whitespace-nowrap"
              >
                <PanelRight className="w-3.5 h-3.5 text-[#B43E2B]" />
                Folha & Estilo
              </button>
            </div>
          )}

          <div className="hidden xl:flex items-center gap-2 text-xs text-stone-500 min-w-0">
            <span className="font-semibold text-stone-800 truncate max-w-[165px]">{activeDoc.name}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{activePaperSpec.shortLabel}</span>
          </div>
        </div>

        {/* Center Group: Page Tabs with Rename, Reorder & Duplicate */}
        <div className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5">
          {activeDoc.pages.map((p, idx) => {
            const isActive = idx === safePageIndex;
            const isEditingName = editingPageIndex === idx;
            return (
              <div key={p.id} className="flex items-center shrink-0">
                {isEditingName ? (
                  <input
                    type="text"
                    autoFocus
                    value={editingPageName}
                    onChange={(e) => setEditingPageName(e.target.value)}
                    onBlur={commitPageRename}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitPageRename();
                      if (e.key === 'Escape') setEditingPageIndex(null);
                    }}
                    className="px-2 py-0.5 rounded-md text-xs font-medium bg-white border border-[#B43E2B] text-stone-900 w-36 focus:outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setActivePageIndex(idx);
                      setSelectedZoneIds([]);
                    }}
                    onDoubleClick={() => {
                      if (mode === 'edit') {
                        setEditingPageIndex(idx);
                        setEditingPageName(p.name);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-stone-900 text-white'
                        : 'bg-white border border-stone-300 text-stone-700 hover:border-stone-400'
                    }`}
                    title={mode === 'edit' ? 'Clique para abrir · Duplo clique para renomear' : p.name}
                  >
                    {p.name}
                  </button>
                )}

                {isActive && mode === 'edit' && !isEditingName && (
                  <div className="flex items-center ml-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPageIndex(idx);
                        setEditingPageName(p.name);
                      }}
                      className="p-1 text-stone-400 hover:text-stone-800"
                      title="Renomear página"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => handleMovePage(idx, -1)}
                        className="p-0.5 text-stone-400 hover:text-stone-800"
                        title="Mover página para esquerda"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {idx < activeDoc.pages.length - 1 && (
                      <button
                        type="button"
                        onClick={() => handleMovePage(idx, 1)}
                        className="p-0.5 text-stone-400 hover:text-stone-800"
                        title="Mover página para direita"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDuplicatePage(idx)}
                      className="p-1 text-stone-400 hover:text-stone-800"
                      title="Duplicar página inteira"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    {activeDoc.pages.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeletePage(idx)}
                        className="p-1 text-stone-400 hover:text-red-600"
                        title="Excluir página atual"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={handleAddPage}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-200/70 whitespace-nowrap shrink-0"
            title="Adicionar página à ficha"
          >
            <Plus className="w-3.5 h-3.5" />
            Página
          </button>
          {activeDoc.pages.length > 1 && (
            <button
              type="button"
              onClick={() => exportAllPagesAsPng(activeDoc, blankPrint)}
              className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-stone-600 hover:text-[#B43E2B] hover:bg-stone-200/70 whitespace-nowrap shrink-0"
              title="Baixar todas as páginas desta ficha em PNG (offline)"
            >
              <FileImage className="w-3 h-3" />
              Todas
            </button>
          )}
        </div>

        {/* Right Group: Mobile Models & Blank Print + Zoom */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setBlankPrint((v) => !v)}
            className={`sm:hidden flex items-center gap-1 px-2 py-1 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 ${
              blankPrint
                ? 'bg-amber-50 border-[#B43E2B] text-[#B43E2B]'
                : 'bg-white border-stone-300 text-stone-700'
            }`}
            title="Alternar Ficha Virgem (Em Branco)"
          >
            <Eraser className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setGalleryOpen(true)}
            className="md:hidden flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-stone-300 text-xs font-semibold text-stone-800 whitespace-nowrap shrink-0"
          >
            <FolderOpen className="w-3.5 h-3.5 text-[#B43E2B]" />
            Modelos
          </button>

          <div className="flex items-center gap-0.5 bg-white border border-stone-300 rounded-md px-1 py-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.35, Number((z - 0.1).toFixed(2))))}
              className="p-1 text-stone-600 hover:text-stone-900"
              title="Diminuir zoom"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono-tabular text-[11px] font-semibold w-9 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
              className="p-1 text-stone-600 hover:text-stone-900"
              title="Aumentar zoom"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(getFitZoomForDoc(activeDoc))}
              className="p-1 text-stone-500 hover:text-stone-900 border-l border-stone-200 ml-0.5 pl-1.5"
              title="Ajustar folha à tela"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Studio Body */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative no-print">
        {/* Desktop Inline Left Toolbox */}
        {mode === 'edit' && (
          <div className="hidden lg:flex h-full">
            <LeftToolbox
              paperTheme={activeDoc.paperTheme}
              hasSelectedZone={Boolean(selectedZone)}
              onAddZone={handleAddZone}
              onAddThreeCircles={handleAddThreeCircles}
              onApplyLayoutTemplate={handleApplyLayoutTemplate}
              onAddWidget={(title, data) => handleAddWidget(title, data)}
            />
          </div>
        )}

        {/* Center Canvas Viewport — Always full remaining width */}
        <main className="flex-1 min-w-0 overflow-auto p-3 sm:p-6 md:p-8 flex flex-col items-center">
          <SheetCanvas
            doc={activeDoc}
            page={activePage}
            zoom={zoom}
            isBlankPrint={blankPrint}
            isEditMode={mode === 'edit'}
            selectedZoneIds={selectedZoneIds}
            selectedWidgetId={selectedWidgetId}
            swadePenalty={swadePenalty}
            onSelectZone={handleSelectZone}
            onSelectWidget={setSelectedWidgetId}
            onBeginTransform={handleBeginTransform}
            onUpdateZone={handleUpdateZone}
            onDeleteZone={handleDeleteZone}
            onRequestAddWidget={(zoneId) => setQuickAddZoneId(zoneId)}
            onRoll={setLastRoll}
          />
        </main>

        {/* Desktop Inline Right Inspector */}
        {mode === 'edit' && (
          <div className="hidden lg:flex h-full">
            <RightInspector
              doc={activeDoc}
              activePageIndex={safePageIndex}
              selectedZone={selectedZone}
              selectedZones={selectedZones}
              selectedWidget={selectedWidget}
              copiedStyle={copiedStyle}
              onUpdateDoc={handleInspectorDocUpdate}
              onUpdateZone={handleUpdateZone}
              onDuplicateZone={handleDuplicateZone}
              onDeleteZone={handleDeleteZone}
              onAlignSelectedZones={handleAlignSelectedZones}
              onDuplicateSelectedZones={handleDuplicateSelectedZones}
              onDeleteSelectedZones={handleDeleteSelectedZones}
              onApplyStyleToSelectedZones={handleApplyStyleToSelectedZones}
              onMoveZoneToPage={handleMoveZoneToPage}
              onCopyStyle={setCopiedStyle}
              onUpdateWidget={handleUpdateWidget}
            />
          </div>
        )}

        {/* Mobile / Tablet Slide-over Left Toolbox Drawer */}
        {mode === 'edit' && mobileLeftOpen && (
          <div
            onClick={() => setMobileLeftOpen(false)}
            className="lg:hidden fixed inset-0 z-50 bg-stone-950/50 flex"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative h-full max-w-[85vw] flex flex-col bg-[#F7F5F0] shadow-2xl"
            >
              <div className="flex items-center justify-between px-3 py-2 border-b border-stone-300 bg-white">
                <span className="text-xs font-bold text-stone-900">Zonas & Blocos</span>
                <button
                  type="button"
                  onClick={() => setMobileLeftOpen(false)}
                  className="p-1 rounded hover:bg-stone-100 text-stone-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <LeftToolbox
                  paperTheme={activeDoc.paperTheme}
                  hasSelectedZone={Boolean(selectedZone)}
                  onAddZone={handleAddZone}
                  onAddThreeCircles={handleAddThreeCircles}
                  onApplyLayoutTemplate={handleApplyLayoutTemplate}
                  onAddWidget={(title, data) => handleAddWidget(title, data)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Mobile / Tablet Slide-over Right Inspector Drawer */}
        {mode === 'edit' && mobileRightOpen && (
          <div
            onClick={() => setMobileRightOpen(false)}
            className="lg:hidden fixed inset-0 z-50 bg-stone-950/50 flex justify-end"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative h-full max-w-[85vw] flex flex-col bg-[#F7F5F0] shadow-2xl"
            >
              <div className="flex items-center justify-between px-3 py-2 border-b border-stone-300 bg-white">
                <span className="text-xs font-bold text-stone-900">Folha, Estilo & Propriedades</span>
                <button
                  type="button"
                  onClick={() => setMobileRightOpen(false)}
                  className="p-1 rounded hover:bg-stone-100 text-stone-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <RightInspector
                  doc={activeDoc}
                  activePageIndex={safePageIndex}
                  selectedZone={selectedZone}
                  selectedZones={selectedZones}
                  selectedWidget={selectedWidget}
                  copiedStyle={copiedStyle}
                  onUpdateDoc={handleInspectorDocUpdate}
                  onUpdateZone={handleUpdateZone}
                  onDuplicateZone={handleDuplicateZone}
                  onDeleteZone={handleDeleteZone}
                  onAlignSelectedZones={handleAlignSelectedZones}
                  onDuplicateSelectedZones={handleDuplicateSelectedZones}
                  onDeleteSelectedZones={handleDeleteSelectedZones}
                  onApplyStyleToSelectedZones={handleApplyStyleToSelectedZones}
                  onMoveZoneToPage={handleMoveZoneToPage}
                  onCopyStyle={setCopiedStyle}
                  onUpdateWidget={handleUpdateWidget}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Print-Only Container with Support for 1:1, 2x Meio A4 in A4, and 4 Cards per A4 */}
      <div className="hidden print:block print-only-container">
        {printImposition === 'single' &&
          activeDoc.pages.map((page) => (
            <SheetCanvas
              key={page.id}
              doc={activeDoc}
              page={page}
              zoom={1}
              isPrintMode={true}
              isBlankPrint={blankPrint}
              isEditMode={false}
              selectedZoneIds={[]}
              selectedWidgetId={null}
              onSelectZone={() => {}}
              onSelectWidget={() => {}}
              onUpdateZone={() => {}}
              onDeleteZone={() => {}}
              onRequestAddWidget={() => {}}
            />
          ))}

        {printImposition === 'two_up_a4' &&
          (() => {
            const pages = activeDoc.pages;
            const pairs: [SheetPage, SheetPage][] = [];
            if (pages.length === 1) {
              pairs.push([pages[0], pages[0]]);
            } else {
              for (let i = 0; i < pages.length; i += 2) {
                pairs.push([pages[i], pages[i + 1] || pages[i]]);
              }
            }
            const slotScale = Math.min(559 / activeGeom.logicalW, 792 / activeGeom.logicalH);
            return pairs.map(([leftP, rightP], idx) => (
              <div
                key={`two-up-${idx}`}
                style={{ width: '1123px', height: '793px' }}
                className="sheet-page-canvas flex items-center justify-center bg-white overflow-hidden"
              >
                <div className="w-[561px] h-[793px] flex items-center justify-center border-r border-dashed border-stone-400 overflow-hidden">
                  <SheetCanvas
                    doc={activeDoc}
                    page={leftP}
                    zoom={1}
                    printScaleOverride={slotScale}
                    isPrintMode={true}
                    isBlankPrint={blankPrint}
                    isEditMode={false}
                    selectedZoneIds={[]}
                    selectedWidgetId={null}
                    onSelectZone={() => {}}
                    onSelectWidget={() => {}}
                    onUpdateZone={() => {}}
                    onDeleteZone={() => {}}
                    onRequestAddWidget={() => {}}
                  />
                </div>
                <div className="w-[561px] h-[793px] flex items-center justify-center overflow-hidden">
                  <SheetCanvas
                    doc={activeDoc}
                    page={rightP}
                    zoom={1}
                    printScaleOverride={slotScale}
                    isPrintMode={true}
                    isBlankPrint={blankPrint}
                    isEditMode={false}
                    selectedZoneIds={[]}
                    selectedWidgetId={null}
                    onSelectZone={() => {}}
                    onSelectWidget={() => {}}
                    onUpdateZone={() => {}}
                    onDeleteZone={() => {}}
                    onRequestAddWidget={() => {}}
                  />
                </div>
              </div>
            ));
          })()}

        {printImposition === 'four_cards_a4' &&
          (() => {
            const pages = activeDoc.pages;
            const quartets: SheetPage[][] = [];
            if (pages.length < 4) {
              const filled = Array.from({ length: 4 }, (_, i) => pages[i % pages.length]);
              quartets.push(filled);
            } else {
              for (let i = 0; i < pages.length; i += 4) {
                quartets.push(
                  Array.from({ length: 4 }, (_, j) => pages[i + j] || pages[(i + j) % pages.length])
                );
              }
            }
            const cardScale = Math.min(392 / activeGeom.logicalW, 554 / activeGeom.logicalH);
            return quartets.map((group, gi) => (
              <div
                key={`four-up-${gi}`}
                style={{ width: '794px', height: '1122px' }}
                className="sheet-page-canvas grid grid-cols-2 grid-rows-2 bg-white overflow-hidden"
              >
                {group.map((cp, ci) => (
                  <div
                    key={`${cp.id}-${ci}`}
                    className={`flex items-center justify-center overflow-hidden ${
                      ci % 2 === 0 ? 'border-r border-dashed border-stone-400' : ''
                    } ${ci < 2 ? 'border-b border-dashed border-stone-400' : ''}`}
                  >
                    <SheetCanvas
                      doc={activeDoc}
                      page={cp}
                      zoom={1}
                      printScaleOverride={cardScale}
                      isPrintMode={true}
                      isBlankPrint={blankPrint}
                      isEditMode={false}
                      selectedZoneIds={[]}
                      selectedWidgetId={null}
                      onSelectZone={() => {}}
                      onSelectWidget={() => {}}
                      onUpdateZone={() => {}}
                      onDeleteZone={() => {}}
                      onRequestAddWidget={() => {}}
                    />
                  </div>
                ))}
              </div>
            ));
          })()}
      </div>

      {/* Quick Block Picker Modal when clicking "+ Bloco" directly on a Zone */}
      {quickAddZoneId && (
        <div
          onClick={() => setQuickAddZoneId(null)}
          className="fixed inset-0 z-50 bg-stone-950/40 flex items-center justify-center p-4 no-print"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-stone-300 rounded-xl shadow-xl w-full max-w-md p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">Inserir Bloco na Zona</h3>
              <button
                type="button"
                onClick={() => setQuickAddZoneId(null)}
                className="text-xs text-stone-500 hover:text-stone-900"
              >
                Fechar
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-[65vh] overflow-y-auto pr-1">
              {(
                [
                  {
                    label: 'Texto Livre (Pautado)',
                    title: 'Notas',
                    data: { type: 'richtext', content: '', align: 'left', size: 'sm', lineStyle: 'lined' },
                  },
                  {
                    label: 'Atributos (d4–d12)',
                    title: 'Atributos',
                    data: {
                      type: 'attributes',
                      mode: 'die',
                      items: [{ id: uid('a'), name: 'Atributo', abbr: 'ATR', value: 6, die: 'd6' }],
                    },
                  },
                  {
                    label: 'Perícias',
                    title: 'Perícias',
                    data: {
                      type: 'skills',
                      mode: 'die',
                      showAttr: true,
                      showTrained: true,
                      items: [{ id: uid('s'), name: 'Perícia', attr: 'AGI', die: 'd4', trained: true }],
                    },
                  },
                  {
                    label: 'Poderes & Magias',
                    title: 'Poderes',
                    data: {
                      type: 'powers',
                      items: [
                        {
                          id: uid('pw'),
                          name: 'Novo Poder',
                          cost: '2 PP',
                          range: 'Médio',
                          duration: 'Inst.',
                          summary: 'Efeito resumido...',
                        },
                      ],
                    },
                  },
                  {
                    label: 'Munição & Carga',
                    title: 'Munição & Carga',
                    data: {
                      type: 'ammo',
                      maxLoad: '20 kg',
                      items: [{ id: uid('am'), name: 'Munição / Cargas', max: 12, current: 12, weight: 0.5 }],
                    },
                  },
                  {
                    label: 'Avanços & Postos (SWADE)',
                    title: 'Avanços & Postos',
                    data: {
                      type: 'advances',
                      items: [
                        { id: uid('adv'), rank: 'Novato', note: '', done: false },
                        { id: uid('adv'), rank: 'Novato', note: '', done: false },
                        { id: uid('adv'), rank: 'Novato', note: '', done: false },
                      ],
                    },
                  },
                  {
                    label: 'Marcadores / Benesses',
                    title: 'Marcadores',
                    data: {
                      type: 'tracker',
                      rows: [{ id: uid('r'), label: 'Benesses', max: 5, current: 3, markerShape: 'circle' }],
                    },
                  },
                  {
                    label: 'Relógio Circular',
                    title: 'Relógio',
                    data: { type: 'clock', segments: 6, filled: 1, caption: 'Progresso', color: '#B43E2B' },
                  },
                  {
                    label: 'Vantagens / Traços',
                    title: 'Traços',
                    data: {
                      type: 'traits',
                      items: [{ id: uid('t'), title: 'Novo Traço', category: 'Geral', description: '' }],
                    },
                  },
                  {
                    label: 'Tabela Livre',
                    title: 'Tabela',
                    data: { type: 'table', columns: ['Item', 'Peso (kg)'], rows: [['', '']] },
                  },
                  {
                    label: 'Divisor Ornamental',
                    title: 'Divisor',
                    data: { type: 'divider', label: 'Seção', style: 'ornate' },
                  },
                  {
                    label: 'Imagem Local',
                    title: 'Imagem',
                    data: { type: 'image', dataUrl: '', fit: 'cover', caption: 'Carregar imagem' },
                  },
                  {
                    label: 'Desenho Livre',
                    title: 'Esboço',
                    data: { type: 'drawing', dataUrl: '', height: 120 },
                  },
                  {
                    label: 'Ícone / Dado RPG',
                    title: 'Símbolo',
                    data: { type: 'icon', iconName: 'D20', color: '#B43E2B', size: 48, label: 'Símbolo' },
                  },
                ] as { label: string; title: string; data: WidgetData }[]
              ).map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    handleAddWidget(opt.title, opt.data, quickAddZoneId);
                    setQuickAddZoneId(null);
                  }}
                  className="p-2.5 text-left rounded-lg border border-stone-200 hover:border-[#B43E2B] hover:bg-amber-50/40 text-xs font-semibold text-stone-800 transition-colors"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Template Gallery, User Templates & Saved Sheets Modal */}
      <TemplateGalleryModal
        isOpen={galleryOpen}
        savedSheets={sheets}
        userTemplates={userTemplates}
        activeSheetId={activeDoc.id}
        onClose={() => setGalleryOpen(false)}
        onSelectPreset={handleCreateFromPreset}
        onOpenSavedSheet={(id) => {
          const target = sheets.find((s) => s.id === id);
          setActiveSheetId(id);
          setActivePageIndex(0);
          setSelectedZoneIds([]);
          if (target) setZoom(getFitZoomForDoc(target));
        }}
        onDeleteSavedSheet={(id) => {
          setSheets((prev) => {
            const next = prev.filter((s) => s.id !== id);
            if (id === activeSheetId && next.length > 0) {
              setActiveSheetId(next[0].id);
            }
            return next;
          });
        }}
        onSaveAsUserTemplate={handleSaveAsUserTemplate}
        onCreateFromUserTemplate={handleCreateFromUserTemplate}
        onDeleteUserTemplate={handleDeleteUserTemplate}
        onExportFullBackup={() => exportFullBackupJson(sheets, userTemplates)}
        onImportJson={(imported) => {
          const cloned: SheetDocument = { ...imported, id: uid('sheet'), updatedAt: Date.now() };
          setSheets((prev) => [cloned, ...prev]);
          setActiveSheetId(cloned.id);
          setActivePageIndex(0);
          setZoom(getFitZoomForDoc(cloned));
        }}
        onImportFullBackup={handleImportFullBackup}
      />

      {/* Offline Local Dice Tray */}
      {mode === 'play' && (
        <DiceTrayToast
          lastRoll={lastRoll}
          isSwadeSheet={activeDoc.systemId === 'swade' || activeDoc.systemId === 'swade_ally'}
          benniesAvailable={benniesAvailable}
          swadePenalty={swadePenalty}
          onRoll={setLastRoll}
          onSpendBennyReroll={handleSpendBennyReroll}
          onClear={() => setLastRoll(null)}
        />
      )}
    </div>
  );
}
