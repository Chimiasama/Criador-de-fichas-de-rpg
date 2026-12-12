import React, { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  BookOpen,
  Compass,
  Crosshair,
  Crown,
  Eraser,
  Eye,
  Feather,
  Flame,
  Heart,
  ImagePlus,
  Key,
  Moon,
  Pen,
  Shield,
  Skull,
  Sparkles,
  Star,
  Sun,
  Sword,
  Trash2,
  Zap,
} from 'lucide-react';

type IconCompType = React.ComponentType<{ className?: string; style?: React.CSSProperties }>;

// Custom RPG Vector Dice & Emblems
const makeDiceSvg = (label: string, polygonPoints: string): IconCompType =>
  ({ className, style }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} style={style}>
      <polygon points={polygonPoints} strokeLinejoin="round" />
      <text
        x="12"
        y="14.5"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontSize={label.length > 2 ? '6.2' : '7'}
        fontWeight="700"
        fontFamily="monospace"
      >
        {label}
      </text>
    </svg>
  );

const D4Icon = makeDiceSvg('d4', '12,3 21,19 3,19');
const D6Icon = makeDiceSvg('d6', '4,4 20,4 20,20 4,20');
const D8Icon = makeDiceSvg('d8', '12,2 21,12 12,22 3,12');
const D10Icon = makeDiceSvg('d10', '12,2 21,10 17,20 7,20 3,10');
const D12Icon = makeDiceSvg('d12', '12,2 20,7 22,15 16,21 8,21 2,15 4,7');
const D20Icon = makeDiceSvg('d20', '12,2 20.5,7 20.5,17 12,22 3.5,17 3.5,7');

const CrossedSwordsIcon: IconCompType = ({ className, style }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>
    <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
    <path d="M13 19l6-6" />
    <path d="M16 16l4 4" />
    <path d="M9.5 17.5L21 6V3h-3L6.5 14.5" />
    <path d="M11 19l-6-6" />
    <path d="M8 16l-4 4" />
  </svg>
);

const HeraldicShieldIcon: IconCompType = ({ className, style }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className} style={style}>
    <path d="M4 4h16v6c0 5.5-3.4 9.6-8 11-4.6-1.4-8-5.5-8-11V4z" />
    <path d="M12 4v17M4 10h16" strokeWidth="1.2" opacity="0.6" />
  </svg>
);

const DropletBloodIcon: IconCompType = ({ className, style }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className} style={style}>
    <path d="M12 2.5C12 2.5 5.5 10.2 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.5 12 2.5z" />
  </svg>
);

const BulletIcon: IconCompType = ({ className, style }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className} style={style}>
    <path d="M9 20h6v-3H9v3zM9 17V9c0-2.8 1.5-5.5 3-7 1.5 1.5 3 4.2 3 7v8" />
  </svg>
);

export const RPG_ICON_MAP: Record<string, IconCompType> = {
  Compass,
  Shield,
  HeraldicShield: HeraldicShieldIcon,
  Sword,
  CrossedSwords: CrossedSwordsIcon,
  D4: D4Icon,
  D6: D6Icon,
  D8: D8Icon,
  D10: D10Icon,
  D12: D12Icon,
  D20: D20Icon,
  Flame,
  Skull,
  Crown,
  BookOpen,
  Eye,
  Sparkles,
  Crosshair,
  Bullet: BulletIcon,
  Droplet: DropletBloodIcon,
  Zap,
  Heart,
  Feather,
  Key,
  Anchor,
  Moon,
  Sun,
  Star,
};

interface ImageWidgetProps {
  dataUrl: string;
  fit: 'cover' | 'contain';
  caption: string;
  zoom?: number;
  posX?: number;
  posY?: number;
  isEditMode: boolean;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  onChange: (patch: {
    dataUrl?: string;
    fit?: 'cover' | 'contain';
    caption?: string;
    zoom?: number;
    posX?: number;
    posY?: number;
  }) => void;
}

