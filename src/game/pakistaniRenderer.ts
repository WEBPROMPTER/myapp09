import { GraphicsProfile } from '../managers/graphicsManager';

export type PakistaniItem =
  | 'mango'
  | 'moon'
  | 'star'
  | 'gem'
  | 'flower'
  | 'diamond';

export const ALL_PAKISTANI_ITEMS: PakistaniItem[] = [
  'mango',
  'moon',
  'star',
  'gem',
  'flower',
  'diamond',
];

export interface ItemPalette {
  light: string;
  main: string;
  dark: string;
  stroke: string;
  glow: string;
}

export const ITEM_PALETTES: Record<PakistaniItem, ItemPalette> = {
  mango: {
    light: '#FEF08A',
    main: '#FF8C00',
    dark: '#C2410C',
    stroke: '#FFEDD5',
    glow: 'rgba(255, 145, 0, 0.55)',
  },
  moon: {
    light: '#A7F3D0',
    main: '#10B981',
    dark: '#065F46',
    stroke: '#ECFDF5',
    glow: 'rgba(16, 185, 129, 0.55)',
  },
  star: {
    light: '#FEF9C3',
    main: '#FACC15',
    dark: '#A16207',
    stroke: '#FFFBEB',
    glow: 'rgba(250, 204, 21, 0.55)',
  },
  gem: {
    light: '#FECDD3',
    main: '#F43F5E',
    dark: '#9F1239',
    stroke: '#FFE4E6',
    glow: 'rgba(244, 63, 94, 0.55)',
  },
  flower: {
    light: '#F5D0FE',
    main: '#D946EF',
    dark: '#701A75',
    stroke: '#FAE8FF',
    glow: 'rgba(217, 70, 239, 0.55)',
  },
  diamond: {
    light: '#E0F2FE',
    main: '#38BDF8',
    dark: '#0369A1',
    stroke: '#F0F9FF',
    glow: 'rgba(56, 189, 248, 0.58)',
  },
};

/**
 * Draws any of the 6 Pakistani Match-3 items centered at (cx, cy) with radius `r`,
 * scaling visual richness immediately based on the active GraphicsProfile.
 */
