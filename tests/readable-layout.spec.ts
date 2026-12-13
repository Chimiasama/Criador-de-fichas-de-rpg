import { expect, test } from '@playwright/test';
import { SYSTEM_PRESETS, updateSavedPreset } from '../src/data/presets';
import { createDndEdition } from '../src/data/presets/expanded';

test('redistribui a ficha 5e já salva sem perder valores e cabe na prévia de impressão no celular', async ({ page }) => {
  const previous = createDndEdition(false);
  const attributes = previous.pages[0].zones.find(zone => zone.title === 'Atributos')!;
  const data = attributes.widgets[0].data;
  if (data.type !== 'attributes') throw new Error('Atributos ausentes no modelo');
  data.items[0].value = 18;

  const migrated = updateSavedPreset(previous);
  const updated = migrated.pages[0].zones.find(zone => zone.id === attributes.id)!;
  expect(updated.w).toBeGreaterThan(attributes.w);
  expect(updated.widgets).toEqual(attributes.widgets);
  expect(updateSavedPreset(migrated)).toBe(migrated);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.addInitScript(sheet => {
    localStorage.setItem('forja_fichas_rpg_sheets_v3', JSON.stringify([sheet]));
    localStorage.setItem('forja_fichas_rpg_active_id_v3', sheet.id);
  }, previous);
  await page.goto('/');
  await page.getByRole('button', { name: 'Prévia de impressão' }).click();
  const preview = page.getByRole('dialog', { name: 'Prévia de impressão' });
  await expect(preview.locator('[data-zone-id="' + attributes.id + '"]')).toBeVisible();
  await expect(preview.locator('.preview-cut-warning')).toHaveCount(0);
});

test('a atualização preserva caixas reposicionadas pelo jogador', () => {
  const sheet = createDndEdition(false);
  sheet.pages[0].zones[0].x += 5;
  expect(updateSavedPreset(sheet)).toBe(sheet);
  expect(SYSTEM_PRESETS.find(preset => preset.id === 'dnd5e')!.createDocument()
    .pages[0].zones.find(zone => zone.title === 'Atributos')!.w).toBeGreaterThan(224);
});
