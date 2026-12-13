import type { BlockAppearance } from '../../types/sheet';
import { FitText } from './FitText';
import React from 'react';
import { Dices, Plus, Trash2 } from 'lucide-react';
import { AttributeItem, AttributeMode } from '../../types/sheet';
import { DiceRollResult, rollD20, rollPercentile, rollPoolD6, rollSwadeTrait } from '../../utils/dice';
import { uid } from '../../utils/storage';

const SWADE_DICE = ['d4', 'd6', 'd8', 'd10', 'd12', 'd12+1', 'd12+2'];

interface AttributesWidgetProps {
  appearance: BlockAppearance;
  mode: AttributeMode;
  layout?: 'vertical' | 'horizontal';
  columns?: 2 | 3;
  items: AttributeItem[];
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  swadePenalty?: number;
  onChange: (items: AttributeItem[]) => void;
  onRoll?: (result: DiceRollResult) => void;
}

export const AttributesWidget: React.FC<AttributesWidgetProps> = ({
  appearance,
  mode,
  layout = 'vertical',
  columns,
  items,
  isEditMode,
  isDarkPaper,
  isBlankPrint = false,
  swadePenalty = 0,
  onChange,
  onRoll,
}) => {
  const borderCls = isDarkPaper ? 'border-white/15' : 'border-stone-900/15';
  const mutedCls = isDarkPaper ? 'text-stone-400' : 'text-stone-500';
  const inputBg = isDarkPaper ? 'bg-white/5 text-stone-100' : 'bg-black/[0.03] text-stone-900';

  const updateItem = (id: string, patch: Partial<AttributeItem>) => {
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    onChange(items.filter((it) => it.id !== id));
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        id: uid('attr'),
        name: 'Novo Atributo',
        abbr: 'ATR',
        value: mode === 'percent' ? 50 : mode === 'dots' ? 1 : 10,
        die: 'd6',
        max: 4,
      },
    ]);
  };

  const formatMod = (score: number) => {
    const mod = Math.floor((score - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
  };

  const handleRollAttr = (item: AttributeItem) => {
    if (!onRoll) return;
    if (mode === 'die') {
      onRoll(rollSwadeTrait(item.name, item.die || 'd4', true, swadePenalty));
    } else if (mode === 'scoreMod') {
      onRoll(rollD20(item.name, Math.floor((item.value - 10) / 2)));
    } else if (mode === 'percent') {
      onRoll(rollPercentile(item.name, item.value));
    } else if (mode === 'dots') {
      onRoll(rollPoolD6(item.name, Math.max(1, item.value)));
    }
  };

  const isHorizontal = layout === 'horizontal';
  const horizCols = columns ?? (items.length >= 6 ? 3 : 2);
  const containerClass = isHorizontal
    ? `sheet-attribute-grid grid gap-1.5 ${horizCols === 3 ? 'sheet-attribute-grid-three' : ''}`
    : 'space-y-0.5';

  return (
    <div className="sheet-attribute-region">
      <div className={containerClass}>
        {items.map((item) => {
          const modStr = formatMod(item.value);
          return (
            <div
              key={item.id}
              data-attribute-card className={`group flex flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 py-0.5 px-1.5 rounded border ${borderCls}`}
            >
              <div className={`min-w-0 grow shrink basis-16 flex gap-1 ${!isEditMode && appearance.attributeLabel === 'both' ? 'flex-col items-start' : 'items-center'}`}>
                {(isEditMode || appearance.attributeLabel !== 'full') && (
                  <FitText
                    value={item.abbr}
                    onChange={(e) => updateItem(item.id, { abbr: e.target.value.toUpperCase().slice(0, 5) })}
                    className={`w-8 shrink-0 text-[10px] leading-tight font-mono-tabular font-bold uppercase px-1 py-0.5 rounded text-center ${inputBg} focus:outline-none`}
                    aria-label="Sigla"
                  />
                )}
                <FitText
                  value={item.name}
                  onChange={(e) => updateItem(item.id, { name: e.target.value })}
                  style={!isEditMode && appearance.attributeLabel === 'abbr' && item.abbr ? { display: 'none' } : undefined}
                  className="min-w-0 w-full flex-1 bg-transparent text-xs leading-tight font-medium focus:outline-none"
                  aria-label="Nome do atributo"
                />
              </div>

              <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-1">
                {mode === 'die' && (
                  isBlankPrint ? (
                    <span className={`w-11 h-5 rounded border ${borderCls} inline-block`} />
                  ) : (
                    <select
                      value={item.die || 'd4'}
                      onChange={(e) => updateItem(item.id, { die: e.target.value })}
                      className={`w-[72px] max-w-full font-mono-tabular text-xs font-semibold px-1.5 py-0.5 rounded border ${borderCls} ${inputBg} focus:outline-none cursor-pointer`}
                    >
                      {SWADE_DICE.map((d) => (
                        <option key={d} value={d} className="text-stone-900 bg-white">
                          {d}
                        </option>
                      ))}
                    </select>
                  )
                )}

                {mode === 'scoreMod' && (
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={isBlankPrint ? '' : String(item.value)}
                      onChange={(e) => updateItem(item.id, { value: Number(e.target.value) || 0 })}
                      className={`w-7 text-center font-mono-tabular text-xs leading-tight font-semibold py-0.5 rounded ${
                        isBlankPrint ? `border ${borderCls} bg-transparent` : inputBg
                      } focus:outline-none`}
                    />
                    <span
                      className={`w-7 text-center font-mono-tabular text-xs leading-tight font-bold py-0.5 rounded border ${borderCls} min-h-[18px]`}
                    >
                      {isBlankPrint ? '' : modStr}
                    </span>
                  </div>
                )}

                {mode === 'percent' && (
                  <div className="flex items-center gap-1 font-mono-tabular text-[11px]">
                    <input
                      type="text"
                      value={isBlankPrint ? '' : String(item.value)}
                      onChange={(e) => updateItem(item.id, { value: Number(e.target.value) || 0 })}
                      className={`w-11 text-center font-bold py-0.5 rounded ${
                        isBlankPrint ? `border ${borderCls} bg-transparent` : inputBg
                      } focus:outline-none`}
                    />
                    <span className={`${mutedCls} w-7 text-center`} title="Metade (Difícil)">
                      {isBlankPrint ? '__' : Math.floor(item.value / 2)}
                    </span>
                    <span className={`${mutedCls} w-6 text-center`} title="Quinto (Extremo)">
                      {isBlankPrint ? '__' : Math.floor(item.value / 5)}
                    </span>
                  </div>
                )}

                {mode === 'dots' && (
                  <div className="flex flex-wrap items-center gap-1">
                    {Array.from({ length: item.max || 4 }).map((_, idx) => {
                      const filled = !isBlankPrint && idx < item.value;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => updateItem(item.id, { value: idx + 1 === item.value ? idx : idx + 1 })}
                          className={`w-3.5 h-3.5 rounded-full border transition-colors ${
                            filled
                              ? 'bg-amber-600 border-amber-600'
                              : isDarkPaper
                                ? 'border-stone-500 hover:border-amber-500'
                                : 'border-stone-400 hover:border-amber-700'
                          }`}
                          title={`${idx + 1} pontos`}
                        />
                      );
                    })}
                  </div>
                )}

                {mode === 'value' && (
                  <input
                    type="text"
                    value={isBlankPrint ? '' : String(item.value)}
                    onChange={(e) => updateItem(item.id, { value: Number(e.target.value) || 0 })}
                    className={`w-12 text-center font-mono-tabular text-xs font-bold py-0.5 rounded ${
                      isBlankPrint ? `border ${borderCls} bg-transparent` : inputBg
                    } focus:outline-none`}
                  />
                )}

                {!isEditMode && mode !== 'value' && (
                  <button
                    type="button"
                    onClick={() => handleRollAttr(item)}
                    className={`shrink-0 p-0.5 rounded hover:bg-amber-600/15 ${mutedCls} hover:text-amber-700 transition-colors no-print`}
                    title={`Rolar ${item.name}`}
                  >
                    <Dices className="w-3.5 h-3.5" />
                  </button>
                )}

                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-0.5 text-stone-400 hover:text-red-600 transition-colors no-print"
                    title="Remover atributo"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {isEditMode && (
          <button
            type="button"
            onClick={addItem}
            className={`w-full flex items-center justify-center gap-1 py-1 text-[10.5px] font-medium rounded border border-dashed ${borderCls} ${mutedCls} hover:opacity-100 opacity-75 transition-opacity no-print`}
          >
            <Plus className="w-3 h-3" />
            Adicionar atributo
          </button>
        )}
      </div>
    </div>
  );
};
