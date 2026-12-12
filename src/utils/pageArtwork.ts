import { libraryImage } from "../data/artLibrary";
import type { ImageTransform, PageArtwork } from '../types/sheet';

export function svgOrientation(item: ImageTransform, cx: number, cy: number): string {
  const angle = Number.isFinite(item.rotation) ? item.rotation : 0;
  return `translate(${cx} ${cy}) rotate(${angle}) scale(${item.flipX ? -1 : 1} ${item.flipY ? -1 : 1}) translate(${-cx} ${-cy})`;
}

export function pageArtworkSvg(
  artwork: PageArtwork[],
  layer: 'background' | 'foreground',
  width: number,
  height: number,
  prefix: string,
): string {
  return artwork.map((item, index) => {
    if ((item.kind === 'stamp') !== (layer === 'foreground')) return '';
    const builtIn = libraryImage(item.assetId);
    if (!builtIn && !/^data:image\/(?:png|jpeg|webp|gif|avif|bmp);base64,[a-z0-9+/=]+$/i.test(item.dataUrl)) return '';

    const { x, y, width: w, height: h, rotation, opacity } = item;
    const dataUrl = builtIn ?? item.dataUrl;
    const image = (left: number, top: number) =>
      `<image href="${dataUrl}" x="${left}" y="${top}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" />`;

    if (item.kind === 'pattern') {
      const id = `${prefix}-pattern-${index}`;
      const spacing = item.spacing ?? 12;
      const transform = `rotate(${rotation})`;
      return `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" x="${x}" y="${y}"
        width="${w + spacing}" height="${h + spacing}" patternTransform="${transform}"><g transform="${svgOrientation({ ...item, rotation: 0 }, w / 2, h / 2)}">${image(0, 0)}</g></pattern></defs>
        <rect width="${width}" height="${height}" fill="url(#${id})" opacity="${opacity}" />`;
    }
    return `<g opacity="${opacity}" transform="${svgOrientation(item, x + w / 2, y + h / 2)}">${image(x, y)}</g>`;
  }).join('');
}
