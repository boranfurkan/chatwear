import faces from '../styles/generated/font-faces.json';

interface FaceDescriptor {
  font: string;
  family: string;
  file: string;
  style: string;
  weight: string;
  stretch?: string;
  unicodeRange: string;
}

/**
 * @font-face rules for the given bundled fonts, pointing at the extension's
 * own files. Extension URLs aren't subject to the page's font-src policy, and
 * a face only downloads when text on the page uses it.
 */
export function fontFaceCss(fontIds: Iterable<string>, url: (path: string) => string): string {
  const wanted = new Set(fontIds);
  return (faces as FaceDescriptor[])
    .filter((f) => wanted.has(f.font))
    .map((f) =>
      [
        '@font-face {',
        `  font-family: "${f.family}";`,
        `  src: url("${url(`/fonts/${f.file}`)}") format("woff2");`,
        `  font-style: ${f.style};`,
        `  font-weight: ${f.weight};`,
        f.stretch ? `  font-stretch: ${f.stretch};` : '',
        '  font-display: swap;',
        `  unicode-range: ${f.unicodeRange};`,
        '}',
      ]
        .filter(Boolean)
        .join('\n'),
    )
    .join('\n');
}
