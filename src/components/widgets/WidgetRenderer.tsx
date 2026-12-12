import type { BlockAppearance } from '../../types/sheet';
import React from 'react';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { SheetWidget, WidgetData } from '../../types/sheet';
import { DiceRollResult } from '../../utils/dice';
import { AttributesWidget } from './AttributesWidget';
import { SkillsWidget } from './SkillsWidget';
import { ClockWidget, TrackerWidget } from './TrackerAndClockWidgets';
import { DrawingWidget, IconWidget, ImageWidget } from './MediaWidgets';
import {
  AdvancesWidget,
  AmmoWidget,
  DerivedWidget,
  DividerWidget,
  HeaderWidget,
  PowersWidget,
  RichTextWidget,
  TableWidget,
  TraitsWidget,
} from './StructuredWidgets';

interface WidgetRendererProps {
  widget: SheetWidget;
  appearance: BlockAppearance;
  attributes?: ReadonlyMap<string, number>;
  index: number;
  totalCount: number;
  imageFrameHeight?: number;
  isEditMode: boolean;
  isSelected: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  swadePenalty?: number;
  onSelect: () => void;
  onUpdateData: (nextData: WidgetData) => void;
  onUpdateWidget: (patch: Partial<SheetWidget>) => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
  onRoll?: (res: DiceRollResult) => void;
}

export const WidgetRenderer: React.FC<WidgetRendererProps> = ({
  widget,
  appearance,
  attributes,
  index,
  totalCount,
  imageFrameHeight = 120,
  isEditMode,
  isSelected,
  isDarkPaper,
  isBlankPrint = false,
  swadePenalty = 0,
  onSelect,
  onUpdateData,
  onMove,
  onDelete,
  onRoll,
}) => {
  const { data } = widget;

  return (
    <div
      onClick={(e) => {
        if (isEditMode) {
          e.stopPropagation();
          onSelect();
        }
      }}
      className={`group/widget relative rounded transition-shadow ${
        isEditMode && isSelected
          ? 'ring-2 ring-[#B43E2B] ring-offset-1 p-1 -m-1'
          : isEditMode
            ? 'hover:ring-1 hover:ring-stone-400/60 p-1 -m-1'
            : ''
      }`}
    >
      {isEditMode && (
        <div
          className={`absolute -top-2.5 right-1 z-20 items-center gap-0.5 px-1 py-0.5 rounded bg-stone-900 text-white text-[10px] shadow-sm no-print ${
            isSelected ? 'flex' : 'hidden group-hover/widget:flex'
          }`}
        >
          <button
            type="button"
            disabled={index === 0}
            onClick={(e) => {
              e.stopPropagation();
              onMove(-1);
            }}
            className="p-0.5 rounded hover:bg-white/15 disabled:opacity-30"
            title="Mover para cima"
          >
            <ArrowUp className="w-2.5 h-2.5" />
          </button>
          <button
            type="button"
            disabled={index === totalCount - 1}
            onClick={(e) => {
              e.stopPropagation();
              onMove(1);
            }}
            className="p-0.5 rounded hover:bg-white/15 disabled:opacity-30"
            title="Mover para baixo"
          >
            <ArrowDown className="w-2.5 h-2.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-0.5 rounded text-red-300 hover:bg-red-500/30"
            title="Remover bloco"
          >
            <Trash2 className="w-2.5 h-2.5" />
          </button>
        </div>
      )}

      {!isEditMode && widget.showTitle && widget.title && (
        <div className="text-[10.5px] font-bold uppercase tracking-wider opacity-75 mb-1">
          {widget.title}
        </div>
      )}

      {data.type === 'header' && (
        <HeaderWidget
          fields={data.fields}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(fields) => onUpdateData({ ...data, fields })}
        />
      )}

      {data.type === 'attributes' && (
        <AttributesWidget
          appearance={appearance}
          mode={data.mode}
          layout={data.layout}
          columns={data.columns}
          items={data.items}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          swadePenalty={swadePenalty}
          onChange={(items) => onUpdateData({ ...data, items })}
          onRoll={onRoll}
        />
      )}

      {data.type === 'skills' && (
        <SkillsWidget
          mode={data.mode}
          items={data.items}
          showAttr={data.showAttr}
          showTrained={data.showTrained}
          columns={data.columns}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          swadePenalty={swadePenalty}
          onChange={(items) => onUpdateData({ ...data, items })}
          onRoll={onRoll}
        />
      )}

      {data.type === 'derived' && (
        <DerivedWidget
          attributes={attributes}
          columns={data.columns}
          items={data.items}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(items) => onUpdateData({ ...data, items })}
        />
      )}

      {data.type === 'tracker' && (
        <TrackerWidget
          rows={data.rows}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(rows) => onUpdateData({ ...data, rows })}
        />
      )}

      {data.type === 'clock' && (
        <ClockWidget
          segments={data.segments}
          filled={data.filled}
          caption={data.caption}
          color={data.color}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(patch) => onUpdateData({ ...data, ...patch })}
        />
      )}

      {data.type === 'traits' && (
        <TraitsWidget
          items={data.items}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(items) => onUpdateData({ ...data, items })}
        />
      )}

      {data.type === 'powers' && (
        <PowersWidget
          items={data.items}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(items) => onUpdateData({ ...data, items })}
        />
      )}

      {data.type === 'ammo' && (
        <AmmoWidget
          items={data.items}
          maxLoad={data.maxLoad}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(patch) => onUpdateData({ ...data, ...patch })}
        />
      )}

      {data.type === 'advances' && (
        <AdvancesWidget
          items={data.items}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(items) => onUpdateData({ ...data, items })}
        />
      )}

      {data.type === 'divider' && (
        <DividerWidget
          label={data.label}
          style={data.style}
          isDarkPaper={isDarkPaper}
          onChange={(patch) => onUpdateData({ ...data, ...patch })}
        />
      )}

      {data.type === 'table' && (
        <TableWidget
          appearance={appearance}
          keepFirstColumn={data.keepFirstColumn}
          columns={data.columns}
          rows={data.rows}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(patch) => onUpdateData({ ...data, ...patch })}
        />
      )}

      {data.type === 'richtext' && (
        <RichTextWidget
          content={data.content}
          align={data.align}
          size={data.size}
          lineStyle={data.lineStyle}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(patch) => onUpdateData({ ...data, ...patch })}
        />
      )}

      {data.type === 'image' && (
        <ImageWidget
          frameHeight={imageFrameHeight}
          dataUrl={data.dataUrl}
          fit={data.fit}
          caption={data.caption}
          rotation={data.rotation}
          flipX={data.flipX}
          flipY={data.flipY}
          zoom={data.zoom}
          posX={data.posX}
          posY={data.posY}
          isEditMode={isEditMode}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(patch) => onUpdateData({ ...data, ...patch })}
        />
      )}

      {data.type === 'drawing' && (
        <DrawingWidget
          dataUrl={data.dataUrl}
          height={data.height}
          isDarkPaper={isDarkPaper}
          isBlankPrint={isBlankPrint}
          onChange={(patch) => onUpdateData({ ...data, ...patch })}
        />
      )}

      {data.type === 'icon' && (
        <IconWidget
          iconName={data.iconName}
          color={data.color}
          size={data.size}
          label={data.label}
          onChange={(patch) => onUpdateData({ ...data, ...patch })}
        />
      )}
    </div>
  );
};
