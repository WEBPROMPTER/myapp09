import {
  detectRecommendedGraphicsQuality,
  GraphicsQualityId,
} from './graphicsManager';
import { LanguageCode } from './languageManager';
import { DEFAULT_RESOLUTION_ID, ResolutionId } from './resolutionManager';

export interface GameSettingsState {
  language: LanguageCode;
  resolution: ResolutionId;
  vibration: boolean;
  volume: number; // 0..100
  sfxEnabled: boolean;
  musicEnabled: boolean;
  crushEffectEnabled: boolean;
  graphicsQuality: GraphicsQualityId;
  highestLevel: number;
  bestScore: number;
}

const STORAGE_KEY = 'mehran_jewels_offline_settings_v1';

export function createDefaultSettings(): GameSettingsState {
  return {
    language: 'en', // English Default
    resolution: DEFAULT_RESOLUTION_ID, // 1280 x 1024 (My PC - 5:4 Square Screen) Default
    vibration: true,
    volume: 80,
    sfxEnabled: true,
    musicEnabled: true,
    crushEffectEnabled: true,
    graphicsQuality: detectRecommendedGraphicsQuality(),
    highestLevel: 1,
    bestScore: 0,
  };
}

export function loadSavedSettings(): GameSettingsState {
  const defaults = createDefaultSettings();
  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<GameSettingsState>;

    return {
      language:
        parsed.language && ['en', 'ur', 'zh', 'ar', 'hi'].includes(parsed.language)
          ? parsed.language
          : defaults.language,
      resolution: parsed.resolution || defaults.resolution,
      vibration:
        typeof parsed.vibration === 'boolean'
          ? parsed.vibration
          : defaults.vibration,
      volume:
        typeof parsed.volume === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.volume)))
          : defaults.volume,
      sfxEnabled:
        typeof parsed.sfxEnabled === 'boolean'
          ? parsed.sfxEnabled
          : defaults.sfxEnabled,
      musicEnabled:
        typeof parsed.musicEnabled === 'boolean'
          ? parsed.musicEnabled
          : defaults.musicEnabled,
      crushEffectEnabled:
        typeof parsed.crushEffectEnabled === 'boolean'
          ? parsed.crushEffectEnabled
          : defaults.crushEffectEnabled,
      graphicsQuality: parsed.graphicsQuality || defaults.graphicsQuality,
      highestLevel:
        typeof parsed.highestLevel === 'number' && parsed.highestLevel >= 1
          ? parsed.highestLevel
          : 1,
      bestScore:
        typeof parsed.bestScore === 'number' && parsed.bestScore >= 0
          ? parsed.bestScore
          : 0,
    };
  } catch {
    return defaults;
  }
}

export function saveSettings(state: GameSettingsState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore private-browsing storage quota issues
  }
}
