import { storage } from '#imports';
import type { FontRef } from './fonts';
import type { ThemeFonts } from './theme';
import { PLATFORMS, type PlatformId } from '../platforms/registry';

/**
 * Everything the user can change. `null` (or the `theme` font) means "use
 * the theme's own value", so switching theme keeps your overrides and
 * clearing one goes back to the theme.
 */
export interface Settings {
  enabled: boolean;
  platforms: Record<PlatformId, boolean>;
  themeId: string;
  /** The chosen variant of each theme, by theme id. */
  variants: Record<string, string>;
  /** A page colour the user picked (hex); when set it replaces the variant. */
  scene: string | null;
  fonts: Record<keyof ThemeFonts, FontRef>;
  /** Reply text size relative to the site's own, 0.85–1.3. */
  textScale: number;
  accent: string | null;
  grain: number | null;
  frame: number | null;
  stickers: boolean | null;
  displayHeadings: boolean | null;
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  platforms: Object.fromEntries(PLATFORMS.map((p) => [p.id, true])) as Record<PlatformId, boolean>,
  themeId: 'lavender-ink',
  variants: {},
  scene: null,
  fonts: { ui: 'theme', reply: 'theme', display: 'theme', mono: 'theme' },
  textScale: 1,
  accent: null,
  grain: null,
  frame: null,
  stickers: null,
  displayHeadings: null,
};

export const TEXT_SCALE = { min: 0.85, max: 1.3, step: 0.05 } as const;

/** Fills anything missing from older or hand-edited settings with the defaults. */
export function normalizeSettings(value: Partial<Settings> | null | undefined): Settings {
  const v = value ?? {};
  return {
    ...DEFAULT_SETTINGS,
    ...v,
    platforms: { ...DEFAULT_SETTINGS.platforms, ...v.platforms },
    variants: { ...v.variants },
    scene: typeof v.scene === 'string' && /^#[0-9a-f]{6}$/i.test(v.scene) ? v.scene : null,
    fonts: { ...DEFAULT_SETTINGS.fonts, ...v.fonts },
    textScale: Math.min(TEXT_SCALE.max, Math.max(TEXT_SCALE.min, Number(v.textScale) || 1)),
  };
}

// Sync storage follows the user to their other computers; the whole object is far below its 8 KB per-item limit.
export const settingsItem = storage.defineItem<Settings>('sync:settings', {
  fallback: DEFAULT_SETTINGS,
  version: 1,
});

export async function loadSettings(): Promise<Settings> {
  return normalizeSettings(await settingsItem.getValue());
}

export async function saveSettings(settings: Settings): Promise<void> {
  await settingsItem.setValue(normalizeSettings(settings));
}

export function watchSettings(callback: (settings: Settings) => void): () => void {
  return settingsItem.watch((value) => callback(normalizeSettings(value)));
}
