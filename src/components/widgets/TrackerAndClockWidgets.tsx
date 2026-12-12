import React from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { TrackerRow } from '../../types/sheet';
import { uid } from '../../utils/storage';

interface TrackerWidgetProps {
  rows: TrackerRow[];
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  onChange: (rows: TrackerRow[]) => void;
}

export const TrackerWidget: React.FC<TrackerWidgetProps> = ({
  rows,
  isEditMode,
  isDarkPaper,
  isBlankPrint = false,
  onChange,
}) => {
  const borderCls = isDarkPaper ? 'border-white/20' : 'border-stone-900/20';
  const mutedCls = isDarkPaper ? 'text-stone-400' : 'text-stone-500';

  const updateRow = (id: string, patch: Partial<TrackerRow>) => {
    onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    onChange([
      ...rows,
      { id: uid('tr'), label: 'Novo Marcador', max: 5, current: 0, markerShape: 'circle' },
    ]);
  };

  return (
    <div className="space-y-1.5">
      {rows.map((row) => (
        <div key={row.id} className="space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              value={row.label}
              onChange={(e) => updateRow(row.id, { label: e.target.value })}
              className="bg-transparent text-[11.5px] font-semibold focus:outline-none min-w-0 flex-1"
            />
            <div className="flex items-center gap-1 shrink-0">
              <span className={`font-mono-tabular text-[10.5px] ${mutedCls}`}>
                {isBlankPrint ? `__/${row.max}` : `${row.current}/${row.max}`}
              </span>
              {isEditMode && (
                <>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={row.max}
                    onChange={(e) =>
                      updateRow(row.id, { max: Math.max(1, Math.min(15, Number(e.target.value) || 1)) })
                    }
                    className={`w-9 text-center text-[10px] font-mono-tabular border ${borderCls} rounded bg-transparent no-print`}
                    title="Máximo"
                  />
                  <button
                    type="button"
                    onClick={() => onChange(rows.filter((r) => r.id !== row.id))}
                    className="text-stone-400 hover:text-red-600 no-print"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {Array.from({ length: row.max }).map((_, idx) => {
              const active = !isBlankPrint && idx < row.current;
              const stepText = row.stepLabels?.[idx];
              const shapeCls =
                row.markerShape === 'circle'
                  ? 'rounded-full'
                  : row.markerShape === 'diamond'
                    ? 'rounded-xs rotate-45'
                    : 'rounded-sm';
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => updateRow(row.id, { current: idx + 1 === row.current ? idx : idx + 1 })}
                  className={`min-w-5 h-4 px-1 flex items-center justify-center border text-[9.5px] font-mono-tabular font-semibold transition-colors ${shapeCls} ${
                    active
                      ? 'bg-[#B43E2B] border-[#B43E2B] text-white'
                      : `${borderCls} hover:border-[#B43E2B]`
                  }`}
                >
                  <span className={row.markerShape === 'diamond' ? '-rotate-45' : ''}>
                    {stepText || idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {isEditMode && (
        <button
          type="button"
          onClick={addRow}
          className={`w-full flex items-center justify-center gap-1 py-1 text-[11px] rounded border border-dashed ${borderCls} ${mutedCls} no-print`}
        >
          <Plus className="w-3 h-3" />
          Adicionar trilha
        </button>
      )}
    </div>
  );
};

interface ClockWidgetProps {
  segments: number;
  filled: number;
  caption: string;
  color: string;
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  onChange: (patch: { segments?: number; filled?: number; caption?: string; color?: string }) => void;
}

export const ClockWidget: React.FC<ClockWidgetProps> = ({
  segments,
  filled,
  caption,
  color,
  isEditMode,
  isDarkPaper,
  isBlankPrint = false,
  onChange,
}) => {
  const safeSeg = Math.max(2, Math.min(12, segments || 6));
  const safeFilled = isBlankPrint ? 0 : Math.max(0, Math.min(safeSeg, filled || 0));
  const cx = 50;
  const cy = 50;
  const r = 44;

  const describeWedge = (index: number) => {
    const startAngle = (index * 2 * Math.PI) / safeSeg - Math.PI / 2;
    const endAngle = ((index + 1) * 2 * Math.PI) / safeSeg - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="flex flex-col items-center justify-center gap-1.5">
      <div className="relative">
        <svg viewBox="0 0 100 100" className="w-24 h-24 select-none">
          {Array.from({ length: safeSeg }).map((_, idx) => {
            const isFilled = idx < safeFilled;
            return (
              <path
                key={idx}
                d={describeWedge(idx)}
                fill={isFilled ? color : isDarkPaper ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}
                stroke={isDarkPaper ? '#94a3b8' : '#292524'}
                strokeWidth="1.5"
                className="cursor-pointer transition-opacity hover:opacity-85"
                onClick={() =>
                  onChange({ filled: idx + 1 === safeFilled ? idx : idx + 1 })
                }
              />
            );
          })}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={isDarkPaper ? '#cbd5e1' : '#1c1917'}
            strokeWidth="2"
            pointerEvents="none"
          />
        </svg>

        <button
          type="button"
          onClick={() => onChange({ filled: 0 })}
          className="absolute -bottom-1 -right-1 p-1 rounded-full bg-stone-800/75 text-white hover:bg-stone-900 no-print"
          title="Zerar relógio"
        >
          <RotateCcw className="w-2.5 h-2.5" />
        </button>
      </div>

      <input
        type="text"
        value={caption}
        onChange={(e) => onChange({ caption: e.target.value })}
        className="w-full text-center bg-transparent text-[11px] font-medium focus:outline-none"
        placeholder="Legenda do relógio"
      />

      {isEditMode && (
        <div className="flex items-center gap-1 text-[10px] no-print">
          <span>Fatias:</span>
          {[4, 6, 8, 12].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onChange({ segments: n, filled: Math.min(safeFilled, n) })}
              className={`px-1.5 py-0.5 rounded border ${
                safeSeg === n ? 'bg-[#B43E2B] text-white border-[#B43E2B]' : 'border-stone-300'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
