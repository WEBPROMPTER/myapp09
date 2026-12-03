import { TranslationSet } from './languageManager';

export type ResolutionId =
  | '640x480'
  | '800x600'
  | '1280x720'
  | '1280x1024'
  | '1366x768'
  | '1920x1080'
  | '2560x1440'
  | '3840x2160';

export interface ResolutionPreset {
  id: ResolutionId;
  width: number;
  height: number;
  aspectLabel: string;
  labelKey: keyof TranslationSet;
  isDefault?: boolean;
  internalScaleMultiplier: number;
}

export const DEFAULT_RESOLUTION_ID: ResolutionId = '1280x1024';

export const RESOLUTION_PRESETS: ResolutionPreset[] = [
  {
    id: '640x480',
    width: 640,
    height: 480,
    aspectLabel: '4:3',
    labelKey: 'res_640x480',
    internalScaleMultiplier: 0.65,
  },
  {
    id: '800x600',
    width: 800,
    height: 600,
    aspectLabel: '4:3',
    labelKey: 'res_800x600',
    internalScaleMultiplier: 0.8,
  },
  {
    id: '1280x720',
    width: 1280,
    height: 720,
    aspectLabel: '16:9',
    labelKey: 'res_1280x720',
    internalScaleMultiplier: 1.0,
  },
  {
    id: '1280x1024',
    width: 1280,
    height: 1024,
    aspectLabel: '5:4',
    labelKey: 'res_1280x1024',
    isDefault: true, // DEFAULT: User's 1280x1024 5:4 Square PC Screen
    internalScaleMultiplier: 1.15,
  },
  {
    id: '1366x768',
    width: 1366,
    height: 768,
    aspectLabel: '16:9',
    labelKey: 'res_1366x768',
    internalScaleMultiplier: 1.08,
  },
  {
    id: '1920x1080',
    width: 1920,
    height: 1080,
    aspectLabel: '16:9',
    labelKey: 'res_1920x1080',
    internalScaleMultiplier: 1.45,
  },
  {
    id: '2560x1440',
    width: 2560,
    height: 1440,
    aspectLabel: '16:9',
    labelKey: 'res_2560x1440',
    internalScaleMultiplier: 1.85,
  },
  {
    id: '3840x2160',
    width: 3840,
    height: 2160,
    aspectLabel: '16:9',
    labelKey: 'res_3840x2160',
    internalScaleMultiplier: 2.4,
  },
];

export function getResolutionPreset(id: ResolutionId): ResolutionPreset {
  return (
    RESOLUTION_PRESETS.find((r) => r.id === id) ||
    RESOLUTION_PRESETS.find((r) => r.id === DEFAULT_RESOLUTION_ID)!
  );
}

export interface ViewportLayoutMetrics {
  isLandscapeLayout: boolean;
  boardDisplaySize: number;
  hudWidth: number;
  uiDensityScale: number;
}

/**
 * Computes zero-black-bar, zero-clipping layout dimensions for ANY viewport:
 * - 1280x1024 (5:4 square PC screen, aspect 1.25)
 * - 1920x1080 / 1366x768 / 3840x2160 (16:9 widescreen, aspect 1.77)
 * - 640x480 / 800x600 (4:3 screen, aspect 1.33)
 * - Small Android 5.0 portrait phones (320x480) & tall modern phones (9:20)
 */
export function computeResponsiveLayout(
  viewportWidth: number,
  viewportHeight: number,
  selectedRes: ResolutionPreset
): ViewportLayoutMetrics {
  const aspect = viewportWidth / Math.max(1, viewportHeight);
  // Use side-by-side layout on 5:4 (1.25), 4:3 (1.33), and 16:9 (1.77+) screens
  const isLandscapeLayout = aspect >= 1.12 && viewportWidth >= 680;

  let boardDisplaySize: number;
  let hudWidth = 260;

  if (isLandscapeLayout) {
    // Reserve comfortable space for side HUD panel + padding so nothing ever clips on 5:4
    const desiredHud = Math.min(290, Math.max(210, Math.floor(viewportWidth * 0.23)));
    hudWidth = desiredHud;
    const maxBoardW = viewportWidth - hudWidth - 56;
    const maxBoardH = viewportHeight - 36;
    boardDisplaySize = Math.max(240, Math.floor(Math.min(maxBoardW, maxBoardH)));
  } else {
    // Portrait phones: use almost the FULL screen width for the 8x8 board.
    // The board sits slightly lower beneath an animated level-journey strip,
    // while a small animated streak area can use the remaining bottom space.
    // HUD + level-journey strip + the "crush these treasures" target panel live above the board
    const topHudReserve = viewportHeight < 620 ? 210 : 246;
    const bottomAnimationReserve = viewportHeight < 620 ? 24 : 54;
    const maxBoardW = viewportWidth - 8;
    const maxBoardH = viewportHeight - topHudReserve - bottomAnimationReserve;
    boardDisplaySize = Math.max(220, Math.floor(Math.min(maxBoardW, maxBoardH)));
  }

  const uiDensityScale = Math.min(
    1.15,
    Math.max(0.82, (selectedRes.height / 1024) * 0.15 + 0.88)
  );

  return {
    isLandscapeLayout,
    boardDisplaySize,
    hudWidth,
    uiDensityScale,
  };
}
