import { tableColumnWeights } from '../../utils/tableLayout';
import { resolveDerived } from '../../utils/derivedValue';
import React from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { AdvanceItem, AmmoItem, DerivedItem, HeaderField, PowerItem, TraitItem } from '../../types/sheet';
import { uid } from '../../utils/storage';

interface HeaderWidgetProps {
  fields: HeaderField[];
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  onChange: (fields: HeaderField[]) => void;
}

export const HeaderWidget: React.FC<HeaderWidgetProps> = ({
  fields,
  isEditMode,
  isDarkPaper,
  isBlankPrint = false,
  onChange,
}) => {
  const borderCls = isDarkPaper ? 'border-white/20' : 'border-stone-900/20';
  const mutedCls = isDarkPaper ? 'text-stone-400' : 'text-stone-500';

  const updateField = (id: string, patch: Partial<HeaderField>) => {
    onChange(fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  return (
    <div className="grid grid-cols-3 gap-x-2.5 gap-y-1">
      {fields.map((field) => {
        const spanCls =
          field.span === 3 ? 'col-span-3' : field.span === 2 ? 'col-span-2' : 'col-span-1';
        return (
          <div key={field.id} className={`${spanCls} border-b ${borderCls} pb-[1px] group relative min-w-0`}>
            <div className="flex items-center justify-between">
              <input
                type="text"
                value={field.label}
                onChange={(e) => updateField(field.id, { label: e.target.value })}
                className={`w-full bg-transparent text-[9px] font-semibold tracking-wide leading-tight ${mutedCls} focus:outline-none`}
              />
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => onChange(fields.filter((f) => f.id !== field.id))}
                  className="opacity-0 group-hover:opacity-100 text-stone-400 hover:text-red-600 no-print"
                >
                  <Trash2 className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
            <input
              type="text"
              value={isBlankPrint ? '' : field.value}
              onChange={(e) => updateField(field.id, { value: e.target.value })}
              placeholder={isBlankPrint ? '' : '—'}
              className="w-full bg-transparent text-[11.5px] font-semibold leading-tight focus:outline-none min-h-[15px]"
            />
          </div>
        );
      })}
      {isEditMode && (
        <button
          type="button"
          onClick={() =>
            onChange([...fields, { id: uid('hf'), label: 'Novo Campo', value: '', span: 1 }])
          }
          className={`col-span-3 flex items-center justify-center gap-1 py-0.5 text-[10px] rounded border border-dashed ${borderCls} ${mutedCls} no-print`}
        >
          <Plus className="w-3 h-3" />
          Adicionar campo
        </button>
      )}
    </div>
  );
};

interface DerivedWidgetProps {
  attributes?: ReadonlyMap<string, number>;
  columns: 1 | 2 | 3 | 4;
  items: DerivedItem[];
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  onChange: (items: DerivedItem[]) => void;
}

export const DerivedWidget: React.FC<DerivedWidgetProps> = ({
  attributes = new Map(),
  columns,
  items,
  isEditMode,
  isDarkPaper,
  isBlankPrint = false,
  onChange,
}) => {
  const borderCls = isDarkPaper ? 'border-white/15' : 'border-stone-900/15';
  const cardBg = isDarkPaper ? 'bg-white/[0.04]' : 'bg-black/[0.025]';
  const mutedCls = isDarkPaper ? 'text-stone-400' : 'text-stone-500';
  const gridCls =
    columns === 1
      ? 'grid-cols-1'
      : columns === 2
        ? 'grid-cols-2'
        : columns === 3
          ? 'grid-cols-3'
          : 'grid-cols-4';

  const updateItem = (id: string, patch: Partial<DerivedItem>) => {
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  return (
    <div className="space-y-1.5">
      <div className={`grid ${gridCls} gap-1.5`}>
        {items.map((item) => (
          <div
            key={item.id}
            className={`relative group rounded border ${borderCls} ${cardBg} px-1.5 py-0.5 text-center`}
          >
            {isEditMode && (
              <button
                type="button"
                onClick={() => onChange(items.filter((it) => it.id !== item.id))}
                className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-stone-400 hover:text-red-600 no-print"
              >
                <Trash2 className="w-2.5 h-2.5" />
              </button>
            )}
            <input
              type="text"
              value={item.label}
              onChange={(e) => updateItem(item.id, { label: e.target.value })}
              className={`block w-full text-center bg-transparent text-[9.5px] font-semibold leading-tight ${mutedCls} focus:outline-none`}
            />
            <input
              type="text"
              title={isEditMode ? 'Digite um valor ou use uma fórmula como =DES+2' : undefined}
              value={isBlankPrint ? '' : isEditMode ? item.value : resolveDerived(item.value, attributes)}
              readOnly={!isEditMode && item.value.startsWith('=')}
              onChange={(e) => updateItem(item.id, { value: e.target.value })}
              className="block w-full text-center bg-transparent font-mono-tabular text-sm font-bold leading-tight focus:outline-none my-0.5 min-h-[16px]"
            />
            <input
              type="text"
              value={item.subtitle || ''}
              onChange={(e) => updateItem(item.id, { subtitle: e.target.value })}
              placeholder={isBlankPrint ? '' : 'detalhe'}
              className={`block w-full text-center bg-transparent text-[9px] leading-tight ${mutedCls} focus:outline-none`}
            />
          </div>
        ))}
      </div>
      {isEditMode && (
        <button
          type="button"
          onClick={() =>
            onChange([...items, { id: uid('drv'), label: 'Status', value: '0', subtitle: '' }])
          }
          className={`w-full flex items-center justify-center gap-1 py-0.5 text-[10.5px] rounded border border-dashed ${borderCls} ${mutedCls} no-print`}
        >
          <Plus className="w-3 h-3" />
          Novo indicador
        </button>
      )}
    </div>
  );
};

interface TraitsWidgetProps {
  items: TraitItem[];
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  onChange: (items: TraitItem[]) => void;
}

export const TraitsWidget: React.FC<TraitsWidgetProps> = ({
  items,
  isEditMode,
  isDarkPaper,
  isBlankPrint = false,
  onChange,
}) => {
  const borderCls = isDarkPaper ? 'border-white/15' : 'border-stone-900/15';
  const mutedCls = isDarkPaper ? 'text-stone-400' : 'text-stone-500';

  const updateItem = (id: string, patch: Partial<TraitItem>) => {
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  return (
    <div className="space-y-1.5 relative group/traits">
      {!isEditMode && !isBlankPrint && (
        <button
          type="button"
          onClick={() =>
            onChange([
              ...items,
              { id: uid('tr'), title: 'Novo Item', category: 'Geral', description: '' },
            ])
          }
          className="absolute -top-6 right-0 opacity-0 group-hover/traits:opacity-100 px-1.5 py-0.5 rounded bg-stone-800 text-white text-[10px] font-medium flex items-center gap-0.5 transition-opacity no-print"
          title="Adicionar item"
        >
          <Plus className="w-2.5 h-2.5" />
          Item
        </button>
      )}

      {items.map((item) => (
        <div key={item.id} className={`group pb-1 border-b ${borderCls}`}>
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              value={isBlankPrint ? '' : item.title}
              onChange={(e) => updateItem(item.id, { title: e.target.value })}
              placeholder={isBlankPrint ? '' : 'Nome do traço / vantagem'}
              className="min-w-0 flex-1 bg-transparent text-[11.5px] font-semibold leading-tight focus:outline-none min-h-[16px]"
            />
            <input
              type="text"
              value={isBlankPrint ? '' : item.category || ''}
              onChange={(e) => updateItem(item.id, { category: e.target.value })}
              placeholder={isBlankPrint ? '' : 'Categoria'}
              className={`w-28 text-right bg-transparent text-[9.5px] leading-tight ${mutedCls} focus:outline-none shrink-0`}
            />
            {isEditMode && (
              <button
                type="button"
                onClick={() => onChange(items.filter((it) => it.id !== item.id))}
                className="opacity-0 group-hover:opacity-100 text-stone-400 hover:text-red-600 transition-opacity no-print"
                title="Remover"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
          <textarea
            value={isBlankPrint ? '' : item.description}
            onChange={(e) => updateItem(item.id, { description: e.target.value })}
            rows={1}
            placeholder={isBlankPrint ? '' : 'Descrição ou regra...'}
            className={`w-full bg-transparent text-[10.5px] leading-tight ${mutedCls} focus:outline-none resize-none mt-0.5`}
          />
        </div>
      ))}

      {isEditMode && (
        <button
          type="button"
          onClick={() =>
            onChange([
              ...items,
              { id: uid('tr'), title: 'Novo Item', category: 'Geral', description: '' },
            ])
          }
          className={`w-full flex items-center justify-center gap-1 py-0.5 text-[10.5px] rounded border border-dashed ${borderCls} ${mutedCls} hover:opacity-100 opacity-75 no-print`}
        >
          <Plus className="w-3 h-3" />
          Adicionar item
        </button>
      )}
    </div>
  );
};

interface PowersWidgetProps {
  items: PowerItem[];
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  onChange: (items: PowerItem[]) => void;
}

export const PowersWidget: React.FC<PowersWidgetProps> = ({
  items,
  isEditMode,
  isDarkPaper,
  isBlankPrint = false,
  onChange,
}) => {
  const borderCls = isDarkPaper ? 'border-white/15' : 'border-stone-900/15';
  const chipBg = isDarkPaper ? 'bg-white/[0.06]' : 'bg-black/[0.04]';
  const mutedCls = isDarkPaper ? 'text-stone-400' : 'text-stone-500';

  const updateItem = (id: string, patch: Partial<PowerItem>) => {
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  return (
    <div className="space-y-1.5 relative group/powers">
      {!isEditMode && !isBlankPrint && (
        <button
          type="button"
          onClick={() =>
            onChange([
              ...items,
              { id: uid('pw'), name: 'Novo Poder', cost: '2 PP', range: 'Astúcia', duration: 'Inst.', summary: '' },
            ])
          }
          className="absolute -top-6 right-0 opacity-0 group-hover/powers:opacity-100 px-1.5 py-0.5 rounded bg-stone-800 text-white text-[10px] font-medium flex items-center gap-0.5 transition-opacity no-print"
        >
          <Plus className="w-2.5 h-2.5" />
          Poder
        </button>
      )}

      {items.map((item) => (
        <div key={item.id} className={`group rounded border ${borderCls} px-2 py-1 space-y-0.5`}>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={isBlankPrint ? '' : item.name}
              onChange={(e) => updateItem(item.id, { name: e.target.value })}
              placeholder={isBlankPrint ? '' : 'Nome do poder / magia'}
              className="min-w-0 flex-1 bg-transparent text-[11px] font-bold leading-tight focus:outline-none"
            />
            <input
              type="text"
              value={isBlankPrint ? '' : item.cost}
              onChange={(e) => updateItem(item.id, { cost: e.target.value })}
              placeholder="Custo"
              className={`w-14 text-center text-[9.5px] font-mono-tabular font-semibold px-1 py-0.5 rounded ${chipBg} focus:outline-none`}
            />
            <input
              type="text"
              value={isBlankPrint ? '' : item.range}
              onChange={(e) => updateItem(item.id, { range: e.target.value })}
              placeholder="Alcance"
              className={`w-16 text-center text-[9.5px] font-mono-tabular px-1 py-0.5 rounded ${chipBg} focus:outline-none`}
            />
            <input
              type="text"
              value={isBlankPrint ? '' : item.duration}
              onChange={(e) => updateItem(item.id, { duration: e.target.value })}
              placeholder="Duração"
              className={`w-14 text-center text-[9.5px] font-mono-tabular px-1 py-0.5 rounded ${chipBg} focus:outline-none`}
            />
            {isEditMode && (
              <button
                type="button"
                onClick={() => onChange(items.filter((it) => it.id !== item.id))}
                className="opacity-0 group-hover:opacity-100 text-stone-400 hover:text-red-600 no-print"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
          <input
            type="text"
            value={isBlankPrint ? '' : item.summary}
            onChange={(e) => updateItem(item.id, { summary: e.target.value })}
            placeholder={isBlankPrint ? '' : 'Manifestação, dano ou efeito...'}
            className={`w-full bg-transparent text-[10px] leading-tight ${mutedCls} focus:outline-none`}
          />
        </div>
      ))}

      {isEditMode && (
        <button
          type="button"
          onClick={() =>
            onChange([
              ...items,
              { id: uid('pw'), name: 'Novo Poder', cost: '2 PP', range: '12/24/48', duration: '5 rod.', summary: '' },
            ])
          }
          className={`w-full flex items-center justify-center gap-1 py-0.5 text-[10.5px] rounded border border-dashed ${borderCls} ${mutedCls} no-print`}
        >
          <Plus className="w-3 h-3" />
          Adicionar poder / magia
        </button>
      )}
    </div>
  );
};

interface AmmoWidgetProps {
  items: AmmoItem[];
  maxLoad?: string;
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  onChange: (patch: { items?: AmmoItem[]; maxLoad?: string }) => void;
}

export const AmmoWidget: React.FC<AmmoWidgetProps> = ({
  items,
  maxLoad,
  isEditMode,
  isDarkPaper,
  isBlankPrint = false,
  onChange,
}) => {
  const borderCls = isDarkPaper ? 'border-white/20' : 'border-stone-900/20';
  const mutedCls = isDarkPaper ? 'text-stone-400' : 'text-stone-500';
  const totalWeight = items.reduce((acc, it) => acc + (Number(it.weight) || 0), 0);

  const updateItem = (id: string, patch: Partial<AmmoItem>) => {
    onChange({ items: items.map((it) => (it.id === id ? { ...it, ...patch } : it)) });
  };

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              value={item.name}
              onChange={(e) => updateItem(item.id, { name: e.target.value })}
              className="min-w-0 flex-1 bg-transparent text-[11px] font-semibold focus:outline-none"
            />
            <div className="flex items-center gap-1.5 shrink-0 font-mono-tabular text-[10px]">
              {isEditMode && (
                <>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={item.max}
                    onChange={(e) =>
                      updateItem(item.id, { max: Math.max(1, Math.min(30, Number(e.target.value) || 1)) })
                    }
                    className={`w-9 text-center border ${borderCls} rounded bg-transparent no-print`}
                    title="Caixinhas (1–30)"
                  />
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={item.weight ?? 0}
                    onChange={(e) => updateItem(item.id, { weight: Number(e.target.value) || 0 })}
                    className={`w-10 text-center border ${borderCls} rounded bg-transparent no-print`}
                    title="Peso (kg)"
                  />
                  <button
                    type="button"
                    onClick={() => onChange({ items: items.filter((it) => it.id !== item.id) })}
                    className="text-stone-400 hover:text-red-600 no-print"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </>
              )}
              {!isEditMode && (
                <span className={mutedCls}>
                  {isBlankPrint ? `__/${item.max}` : `${item.current}/${item.max}`}
                  {item.weight ? ` · ${item.weight}kg` : ''}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {Array.from({ length: item.max }).map((_, idx) => {
              const checked = !isBlankPrint && idx < item.current;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    updateItem(item.id, { current: idx + 1 === item.current ? idx : idx + 1 })
                  }
                  className={`w-3.5 h-3.5 rounded-[2px] border transition-colors ${
                    checked
                      ? 'bg-[#B43E2B] border-[#B43E2B]'
                      : `${borderCls} hover:border-[#B43E2B]`
                  }`}
                />
              );
            })}
          </div>
        </div>
      ))}

      {(totalWeight > 0 || maxLoad) && (
        <div className={`pt-1 border-t ${borderCls} flex items-center justify-between text-[10px] font-mono-tabular ${mutedCls}`}>
          <span>Peso total: {isBlankPrint ? '____' : `${totalWeight} kg`}</span>
          <span>Limite carga: {maxLoad || '—'}</span>
        </div>
      )}

      {isEditMode && (
        <button
          type="button"
          onClick={() =>
            onChange({
              items: [
                ...items,
                { id: uid('am'), name: 'Munição / Cargas', max: 10, current: 10, weight: 0.5 },
              ],
            })
          }
          className={`w-full flex items-center justify-center gap-1 py-0.5 text-[10.5px] rounded border border-dashed ${borderCls} ${mutedCls} no-print`}
        >
          <Plus className="w-3 h-3" />
          Adicionar munição / carga
        </button>
      )}
    </div>
  );
};

interface AdvancesWidgetProps {
  items: AdvanceItem[];
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  onChange: (items: AdvanceItem[]) => void;
}

const SWADE_RANKS: AdvanceItem['rank'][] = ['Novato', 'Experiente', 'Veterano', 'Heroico', 'Lendário'];

export const AdvancesWidget: React.FC<AdvancesWidgetProps> = ({
  items,
  isEditMode,
  isDarkPaper,
  isBlankPrint = false,
  onChange,
}) => {
  const borderCls = isDarkPaper ? 'border-white/15' : 'border-stone-900/15';
  const mutedCls = isDarkPaper ? 'text-stone-400' : 'text-stone-500';

  const updateItem = (id: string, patch: Partial<AdvanceItem>) => {
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  return (
    <div className="space-y-1">
      {items.map((it, idx) => {
        const checked = !isBlankPrint && it.done;
        return (
          <div key={it.id} className={`flex items-center gap-1.5 py-0.5 border-b ${borderCls} text-[10.5px]`}>
            <button
              type="button"
              onClick={() => updateItem(it.id, { done: !it.done })}
              className={`w-3.5 h-3.5 rounded-[2px] border flex items-center justify-center shrink-0 transition-colors ${
                checked ? 'bg-[#B43E2B] border-[#B43E2B] text-white' : `${borderCls} hover:border-[#B43E2B]`
              }`}
              title="Marcar avanço concluído"
            >
              {checked && <Check className="w-2.5 h-2.5" />}
            </button>
            <span className={`font-mono-tabular text-[9.5px] w-4 shrink-0 ${mutedCls}`}>{idx + 1}.</span>
            {isEditMode ? (
              <select
                value={it.rank}
                onChange={(e) => updateItem(it.id, { rank: e.target.value as AdvanceItem['rank'] })}
                className={`text-[9.5px] font-semibold bg-transparent border ${borderCls} rounded px-1 py-0 focus:outline-none shrink-0`}
              >
                {SWADE_RANKS.map((rk) => (
                  <option key={rk} value={rk} className="text-stone-900 bg-white">
                    {rk}
                  </option>
                ))}
              </select>
            ) : (
              <span className={`text-[9.5px] font-semibold uppercase tracking-wide shrink-0 w-16 truncate ${mutedCls}`}>
                {it.rank}
              </span>
            )}
            <input
              type="text"
              value={isBlankPrint ? '' : it.note}
              onChange={(e) => updateItem(it.id, { note: e.target.value })}
              placeholder="Vantagem, atributo ou perícia..."
              className="min-w-0 flex-1 bg-transparent text-[10.5px] focus:outline-none"
            />
            {isEditMode && (
              <button
                type="button"
                onClick={() => onChange(items.filter((x) => x.id !== it.id))}
                className="text-stone-400 hover:text-red-600 no-print"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        );
      })}
      {isEditMode && (
        <button
          type="button"
          onClick={() =>
            onChange([...items, { id: uid('adv'), rank: 'Novato', note: '', done: false }])
          }
          className={`w-full flex items-center justify-center gap-1 py-0.5 text-[10.5px] rounded border border-dashed ${borderCls} ${mutedCls} no-print`}
        >
          <Plus className="w-3 h-3" />
          Adicionar avanço
        </button>
      )}
    </div>
  );
};

interface DividerWidgetProps {
  label: string;
  style: 'line' | 'double' | 'ornate' | 'dashed';
  isDarkPaper: boolean;
  onChange: (patch: { label?: string; style?: 'line' | 'double' | 'ornate' | 'dashed' }) => void;
}

export const DividerWidget: React.FC<DividerWidgetProps> = ({
  label,
  style,
  isDarkPaper,
  onChange,
}) => {
  const lineCls = isDarkPaper ? 'border-white/30' : 'border-stone-800/35';
  const borderStyleCls =
    style === 'dashed'
      ? 'border-dashed border-t'
      : style === 'double'
        ? 'border-double border-t-[3px]'
        : 'border-solid border-t';

  return (
    <div className="flex items-center gap-2 py-1">
      <div className={`flex-1 ${lineCls} ${borderStyleCls}`} />
      {style === 'ornate' && (
        <span className="w-2 h-2 rotate-45 border border-current opacity-60 shrink-0" />
      )}
      {label ? (
        <input
          type="text"
          value={label}
          onChange={(e) => onChange({ label: e.target.value })}
          className="text-center bg-transparent text-[10px] font-bold uppercase tracking-widest opacity-75 focus:outline-none w-auto max-w-[160px]"
        />
      ) : null}
      {style === 'ornate' && (
        <span className="w-2 h-2 rotate-45 border border-current opacity-60 shrink-0" />
      )}
      <div className={`flex-1 ${lineCls} ${borderStyleCls}`} />
    </div>
  );
};

interface TableWidgetProps {
  keepFirstColumn?: boolean;
  columns: string[];
  rows: string[][];
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  onChange: (patch: { columns?: string[]; rows?: string[][] }) => void;
}

export const TableWidget: React.FC<TableWidgetProps> = ({
  keepFirstColumn = false,
  columns,
  rows,
  isEditMode,
  isDarkPaper,
  isBlankPrint = false,
  onChange,
}) => {
  const borderCls = isDarkPaper ? 'border-white/15' : 'border-stone-900/15';
  const headerBg = isDarkPaper ? 'bg-white/5' : 'bg-black/[0.04]';
  const mutedCls = isDarkPaper ? 'text-stone-400' : 'text-stone-500';

  const weights = tableColumnWeights(columns, rows);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  const updateCell = (rIdx: number, cIdx: number, val: string) => {
    const next = rows.map((row, idx) =>
      idx === rIdx ? row.map((cell, ci) => (ci === cIdx ? val : cell)) : row
    );
    onChange({ rows: next });
  };

  const updateCol = (cIdx: number, val: string) => {
    onChange({ columns: columns.map((c, idx) => (idx === cIdx ? val : c)) });
  };

  return (
    <div className="space-y-1 relative group/tbl">
      {!isEditMode && !isBlankPrint && (
        <button
          type="button"
          onClick={() => onChange({ rows: [...rows, columns.map(() => '')] })}
          className="absolute -top-6 right-0 opacity-0 group-hover/tbl:opacity-100 px-1.5 py-0.5 rounded bg-stone-800 text-white text-[10px] font-medium flex items-center gap-0.5 transition-opacity no-print"
          title="Adicionar linha"
        >
          <Plus className="w-2.5 h-2.5" />
          Linha
        </button>
      )}

      <table className={`w-full table-fixed border-collapse text-[10.5px] border ${borderCls}`}>
        <colgroup>
          {weights.map((weight, index) => <col key={index} style={{
            width: `${weight / totalWeight * (isEditMode ? 95 : 100)}%`,
          }} />)}
          {isEditMode && <col className="w-[5%] no-print" />}
        </colgroup>
        <thead>
          <tr className={headerBg}>
            {columns.map((col, ci) => (
              <th key={ci} className={`border ${borderCls} px-1.5 py-0.5 text-left font-semibold`}>
                <textarea
                  rows={1}
                  aria-label={`Título da coluna ${ci + 1}`}
                  value={col}
                  onChange={(e) => updateCol(ci, e.target.value)}
                  className="block w-full min-w-0 resize-none [field-sizing:content] break-words overflow-hidden bg-transparent text-[10px] font-semibold leading-tight focus:outline-none"
                />
              </th>
            ))}
            {isEditMode && <th className={`w-5 border ${borderCls} no-print`} />}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className="group">
              {columns.map((_, ci) => (
                <td key={ci} className={`border ${borderCls} px-1.5 py-0.5`}>
                  <textarea
                    rows={1}
                    aria-label={`${columns[ci]}, linha ${ri + 1}`}
                    value={isBlankPrint && !(keepFirstColumn && ci === 0) ? '' : row[ci] ?? ''}
                    onChange={(e) => updateCell(ri, ci, e.target.value)}
                    className="block w-full min-w-0 resize-none [field-sizing:content] break-words overflow-hidden bg-transparent text-[10.5px] font-mono-tabular leading-tight focus:outline-none min-h-[14px]"
                  />
                </td>
              ))}
              {isEditMode && (
                <td className={`border ${borderCls} text-center no-print`}>
                  <button
                    type="button"
                    onClick={() => onChange({ rows: rows.filter((_, idx) => idx !== ri) })}
                    className="opacity-0 group-hover:opacity-100 text-stone-400 hover:text-red-600 p-0.5"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Auto-sum footer for weight/currency/quantity columns */}
      {(() => {
        const totals: { label: string; sum: number }[] = [];
        columns.forEach((col, ci) => {
          const lower = col.toLowerCase();
          if (/(peso|kg|carga|valor|pre[çc]o|po|pp|pc|custo|qtd|espa[çc]o)/.test(lower)) {
            let sum = 0;
            let count = 0;
            for (const r of rows) {
              const raw = (r[ci] || '').replace(',', '.').match(/-?\d+(\.\d+)?/);
              if (raw) {
                sum += Number(raw[0]);
                count++;
              }
            }
            if (count > 0) {
              totals.push({ label: col, sum: Number(sum.toFixed(2)) });
            }
          }
        });
        if (totals.length === 0) return null;
        return (
          <div className={`flex flex-wrap items-center justify-end gap-3 px-1.5 py-0.5 text-[10px] font-mono-tabular ${mutedCls}`}>
            {totals.map((t) => (
              <span key={t.label}>
                Total {t.label}: <strong className="font-bold">{isBlankPrint ? '____' : t.sum}</strong>
              </span>
            ))}
          </div>
        );
      })()}

      {isEditMode && (
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => onChange({ rows: [...rows, columns.map(() => '')] })}
            className={`flex-1 flex items-center justify-center gap-1 py-0.5 text-[10.5px] rounded border border-dashed ${borderCls} ${mutedCls} hover:opacity-100 opacity-75`}
          >
            <Plus className="w-3 h-3" />
            Nova linha
          </button>
          <button
            type="button"
            onClick={() =>
              onChange({
                columns: [...columns, 'Coluna'],
                rows: rows.map((r) => [...r, '']),
              })
            }
            className={`px-2 py-0.5 text-[10.5px] rounded border border-dashed ${borderCls} ${mutedCls}`}
          >
            + Coluna
          </button>
        </div>
      )}
    </div>
  );
};

interface RichTextWidgetProps {
  content: string;
  align: 'left' | 'center';
  size: 'sm' | 'base' | 'lg';
  lineStyle?: 'plain' | 'lined' | 'dotted';
  isDarkPaper?: boolean;
  isBlankPrint?: boolean;
  onChange: (patch: { content?: string; align?: 'left' | 'center'; size?: 'sm' | 'base' | 'lg' }) => void;
}

export const RichTextWidget: React.FC<RichTextWidgetProps> = ({
  content,
  align,
  size,
  lineStyle = 'plain',
  isDarkPaper = false,
  isBlankPrint = false,
  onChange,
}) => {
  const sizeCls = size === 'lg' ? 'text-sm' : size === 'sm' ? 'text-[11px]' : 'text-xs';
  const alignCls = align === 'center' ? 'text-center' : 'text-left';
  const lineColor = isDarkPaper ? 'rgba(255,255,255,0.16)' : 'rgba(28,25,23,0.18)';

  const bgStyle: React.CSSProperties | undefined =
    lineStyle === 'lined'
      ? {
          backgroundImage: `repeating-linear-gradient(to bottom, transparent, transparent 21px, ${lineColor} 21px, ${lineColor} 22px)`,
          lineHeight: '22px',
        }
      : lineStyle === 'dotted'
        ? {
            backgroundImage: `radial-gradient(${lineColor} 1px, transparent 1px)`,
            backgroundSize: '14px 14px',
          }
        : undefined;

  return (
    <textarea
      value={isBlankPrint ? '' : content}
      onChange={(e) => onChange({ content: e.target.value })}
      rows={5}
      style={bgStyle}
      placeholder={isBlankPrint ? '' : 'Escreva notas livres, histórico, magias ou regras...'}
      className={`w-full h-full min-h-[76px] bg-transparent leading-snug focus:outline-none resize-none ${sizeCls} ${alignCls}`}
    />
  );
};
