import { artLibrary, libraryImage } from '../../data/artLibrary';
import { artwork as createArtwork } from '../../data/presets/expanded';
import { ImageTransformControls } from './ImageTransformControls';
import { useId, useRef, useState } from 'react';
import type { PageArtwork } from '../../types/sheet';
import { readImage } from '../../utils/images';
import { uid } from '../../utils/storage';

const modes = {
  stamp: 'Carimbo',
  watermark: 'Marca d’água',
  pattern: 'Estampa',
} as const;

type ImageUse = 'portrait' | PageArtwork['kind'];

interface Props {
  artwork: PageArtwork[];
  pageWidth: number;
  pageHeight: number;
  onPortrait: (image: Awaited<ReturnType<typeof readImage>>) => void;
  onAdd: (item: PageArtwork) => void;
  onUpdate: (id: string, patch: Partial<PageArtwork>) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}

const fields = [
  { key: 'x', label: 'Posição horizontal' },
  { key: 'y', label: 'Posição vertical' },
  { key: 'width', label: 'Largura', min: 8 },
  { key: 'height', label: 'Altura', min: 8 },
  { key: 'opacity', label: 'Opacidade', min: 0, max: 1, step: 0.05 },
] as const;

export function PageArtworkPanel({ artwork, pageWidth, pageHeight, onPortrait, onAdd, onUpdate, onMove, onRemove, onClose }: Props) {
  const inputId = useId();
  const [kind, setKind] = useState<ImageUse>('portrait');
  const [selected, setSelected] = useState(artwork.at(-1)?.id ?? '');
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const drag = useRef<{ x: number; y: number; pointer: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const active = artwork.find(item => item.id === selected);

  async function upload(file: File) {
    setError('');
    try {
      const image = await readImage(file);
      if (kind === 'portrait') {
        onPortrait(image);
        onClose();
        return;
      }
      const { dataUrl, imageWidth, imageHeight } = image;
      const max = kind === 'watermark' ? pageWidth * 0.65 : Math.min(220, pageWidth / 2);
      const scale = Math.min(max / imageWidth, max / imageHeight);
      const width = Math.max(8, Math.round(imageWidth * scale));
      const height = Math.max(8, Math.round(imageHeight * scale));
      const id = uid('artwork');
      onAdd({
        id, dataUrl, kind, name: file.name, width, height,
        x: kind === 'pattern' ? 0 : Math.round((pageWidth - width) / 2),
        y: kind === 'pattern' ? 0 : Math.round((pageHeight - height) / 2),
        rotation: 0, opacity: kind === 'stamp' ? 1 : 0.2, locked: false,
      });
      setSelected(id);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Não foi possível abrir a imagem.');
    }
  }

  return (
    <section aria-label="Imagens da página" className="studio-panel border rounded-lg p-3 w-full max-w-sm max-h-[65dvh] overflow-auto shadow-lg space-y-3">
      <div className="flex justify-between gap-3">
        <h2 className="font-semibold">Imagens da página</h2>
        <button type="button" className="underline" onClick={onClose}>Fechar imagens</button>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label>Uso
          <select aria-label="Uso" className="studio-input ml-2 rounded border p-1" value={kind}
            onChange={event => setKind(event.target.value as ImageUse)}>
            <option value="portrait">Retrato</option>
            {Object.entries(modes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label htmlFor={inputId} className="cursor-pointer studio-accent-btn rounded px-2 py-1">Carregar imagem</label>
        <input id={inputId} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp"
          className="sr-only" onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void upload(file);
          }} />
      </div>
      <button type="button" aria-expanded={libraryOpen} className="rounded border px-3 py-2 text-sm"
        onClick={() => setLibraryOpen(open => !open)}>Biblioteca de arte</button>
      {libraryOpen && <div className="space-y-2">
        <input aria-label="Buscar arte" placeholder="Buscar por nome ou tema" value={search}
          className="studio-input w-full rounded border p-2 text-sm" onChange={event => setSearch(event.target.value)} />
        {kind === 'portrait' && !active && <p className="text-xs">A biblioteca insere carimbos quando o uso está em Retrato.</p>}
        <div className="grid grid-cols-3 gap-1">
          {artLibrary.filter(([, name, theme]) => `${name} ${theme}`.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
            .includes(search.toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''))).map(([id, name]) => (
            <button key={id} type="button" className="rounded border p-1 text-xs"
              onClick={() => {
                if (active) {
                  if (!active.locked) onUpdate(active.id, { assetId: id, dataUrl: '', name });
                  return;
                }
                const use = kind === 'portrait' ? 'stamp' : kind;
                const size = use === 'pattern' ? 64 : 180;
                const item = createArtwork(id, name, use === 'pattern' ? 0 : (pageWidth - size) / 2,
                  use === 'pattern' ? 0 : (pageHeight - size) / 2, size, use, use === 'stamp' ? 1 : 0.18);
                onAdd(item);
                setSelected(item.id);
              }} disabled={active?.locked}
              aria-label={`${active ? 'Substituir por' : 'Inserir'} ${name}`}>
              <img src={libraryImage(id)} alt="" className="mx-auto size-12 rounded bg-white" />
              {name}
            </button>
          ))}
        </div>
        {active && <button type="button" className="underline text-xs" onClick={() => setSelected('')}>Inserir outra imagem da biblioteca</button>}
      </div>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {artwork.length > 0 && <label className="block text-sm">Imagem selecionada
        <select aria-label="Imagem selecionada" className="studio-input block w-full rounded border p-1" value={active?.id ?? ''} onChange={event => setSelected(event.target.value)}>
          <option value="">Escolher imagem</option>
          {artwork.map(item => <option key={item.id} value={item.id}>{modes[item.kind]} · {item.name}</option>)}
        </select>
      </label>}
      {active && <>
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={active.locked} onChange={event => onUpdate(active.id, { locked: event.target.checked })} />
          Travar posição e aparência
        </label>
        <fieldset disabled={active.locked} className="grid grid-cols-2 gap-2 text-xs disabled:opacity-50">
          <svg aria-label="Arrastar imagem na folha" role="img"
            viewBox={`0 0 ${pageWidth} ${pageHeight}`}
            className="col-span-full mx-auto h-40 max-w-full touch-none cursor-move border bg-white"
            style={{ aspectRatio: pageWidth / pageHeight }}
            onPointerDown={event => {
              if (active.locked || drag.current) return;
              const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(event.currentTarget.getScreenCTM()!.inverse());
              drag.current = { x: point.x, y: point.y, pointer: event.pointerId };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={event => {
              if (drag.current?.pointer !== event.pointerId) return;
              const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(event.currentTarget.getScreenCTM()!.inverse());
              setOffset({ x: point.x - drag.current.x, y: point.y - drag.current.y });
            }}
            onPointerUp={event => {
              if (drag.current?.pointer !== event.pointerId) return;
              drag.current = null;
              if (offset.x || offset.y) onUpdate(active.id, { x: active.x + offset.x, y: active.y + offset.y });
              setOffset({ x: 0, y: 0 });
            }}
            onLostPointerCapture={() => {
              drag.current = null;
              setOffset({ x: 0, y: 0 });
            }}>
            <g transform={`translate(${active.x + offset.x + active.width / 2} ${active.y + offset.y + active.height / 2}) rotate(${active.rotation}) scale(${active.flipX ? -1 : 1} ${active.flipY ? -1 : 1})`}>
              <image href={libraryImage(active.assetId) ?? active.dataUrl} x={-active.width / 2} y={-active.height / 2} width={active.width} height={active.height} />
              <rect x={-active.width / 2} y={-active.height / 2} width={active.width} height={active.height} fill="none" stroke="#984328" strokeWidth={3} />
            </g>
          </svg>
          <button type="button" className="col-span-full underline" onClick={() => onUpdate(active.id, {
            x: (pageWidth - active.width) / 2, y: (pageHeight - active.height) / 2,
          })}>Centralizar na folha</button>
          <ImageTransformControls value={active} onChange={patch => onUpdate(active.id, patch)} />
          <label className="col-span-full">Tamanho proporcional
            <input type="range" aria-label="Tamanho proporcional" min={8} max={Math.max(pageWidth, pageHeight)}
              className="w-full h-8 accent-[var(--app-accent)]" value={Math.max(active.width, active.height)}
              onChange={event => {
                const ratio = event.target.valueAsNumber / Math.max(active.width, active.height);
                const width = active.width * ratio;
                const height = active.height * ratio;
                onUpdate(active.id, {
                  width, height,
                  x: active.x + (active.width - width) / 2,
                  y: active.y + (active.height - height) / 2,
                });
              }} />
          </label>
          {fields.map(field => <label key={field.key}>{field.label}
            <input key={`${active.id}-${field.key}-${active[field.key]}`} className="studio-input block w-full rounded border px-2 py-1"
              type="number" min={'min' in field ? field.min : undefined} max={'max' in field ? field.max : undefined}
              step={'step' in field ? field.step : 'any'} defaultValue={Number(active[field.key].toFixed(2))} onBlur={event => {
                if (!Number.isFinite(event.target.valueAsNumber) || !event.target.validity.valid) {
                  event.target.value = String(active[field.key]);
                } else if (event.target.valueAsNumber !== Number(active[field.key].toFixed(2))) {
                  onUpdate(active.id, { [field.key]: event.target.valueAsNumber });
                }
              }} />
          </label>)}
          {active.kind === 'pattern' && <label>Espaçamento da estampa
            <input key={`${active.id}-${active.spacing}`} className="studio-input block w-full rounded border px-2 py-1"
              type="number" min={0} max={500} defaultValue={active.spacing ?? 12} onBlur={event => {
                if (event.target.validity.valid && Number.isFinite(event.target.valueAsNumber)) {
                  onUpdate(active.id, { spacing: event.target.valueAsNumber });
                } else {
                  event.target.value = String(active.spacing ?? 12);
                }
              }} />
          </label>}
          <button type="button" className="studio-input rounded border p-1" onClick={() => onMove(active.id, -1)}>Enviar para trás</button>
          <button type="button" className="studio-input rounded border p-1" onClick={() => onMove(active.id, 1)}>Trazer para frente</button>
          <button type="button" className="underline justify-self-start" onClick={() => {
            onRemove(active.id);
            setSelected('');
          }}>Remover imagem</button>
        </fieldset>
      </>}
    </section>
  );
}
