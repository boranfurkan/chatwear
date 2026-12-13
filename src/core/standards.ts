import type { ThemeColors } from './theme';

type Key = keyof ThemeColors;

/**
 * The contrast standards every colour set meets (docs/THEME_STANDARDS.md):
 * [foreground, background, minimum ratio, what the pair is]. The theme check
 * tests every theme and variant against them, and a colour the user picks is
 * fitted until it meets them too.
 */
export const CONTRAST_PAIRS: [Key, Key, number, string][] = [
  // Body copy is held to AAA: replies are long reads.
  ['text', 'bg', 7, 'reply text'],
  ['textMuted', 'bg', 4.5, 'secondary text'],
  ['textFaint', 'bg', 3, 'hints and timestamps'],
  ['text', 'sidebar', 7, 'sidebar text'],
  ['textMuted', 'sidebar', 4.5, 'sidebar secondary text'],
  ['text', 'surface', 4.5, 'text on cards'],
  ['text', 'elevated', 4.5, 'menu text'],
  ['textMuted', 'elevated', 4.5, 'menu secondary text'],
  ['link', 'bg', 4.5, 'links'],
  ['accent', 'bg', 3, 'accent buttons against the page'],
  ['onAccent', 'accent', 4.5, 'text on accent buttons'],
  ['focus', 'bg', 3, 'focus ring'],
  ['userBubbleText', 'userBubble', 7, 'your messages'],
  ['composerText', 'composer', 7, 'composer text'],
  ['composerMuted', 'composer', 4.5, 'composer placeholder and icons'],
  ['codeText', 'codeBg', 7, 'code blocks'],
  ['selectionText', 'selection', 4.5, 'selected text'],
  ['danger', 'bg', 3, 'error colour'],
];

/** Colours whose contrast is measured must be opaque, and on screen. */
export const MEASURED_KEYS = new Set<Key>(CONTRAST_PAIRS.flatMap(([fg, bg]) => [fg, bg]));
