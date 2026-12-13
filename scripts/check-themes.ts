/**
 * The theme standards (docs/THEME_STANDARDS.md), checked for every theme and
 * every variant. CI runs this on each pull request; a theme that fails does
 * not ship.
 *
 *   npm run check:themes
 */
import { displayable, parse, wcagContrast } from 'culori';
import { BUNDLED_FONTS } from '../src/core/fonts.ts';
import { themeColors, type Theme, type ThemeColors } from '../src/core/theme.ts';
import { THEMES } from '../src/themes/index.ts';

type Key = keyof ThemeColors;

/** [foreground, background, minimum ratio, what the pair is] */
const PAIRS: [Key, Key, number, string][] = [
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

/** Colours whose contrast is measured must be opaque; translucent ones depend on what's under them. */
const OPAQUE = new Set<Key>(PAIRS.flatMap(([fg, bg]) => [fg, bg]));

function opaque(value: string): boolean {
  const c = parse(value);
  return !!c && (c.alpha === undefined || c.alpha === 1);
}

const failures: string[] = [];
const fail = (theme: Theme, variant: string, message: string) => failures.push(`${theme.id}/${variant}: ${message}`);

const ids = new Set<string>();
for (const theme of THEMES) {
  if (ids.has(theme.id)) failures.push(`duplicate theme id ${theme.id}`);
  ids.add(theme.id);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(theme.id)) failures.push(`${theme.id}: ids are kebab-case`);
  if (theme.description.length > 110) failures.push(`${theme.id}: description over 110 characters`);

  for (const [slot, ref] of Object.entries(theme.fonts)) {
    if (ref !== 'platform' && !ref.startsWith('local:') && !BUNDLED_FONTS.some((f) => f.id === ref)) {
      failures.push(`${theme.id}: font ${slot} "${ref}" is not bundled`);
    }
  }
  for (const accent of theme.accents) {
    if (!/^#[0-9a-f]{6}$/i.test(accent.color)) failures.push(`${theme.id}: accent ${accent.name} must be 6-digit hex`);
    if (!accent.name.trim()) failures.push(`${theme.id}: accent ${accent.color} needs a name`);
  }
  if (theme.effects.grain < 0 || theme.effects.grain > 1) failures.push(`${theme.id}: grain must be 0–1`);

  const variants = theme.variants?.length ? theme.variants.map((v) => v.id) : ['default'];
  for (const variant of variants) {
    const colors = themeColors(theme, variant === 'default' ? null : variant);
    for (const [key, value] of Object.entries(colors) as [Key, string][]) {
      if (!parse(value) && !value.startsWith('color-mix(')) fail(theme, variant, `${key} "${value}" is not a colour`);
      if (OPAQUE.has(key) && !opaque(value)) fail(theme, variant, `${key} must be opaque to measure contrast`);
      // OKLCH can describe colours a screen can't show; the browser would clip them to something else.
      if (OPAQUE.has(key) && parse(value) && !displayable(value)) fail(theme, variant, `${key} ${value} is outside sRGB`);
    }
    for (const [fg, bg, min, what] of PAIRS) {
      const ratio = wcagContrast(colors[fg], colors[bg]);
      if (!(ratio >= min)) fail(theme, variant, `${what}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ${min}:1`);
    }
  }
}

if (failures.length) {
  console.error(`✗ ${failures.length} theme standard${failures.length > 1 ? 's' : ''} failed:\n`);
  for (const f of failures) console.error(`  ${f}`);
  process.exit(1);
}
const variantCount = THEMES.reduce((n, t) => n + (t.variants?.length || 1), 0);
console.log(`✓ ${THEMES.length} theme${THEMES.length > 1 ? 's' : ''}, ${variantCount} variants: every standard met`);
