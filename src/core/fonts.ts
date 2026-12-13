/**
 * Fonts that ship inside the extension. Every one is SIL Open Font License,
 * taken from Fontsource; scripts/build-fonts.ts copies the Latin and Latin
 * Extended files into public/fonts and writes the @font-face rules.
 *
 * Fonts load from the extension itself, never from a font CDN, so the chat
 * apps' content security policies can't block them and no request leaves
 * the browser.
 */
export type FontCategory = 'sans' | 'serif' | 'mono';

export interface BundledFont {
  /** Stored in settings; never rename one that has shipped. */
  id: string;
  name: string;
  category: FontCategory;
  /** One line for the font menu. */
  note: string;
  /** Where scripts/build-fonts.ts reads the @font-face rules from. */
  source: { pkg: string; css: string[] };
}

export const BUNDLED_FONTS: BundledFont[] = [
  {
    id: 'bricolage-grotesque',
    name: 'Bricolage Grotesque',
    category: 'sans',
    note: 'Quirky grotesque with a width axis',
    source: { pkg: '@fontsource-variable/bricolage-grotesque', css: ['wdth.css'] },
  },
  {
    id: 'inter',
    name: 'Inter',
    category: 'sans',
    note: 'Neutral and very legible',
    source: { pkg: '@fontsource-variable/inter', css: ['wght.css', 'wght-italic.css'] },
  },
  {
    id: 'geist',
    name: 'Geist',
    category: 'sans',
    note: 'Crisp, geometric, technical',
    source: { pkg: '@fontsource-variable/geist', css: ['wght.css', 'wght-italic.css'] },
  },
  {
    id: 'space-grotesk',
    name: 'Space Grotesk',
    category: 'sans',
    note: 'Grotesque with a mono accent',
    source: { pkg: '@fontsource-variable/space-grotesk', css: ['wght.css'] },
  },
  {
    id: 'atkinson-hyperlegible-next',
    name: 'Atkinson Hyperlegible Next',
    category: 'sans',
    note: 'Designed for low-vision readers',
    source: {
      pkg: '@fontsource-variable/atkinson-hyperlegible-next',
      css: ['wght.css', 'wght-italic.css'],
    },
  },
  {
    id: 'instrument-serif',
    name: 'Instrument Serif',
    category: 'serif',
    note: 'Condensed display serif, for headings',
    source: { pkg: '@fontsource/instrument-serif', css: ['400.css', '400-italic.css'] },
  },
  {
    id: 'newsreader',
    name: 'Newsreader',
    category: 'serif',
    note: 'Serif made for long reading',
    source: { pkg: '@fontsource-variable/newsreader', css: ['wght.css', 'wght-italic.css'] },
  },
  {
    id: 'source-serif-4',
    name: 'Source Serif 4',
    category: 'serif',
    note: 'Calm book serif',
    source: { pkg: '@fontsource-variable/source-serif-4', css: ['wght.css', 'wght-italic.css'] },
  },
  {
    id: 'fraunces',
    name: 'Fraunces',
    category: 'serif',
    note: 'Soft "old style" display serif',
    source: { pkg: '@fontsource-variable/fraunces', css: ['wght.css', 'wght-italic.css'] },
  },
  {
    id: 'jetbrains-mono',
    name: 'JetBrains Mono',
    category: 'mono',
    note: 'Code font with tall letters',
    source: { pkg: '@fontsource-variable/jetbrains-mono', css: ['wght.css', 'wght-italic.css'] },
  },
  {
    id: 'geist-mono',
    name: 'Geist Mono',
    category: 'mono',
    note: 'Geist, monospaced',
    source: { pkg: '@fontsource-variable/geist-mono', css: ['wght.css', 'wght-italic.css'] },
  },
  {
    id: 'ibm-plex-mono',
    name: 'IBM Plex Mono',
    category: 'mono',
    note: 'Friendly, slightly humanist',
    source: {
      pkg: '@fontsource/ibm-plex-mono',
      css: ['400.css', '400-italic.css', '500.css', '600.css', '700.css'],
    },
  },
];

/** The family name a bundled font is registered under, unique so it never collides with an installed copy. */
export function bundledFamily(font: Pick<BundledFont, 'name'>): string {
  return `Chatwear ${font.name}`;
}

const FALLBACKS: Record<FontCategory, string> = {
  sans: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: 'ui-serif, Georgia, Cambria, "Times New Roman", serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
};

const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';

/**
 * A font choice as settings store it:
 * - `theme`: whatever the active theme picks
 * - `platform`: leave the site's own font alone
 * - a bundled font id, e.g. `inter`
 * - `local:<family>`: a font installed on this computer
 */
export type FontRef = string;

export function findBundledFont(id: string): BundledFont | undefined {
  return BUNDLED_FONTS.find((f) => f.id === id);
}

/**
 * The CSS font-family for a font choice, or null for `platform`. Bundled
 * fonts only cover Latin scripts, so the fallbacks carry everything else
 * (Cyrillic, Greek, CJK, Arabic…) in the system's own fonts.
 */
export function fontStack(ref: FontRef, category: FontCategory): string | null {
  if (ref === 'platform') return null;
  const fallback = `${FALLBACKS[category]}, ${EMOJI}`;
  if (ref.startsWith('local:')) {
    const family = ref.slice('local:'.length).trim().replace(/["\\]/g, '');
    return family ? `"${family}", ${fallback}` : fallback;
  }
  const font = findBundledFont(ref);
  return font ? `"${bundledFamily(font)}", ${fallback}` : fallback;
}
