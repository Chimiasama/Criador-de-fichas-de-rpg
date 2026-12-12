import type { PageArtwork } from '../types/sheet';

export function pageArtworkSvg(
  artwork: PageArtwork[],
  layer: 'background' | 'foreground',
  width: number,
  height: number,
  prefix: string,
): string {
  return artwork.map((item, index) => {
    if ((item.kind === 'stamp') !== (layer === 'foreground')) return '';
    if (!/^data:image\/(?:png|jpeg|webp|gif|avif|bmp);base64,[a-z0-9+/=]+$/i.test(item.dataUrl)) return '';

    const { x, y, width: w, height: h, rotation, opacity, dataUrl } = item;
    const image = (left: number, top: number) =>
      `<image href="${dataUrl}" x="${left}" y="${top}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" />`;

    if (item.kind === 'pattern') {
      const id = `${prefix}-pattern-${index}`;
      const spacing = item.spacing ?? 12;
      const transform = `rotate(${rotation})`;
      return `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" x="${x}" y="${y}"
        width="${w + spacing}" height="${h + spacing}" patternTransform="${transform}">${image(0, 0)}</pattern></defs>
        <rect width="${width}" height="${height}" fill="url(#${id})" opacity="${opacity}" />`;
    }
    return `<g opacity="${opacity}" transform="rotate(${rotation} ${x + w / 2} ${y + h / 2})">${image(x, y)}</g>`;
  }).join('');
}
