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
    await expect(header.getByRole('button', { name: 'Prévia', exact: true })).toBeInViewport();
    await expect(header.getByRole('button', { name: 'Imprimir', exact: true })).toBeInViewport();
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

test('edita carimbo com teclado, mouse e ângulo preciso e preserva a transformação', async ({ page }) => {
  await newBlank(page);
  await page.getByRole('button', { name: 'Inserir imagem', exact: true }).click();
  const panel = page.getByRole('region', { name: 'Imagens da página' });
  await panel.getByLabel('Uso', { exact: true }).selectOption('stamp');
  await panel.locator('input[type=file]').setInputFiles({ name: 'selo.png', mimeType: 'image/png', buffer: png });
  await panel.getByLabel('Tamanho proporcional').press('Home');
  await expect(panel.getByLabel('Largura')).toHaveValue('8');
  await panel.getByLabel('Rotação em graus').fill('32');
  await panel.getByLabel('Rotação em graus').press('Enter');
  await panel.getByRole('button', { name: 'Espelhar horizontal' }).click();
  const preview = panel.getByRole('img');
  await preview.scrollIntoViewIfNeeded();
  const box = (await preview.boundingBox())!;
  await page.mouse.move(box.x + 30, box.y + 40);
  await page.mouse.down();
  await page.mouse.move(box.x + 42, box.y + 50);
  await page.mouse.up();
  await expect(panel.getByLabel('Posição horizontal')).not.toHaveValue('393');
  await expect(page.getByRole('status')).toHaveText('Fichas salvas');
  await page.reload();
  await page.getByRole('button', { name: 'Inserir imagem', exact: true }).click();
  await expect(panel.getByLabel('Rotação em graus')).toHaveValue('32');
  await expect(panel.getByRole('button', { name: 'Espelhar horizontal' })).toHaveAttribute('aria-pressed', 'true');
  await panel.getByText('Fechar imagens').click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'SVG', exact: true }).click();
  expect(await readFile(await (await download).path(), 'utf8')).toContain('rotate(32) scale(-1 1)');
});

test('reduz, gira e espelha o retrato na ficha e no SVG', async ({ page }) => {
  await newBlank(page);
  await page.getByRole('button', { name: 'Inserir imagem', exact: true }).click();
  await page.getByRole('region', { name: 'Imagens da página' }).locator('input[type=file]')
    .setInputFiles({ name: 'retrato.png', mimeType: 'image/png', buffer: png });
  await page.getByLabel('Zoom do Retrato').press('Home');
  await page.getByLabel('Rotação em graus').fill('35');
  await page.getByLabel('Rotação em graus').press('Enter');
  await page.getByRole('button', { name: 'Espelhar vertical' }).click();
  await expect(page.locator('main img').first()).toHaveAttribute('style', /rotate\(35deg\).*scale\(1, -1\).*scale\(0.01\)/);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'SVG', exact: true }).click();
  expect(await readFile(await (await download).path(), 'utf8')).toContain('rotate(35) scale(1 -1)');
});

