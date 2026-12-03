import React, { useEffect, useRef } from 'react';
import { GRID_SIZE, Match3GameEngine } from '../game/match3Engine';
import { drawPakistaniItem } from '../game/pakistaniRenderer';
import {
  GRAPHICS_PROFILES,
  GraphicsQualityId,
} from '../managers/graphicsManager';
import {
  formatLocalizedNumber,
  LanguageCode,
  TRANSLATIONS,
} from '../managers/languageManager';
import { getResolutionPreset, ResolutionId } from '../managers/resolutionManager';

interface GameCanvasProps {
  engine: Match3GameEngine;
  displaySize: number;
  graphicsQuality: GraphicsQualityId;
  resolutionId: ResolutionId;
  crushEffectEnabled: boolean;
  language: LanguageCode;
  paused: boolean;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  engine,
  displaySize,
  graphicsQuality,
  resolutionId,
  crushEffectEnabled,
  language,
  paused,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerState = useRef<{
    active: boolean;
    pointerId: number;
    startR: number;
    startC: number;
    startX: number;
    startY: number;
    swiped: boolean;
  } | null>(null);

  // Keep latest reactive props in a ref so the 60fps rAF loop never restarts needlessly
  const livePropsRef = useRef({
    displaySize,
    graphicsQuality,
    resolutionId,
    crushEffectEnabled,
    language,
    paused,
  });
  livePropsRef.current = {
    displaySize,
    graphicsQuality,
    resolutionId,
    crushEffectEnabled,
    language,
    paused,
  };

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const renderLoop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const {
        displaySize: sizePx,
        graphicsQuality: qId,
        resolutionId: resId,
        crushEffectEnabled: crushOn,
        language: lang,
        paused: isPaused,
      } = livePropsRef.current;

      const gfx = GRAPHICS_PROFILES[qId];
      const resPreset = getResolutionPreset(resId);

      if (!isPaused) {
        engine.update(dt, gfx, crushOn);
      }

      const canvas = canvasRef.current;
      if (canvas && sizePx > 0) {
        const deviceDpr = window.devicePixelRatio || 1;
        const targetRatio = Math.min(
          gfx.maxPixelRatio,
          Math.max(0.65, deviceDpr * resPreset.internalScaleMultiplier * 0.85)
        );
        const pixelDim = Math.max(240, Math.round(sizePx * targetRatio));

        if (canvas.width !== pixelDim || canvas.height !== pixelDim) {
          canvas.width = pixelDim;
          canvas.height = pixelDim;
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          const scale = pixelDim / sizePx;
          ctx.scale(scale, scale);
          ctx.clearRect(0, 0, sizePx, sizePx);

          const pad = Math.max(6, Math.round(sizePx * 0.018));
          const innerSize = sizePx - pad * 2;
          const cellSize = innerSize / GRID_SIZE;

          // Outer Royal Frame
          ctx.fillStyle = gfx.enableGradients ? '#05191d' : '#072026';
          roundRect(ctx, 2, 2, sizePx - 4, sizePx - 4, 20);
          ctx.fill();

          ctx.lineWidth = gfx.enableFacetsAndBevels ? 3 : 2;
          ctx.strokeStyle = gfx.enableGradients ? '#f59e0b' : '#d97706';
          ctx.stroke();

          // Clip strictly inside the 8x8 Playable Grid
          ctx.save();
          roundRect(ctx, pad, pad, innerSize, innerSize, 14);
          ctx.clip();

          // Checkerboard + Optional Pakistani Jali Inlay
          for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
              const x = pad + c * cellSize;
              const y = pad + r * cellSize;
              const isEven = (r + c) % 2 === 0;
              ctx.fillStyle = isEven ? '#0a2a31' : '#0e353d';
              ctx.fillRect(x, y, cellSize, cellSize);

              if (gfx.enableJaliPattern && isEven) {
                ctx.strokeStyle = 'rgba(245, 158, 11, 0.07)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(x + cellSize * 0.5, y + cellSize * 0.14);
                ctx.lineTo(x + cellSize * 0.86, y + cellSize * 0.5);
                ctx.lineTo(x + cellSize * 0.5, y + cellSize * 0.86);
                ctx.lineTo(x + cellSize * 0.14, y + cellSize * 0.5);
                ctx.closePath();
                ctx.stroke();
              }
            }
          }

          // Selected Cell Golden Highlight Frame
          if (engine.selectedCell) {
            const { r, c } = engine.selectedCell;
            const sx = pad + c * cellSize + 2;
            const sy = pad + r * cellSize + 2;
            ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
            roundRect(ctx, sx, sy, cellSize - 4, cellSize - 4, 10);
            ctx.fill();
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 2.6;
            ctx.stroke();
          }

          // Subtle Hint Highlight after 4.5s idle
          if (engine.hintCells && !engine.selectedCell && engine.phase === 'idle') {
            const alpha = 0.25 + 0.2 * Math.sin(engine.elapsedSec * 5);
            ctx.strokeStyle = `rgba(167, 243, 208, ${alpha.toFixed(2)})`;
            ctx.lineWidth = 2;
            for (const hc of engine.hintCells) {
              roundRect(
                ctx,
                pad + hc.c * cellSize + 4,
                pad + hc.r * cellSize + 4,
                cellSize - 8,
                cellSize - 8,
                10
              );
              ctx.stroke();
            }
          }

