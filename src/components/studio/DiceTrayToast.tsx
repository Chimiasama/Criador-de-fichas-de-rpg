import React from 'react';
import { Dices, RotateCcw, X } from 'lucide-react';
import { DiceRollResult, rollD20, rollPercentile, rollSwadeTrait } from '../../utils/dice';

interface DiceTrayToastProps {
  lastRoll: DiceRollResult | null;
  isSwadeSheet?: boolean;
  benniesAvailable?: number;
  swadePenalty?: number;
  onRoll: (res: DiceRollResult) => void;
  onSpendBennyReroll?: () => void;
  onClear: () => void;
}

export const DiceTrayToast: React.FC<DiceTrayToastProps> = ({
  lastRoll,
  isSwadeSheet = false,
  benniesAvailable = 0,
  swadePenalty = 0,
  onRoll,
  onSpendBennyReroll,
  onClear,
}) => {
  return (
    <div className="fixed bottom-3 right-3 z-40 flex flex-col items-end gap-2 max-w-[calc(100vw-24px)] no-print">
      {lastRoll && (
        <div className="w-72 max-w-full bg-stone-900 text-stone-100 rounded-xl shadow-xl border border-stone-700 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{lastRoll.label}</div>
              <div className="text-[11px] text-stone-400 font-mono-tabular">{lastRoll.notation}</div>
            </div>
            <button
              type="button"
              onClick={onClear}
              className="text-stone-400 hover:text-white p-0.5 shrink-0"
              aria-label="Fechar resultado"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {lastRoll.isSwade ? (
            <div className="mt-2.5 space-y-2 pt-2 border-t border-stone-800">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 font-mono-tabular">
                  <div>
                    <div className="text-[10px] text-stone-400">Traço</div>
                    <div className="text-lg font-bold text-white">
                      {lastRoll.total}
                      {lastRoll.rolls.length > 1 && (
                        <span className="text-[10px] text-amber-400 ml-1">
                          ({lastRoll.rolls.join('+')})
                        </span>
                      )}
                    </div>
                  </div>
                  {lastRoll.wildTotal !== undefined && (
                    <div>
                      <div className="text-[10px] text-stone-400">Selvagem</div>
                      <div className="text-lg font-bold text-amber-300">
                        {lastRoll.wildTotal}
                        {lastRoll.wildRolls && lastRoll.wildRolls.length > 1 && (
                          <span className="text-[10px] text-amber-400 ml-1">
                            ({lastRoll.wildRolls.join('+')})
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-right text-xs font-bold">
                  {lastRoll.isCriticalFail ? (
                    <span className="text-red-400">Falha Crítica!</span>
                  ) : lastRoll.isRaise ? (
                    <span className="text-emerald-400">Ampliação!</span>
                  ) : lastRoll.isSuccess ? (
                    <span className="text-amber-300">Sucesso (4+)</span>
                  ) : (
                    <span className="text-stone-400">Falha</span>
                  )}
                </div>
              </div>

              {onSpendBennyReroll && lastRoll.dieString && !lastRoll.isCriticalFail && (
                <button
                  type="button"
                  disabled={benniesAvailable <= 0}
                  onClick={onSpendBennyReroll}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/35 disabled:opacity-40 disabled:cursor-not-allowed border border-amber-500/40 text-amber-200 text-[11px] font-semibold transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Gastar Benesse para Rerolar ({benniesAvailable} disp.)
                </button>
              )}
            </div>
          ) : (
            <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-stone-800 font-mono-tabular">
              <span className="text-xs text-stone-400">
                Dados: [{lastRoll.rolls.join(', ')}]
              </span>
              <span className="text-xl font-bold text-amber-300">{lastRoll.total}</span>
            </div>
          )}
        </div>
      )}

      {/* Quick Offline Dice Bar */}
      <div className="flex flex-wrap items-center gap-1 bg-white/95 backdrop-blur border border-stone-300 rounded-lg shadow-md px-2 py-1.5">
        <Dices className="w-3.5 h-3.5 text-[#B43E2B] mr-0.5 shrink-0" />
        {isSwadeSheet && swadePenalty > 0 && (
          <span className="text-[10px] font-mono-tabular font-bold text-red-700 pr-1">
            -{swadePenalty}
          </span>
        )}
        {(['d4', 'd6', 'd8', 'd10', 'd12'] as const).map((die) => (
          <button
            key={die}
            type="button"
            onClick={() =>
              onRoll(
                rollSwadeTrait(
                  `Rolagem SWADE (${die})`,
                  die,
                  true,
                  isSwadeSheet ? swadePenalty : 0
                )
              )
            }
            className="px-1.5 py-0.5 text-[11px] font-mono-tabular font-semibold text-stone-700 hover:bg-stone-100 rounded"
            title={`Rolar ${die} + Dado Selvagem (SWADE)`}
          >
            {die}
          </button>
        ))}
        <span className="text-stone-300">|</span>
        <button
          type="button"
          onClick={() => onRoll(rollD20('Rolagem Rápida d20', 0))}
          className="px-1.5 py-0.5 text-[11px] font-mono-tabular font-semibold text-stone-700 hover:bg-stone-100 rounded"
        >
          d20
        </button>
        <button
          type="button"
          onClick={() => onRoll(rollPercentile('Teste d100', 50))}
          className="px-1.5 py-0.5 text-[11px] font-mono-tabular font-semibold text-stone-700 hover:bg-stone-100 rounded"
        >
          d100
        </button>
      </div>
    </div>
  );
};