export const ImageWidget: React.FC<ImageWidgetProps> = ({
  dataUrl,
  fit,
  caption,
  zoom = 1,
  posX = 50,
  posY = 50,
  isEditMode,
  isDarkPaper,
  isBlankPrint = false,
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [reframeMode, setReframeMode] = useState(false);
  const [livePos, setLivePos] = useState<{ x: number; y: number } | null>(null);
  const livePosRef = useRef<{ x: number; y: number } | null>(null);
  const panRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    width: number;
    height: number;
  } | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isEditMode) setReframeMode(false);
  }, [isEditMode]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ dataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePanStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!reframeMode || !isEditMode) return;
    e.stopPropagation();
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const rect = e.currentTarget.getBoundingClientRect();
    panRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: posX,
      origY: posY,
      width: Math.max(40, rect.width),
      height: Math.max(40, rect.height),
    };
    livePosRef.current = { x: posX, y: posY };
    setLivePos({ x: posX, y: posY });
  };

  const handlePanMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = panRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    e.stopPropagation();
    const dxPct = ((e.clientX - st.startClientX) / st.width) * 100;
    const dyPct = ((e.clientY - st.startClientY) / st.height) * 100;
    const nextX = Math.max(0, Math.min(100, st.origX - dxPct));
    const nextY = Math.max(0, Math.min(100, st.origY - dyPct));
    livePosRef.current = { x: nextX, y: nextY };
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (livePosRef.current) setLivePos({ ...livePosRef.current });
      });
    }
  };

  const handlePanEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = panRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    e.stopPropagation();
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const finalPos = livePosRef.current;
    panRef.current = null;
    livePosRef.current = null;
    setLivePos(null);
    if (finalPos) {
      onChange({
        posX: Math.round(finalPos.x),
        posY: Math.round(finalPos.y),
      });
    }
  };

  if (isBlankPrint) {
    return <div className="w-full h-full min-h-[90px]" />;
  }

  const activeX = livePos ? livePos.x : posX;
  const activeY = livePos ? livePos.y : posY;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 min-h-[100px]">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />

      {dataUrl ? (
        <div
          onPointerDown={handlePanStart}
          onPointerMove={handlePanMove}
          onPointerUp={handlePanEnd}
          onPointerCancel={handlePanEnd}
          className={`relative group w-full h-full flex-1 flex items-center justify-center overflow-hidden rounded ${
            reframeMode ? 'touch-none select-none cursor-move ring-2 ring-[#B43E2B]' : ''
          }`}
        >
          <img
            src={dataUrl}
            alt={caption || 'Imagem da ficha'}
            referrerPolicy="no-referrer"
            draggable={false}
            style={{
              objectPosition: `${activeX}% ${activeY}%`,
              transform: zoom !== 1 ? `scale(${zoom})` : undefined,
              transformOrigin: `${activeX}% ${activeY}%`,
            }}
            className={`w-full h-full max-h-full select-none pointer-events-none ${
              livePos ? '' : 'transition-transform duration-75'
            } ${fit === 'cover' ? 'object-cover' : 'object-contain'}`}
          />
          {reframeMode && (
            <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#B43E2B] text-white text-[9px] font-semibold shadow pointer-events-none no-print">
              Deslize o dedo para reenquadrar
            </div>
          )}
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className={`absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/70 via-black/40 to-transparent transition-opacity flex flex-wrap items-center justify-center gap-1 no-print ${
              reframeMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-2 py-1 text-[10px] font-medium bg-white text-stone-900 rounded shadow"
            >
              Trocar
            </button>
            {isEditMode && (
              <>
                <button
                  type="button"
                  onClick={() => onChange({ fit: fit === 'cover' ? 'contain' : 'cover' })}
                  className="px-2 py-1 text-[10px] font-medium bg-white text-stone-900 rounded shadow"
                >
                  {fit === 'cover' ? 'Ajustar' : 'Preencher'}
                </button>
                <button
                  type="button"
                  onClick={() => setReframeMode((v) => !v)}
                  className={`px-2 py-1 text-[10px] font-semibold rounded shadow ${
                    reframeMode ? 'bg-[#B43E2B] text-white' : 'bg-white text-stone-900'
                  }`}
                >
                  {reframeMode ? 'Concluir' : 'Reenquadrar'}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onChange({ dataUrl: '' })}
              className="p-1 bg-red-600 text-white rounded shadow"
              title="Remover imagem"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`w-full flex-1 min-h-[92px] flex flex-col items-center justify-center gap-1.5 rounded border border-dashed transition-colors no-print ${
            isDarkPaper
              ? 'border-white/25 text-stone-300 hover:bg-white/5'
              : 'border-stone-400 text-stone-600 hover:bg-black/[0.03]'
          }`}
        >
          <ImagePlus className="w-5 h-5 opacity-75" />
          <span className="text-[11px] font-medium text-center px-2">
            {caption || 'Carregar Imagem'}
          </span>
        </button>
      )}
    </div>
  );
};

interface DrawingWidgetProps {
  dataUrl: string;
  height: number;
  isDarkPaper: boolean;
  isBlankPrint?: boolean;
  onChange: (patch: { dataUrl?: string; height?: number }) => void;
}

export const DrawingWidget: React.FC<DrawingWidgetProps> = ({
  dataUrl,
  height,
  isDarkPaper,
  isBlankPrint = false,
  onChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [penColor, setPenColor] = useState(isDarkPaper ? '#F5F5F4' : '#1C1917');
  const [lineWidth, setLineWidth] = useState(2.5);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (dataUrl && !isBlankPrint) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = dataUrl;
    }
  }, [dataUrl, isBlankPrint]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = tool === 'eraser' ? lineWidth * 4 : lineWidth;
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = penColor;
    setDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    e.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    e.stopPropagation();
    setDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChange({ dataUrl: canvas.toDataURL('image/png') });
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    onChange({ dataUrl: '' });
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-1 px-1 no-print">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTool('pen')}
            className={`p-1 rounded ${tool === 'pen' ? 'bg-[#B43E2B] text-white' : 'opacity-65 hover:opacity-100'}`}
            title="Caneta"
          >
            <Pen className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setTool('eraser')}
            className={`p-1 rounded ${tool === 'eraser' ? 'bg-[#B43E2B] text-white' : 'opacity-65 hover:opacity-100'}`}
            title="Borracha"
          >
            <Eraser className="w-3 h-3" />
          </button>
          {['#1C1917', '#B43E2B', '#1E3A5F', '#D97706', '#F5F5F4'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setTool('pen');
                setPenColor(c);
              }}
              className={`w-3.5 h-3.5 rounded-full border ${
                penColor === c && tool === 'pen' ? 'ring-2 ring-[#B43E2B] ring-offset-1' : 'border-stone-400'
              }`}
              style={{ backgroundColor: c }}
              title="Cor do traço"
            />
          ))}
        </div>

        <div className="flex items-center gap-1">
          <select
            value={lineWidth}
            onChange={(e) => setLineWidth(Number(e.target.value))}
            className="text-[10px] bg-transparent border border-stone-400/40 rounded px-1 py-0.5"
            title="Espessura"
          >
            <option value={1.5} className="text-stone-900">Fino</option>
            <option value={2.5} className="text-stone-900">Médio</option>
            <option value={5} className="text-stone-900">Grosso</option>
          </select>
          <button
            type="button"
            onClick={handleClear}
            className="p-1 text-stone-400 hover:text-red-600"
            title="Limpar desenho"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={420}
        height={Math.max(100, height * 2)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ height: `${height}px` }}
        className={`w-full rounded border touch-none cursor-crosshair ${
          isDarkPaper ? 'border-white/15 bg-black/20' : 'border-stone-900/15 bg-white/50'
        }`}
      />
    </div>
  );
};

interface IconWidgetProps {
  iconName: string;
  color: string;
  size: number;
  label: string;
  isEditMode: boolean;
  onChange: (patch: { iconName?: string; color?: string; size?: number; label?: string }) => void;
}

export const IconWidget: React.FC<IconWidgetProps> = ({
  iconName,
  color,
  size,
  label,
  isEditMode,
  onChange,
}) => {
  const IconComp = RPG_ICON_MAP[iconName] || Compass;

  return (
    <div className="flex flex-col items-center justify-center gap-2 py-1">
      <div className="flex items-center justify-center">
        <IconComp style={{ color, width: size, height: size }} />
      </div>
      <input
        type="text"
        value={label}
        onChange={(e) => onChange({ label: e.target.value })}
        placeholder="Legenda do símbolo"
        className="w-full text-center bg-transparent text-xs font-semibold focus:outline-none"
      />
      {isEditMode && (
        <div className="flex flex-wrap items-center justify-center gap-1 pt-1 no-print max-w-[200px]">
          {Object.keys(RPG_ICON_MAP).map((name) => {
            const C = RPG_ICON_MAP[name];
            return (
              <button
                key={name}
                type="button"
                onClick={() => onChange({ iconName: name })}
                className={`p-1 rounded border ${
                  iconName === name ? 'border-[#B43E2B] bg-[#B43E2B]/10' : 'border-transparent hover:border-stone-300'
                }`}
                title={name}
              >
                <C className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
