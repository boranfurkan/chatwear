import { defineTheme, type ThemeColors } from '../core/theme';

/**
 * Lavender Ink, from furkanboran.info: grainy scene colours inside a
 * rounded night frame, paper-white type, Instrument Serif headings and
 * pastel stickers with ink outlines and hard shadows.
 *
 * Each variant is one of the portfolio's scene colours, named for the
 * colour itself and ordered around the colour wheel from the default (the
 * scene it comes from is noted beside it). The site's scene colours sit at
 * OKLCH lightness 0.46–0.52, which is fine for a headline but makes long
 * replies in the secondary "mist" colour fall below 4.5:1. The variants
 * keep each scene's hue and chroma and take lightness down to 0.40 (or the
 * scene's own value when it is already darker), which puts body text near
 * 8:1 and muted text above 4.5:1.
 *
 * The dark variants are not from the portfolio: they are for people who want
 * a quieter screen, near-black and lightly tinted, with the same frame,
 * stickers and type. Any other page colour can be picked too (customScene).
 */

const paper = '#ece9f5';
const ink = '#111111';
const inkSoft = '#121117';
const card = '#f3f0fa';

const sticker = {
  lavender: '#c9c2ff',
  butter: '#f7d774',
  sky: '#9fd8f0',
  lime: '#c9f07a',
  blush: '#f2c9cf',
  coral: '#f28b9e',
  mist: '#bdb6ea',
};

const round = (n: number, digits: number) => +n.toFixed(digits);
const oklch = (l: number, c: number, h: number) => `oklch(${round(l, 4)} ${round(c, 4)} ${round(h, 2)})`;

/**
 * The night bezel: the screen frame and the sidebar share it, so the sidebar
 * reads as part of the frame and the scene colour as a rounded screen inside
 * it, as on the portfolio. Near the site's #0c0b10, faintly tinted by the scene.
 */
const bezel = (c: number, h: number) => oklch(0.16, c * 0.3, h);

/**
 * Every colour that follows the scene's hue. On the portfolio's scenes the
 * bezel, menus and code blocks are night colours well below the page; on a
 * page that is already near-black they keep the same steps relative to it:
 * the bezel and code a little darker, menus a little lighter, as in most
 * dark interfaces.
 */
function scene(l: number, c: number, h: number, accent: string): Partial<ThemeColors> {
  const frame = oklch(Math.min(0.16, l - 0.07), c * 0.3, h);
  return {
    bg: oklch(l, c, h),
    canvas: frame,
    sidebar: frame,
    surface: oklch(l + 0.05, c, h),
    elevated: l >= 0.3 ? oklch(0.25, c * 0.55, h) : oklch(l + 0.06, c * 0.8, h),
    textMuted: oklch(0.83, 0.045, h),
    textFaint: oklch(0.74, 0.04, h),
    codeBg: oklch(Math.min(0.18, l - 0.05), c * 0.35, h),
    accent,
    link: accent,
  };
}

/** A sticker accent that suits a hue, for colours the user picks. */
function accentFor(c: number, h: number): string {
  if (c < 0.025) return sticker.lavender;
  if (h < 25 || h >= 345) return sticker.blush;
  if (h < 75) return sticker.butter;
  if (h < 170) return sticker.lime;
  if (h < 250) return sticker.sky;
  if (h < 300) return sticker.lavender;
  return sticker.butter;
}

