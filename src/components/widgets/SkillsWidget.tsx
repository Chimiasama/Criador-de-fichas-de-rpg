import React from 'react';
import { Check, Dices, Plus, Trash2 } from 'lucide-react';
import { SWADE_SKILL_CATALOG } from '../../data/presets/swade';
import { SkillItem, SkillMode } from '../../types/sheet';
import { DiceRollResult, rollD20, rollPercentile, rollSwadeTrait } from '../../utils/dice';
import { uid } from '../../utils/storage';

const SWADE_SKILL_DICE = ['d4-2', 'd4', 'd6', 'd8', 'd10', 'd12', 'd12+1', 'd12+2'];

interface SkillsWidgetProps {
  mode: SkillMode;
  items: SkillItem[];
  showAttr: boolean;
  showTrained: boolean;
  columns?: 1 | 2;
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  swadePenalty?: number;
  onChange: (items: SkillItem[]) => void;
  onRoll?: (result: DiceRollResult) => void;
}

export const SkillsWidget: React.FC<SkillsWidgetProps> = ({
  mode,
  items,
  showAttr,
  showTrained,
  columns = 1,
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

  const updateItem = (id: string, patch: Partial<SkillItem>) => {
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    onChange(items.filter((it) => it.id !== id));
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        id: uid('sk'),
        name: 'Nova Perícia',
        attr: 'AGI',
        die: 'd4',
        ranks: 0,
        misc: 0,
        base: 25,
        trained: false,
      },
    ]);
  };

  const addFromSwadeCatalog = (skillName: string) => {
    if (!skillName) return;
    const found = SWADE_SKILL_CATALOG.find((s) => s.name === skillName);
    if (!found) return;
    onChange([
      ...items,
      {
        id: uid('sk'),
        name: found.name,
        attr: found.attr,
        die: 'd4',
        trained: Boolean(found.core),
      },
    ]);
  };

  const handleRollSkill = (item: SkillItem) => {
    if (!onRoll) return;
    if (mode === 'die') {
      onRoll(rollSwadeTrait(item.name, item.die || 'd4-2', true, swadePenalty));
    } else if (mode === 'ranks') {
      onRoll(rollD20(item.name, (item.ranks || 0) + (item.misc || 0)));
    } else if (mode === 'percent') {
      onRoll(rollPercentile(item.name, item.base || 0));
    } else if (mode === 'ladder') {
      onRoll(rollD20(`${item.name} (+${item.ranks || 0})`, item.ranks || 0));
    }
  };

  const availableSwadeCatalog = SWADE_SKILL_CATALOG.filter(
    (cat) => !items.some((it) => it.name.toLowerCase() === cat.name.toLowerCase())
  );

  return (
    <div className="space-y-1">
      <div className={columns === 2 ? 'grid grid-cols-2 gap-x-3 gap-y-0.5' : 'space-y-0.5'}>
        {items.map((item) => {
          const totalRanks = (item.ranks || 0) + (item.misc || 0);
          return (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-1 py-0.5 px-0.5 border-b ${borderCls} text-xs`}
            >
              <div className="min-w-0 flex-1 flex items-center gap-1">
                {showTrained && (
                  <button
                    type="button"
                    onClick={() => updateItem(item.id, { trained: !item.trained })}
                    className={`w-3 h-3 rounded-xs border flex items-center justify-center shrink-0 transition-colors ${
                      !isBlankPrint && item.trained
                        ? 'bg-amber-700 border-amber-700 text-white'
                        : borderCls
                    }`}
                    title={item.trained ? 'Básica / Treinada' : 'Não treinada'}
                  >
                    {!isBlankPrint && item.trained && <Check className="w-2 h-2" />}
                  </button>
                )}

                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateItem(item.id, { name: e.target.value })}
                  className="min-w-0 flex-1 bg-transparent text-[11px] font-medium leading-tight focus:outline-none truncate"
                />

                {showAttr && (
                  <input
                    type="text"
                    value={item.attr}
                    onChange={(e) => updateItem(item.id, { attr: e.target.value.toUpperCase().slice(0, 4) })}
                    className={`w-7 text-center bg-transparent text-[9.5px] font-mono-tabular ${mutedCls} focus:outline-none shrink-0`}
                  />
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {mode === 'die' && (
                  isBlankPrint ? (
                    <span className={`w-10 h-4 rounded border ${borderCls} inline-block`} />
                  ) : (
                    <select
                      value={item.die || 'd4-2'}
                      onChange={(e) => updateItem(item.id, { die: e.target.value })}
                      className={`font-mono-tabular text-[10.5px] font-semibold px-1 py-0 rounded border ${borderCls} ${inputBg} focus:outline-none cursor-pointer`}
                    >
                      {SWADE_SKILL_DICE.map((d) => (
                        <option key={d} value={d} className="text-stone-900 bg-white">
                          {d}
                        </option>
                      ))}
                    </select>
                  )
                )}

                {mode === 'ranks' && (
                  <div className="flex items-center gap-0.5 font-mono-tabular text-[10.5px]">
                    <input
                      type="text"
                      value={isBlankPrint ? '' : String(item.ranks ?? 0)}
                      onChange={(e) => updateItem(item.id, { ranks: Number(e.target.value) || 0 })}
                      className={`w-8 text-center py-0 rounded ${
                        isBlankPrint ? `border ${borderCls} bg-transparent` : inputBg
                      } focus:outline-none`}
                      title="Graduações / Proficiência"
                    />
                    <span className={`w-6 text-right font-bold ${!isBlankPrint && totalRanks < 0 ? 'text-red-500' : ''}`}>
                      {isBlankPrint ? '___' : totalRanks >= 0 ? `+${totalRanks}` : totalRanks}
                    </span>
                  </div>
                )}

                {mode === 'percent' && (
                  <div className="flex items-center gap-0.5 font-mono-tabular text-[10.5px]">
                    <input
                      type="text"
                      value={isBlankPrint ? '' : String(item.base ?? 0)}
                      onChange={(e) => updateItem(item.id, { base: Number(e.target.value) || 0 })}
                      className={`w-9 text-center font-semibold py-0 rounded ${
                        isBlankPrint ? `border ${borderCls} bg-transparent` : inputBg
                      } focus:outline-none`}
                    />
                    <span className={mutedCls}>%</span>
                    <span className={mutedCls} title="Metade e quinto">
                      {isBlankPrint ? '__ / __' : `${Math.floor((item.base ?? 0) / 2)} / ${Math.floor((item.base ?? 0) / 5)}`}
                    </span>
                  </div>
                )}

                {mode === 'ladder' && (
                  isBlankPrint ? (
                    <span className={`w-16 h-4 rounded border ${borderCls} inline-block`} />
                  ) : (
                    <select
                      value={item.ranks ?? 1}
                      onChange={(e) => updateItem(item.id, { ranks: Number(e.target.value) })}
                      className={`font-mono-tabular text-[10.5px] font-semibold px-1 py-0 rounded border ${borderCls} ${inputBg} focus:outline-none`}
                    >
                      {[
                        { v: 5, l: '+5 Soberbo' },
                        { v: 4, l: '+4 Ótimo' },
                        { v: 3, l: '+3 Bom' },
                        { v: 2, l: '+2 Razoável' },
                        { v: 1, l: '+1 Regular' },
                        { v: 0, l: '+0 Medíocre' },
                      ].map((opt) => (
                        <option key={opt.v} value={opt.v} className="text-stone-900 bg-white">
                          {opt.l}
                        </option>
                      ))}
                    </select>
                  )
                )}

                {!isEditMode && (
                  <button
                    type="button"
                    onClick={() => handleRollSkill(item)}
                    className={`p-0.5 rounded hover:bg-amber-600/15 ${mutedCls} hover:text-amber-700 transition-colors no-print`}
                    title={`Rolar ${item.name}`}
                  >
                    <Dices className="w-3 h-3" />
                  </button>
                )}

                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-0.5 text-stone-400 hover:text-red-600 no-print"
                    title="Remover perícia"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isEditMode && (
        <div className="flex items-center gap-1.5 pt-1 no-print">
          <button
            type="button"
            onClick={addItem}
            className={`flex-1 flex items-center justify-center gap-1 py-1 text-[10.5px] font-medium rounded border border-dashed ${borderCls} ${mutedCls} hover:opacity-100 opacity-80 transition-opacity`}
          >
            <Plus className="w-3 h-3" />
            Nova perícia
          </button>

          {mode === 'die' && availableSwadeCatalog.length > 0 && (
            <select
              value=""
              onChange={(e) => addFromSwadeCatalog(e.target.value)}
              className={`max-w-[116px] py-1 px-1 text-[10px] font-medium rounded border border-dashed ${borderCls} ${inputBg} cursor-pointer focus:outline-none`}
              title="Inserir perícia oficial do catálogo SWADE"
            >
              <option value="" className="text-stone-900 bg-white">
                + Lista SWADE
              </option>
              {availableSwadeCatalog.map((cat) => (
                <option key={cat.name} value={cat.name} className="text-stone-900 bg-white">
                  {cat.name} ({cat.attr})
                </option>
              ))}
            </select>
          )}
        </div>
      )}
    </div>
  );
};
