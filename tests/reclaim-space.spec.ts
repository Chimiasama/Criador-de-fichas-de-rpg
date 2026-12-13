import { expect, test } from '@playwright/test';
import { SYSTEM_PRESETS, removeUnusedPresetExtras } from '../src/data/presets';
import { createSwadeDocument } from '../src/data/presets/swade';
import { isStandaloneExtra } from '../src/utils/reclaimSheetSpace';
import { zonesOverlap } from '../src/utils/layoutAutoFit';

test('remove os extras dos modelos e aproveita o rodapé da ficha SWADE', () => {
  for (const preset of SYSTEM_PRESETS) {
    const sheet = preset.createDocument();
    expect(sheet.pages.flatMap(page => page.zones).filter(isStandaloneExtra), preset.id).toEqual([]);
  }
  const before = createSwadeDocument();
  const migrated = removeUnusedPresetExtras(before);
  const attacks = migrated.pages[0].zones.find(zone => zone.title === 'Armas & Ataques')!;
  const original = before.pages[0].zones.find(zone => zone.id === attacks.id)!;
  expect(attacks.h).toBeGreaterThan(original.h + 100);
  expect(attacks.widgets).toBe(original.widgets);
  expect(migrated.pages[0].zones.filter(zone => zone.id !== attacks.id && zonesOverlap(zone, attacks, 0))).toEqual([]);
  expect(removeUnusedPresetExtras(migrated)).toBe(migrated);
});

test('migra fichas antigas preservando desenho preenchido e relógio alterado', () => {
  const sheet = createSwadeDocument();
  const zones = sheet.pages[0].zones;
  const drawing = zones.find(zone => zone.title === 'Marca / Esboço')!;
  const clock = zones.find(zone => zone.title === 'Relógio de Missão')!;
  const drawingData = drawing.widgets[0].data;
  const clockData = clock.widgets[0].data;
  if (drawingData.type !== 'drawing' || clockData.type !== 'clock') throw new Error('Extras do modelo ausentes');
  drawingData.dataUrl = 'data:image/png;base64,eA==';
  clockData.filled = clockData.segments;
  const migrated = removeUnusedPresetExtras(sheet);

  expect(migrated.pages[0].zones.some(zone => zone.title === 'Brasão')).toBe(false);
  expect(migrated.pages[0].zones.find(zone => zone.id === drawing.id)).toEqual(drawing);
  expect(migrated.pages[0].zones.find(zone => zone.id === clock.id)).toEqual(clock);
});
