import type { BlockAppearance, ZoneStyle } from '../../types/sheet';
import { blockAppearance, blockLooks } from '../../utils/blockStyle';

const labels = { clean: 'Limpo', classic: 'Clássico', cards: 'Cartões' };
const controls = [
  ['tableLines', 'Linhas da tabela', [['grid', 'Grade completa'], ['rows', 'Só horizontais'], ['none', 'Sem linhas internas']]],
  ['attributeLabel', 'Rótulo dos atributos', [['full', 'Nome completo'], ['abbr', 'Só sigla'], ['both', 'Nome com sigla']]],
  ['fieldLook', 'Aparência dos campos', [['plain', 'Texto simples'], ['outline', 'Contorno'], ['pill', 'Cápsula preenchida'], ['button', 'Estilo botão']]],
  ['spacing', 'Espaçamento dos campos', [['compact', 'Compacto'], ['airy', 'Arejado']]],
] as const;

export function BlockAppearanceControls({ style, onChange }: { style: ZoneStyle; onChange: (style: ZoneStyle) => void }) {
  const appearance = blockAppearance(style);
  const update = (patch: Partial<BlockAppearance>) => onChange({ ...style, appearance: { ...appearance, ...patch } });
  return <fieldset className="space-y-2 rounded border studio-border p-2">
    <legend className="px-1 text-xs font-bold">Estilo do bloco</legend>
    <div className="flex flex-wrap gap-1">
      {(Object.keys(blockLooks) as (keyof typeof blockLooks)[]).map(key => (
        <button key={key} type="button" className="studio-input rounded border px-2 py-1 text-xs"
          aria-pressed={Object.entries(blockLooks[key]).every(([name, value]) => appearance[name as keyof BlockAppearance] === value)}
          onClick={() => update(blockLooks[key])}>{labels[key]}</button>
      ))}
    </div>
    {controls.map(([key, label, choices]) => (
      <label key={key} className="block text-[11px] studio-muted">{label}
        <select className="studio-input block w-full rounded border p-1 text-xs"
          value={appearance[key]} onChange={event => update({ [key]: event.target.value })}>
          {choices.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
        </select>
      </label>
    ))}
    <label className="flex items-center gap-2 text-xs">
      <input type="checkbox" checked={appearance.tableOutline} onChange={event => update({ tableOutline: event.target.checked })} />
      Borda externa da tabela
    </label>
  </fieldset>;
}
