import { contrastOf, displayableColor, hexToOklch, type Oklch } from './color';
import { CONTRAST_PAIRS, MEASURED_KEYS } from './standards';
import type { Theme, ThemeColors } from './theme';

export interface FittedScene {
  colors: ThemeColors;
  /** The scene colour actually used. */
  scene: Oklch;
  /** True when the picked colour had to be darkened or calmed to stay readable. */
  adjusted: boolean;
}

const onScreen = (colors: ThemeColors) => [...MEASURED_KEYS].every((key) => displayableColor(colors[key]));
const readable = (colors: ThemeColors) =>
  CONTRAST_PAIRS.every(([fg, bg, min]) => (contrastOf(colors[fg], colors[bg]) ?? 0) >= min);
const passes = (colors: ThemeColors) => onScreen(colors) && readable(colors);

/**
 * Builds the theme's colours around a colour the user picked, keeping its hue
 * and as much of its lightness and chroma as the standards allow: lightness
 * comes down first (text must stay readable on it), then chroma (every colour
 * must be one a screen can show). Null when the theme has no custom scenes or
 * the colour can't be read.
 */
export function fitScene(theme: Theme, hex: string): FittedScene | null {
  const custom = theme.customScene;
  const picked = hexToOklch(hex);
  if (!custom || !picked) return null;
  const [minL, maxL] = custom.lightness;
  let l = +Math.min(maxL, Math.max(minL, picked.l)).toFixed(3);
  let c = +Math.min(custom.maxChroma, picked.c).toFixed(3);
  const h = +picked.h.toFixed(1);
  const build = (): ThemeColors => ({ ...theme.colors, ...custom.build(l, c, h) });

  let colors = build();
  for (let i = 0; i < 400 && !passes(colors); i++) {
    // A colour off the screen's gamut needs less chroma; unreadable text needs a darker page.
    if (!onScreen(colors) && c > 0) c = Math.max(0, +(c - 0.005).toFixed(3));
    else if (l > minL + 1e-9) l = Math.max(minL, +(l - 0.005).toFixed(3));
    else if (c > 0) c = Math.max(0, +(c - 0.005).toFixed(3));
    else break;
    colors = build();
  }
  if (!passes(colors)) return null;
  return { colors, scene: { l, c, h }, adjusted: Math.abs(picked.l - l) > 0.02 || picked.c - c > 0.02 };
}
