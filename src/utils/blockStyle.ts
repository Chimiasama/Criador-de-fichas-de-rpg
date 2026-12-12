import type { BlockAppearance, ZoneStyle } from '../types/sheet';

export const blockLooks = {
  clean: { tableLines: 'none', tableOutline: false, attributeLabel: 'full', fieldLook: 'plain', spacing: 'airy' },
  classic: { tableLines: 'grid', tableOutline: true, attributeLabel: 'full', fieldLook: 'outline', spacing: 'compact' },
  cards: { tableLines: 'rows', tableOutline: true, attributeLabel: 'both', fieldLook: 'button', spacing: 'airy' },
} as const satisfies Record<string, BlockAppearance>;

export function blockAppearance(style?: ZoneStyle): BlockAppearance {
  return { ...blockLooks.classic, ...style?.appearance };
}