          // Draw All 64 Pakistani Treasures
          for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
              const tile = engine.grid[r]?.[c];
              if (!tile || tile.scale <= 0.01) continue;
              const cx = pad + (tile.renderX + 0.5) * cellSize;
              const cy = pad + (tile.renderY + 0.5) * cellSize;
              const isSel =
                engine.selectedCell?.r === r && engine.selectedCell?.c === c;
              const isHint =
                !!engine.hintCells &&
                ((engine.hintCells[0].r === r && engine.hintCells[0].c === c) ||
                  (engine.hintCells[1].r === r && engine.hintCells[1].c === c));

              drawPakistaniItem(
                ctx,
                tile.type,
                cx,
                cy,
                cellSize * 0.39 * tile.scale,
                gfx,
                engine.elapsedSec,
                isSel,
                isHint
              );
            }
          }

          // Draw Crush / Blast Effects (Shockwaves + Particles + Floating Combo Score)
          if (crushOn) {
            for (const ring of engine.shockwaves) {
              const alpha = Math.max(0, ring.life / ring.maxLife);
              ctx.beginPath();
              ctx.arc(
                pad + ring.x * cellSize,
                pad + ring.y * cellSize,
                ring.radius * cellSize,
                0,
                Math.PI * 2
              );
              ctx.strokeStyle = ring.color;
              ctx.globalAlpha = alpha * 0.75;
              ctx.lineWidth = 3;
              ctx.stroke();
              ctx.globalAlpha = 1;
            }

            for (const p of engine.particles) {
              const alpha = Math.max(0, p.life / p.maxLife);
              ctx.globalAlpha = alpha;
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(
                pad + p.x * cellSize,
                pad + p.y * cellSize,
                p.size * cellSize,
                0,
                Math.PI * 2
              );
              ctx.fill();
            }
            ctx.globalAlpha = 1;

            const tr = TRANSLATIONS[lang];
            for (const ft of engine.floatingTexts) {
              const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.3);
              ctx.globalAlpha = alpha;
              const fx = pad + ft.x * cellSize;
              const fy = pad + ft.y * cellSize;
              const praise =
                ft.praiseTier === 4
                  ? tr.praiseLegendary
                  : ft.praiseTier === 3
                    ? tr.praiseAmazing
                    : ft.praiseTier === 2
                      ? tr.praiseExcellent
                      : ft.praiseTier === 1
                        ? tr.praiseGood
                        : '';
              const label = praise
                ? `${praise} +${formatLocalizedNumber(ft.points, lang)}`
                : ft.combo > 1
                  ? `+${formatLocalizedNumber(ft.points, lang)} (${tr.combo} ×${formatLocalizedNumber(ft.combo, lang)})`
                  : `+${formatLocalizedNumber(ft.points, lang)}`;
              ctx.font = `bold ${Math.max(13, Math.round(cellSize * 0.28))}px sans-serif`;
              ctx.textAlign = 'center';
              ctx.strokeStyle = 'rgba(4, 18, 21, 0.9)';
              ctx.lineWidth = 4;
              ctx.strokeText(label, fx, fy);
              ctx.fillStyle = ft.combo > 1 ? '#fde047' : '#ffffff';
              ctx.fillText(label, fx, fy);
            }
            ctx.globalAlpha = 1;
          }

          ctx.restore();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [engine]);

  const clientToGrid = (
    clientX: number,
    clientY: number
  ): { r: number; c: number; localX: number; localY: number; cellSize: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    const pad = Math.max(6, Math.round(rect.width * 0.018));
    const innerSize = rect.width - pad * 2;
    const cellSize = innerSize / GRID_SIZE;
    const c = Math.floor((localX - pad) / cellSize);
    const r = Math.floor((localY - pad) / cellSize);
    if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return null;
    return { r, c, localX, localY, cellSize };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (paused) return;
    const hit = clientToGrid(e.clientX, e.clientY);
    if (!hit) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerState.current = {
      active: true,
      pointerId: e.pointerId,
      startR: hit.r,
      startC: hit.c,
      startX: hit.localX,
      startY: hit.localY,
      swiped: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = pointerState.current;
    if (!st || !st.active || st.swiped || st.pointerId !== e.pointerId || paused) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const currX = e.clientX - rect.left;
    const currY = e.clientY - rect.top;
    const pad = Math.max(6, Math.round(rect.width * 0.018));
    const cellSize = (rect.width - pad * 2) / GRID_SIZE;

    const dx = currX - st.startX;
    const dy = currY - st.startY;
    const threshold = Math.max(12, cellSize * 0.27);

    if (Math.abs(dx) >= threshold || Math.abs(dy) >= threshold) {
      st.swiped = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        engine.handleDirectionalSwipe(st.startR, st.startC, 0, dx > 0 ? 1 : -1);
      } else {
        engine.handleDirectionalSwipe(st.startR, st.startC, dy > 0 ? 1 : -1, 0);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = pointerState.current;
    if (!st || st.pointerId !== e.pointerId) return;
    if (!st.swiped && !paused) {
      engine.handleCellTap(st.startR, st.startC);
    }
    pointerState.current = null;
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pointerState.current = null;
      }}
      style={{
        width: displaySize,
        height: displaySize,
        touchAction: 'none',
      }}
      className="cursor-pointer rounded-[20px] select-none"
    />
  );
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
): void {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
