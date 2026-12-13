import type { Theme } from '../core/theme';
import lavenderInk from './lavender-ink';

/** Every theme in the gallery, in gallery order. The first is the default. */
export const THEMES: Theme[] = [lavenderInk];

export function findTheme(id: string): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]!;
}
