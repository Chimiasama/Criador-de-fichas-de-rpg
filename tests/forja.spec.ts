import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aNlkAAAAASUVORK5CYII=',
  'base64'
);

async function start(page: Page) {
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('dialog', { name: 'Nova ficha e biblioteca' })).toBeVisible();
}

async function newBlank(page: Page) {
  await start(page);
  await page.getByRole('button', { name: 'Começar em branco' }).click();
  await expect(page.getByRole('status')).toHaveText('Fichas salvas');
}

test('cria páginas, desfaz, refaz, recarrega e imprime todas em PDF', async ({ page }) => {
  await newBlank(page);
  const add = page.getByTitle('Adicionar página à ficha');
  for (let count = 0; count < 3; count++) await add.click();
  await page.getByTitle('Desfazer (Ctrl+Z)').click();
  await expect(page.getByRole('button', { name: 'Página 4', exact: true })).toHaveCount(0);
  await page.getByTitle('Refazer (Ctrl+Y)').click();
  await expect(page.getByRole('button', { name: 'Página 4', exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Fichas salvas');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Página 4', exact: true })).toBeVisible();
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(4);
});

test('rejeita ficha inválida, exporta backup e confirma substituição', async ({ page }) => {
  await newBlank(page);
  await page.getByRole('button', { name: 'Nova ficha', exact: true }).click();
  const dialog = page.getByRole('dialog');
  const importInput = dialog.locator('input[type=file]');
  await importInput.setInputFiles({ name: 'invalido.json', mimeType: 'application/json', buffer: Buffer.from('{"pages":[]}') });
  await expect(dialog.getByRole('alert')).toContainText('ficha ou um backup válido');

  const backupEvent = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Backup Completo' }).click();
  const backup = await readFile(await (await backupEvent).path());
  await importInput.setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: backup });
  await expect(dialog.getByRole('button', { name: 'Substituir coleção' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialog.getByRole('button', { name: 'Substituir coleção' })).toHaveCount(0);
  await importInput.setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: backup });
  await dialog.getByRole('button', { name: 'Substituir coleção' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('Fichas salvas');
});

test('salva carimbo, marca d’água e estampa e os inclui na ficha em branco', async ({ page }) => {
  await newBlank(page);
  await page.getByRole('button', { name: 'Inserir imagem' }).click();
  const panel = page.getByRole('region', { name: 'Imagens da página' });
  for (const kind of ['stamp', 'watermark', 'pattern']) {
    await panel.getByLabel('Uso', { exact: true }).selectOption(kind);
    await panel.locator('input[type=file]').setInputFiles({ name: kind + '.png', mimeType: 'image/png', buffer: png });
    await expect(panel.getByLabel('Imagem selecionada')).toContainText(kind + '.png');
    await expect(page.getByRole('status')).toHaveText('Fichas salvas');
  }
  await page.reload();
  await page.getByRole('button', { name: 'Inserir imagem' }).click();
  await expect(panel.getByLabel('Imagem selecionada')).toContainText('watermark.png');
  await panel.getByRole('button', { name: 'Fechar imagens' }).click();
  await page.getByRole('button', { name: 'Em Branco', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'SVG', exact: true }).click();
  const svg = await readFile(await (await download).path(), 'utf8');
  expect(svg.match(/<image href="data:image\/png/g)).toHaveLength(3);
  expect(svg).toContain('<pattern');
});

test('os comandos principais cabem em celular e tablet', async ({ page }) => {
  for (const width of [360, 768]) {
    await page.setViewportSize({ width, height: 900 });
    if (width === 360) await newBlank(page);
    const header = page.locator('header').first();
    await expect(header.getByRole('button', { name: 'Nova ficha' })).toBeInViewport();
    await expect(header.getByRole('button', { name: 'Imprimir / PDF' })).toBeInViewport();
    expect(await header.evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('migra uma ficha do armazenamento antigo e mantém uma imagem maior que a cota do localStorage', async ({ page, browser }) => {
  await newBlank(page);
  await page.getByRole('button', { name: 'Nova ficha', exact: true }).click();
  const backupDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Backup Completo' }).click();
  const backup = JSON.parse(await readFile(await (await backupDownload).path(), 'utf8'));
  backup.sheets[0].name = 'Ficha antiga de teste';

  const legacy = await browser.newPage({ baseURL: 'http://127.0.0.1:4173' });
  await legacy.addInitScript(sheets => {
    if (!localStorage.getItem('forja_fichas_rpg_sheets_v3')) {
      localStorage.setItem('forja_fichas_rpg_sheets_v3', JSON.stringify(sheets));
    }
  }, backup.sheets);
  try {
    await legacy.goto('/');
    await expect(legacy.getByRole('status')).toHaveText('Fichas salvas');
    await legacy.getByRole('button', { name: 'Inserir imagem', exact: true }).click();
    const panel = legacy.getByRole('region', { name: 'Imagens da página' });
    await panel.getByLabel('Uso', { exact: true }).selectOption('stamp');
    // PNG decodificável com bytes extra após o marcador final, para testar a cota de armazenamento.
    const buffer = Buffer.concat([png, Buffer.alloc(6 * 1024 * 1024)]);
    await panel.locator('input[type=file]').setInputFiles({ name: 'grande.png', mimeType: 'image/png', buffer });
    await expect(panel.getByLabel('Imagem selecionada')).toContainText('grande.png');
    await expect(legacy.getByRole('status')).toHaveText('Fichas salvas');

    await legacy.reload();
    await legacy.getByRole('button', { name: 'Inserir imagem', exact: true }).click();
    await expect(panel.getByLabel('Imagem selecionada')).toContainText('grande.png');
    await panel.getByRole('button', { name: 'Fechar imagens' }).click();
    await legacy.getByRole('button', { name: 'Nova ficha', exact: true }).click();
    await expect(legacy.getByRole('dialog').getByRole('button', { name: /Ficha antiga de teste/ })).toBeVisible();
  } finally {
    await legacy.close();
  }
});
