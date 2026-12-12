import { libraryImage } from '../data/artLibrary';
import { PAPER_THEMES } from '../data/presets/themes';
import type { SheetDocument, UserTemplate } from '../types/sheet';
import type { FullBackupPayload } from './storage';

const strings = (value: unknown): value is string => typeof value === 'string';
const number = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const shape = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const textArray = (value: unknown) => Array.isArray(value) && value.every(strings);
const image = (value: unknown) => strings(value) &&
  (value === '' || /^data:image\/(?:png|jpeg|webp|gif|avif|bmp);base64,[a-z0-9+/=]+$/i.test(value));

function entries(value: unknown, text: string[], numeric: string[] = []) {
  return Array.isArray(value) && value.every((item: unknown) =>
    shape(item) && ['id', ...text].every(key => strings(item[key])) &&
    numeric.every(key => number(item[key]))
  );
}

function validTransform(value: Record<string, unknown>) {
  return (value.rotation === undefined || number(value.rotation)) &&
    (value.flipX === undefined || typeof value.flipX === 'boolean') &&
    (value.flipY === undefined || typeof value.flipY === 'boolean');
}

function validWidget(widget: unknown): boolean {
  if (!shape(widget) || !strings(widget.id) || !shape(widget.data) ||
      (widget.title !== undefined && !strings(widget.title))) return false;
  const data = widget.data;

  switch (data.type) {
    case 'header': return entries(data.fields, ['label', 'value']);
    case 'attributes': return strings(data.mode) && entries(data.items, ['name', 'abbr'], ['value']) &&
      (data.items as Record<string, unknown>[]).every(item => item.die === undefined || strings(item.die));
    case 'skills': return strings(data.mode) && entries(data.items, ['name', 'attr']) &&
      (data.items as Record<string, unknown>[]).every(item => item.die === undefined || strings(item.die));
    case 'derived': return entries(data.items, ['label', 'value']);
    case 'tracker': return entries(data.rows, ['label'], ['max', 'current']) &&
      (data.rows as Record<string, unknown>[]).every(row =>
        number(row.max) && row.max >= 0 && row.max <= 1000 &&
        (row.stepLabels === undefined || textArray(row.stepLabels)));
    case 'clock': return number(data.segments) && data.segments >= 1 && data.segments <= 64 &&
      number(data.filled) && strings(data.caption) && strings(data.color);
    case 'traits': return entries(data.items, ['title', 'description']);
    case 'powers': return entries(data.items, ['name', 'cost', 'range', 'duration', 'summary']);
    case 'ammo': return entries(data.items, ['name'], ['max', 'current']);
    case 'advances': return entries(data.items, ['rank', 'note']);
    case 'divider': return strings(data.label);
    case 'table': return textArray(data.columns) && Array.isArray(data.rows) && data.rows.every(textArray);
    case 'richtext': return strings(data.content);
    case 'image': return validTransform(data) && image(data.dataUrl) && strings(data.caption) && ['cover', 'contain'].includes(String(data.fit));
    case 'drawing': return image(data.dataUrl) && number(data.height);
    case 'icon': return strings(data.iconName) && strings(data.label) && strings(data.color) && number(data.size);
    default: return false;
  }
}

function validAppearance(value: unknown): boolean {
  return shape(value)
    && ['grid', 'rows', 'none'].includes(String(value.tableLines))
    && typeof value.tableOutline === 'boolean'
    && ['full', 'abbr', 'both'].includes(String(value.attributeLabel))
    && ['plain', 'outline', 'pill', 'button'].includes(String(value.fieldLook))
    && ['compact', 'airy'].includes(String(value.spacing));
}

function validZone(zone: unknown): boolean {
  if (!shape(zone) || !strings(zone.id) || !strings(zone.title) || !strings(zone.shape) || !shape(zone.style)) return false;
  const style = zone.style;
  return ['rectangle', 'square', 'circle', 'doubleCircle', 'hexagon', 'octagon', 'diamond', 'shield', 'banner', 'arched'].includes(zone.shape) &&
    ['x', 'y', 'w', 'h', 'zIndex'].every(key => number(zone[key])) &&
    ['bgColor', 'borderColor', 'borderStyle', 'textColor'].every(key => strings(style[key])) &&
    (style.headerBg === undefined || strings(style.headerBg)) &&
    (style.appearance === undefined || validAppearance(style.appearance)) &&
    number(style.borderWidth) && number(style.padding) &&
    Array.isArray(zone.widgets) && zone.widgets.every(validWidget);
}

export function isSheet(value: unknown): value is SheetDocument {
  return shape(value) && strings(value.id) && strings(value.name) && strings(value.systemName) &&
    strings(value.systemId) && strings(value.paperTheme) && Object.hasOwn(PAPER_THEMES, value.paperTheme) &&
    (value.paperSize === undefined || ['a3', 'a4', 'a5'].includes(String(value.paperSize))) &&
    (value.paperOrientation === undefined || ['portrait', 'landscape'].includes(String(value.paperOrientation))) &&
    Array.isArray(value.pages) && value.pages.length > 0 &&
    value.pages.every((page: unknown) => shape(page) && strings(page.id) && strings(page.name) &&
      Array.isArray(page.zones) && page.zones.every(validZone) &&
      (page.artwork === undefined || (Array.isArray(page.artwork) && page.artwork.every(validArtwork))));
}

function validArtwork(item: unknown): boolean {
  return shape(item) && validTransform(item) && strings(item.id) && strings(item.name) && (item.assetId === undefined ? image(item.dataUrl) : strings(item.assetId) && !!libraryImage(item.assetId)) &&
    ['stamp', 'watermark', 'pattern'].includes(String(item.kind)) &&
    ['x', 'y', 'width', 'height', 'rotation', 'opacity'].every(key => number(item[key])) &&
    number(item.width) && item.width > 0 && number(item.height) && item.height > 0 &&
    number(item.opacity) && item.opacity >= 0 && item.opacity <= 1 &&
    (item.spacing === undefined || (number(item.spacing) && item.spacing >= 0 && item.spacing <= 500)) &&
    typeof item.locked === 'boolean';
}

export function isTemplate(value: unknown): value is UserTemplate {
  return shape(value) && strings(value.id) && strings(value.name) && strings(value.systemName) &&
    number(value.createdAt) && isSheet(value.document);
}

export function isFullBackup(value: unknown): value is FullBackupPayload {
  return shape(value) && value.forjaBackupVersion === 1 && number(value.exportedAt) &&
    Array.isArray(value.sheets) && value.sheets.length > 0 && value.sheets.every(isSheet) &&
    new Set(value.sheets.map(sheet => sheet.id)).size === value.sheets.length &&
    Array.isArray(value.userTemplates) && value.userTemplates.every(isTemplate) &&
    new Set(value.userTemplates.map(template => template.id)).size === value.userTemplates.length;
}
