import type { ImageTransform } from '../../types/sheet';

interface Props {
  value: ImageTransform;
  onChange: (patch: ImageTransform) => void;
}

export function ImageTransformControls({ value, onChange }: Props) {
  const angle = value.rotation ?? 0;
  return (
    <div className="col-span-full space-y-2 text-xs">
      <label className="flex items-center justify-between">Rotação em graus
        <input type="number" min="-360" max="360" step="any" className="studio-input w-24 rounded border p-2"
          key={angle} defaultValue={angle}
          onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }}
          onBlur={event => {
            const input = event.currentTarget;
            if (input.validity.valid && Number.isFinite(input.valueAsNumber)) {
              if (angle !== input.valueAsNumber) onChange({ rotation: input.valueAsNumber });
            } else input.value = String(angle);
          }} />
      </label>
      <input aria-label="Girar imagem" type="range" min="-360" max="360" value={angle}
        className="w-full h-7 accent-[var(--app-accent)]" onChange={event => onChange({ rotation: event.target.valueAsNumber })} />
      <div className="grid grid-cols-2 gap-2">
        {(['flipX', 'flipY'] as const).map(axis => (
          <button type="button" key={axis} aria-pressed={!!value[axis]}
            className="border rounded p-2 aria-pressed:underline"
            onClick={() => onChange({ [axis]: !value[axis] })}>
            Espelhar {axis === 'flipX' ? 'horizontal' : 'vertical'}
          </button>
        ))}
      </div>
      <button type="button" className="underline py-1"
        onClick={() => onChange({ rotation: 0, flipX: false, flipY: false })}>Restaurar orientação</button>
    </div>
  );
}
