/**
 * Renders assets/icon.svg to the PNG sizes the manifest uses, with headless
 * Chrome (the only renderer that's sure to be on a contributor's machine).
 * The PNGs are committed, so this only needs running when the icon changes.
 *
 *   CHROME_PATH=/path/to/chrome npm run icons
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const chrome =
  process.env.CHROME_PATH ??
  {
    darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  }[process.platform as string] ??
  'google-chrome';

const work = mkdtempSync(join(tmpdir(), 'chatwear-icons-'));
// Inlined rather than loaded through <img>: an SVG image can't load its font.
const svg = readFileSync(join(root, 'assets/icon.svg'), 'utf8');
mkdirSync(join(root, 'public/icon'), { recursive: true });

for (const size of [16, 32, 48, 128]) {
  // An HTML wrapper renders the SVG at an exact size; the font path inside the SVG is relative to assets/.
  const page = join(root, 'assets', `.render-${size}.html`);
  writeFileSync(
    page,
    `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
  );
  execFileSync(chrome, [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--default-background-color=00000000',
    `--window-size=${size},${size}`,
    `--screenshot=${join(root, 'public/icon', `${size}.png`)}`,
    `--user-data-dir=${work}`,
    `file://${page}`,
  ], { stdio: 'ignore' });
  execFileSync('rm', [page]);
}
console.log('icons: public/icon/{16,32,48,128}.png');
