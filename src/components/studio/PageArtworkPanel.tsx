import { useId, useState } from 'react';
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
  { key: 'rotation', label: 'Rotação em graus', min: -360, max: 360 },
  { key: 'opacity', label: 'Opacidade', min: 0, max: 1, step: 0.05 },
] as const;

export function PageArtworkPanel({ artwork, pageWidth, pageHeight, onPortrait, onAdd, onUpdate, onMove, onRemove, onClose }: Props) {
  const inputId = useId();
  const [kind, setKind] = useState<ImageUse>('portrait');
  const [selected, setSelected] = useState(artwork.at(-1)?.id ?? '');
  const [error, setError] = useState('');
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
          {fields.map(field => <label key={field.key}>{field.label}
            <input key={`${active.id}-${field.key}-${active[field.key]}`} className="studio-input block w-full rounded border px-2 py-1"
              type="number" min={'min' in field ? field.min : undefined} max={'max' in field ? field.max : undefined}
              step={'step' in field ? field.step : 1} defaultValue={active[field.key]} onBlur={event => {
                if (!Number.isFinite(event.target.valueAsNumber) || !event.target.validity.valid) {
                  event.target.value = String(active[field.key]);
                } else if (event.target.valueAsNumber !== active[field.key]) {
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
