/**
 * Just enough colour maths for the runtime: WCAG contrast between hex and
 * `oklch(l c h)` colours, and OKLCH conversions for turning a picked colour
 * into a scene. (scripts/check-themes.ts measures with culori, an
 * independent check on these numbers.)
 */

export interface Oklch {
  l: number;
  c: number;
  h: number;
}

type Rgb = [number, number, number];

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

function hexToLinear(hex: string): Rgb | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const h = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join('') : m[1]!;
  return [0, 2, 4].map((i) => toLinear(parseInt(h.slice(i, i + 2), 16) / 255)) as Rgb;
}

/** Linear sRGB of an OKLCH colour; channels outside 0–1 mean it is out of gamut. */
export function oklchToLinear({ l, c, h }: Oklch): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

export function hexToOklch(hex: string): Oklch | null {
  const rgb = hexToLinear(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb;
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c: Math.hypot(A, B), h: h < 0 ? h + 360 : h };
}

/** Just inside the screen's gamut, so rounding never tips a colour over the edge. */
const EDGE = 1e-6;
const onScreen = (rgb: Rgb) => rgb.every((v) => v >= EDGE && v <= 1 - EDGE);

export function inGamut(color: Oklch): boolean {
  return onScreen(oklchToLinear(color));
}

export function oklchToHex(color: Oklch): string {
  return colorToHex(formatOklch(color))!;
}

export const formatOklch = ({ l, c, h }: Oklch) => `oklch(${+l.toFixed(4)} ${+c.toFixed(4)} ${+h.toFixed(2)})`;

/** Linear sRGB of a hex or `oklch(l c h)` colour; null for anything else (color-mix, names). */
function linearOf(color: string): Rgb | null {
  const ok = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/i.exec(color.trim());
  if (ok) return oklchToLinear({ l: +ok[1]!, c: +ok[2]!, h: +ok[3]! });
  return hexToLinear(color);
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => Math.min(1, Math.max(0, v))) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast between two hex or oklch() colours; null if either can't be read. */
export function contrastOf(a: string, b: string): number | null {
  const ra = linearOf(a);
  const rb = linearOf(b);
  if (!ra || !rb) return null;
  const la = luminance(ra);
  const lb = luminance(rb);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** A hex or oklch() colour as #rrggbb (clipped to the screen); null for anything else. */
export function colorToHex(color: string): string | null {
  const rgb = linearOf(color);
  if (!rgb) return null;
  return (
    '#' +
    rgb
      .map((v) => Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255))
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

/** Whether a hex or oklch() colour can be shown on an sRGB screen (a hex colour always can). */
export function displayableColor(color: string): boolean {
  if (hexToLinear(color)) return true;
  const rgb = linearOf(color);
  return !!rgb && onScreen(rgb);
}

/** Whichever of `dark` and `light` reads better on `background`. */
export function readableOn(background: string, dark: string, light: string): string {
  const d = contrastOf(background, dark) ?? 0;
  const l = contrastOf(background, light) ?? 0;
  return d >= l ? dark : light;
}

export function isHexColor(value: string): boolean {
  return hexToLinear(value) !== null;
}
