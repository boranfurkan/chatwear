import { findBundledFont, fontStack, type FontCategory } from './fonts';
import { readableOn, isHexColor } from './color';
import type { Settings } from './settings';
import { grainLevel, themeColors, type ThemeColors, type ThemeFonts } from './theme';
import { findTheme } from '../themes';
import { fitScene } from './scene';
import type { PlatformId } from '../platforms/registry';

/**
 * What the content script puts on <html>: data attributes that switch
 * stylesheet features on, and the --cw-* variables the stylesheets read.
 * Pure, so the popup preview and tests can use it too.
 */
export interface Resolved {
  /** null removes the attribute. */
  attrs: Record<string, string | null>;
  vars: Record<string, string>;
  /** Bundled fonts in use, whose @font-face rules the page needs. */
  fonts: string[];
  /** Which grain texture the backgrounds use; 0 for none. */
  grain: number;
}

const FONT_SLOTS: Record<keyof ThemeFonts, FontCategory> = {
  ui: 'sans',
  reply: 'sans',
  display: 'serif',
  mono: 'mono',
};

/** Every attribute Chatwear ever sets, so turning a feature off removes it. */
export const ATTRS = [
  'data-chatwear',
  'data-chatwear-theme',
  'data-chatwear-scheme',
  'data-chatwear-grain',
  'data-chatwear-frame',
  'data-chatwear-stickers',
  'data-chatwear-display-headings',
  'data-chatwear-text-scale',
  'data-chatwear-font-ui',
  'data-chatwear-font-reply',
  'data-chatwear-font-display',
  'data-chatwear-font-mono',
] as const;

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const off = (): Resolved => ({
  attrs: Object.fromEntries(ATTRS.map((a) => [a, null])),
  vars: {},
  fonts: [],
  grain: 0,
});

export function resolve(settings: Settings, platform: PlatformId): Resolved {
  if (!settings.enabled || !settings.platforms[platform]) return off();

  const theme = findTheme(settings.themeId);
  // A picked page colour replaces the variant, if the theme can build around one.
  const picked = settings.scene ? fitScene(theme, settings.scene) : null;
  const colors: ThemeColors = picked?.colors ?? themeColors(theme, settings.variants[theme.id]);
  if (settings.accent && isHexColor(settings.accent)) {
    colors.accent = settings.accent;
    colors.link = settings.accent;
    colors.onAccent = readableOn(settings.accent, colors.ink, colors.text);
  }

  const grain = grainLevel(settings.grain ?? theme.effects.grain);
  const frame = settings.frame ?? theme.effects.frame;
  const stickers = settings.stickers ?? theme.effects.stickers;
  const displayHeadings = settings.displayHeadings ?? theme.effects.displayHeadings;

  const vars: Record<string, string> = {
    '--cw-scheme': theme.scheme,
    '--cw-frame': `${frame}px`,
    '--cw-radius': `${theme.shape.radius}px`,
    '--cw-bubble-radius': `${theme.shape.bubbleRadius}px`,
    '--cw-composer-radius': `${theme.shape.composerRadius}px`,
    '--cw-text-scale': String(settings.textScale),
  };
  for (const [key, value] of Object.entries(colors)) vars[`--cw-${kebab(key)}`] = value;

  const attrs: Record<string, string | null> = {
    'data-chatwear': platform,
    'data-chatwear-theme': theme.id,
    'data-chatwear-scheme': theme.scheme,
    'data-chatwear-grain': grain > 0 ? '' : null,
    'data-chatwear-frame': frame > 0 ? '' : null,
    'data-chatwear-stickers': stickers ? '' : null,
    'data-chatwear-display-headings': displayHeadings ? '' : null,
    'data-chatwear-text-scale': settings.textScale !== 1 ? '' : null,
  };

  const fonts = new Set<string>();
  for (const [slot, category] of Object.entries(FONT_SLOTS) as [keyof ThemeFonts, FontCategory][]) {
    const choice = settings.fonts[slot] === 'theme' ? theme.fonts[slot] : settings.fonts[slot];
    const stack = fontStack(choice, category);
    attrs[`data-chatwear-font-${slot}`] = stack ? '' : null;
    if (stack) vars[`--cw-font-${slot}`] = stack;
    if (findBundledFont(choice)) fonts.add(choice);
  }

  return { attrs, vars, fonts: [...fonts], grain };
}