export default defineTheme({
  id: 'lavender-ink',
  name: 'Lavender Ink',
  author: 'Furkan Boran',
  description: 'Grainy scene colours, paper-white type and ink-outlined stickers, after furkanboran.info.',
  scheme: 'dark',
  colors: {
    canvas: bezel(0.085, 287),
    sidebar: bezel(0.085, 287),
    bg: oklch(0.4, 0.085, 287),
    surface: oklch(0.45, 0.085, 287),
    elevated: oklch(0.25, 0.047, 287),
    hover: `color-mix(in oklab, ${paper} 10%, transparent)`,

    text: paper,
    textMuted: oklch(0.83, 0.045, 287),
    textFaint: oklch(0.74, 0.04, 287),
    border: `color-mix(in oklab, ${paper} 16%, transparent)`,
    borderStrong: `color-mix(in oklab, ${paper} 34%, transparent)`,

    accent: sticker.lavender,
    onAccent: ink,
    link: sticker.lavender,
    focus: paper,

    userBubble: card,
    userBubbleText: inkSoft,
    composer: card,
    composerText: inkSoft,
    composerMuted: '#5c5770',

    codeBg: oklch(0.18, 0.03, 287),
    codeText: paper,
    inlineCodeBg: `color-mix(in oklab, ${paper} 14%, transparent)`,
    inlineCodeText: paper,

    selection: paper,
    selectionText: '#1b1a22',
    ink,
    danger: sticker.coral,
    success: '#57d163',
  },
  variants: [
    { id: 'lavender', name: 'Lavender', group: 'Scenes', colors: scene(0.4, 0.085, 287, sticker.lavender) }, // hero
    { id: 'midnight', name: 'Midnight', group: 'Scenes', colors: scene(0.3, 0.065, 282, sticker.butter) }, // beliefs
    { id: 'cobalt', name: 'Cobalt', group: 'Scenes', colors: scene(0.4, 0.1, 262, sticker.sky) }, // stack
    { id: 'teal', name: 'Teal', group: 'Scenes', colors: scene(0.4, 0.06, 192, sticker.sky) }, // london
    { id: 'moss', name: 'Moss', group: 'Scenes', colors: scene(0.4, 0.075, 132, sticker.lime) }, // work
    // The site's contact scene is chroma 0.15; at lightness 0.40 that leaves sRGB, so it is toned down.
    { id: 'brick', name: 'Brick', group: 'Scenes', colors: scene(0.4, 0.12, 32, sticker.butter) }, // contact
    { id: 'merlot', name: 'Merlot', group: 'Scenes', colors: scene(0.4, 0.1, 12, sticker.blush) }, // about
    { id: 'mulberry', name: 'Mulberry', group: 'Scenes', colors: scene(0.4, 0.11, 345, sticker.blush) }, // hello
    { id: 'aubergine', name: 'Aubergine', group: 'Scenes', colors: scene(0.33, 0.08, 322, sticker.butter) }, // after hours
    // Dark: near-black pages, each with a trace of colour.
    { id: 'ink', name: 'Ink', group: 'Dark', colors: scene(0.2, 0.02, 287, sticker.lavender) },
    { id: 'graphite', name: 'Graphite', group: 'Dark', colors: scene(0.22, 0.006, 265, sticker.sky) },
    { id: 'navy', name: 'Navy', group: 'Dark', colors: scene(0.23, 0.05, 258, sticker.butter) },
    { id: 'pine', name: 'Pine', group: 'Dark', colors: scene(0.22, 0.035, 165, sticker.lime) },
    { id: 'espresso', name: 'Espresso', group: 'Dark', colors: scene(0.22, 0.025, 50, sticker.butter) },
  ],
  customScene: {
    build: (l, c, h) => scene(l, c, h, accentFor(c, h)),
    lightness: [0.18, 0.42],
    maxChroma: 0.16,
  },
  fonts: {
    ui: 'bricolage-grotesque',
    reply: 'bricolage-grotesque',
    display: 'instrument-serif',
    mono: 'jetbrains-mono',
  },
  effects: {
    grain: 0.375,
    frame: 8,
    stickers: true,
    displayHeadings: true,
  },
  shape: {
    radius: 12,
    bubbleRadius: 16,
    composerRadius: 22,
  },
  // Mist is left out: beside lavender it reads as the same colour.
  accents: [
    { name: 'Lavender', color: sticker.lavender },
    { name: 'Butter', color: sticker.butter },
    { name: 'Sky', color: sticker.sky },
    { name: 'Lime', color: sticker.lime },
    { name: 'Blush', color: sticker.blush },
    { name: 'Coral', color: sticker.coral },
  ],
});
