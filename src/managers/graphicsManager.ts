import { TranslationSet } from './languageManager';

export type GraphicsQualityId =
  | 'veryLow'
  | 'low'
  | 'medium'
  | 'high'
  | 'ultra'
  | 'ultraHd';

export interface GraphicsProfile {
  id: GraphicsQualityId;
  labelKey: keyof TranslationSet;
  enableGradients: boolean;
  enableFacetsAndBevels: boolean;
  enableDropShadows: boolean;
  enableBloomGlow: boolean;
  enableAnimatedSheen: boolean;
  enableAmbientSparkles: boolean;
  enableJaliPattern: boolean;
  particlesPerCrush: number;
  swapDurationSec: number;
  fallSpeedCellsPerSec: number;
  maxPixelRatio: number;
}

export const GRAPHICS_ORDER: GraphicsQualityId[] = [
  'veryLow',
  'low',
  'medium',
  'high',
  'ultra',
  'ultraHd',
];

export const GRAPHICS_PROFILES: Record<GraphicsQualityId, GraphicsProfile> = {
  veryLow: {
    id: 'veryLow',
    labelKey: 'gfxVeryLow',
    enableGradients: false,
    enableFacetsAndBevels: false,
    enableDropShadows: false,
    enableBloomGlow: false,
    enableAnimatedSheen: false,
    enableAmbientSparkles: false,
    enableJaliPattern: false,
    particlesPerCrush: 4,
    swapDurationSec: 0.09,
    fallSpeedCellsPerSec: 18,
    maxPixelRatio: 1.0,
  },
  low: {
    id: 'low',
    labelKey: 'gfxLow',
    enableGradients: true,
    enableFacetsAndBevels: false,
    enableDropShadows: false,
    enableBloomGlow: false,
    enableAnimatedSheen: false,
    enableAmbientSparkles: false,
    enableJaliPattern: false,
    particlesPerCrush: 6,
    swapDurationSec: 0.13,
    fallSpeedCellsPerSec: 15,
    maxPixelRatio: 1.0,
  },
  medium: {
    id: 'medium',
    labelKey: 'gfxMedium',
    enableGradients: true,
    enableFacetsAndBevels: true,
    enableDropShadows: false,
    enableBloomGlow: false,
    enableAnimatedSheen: false,
    enableAmbientSparkles: false,
    enableJaliPattern: true,
    particlesPerCrush: 10,
    swapDurationSec: 0.16,
    fallSpeedCellsPerSec: 13,
    maxPixelRatio: 1.35,
  },
  high: {
    id: 'high',
    labelKey: 'gfxHigh',
    enableGradients: true,
    enableFacetsAndBevels: true,
    enableDropShadows: true,
    enableBloomGlow: false,
    enableAnimatedSheen: false,
    enableAmbientSparkles: true,
    enableJaliPattern: true,
    particlesPerCrush: 14,
    swapDurationSec: 0.18,
    fallSpeedCellsPerSec: 12,
    maxPixelRatio: 1.75,
  },
  ultra: {
    id: 'ultra',
    labelKey: 'gfxUltra',
    enableGradients: true,
    enableFacetsAndBevels: true,
    enableDropShadows: true,
    enableBloomGlow: true,
    enableAnimatedSheen: false,
    enableAmbientSparkles: true,
    enableJaliPattern: true,
    particlesPerCrush: 20,
    swapDurationSec: 0.19,
    fallSpeedCellsPerSec: 11.5,
    maxPixelRatio: 2.25,
  },
  ultraHd: {
    id: 'ultraHd',
    labelKey: 'gfxUltraHd',
    enableGradients: true,
    enableFacetsAndBevels: true,
    enableDropShadows: true,
    enableBloomGlow: true,
    enableAnimatedSheen: true,
    enableAmbientSparkles: true,
    enableJaliPattern: true,
    particlesPerCrush: 28,
    swapDurationSec: 0.2,
    fallSpeedCellsPerSec: 11.5,
    maxPixelRatio: 3.0,
  },
};

/**
 * Automatically detects Android version (Android 5.0 API 21 -> Android 17+ API 36+)
 * or PC capabilities to choose the safest, smoothest default graphics tier:
 * - Old Android 5.0, 6.0, 7.0 -> 'veryLow' (no heavy animations, zero lag/crashes)
 * - New Android 14, 15, 16, 17, 18, 19, 20+ -> 'ultra'
 * - Modern PC -> 'ultra'
 */
export function detectRecommendedGraphicsQuality(): GraphicsQualityId {
  if (typeof navigator === 'undefined') return 'high';
  const ua = navigator.userAgent || '';
  const androidMatch = ua.match(/Android\s+(\d+)(?:\.(\d+))?/i);

  if (androidMatch) {
    const major = parseInt(androidMatch[1], 10);
    if (major <= 7) {
      // Android 5.0 Lollipop, 6.0 Marshmallow, 7.0 Nougat
      return 'veryLow';
    }
    if (major <= 9) {
      return 'low';
    }
    if (major <= 12) {
      return 'medium';
    }
    if (major === 13) {
      return 'high';
    }
    // Android 14, 15, 16, 17, 18, 19, 20+
    return 'ultra';
  }

  const cores = navigator.hardwareConcurrency || 4;
  if (cores <= 2) return 'veryLow';
  if (cores <= 4) return 'high';
  return 'ultra';
}
