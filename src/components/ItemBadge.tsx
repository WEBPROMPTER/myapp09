import React, { useEffect, useRef } from 'react';
import {
  drawPakistaniItem,
  PakistaniItem,
} from '../game/pakistaniRenderer';
import { GRAPHICS_PROFILES, GraphicsQualityId } from '../managers/graphicsManager';

interface ItemBadgeProps {
  item: PakistaniItem;
  size?: number;
  quality?: GraphicsQualityId;
}

export const ItemBadge: React.FC<ItemBadgeProps> = ({
  item,
  size = 44,
  quality = 'high',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);
    drawPakistaniItem(
      ctx,
      item,
      size / 2,
      size / 2,
      size * 0.39,
      GRAPHICS_PROFILES[quality],
      0.8
    );
  }, [item, size, quality]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className="shrink-0"
    />
  );
};