export function drawPakistaniItem(
  ctx: CanvasRenderingContext2D,
  item: PakistaniItem,
  cx: number,
  cy: number,
  r: number,
  gfx: GraphicsProfile,
  timeSec = 0,
  isSelected = false,
  isHint = false
): void {
  if (r <= 1) return;
  const pal = ITEM_PALETTES[item];

  ctx.save();
  ctx.translate(cx, cy);

  if (isSelected) {
    const pulse = 1 + Math.sin(timeSec * 8) * 0.06;
    ctx.scale(pulse, pulse);
  } else if (isHint && gfx.enableGradients) {
    const nudge = 1 + Math.sin(timeSec * 5) * 0.045;
    ctx.scale(nudge, nudge);
  }

  // Drop Shadows & Bloom Glow (High / Ultra / Ultra HD)
  if (gfx.enableBloomGlow) {
    ctx.shadowColor = isSelected ? '#FDE047' : pal.glow;
    ctx.shadowBlur = r * (isSelected ? 0.65 : 0.42);
    ctx.shadowOffsetY = r * 0.08;
  } else if (gfx.enableDropShadows) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = r * 0.18;
    ctx.shadowOffsetY = r * 0.12;
  }

  // Build fill style (Flat solid on Very Low, Radial Jewel Gradient on Low..Ultra HD)
  const makeFill = (): string | CanvasGradient => {
    if (!gfx.enableGradients) return pal.main;
    const grad = ctx.createRadialGradient(
      -r * 0.28,
      -r * 0.32,
      r * 0.08,
      0,
      0,
      r * 1.05
    );
    grad.addColorStop(0, pal.light);
    grad.addColorStop(0.55, pal.main);
    grad.addColorStop(1, pal.dark);
    return grad;
  };

  ctx.fillStyle = makeFill();
  ctx.strokeStyle = gfx.enableFacetsAndBevels ? pal.stroke : pal.dark;
  ctx.lineWidth = Math.max(1.2, r * 0.065);

  switch (item) {
    case 'mango': {
      // Curved Chaunsa Mango Body
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.86);
      ctx.bezierCurveTo(
        r * 0.92,
        -r * 0.72,
        r * 0.84,
        r * 0.56,
        -r * 0.14,
        r * 0.9
      );
      ctx.bezierCurveTo(
        -r * 0.78,
        r * 0.76,
        -r * 0.82,
        -r * 0.42,
        0,
        -r * 0.86
      );
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.stroke();

      // Stem + Fresh Green Mango Leaf
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.84);
      ctx.quadraticCurveTo(r * 0.46, -r * 1.12, r * 0.64, -r * 0.74);
      ctx.quadraticCurveTo(r * 0.26, -r * 0.62, 0, -r * 0.84);
      ctx.closePath();
      ctx.fillStyle = gfx.enableGradients ? '#22C55E' : '#16A34A';
      ctx.fill();

      if (gfx.enableFacetsAndBevels) {
        ctx.beginPath();
        ctx.ellipse(
          -r * 0.22,
          -r * 0.18,
          r * 0.16,
          r * 0.34,
          -0.35,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.fill();
      }
      break;
    }

    case 'moon': {
      // Emerald Pakistani Crescent Moon (Hilal)
      ctx.beginPath();
      ctx.arc(-r * 0.04, 0, r * 0.88, 0.52, Math.PI * 2 - 0.52, false);
      ctx.arc(r * 0.34, -r * 0.08, r * 0.68, Math.PI * 2 - 0.78, 0.78, true);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.stroke();

      if (gfx.enableFacetsAndBevels) {
        ctx.beginPath();
        ctx.arc(-r * 0.44, -r * 0.15, r * 0.16, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.fill();
      }
      break;
    }

    case 'star': {
      // Radiant 5-Pointed Mughal Star
      const spikes = 5;
      const outerR = r * 0.96;
      const innerR = r * 0.44;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? outerR : innerR;
        const angle = -Math.PI / 2 + (i * Math.PI) / spikes;
        const px = Math.cos(angle) * rad;
        const py = Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.stroke();

      // Inner Geometric Facet Lines on Medium+
      if (gfx.enableFacetsAndBevels) {
        ctx.beginPath();
        for (let i = 0; i < spikes; i++) {
          const angle = -Math.PI / 2 + (i * 2 * Math.PI) / spikes;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(angle) * outerR * 0.82, Math.sin(angle) * outerR * 0.82);
        }
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = Math.max(1, r * 0.045);
        ctx.stroke();
      }
      break;
    }

    case 'gem': {
      // Royal Octagonal Peshawari Ruby Gem
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(angle) * r * 0.92;
        const py = Math.sin(angle) * r * 0.92;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.stroke();

      if (gfx.enableFacetsAndBevels) {
        // Inner Crown Table Facet
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4 + Math.PI / 8;
          const px = Math.cos(angle) * r * 0.52;
          const py = Math.sin(angle) * r * 0.52;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 228, 230, 0.55)';
        ctx.lineWidth = Math.max(1, r * 0.04);
        ctx.stroke();
      }
      break;
    }

    case 'flower': {
      // 6-Petal Jasmine / Gulab Blossom
      const petals = 6;
      ctx.beginPath();
      for (let i = 0; i < petals; i++) {
        const angle = (i * Math.PI * 2) / petals;
        const px = Math.cos(angle) * r * 0.44;
        const py = Math.sin(angle) * r * 0.44;
        ctx.moveTo(px + r * 0.42, py);
        ctx.arc(px, py, r * 0.42, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // Golden Pearl Blossom Core
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = gfx.enableGradients ? '#FEF08A' : '#FACC15';
      ctx.fill();
      ctx.strokeStyle = '#CA8A04';
      ctx.lineWidth = Math.max(1, r * 0.05);
      ctx.stroke();
      break;
    }

    case 'diamond': {
      // Crown-Cut Koh-i-Noor Ice Diamond
      ctx.beginPath();
      ctx.moveTo(-r * 0.52, -r * 0.74);
      ctx.lineTo(r * 0.52, -r * 0.74);
      ctx.lineTo(r * 0.94, -r * 0.18);
      ctx.lineTo(0, r * 0.92);
      ctx.lineTo(-r * 0.94, -r * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.stroke();

      if (gfx.enableFacetsAndBevels) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.92, -r * 0.18);
        ctx.lineTo(r * 0.92, -r * 0.18);
        ctx.moveTo(-r * 0.52, -r * 0.74);
        ctx.lineTo(-r * 0.32, -r * 0.18);
        ctx.lineTo(0, r * 0.9);
        ctx.moveTo(r * 0.52, -r * 0.74);
        ctx.lineTo(r * 0.32, -r * 0.18);
        ctx.lineTo(0, r * 0.9);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
        ctx.lineWidth = Math.max(1, r * 0.045);
        ctx.stroke();
      }
      break;
    }
  }

  // Ultra HD Animated Specular Caustic Glint
  if (gfx.enableAnimatedSheen) {
    const sheenPhase = ((timeSec * 0.75) % 2.4) - 0.6;
    if (sheenPhase >= -0.4 && sheenPhase <= 0.4) {
      const sx = sheenPhase * r * 1.4;
      ctx.beginPath();
      ctx.arc(sx - r * 0.15, -r * 0.25, r * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.fill();
    }
  }

  ctx.restore();
}
