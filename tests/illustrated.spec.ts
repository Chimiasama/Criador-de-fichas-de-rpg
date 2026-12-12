import { expect, test } from '@playwright/test';
import { SYSTEM_PRESETS } from '../src/data/presets';
import { libraryImage } from '../src/data/artLibrary';
import { buildPageSvgString } from '../src/utils/exportImage';
import { clearCharacterData } from '../src/utils/clearSheet';
import { getDocumentCanvasGeometry } from '../src/utils/paper';

test('a página ilustrada de cada modelo cabe na folha e exporta a arte em branco', () => {
  const heroes = new Set<string>();
  for (const preset of SYSTEM_PRESETS) {
    const doc = clearCharacterData(preset.createDocument());
    const { logicalW, logicalH } = getDocumentCanvasGeometry(doc);
    const sheet = preset.id === 'w5' ? doc.pages.find(page => page.name === 'Cinco formas')! : doc.pages.at(-1)!;
    expect(sheet.artwork!.length, preset.id).toBeGreaterThanOrEqual(3);
    if (!['npc', 'creature', 'party', 'vehicle', 'crew', 'custom', 'a3_panorama'].includes(preset.id)) {
      const hero = sheet.artwork![0].assetId!;
      expect(heroes.has(hero), preset.id).toBe(false);
      heroes.add(hero);
    }
    const svg = buildPageSvgString(doc, sheet, true);
    for (const item of sheet.artwork!) {
      expect(item.x, preset.id).toBeGreaterThanOrEqual(0);
      expect(item.y, preset.id).toBeGreaterThanOrEqual(0);
      expect(item.x + item.width, preset.id).toBeLessThanOrEqual(logicalW);
      expect(item.y + item.height, preset.id).toBeLessThanOrEqual(logicalH);
      const image = libraryImage(item.assetId);
      expect(image, preset.id).toBeDefined();
      expect(svg, preset.id).toContain(image);
    }
    for (const block of sheet.zones) {
      expect(block.x + block.w, preset.id).toBeLessThanOrEqual(logicalW);
      expect(block.y + block.h, preset.id).toBeLessThanOrEqual(logicalH);
    }
  }
});
