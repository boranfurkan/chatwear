import type { FontRef } from './fonts';

/**
 * The colours every theme defines. Platform stylesheets map these onto each
 * site's own design tokens, so a theme is written once and works on every
 * supported app. Any CSS colour works; the ones scripts/check-themes.ts
 * tests for contrast must be opaque.
 */
export interface ThemeColors {
  /** Behind everything: the screen frame and any gaps between panes. */
  canvas: string;
  sidebar: string;
  /** The conversation itself. */
  bg: string;
  /** Cards and panels that sit on `bg`. */
  surface: string;
  /** Menus, popovers and dialogs. */
  elevated: string;
  /** Hover and pressed fills; usually translucent. */
  hover: string;

  text: string;
  textMuted: string;
  /** Timestamps, hints, disabled labels. */
  textFaint: string;
  /** Hairlines; usually translucent. */
  border: string;
  borderStrong: string;

  /** Primary buttons, the send button, switches. */
  accent: string;
  onAccent: string;
  link: string;
  focus: string;

  userBubble: string;
  userBubbleText: string;
  composer: string;
  composerText: string;
  /** Placeholder text and icons inside the composer. */
  composerMuted: string;

  codeBg: string;
  codeText: string;
  inlineCodeBg: string;
  inlineCodeText: string;

  selection: string;
  selectionText: string;
  /** Sticker outlines and hard shadows. */
  ink: string;
  danger: string;
  success: string;
}

export interface ThemeFonts {
  /** Sidebar, menus, buttons. */
  ui: FontRef;
  /** The assistant's replies. */
  reply: FontRef;
  /** Greetings and reply headings. */
  display: FontRef;
  mono: FontRef;
}

export interface ThemeEffects {
  /** Film grain on the page's backgrounds (never over text), 0–1. */
  grain: number;
  /** Width in px of the rounded screen frame around the viewport; 0 for none. */
  frame: number;
  /** User messages and the composer become outlined stickers with hard shadows. */
  stickers: boolean;
  /** Reply headings and greetings use the display font. */
  displayHeadings: boolean;
}

export interface ThemeShape {
  /** Corner radius of buttons, menus and code blocks, in px. */
  radius: number;
  bubbleRadius: number;
  composerRadius: number;
}

/** A named colour set within a theme, e.g. one of the portfolio's scene colours. */
export interface ThemeVariant {
  id: string;
  name: string;
  /** Variants with the same group are shown together, under the group's name. */
  group?: string;
  colors: Partial<ThemeColors>;
}

/**
 * How a theme builds its colours around any colour the user picks. The picked
 * colour's hue is kept; its lightness is held inside `lightness` and lowered,
 * then its chroma, until the result meets the theme standards (src/core/scene.ts).
 */
export interface ThemeCustomScene {
  build: (l: number, c: number, h: number) => Partial<ThemeColors>;
  /** OKLCH lightness range for the page colour. */
  lightness: [number, number];
  maxChroma: number;
}

export interface Theme {
  /** Stored in settings; never rename one that has shipped. */
  id: string;
  name: string;
  author: string;
  /** One sentence for the theme gallery. */
  description: string;
  scheme: 'dark' | 'light';
  colors: ThemeColors;
  fonts: ThemeFonts;
  effects: ThemeEffects;
  shape: ThemeShape;
  /** Optional colour sets; the first is the default. */
  variants?: ThemeVariant[];
  /** Lets the user pick any page colour; leave out for themes built around fixed colours. */
  customScene?: ThemeCustomScene;
  /** Accent colours offered in the customiser, with names for tooltips and screen readers. */
  accents: { name: string; color: string }[];
}

/** How many grain strengths ship (public/textures/grain-1…n.png). */
export const GRAIN_LEVELS = 8;

/** The grain texture for an intensity of 0–1; 0 means no grain. */
export function grainLevel(intensity: number): number {
  return Math.max(0, Math.min(GRAIN_LEVELS, Math.round(intensity * GRAIN_LEVELS)));
}

export function defineTheme(theme: Theme): Theme {
  return theme;
}

/** The theme's colours with a variant applied. */
export function themeColors(theme: Theme, variantId?: string | null): ThemeColors {
  const variant = theme.variants?.find((v) => v.id === variantId) ?? theme.variants?.[0];
  return { ...theme.colors, ...variant?.colors };
}