test('cria Lobisomem em branco com cinco formas, biblioteca offline e três páginas', async ({ page }) => {
  await start(page);
  await page.getByLabel('Buscar modelos').fill('lobisomem');
  await page.getByLabel('Formato do papel').selectOption('a4');
  await page.getByLabel('Preenchimento').selectOption('blank');
  await page.getByRole('button', { name: /Lobisomem · O Apocalipse/ }).click();
  await expect(page.getByRole('button', { name: 'Matilha e crônica', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Cinco formas', exact: true }).click();
  await expect(page.locator('main svg image[href^="data:image/svg+xml;base64,"]')).toHaveCount(5);
  await page.getByRole('button', { name: 'Inserir imagem', exact: true }).click();
  await page.getByRole('button', { name: 'Biblioteca de arte' }).click();
  await page.getByLabel('Buscar arte').fill('pegada');
  await page.getByRole('button', { name: 'Substituir por Pegada de lobo', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Fichas salvas');
  await page.reload();
  await page.getByRole('button', { name: 'Cinco formas', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'SVG', exact: true }).click();
  const svg = await readFile(await (await download).path(), 'utf8');
  expect(svg.match(/<image href="data:image\/svg\+xml;base64,/g)).toHaveLength(5);
  await page.getByRole('button', { name: 'Prévia', exact: true }).click();
  const preview = page.getByRole('dialog', { name: 'Prévia de impressão' });
  await expect(preview.locator('.sheet-page-canvas')).toHaveCount(3);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(3);
});

test('calcula iniciativa a partir do atributo no modo Ficha', async ({ page }) => {
  await start(page);
  await page.getByLabel('Buscar modelos').fill('cyberpunk');
  await page.getByRole('button', { name: /Cyberpunk RED/ }).click();
  await page.getByRole('button', { name: 'Combate e blindagem', exact: true }).click();
  await expect(page.locator('main textarea').filter({ hasText: '=REF' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Ficha', exact: true }).click();
  await expect(page.locator('main textarea[readonly]').filter({ hasText: /^8$/ })).toHaveCount(1);
});

test('dá espaço às resistências de D&D 3.5 e quebra linhas quando necessário', async ({ page }) => {
  await start(page);
  await page.getByLabel('Buscar modelos').fill('3.5');
  await page.getByRole('button', { name: /Dungeons & Dragons 3.5/ }).click();
  const label = page.locator('main').getByRole('textbox', { name: 'Resistência, linha 1', exact: true });
  await expect(label).toHaveValue('Fortitude (Constituição)');
  const numeric = page.locator('main').getByRole('textbox', { name: 'Total, linha 1', exact: true });
  expect((await label.boundingBox())!.width).toBeGreaterThan((await numeric.boundingBox())!.width * 2);
  await label.fill('Fortitude (Constituição como atributo de referência)');
  const fits = await label.evaluate((field: HTMLTextAreaElement) =>
    field.scrollHeight <= field.clientHeight + 1 && field.scrollWidth <= field.clientWidth + 1
  );
  expect(fits).toBe(true);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'SVG', exact: true }).click();
  const svg = await readFile(await (await download).path(), 'utf8');
  expect(svg).toContain('Constituição');
  expect(svg).toContain('referência)');
  await page.emulateMedia({ media: 'print' });
  const printed = page.locator('.print-only-container').getByRole('textbox', { name: 'Resistência, linha 1', exact: true });
  await expect(printed).toBeVisible();
  expect(await printed.evaluate((field: HTMLTextAreaElement) =>
    field.scrollHeight <= field.clientHeight + 1 && field.scrollWidth <= field.clientWidth + 1
  )).toBe(true);
});

test('quebra nomes de atributos e títulos em fichas existentes', async ({ page }) => {
  await start(page);
  await page.getByLabel('Buscar modelos').fill('3.5');
  await page.getByRole('button', { name: /Dungeons & Dragons 3.5/ }).click();
  const attribute = page.locator('main').getByRole('textbox', { name: 'Nome do atributo', exact: true }).first();
  const initial = await attribute.boundingBox();
  await attribute.fill('Atributo de constituição com nome personalizável');
  expect((await attribute.boundingBox())!.height).toBeGreaterThan(initial!.height);
  await expect(attribute).toHaveCSS('overflow-wrap', 'anywhere');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'SVG', exact: true }).click();
  const svg = await readFile(await (await download).path(), 'utf8');
  expect(svg).toContain('personalizável');
  expect(svg).not.toContain('FOR ·');
  await page.emulateMedia({ media: 'print' });
  const printed = page.locator('.print-only-container').getByRole('textbox', { name: 'Nome do atributo', exact: true }).first();
  await expect(printed).toHaveValue('Atributo de constituição com nome personalizável');
  expect(await printed.evaluate(field => field.scrollHeight <= field.clientHeight + 1)).toBe(true);
});

test('mostra os seis atributos de D&D 3.5 sem partir os nomes no celular', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await page.getByLabel('Buscar modelos').fill('3.5');
  await page.getByRole('button', { name: /Dungeons & Dragons 3.5/ }).click();
  await expect(page.locator('main').getByRole('textbox', { name: 'Sigla', exact: true }).first()).toHaveValue('FOR');
  await page.getByRole('button', { name: 'Ficha', exact: true }).click();
  await expect(page.locator('main').getByRole('textbox', { name: 'Sigla', exact: true })).toHaveCount(0);
  const attrs = page.locator('main').getByRole('textbox', { name: 'Nome do atributo', exact: true });
  await expect(attrs).toHaveCount(6);
  const layout = await attrs.evaluateAll(fields => fields.map(node => {
    const field = node as HTMLTextAreaElement;
    const row = field.closest('.group')!;
    const zone = field.closest('.overflow-y-auto')!;
    return {
      name: field.value,
      oneLine: field.scrollHeight <= parseFloat(getComputedStyle(field).lineHeight) + 1,
      fits: row.getBoundingClientRect().bottom <= zone.getBoundingClientRect().bottom + 1,
    };
  }));
  expect(layout.map(field => field.name)).toEqual(['Força', 'Destreza', 'Constituição', 'Inteligência', 'Sabedoria', 'Carisma']);
  expect(layout.filter(field => !field.oneLine || !field.fits)).toEqual([]);
});

test('personaliza os estilos do bloco e mantém as escolhas na impressão', async ({ page }) => {
  await start(page);
  await page.getByLabel('Buscar modelos').fill('3.5');
  await page.getByRole('button', { name: /Dungeons & Dragons 3.5/ }).click();
  await page.locator('main').getByRole('textbox', { name: 'Resistência, linha 1', exact: true }).click();
  const style = page.getByRole('group', { name: 'Estilo do bloco' });
  await style.getByRole('button', { name: 'Limpo' }).click();
  const resistance = page.locator('main table').filter({
    has: page.getByRole('textbox', { name: 'Resistência, linha 1', exact: true }),
  });
  await expect(resistance).toHaveAttribute('data-table-lines', 'none');
  await expect(resistance).toHaveCSS('border-top-width', '0px');
  const block = resistance.locator('xpath=ancestor::div[contains(@class,"sheet-block-content")]');
  await expect(block).toHaveAttribute('data-field-spacing', 'airy');
  await expect(block).toHaveAttribute('data-fit-spacing', 'compact');
  await expect.poll(() => block.evaluate(content => {
    const box = content.parentElement!;
    return box.scrollHeight - box.clientHeight;
  })).toBeLessThanOrEqual(1);
  await style.getByLabel('Borda externa da tabela').check();
  await style.getByLabel('Linhas da tabela').selectOption('rows');
  await expect(resistance).toHaveAttribute('data-table-lines', 'rows');
  await expect(resistance.locator('tbody tr').first().locator('td').nth(1)).toHaveCSS('border-left-width', '0px');

  await page.locator('main').getByRole('textbox', { name: 'Nome do atributo', exact: true }).first().click();
  await style.getByRole('button', { name: 'Cartões' }).click();
  await style.getByLabel('Aparência dos campos').selectOption('pill');
  await page.getByRole('button', { name: 'Ficha', exact: true }).click();
  await expect(page.locator('main [data-field-look="pill"]')).toHaveCount(1);
  await expect(page.locator('main').getByRole('textbox', { name: 'Sigla', exact: true }).first()).toHaveValue('FOR');
  await expect(page.getByRole('status')).toHaveText('Fichas salvas');
  await page.reload();
  await page.emulateMedia({ media: 'print' });
  const print = page.locator('.print-only-container');
  await expect(print.locator('[data-field-look="pill"]')).toHaveCount(1);
  await expect(print.locator('table[data-table-lines="rows"]')).toBeVisible();
  await expect(print.locator('.preview-cut-warning')).toHaveCount(0);
  await expect(print.getByRole('textbox', { name: 'Sigla', exact: true }).first()).toHaveValue('FOR');
});

test('muda o tema da ficha aberta pela paleta e pela biblioteca', async ({ page }) => {
  await newBlank(page);
  const sheet = page.locator('main [data-paper-theme]');
  await page.getByRole('button', { name: 'Temas da ficha e do aplicativo' }).click();
  await page.getByLabel('Tema da ficha atual').selectOption('obsidian');
  await expect(sheet).toHaveAttribute('data-paper-theme', 'obsidian');
  await page.getByTitle(/fundo branco econômico/).click();
  await page.getByRole('button', { name: 'Ficha', exact: true }).click();
  await expect(sheet).toHaveAttribute('data-paper-theme', 'obsidian');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.print-only-container [data-paper-theme]').first()).toHaveAttribute('data-paper-theme', 'ink_minimal');
  await page.emulateMedia({ media: 'screen' });
  await expect(page.getByRole('status')).toHaveText('Fichas salvas');
  await page.reload();
  await expect(sheet).toHaveAttribute('data-paper-theme', 'obsidian');
  await page.getByRole('button', { name: 'Nova ficha', exact: true }).click();
  await page.getByLabel('Tema da nova ficha', { exact: true }).selectOption('parchment');
  await page.getByRole('button', { name: 'Aplicar tema à ficha aberta' }).click();
  await expect(sheet).toHaveAttribute('data-paper-theme', 'parchment');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Temas da ficha e do aplicativo' }).click();
  const mobileTheme = page.getByLabel('Tema da ficha atual');
  const box = (await mobileTheme.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  await mobileTheme.selectOption('obsidian');
  await expect(sheet).toHaveAttribute('data-paper-theme', 'obsidian');
});

test('mostra todos os atributos SWADE sem rolagem interna no celular', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page);
  await page.getByLabel('Buscar modelos').fill('SWADE');
  await page.getByRole('button', { name: /Savage Worlds — Edição Aventura/ }).click();
  await page.getByRole('button', { name: 'Ficha', exact: true }).click();
  const attributes = page.locator('main .sheet-attribute-region').first();
  await expect(attributes.getByRole('textbox', { name: 'Nome do atributo' })).toHaveCount(5);

  // Native selects differ by platform. Check the row with a wider control, too.
  await page.addStyleTag({ content: 'main .sheet-attribute-region select { min-width: 86px }' });
  const layout = await attributes.evaluate(region => {
    const zone = region.closest('.overflow-y-auto')!;
    const bounds = zone.getBoundingClientRect();
    const rows = [...region.querySelectorAll('[data-attribute-card]')].map(row => {
      const field = row.querySelector<HTMLTextAreaElement>('[aria-label="Nome do atributo"]')!;
      const die = row.querySelector('select')!.getBoundingClientRect();
      const label = field.getBoundingClientRect();
      return {
        name: field.value,
        fits: label.top >= bounds.top && die.bottom <= bounds.bottom + 1,
        sideBySide: label.right <= die.left + 1 && label.top < die.bottom && die.top < label.bottom,
      };
    });
    return { rows, overflow: zone.scrollHeight - zone.clientHeight };
  });
  expect(layout.rows.map(row => row.name)).toEqual(['Agilidade', 'Astúcia', 'Espírito', 'Força', 'Vigor']);
  expect(layout.rows.filter(row => !row.fits || !row.sideBySide)).toEqual([]);
  expect(layout.overflow).toBeLessThanOrEqual(1);
});
