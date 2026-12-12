import React from 'react';
import { PageFrameStyle } from '../../types/sheet';
import { buildPageFrameSvgInner } from '../../utils/ornamentsSvg';

interface PageFrameOverlayProps {
  frame: PageFrameStyle;
  width: number;
  height: number;
  borderColor: string;
  accentColor: string;
}

export const PageFrameOverlay: React.FC<PageFrameOverlayProps> = ({
  frame,
  width,
  height,
  borderColor,
  accentColor,
}) => {
  if (!frame || frame === 'none') return null;
  const inner = buildPageFrameSvgInner(frame, width, height, borderColor, accentColor);
  if (!inner) return null;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
};
