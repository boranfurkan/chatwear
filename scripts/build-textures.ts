/**
 * Writes public/textures/grain-1.png … grain-8.png: tiles of grey noise at
 * eight strengths, the portfolio's grain recipe.
 *
 * The stylesheets lay a tile over a surface's own colour with an overlay
 * blend (background-blend-mode: overlay), as the portfolio's backdrop does:
 * the noise nudges the colour lighter and darker rather than scattering
 * specks over it, so it reads as texture on mid tones and almost vanishes on
 * dark ones. It is a background, under the text, so it never softens what
 * you read. A background layer can't have its own opacity, which is why
 * each strength is its own file.
 *
 * Files in the extension rather than data: URLs, because a page's img-src
 * policy can block data: images but never the extension's own files.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { GRAIN_LEVELS } from '../src/core/theme.ts';

const SIZE = 160;
/**
 * Opacity of the noise at the strongest level. The portfolio's backdrop uses
 * 0.26; a screen read for hours wants less, so the default level is 0.12.
 */
const MAX_STRENGTH = 0.32;
const root = join(import.meta.dirname, '..');

// Seeded so the texture (and the file) is the same on every build.
let seed = 0x2f6b9a1d;
function random() {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return (seed >>> 0) / 0xffffffff;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf: Buffer) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

/** Full-range grey noise at one opacity, as grey + alpha pixels. */
function tile(strength: number): Buffer {
  seed = 0x2f6b9a1d; // the same noise at every strength
  const alpha = Math.round(strength * 255);
  const raw = Buffer.alloc((SIZE * 2 + 1) * SIZE);
  for (let y = 0; y < SIZE; y++) {
    const row = y * (SIZE * 2 + 1);
    raw[row] = 0; // filter: none
    for (let x = 0; x < SIZE; x++) {
      const i = row + 1 + x * 2;
      raw[i] = Math.round(random() * 255);
      raw[i + 1] = alpha;
    }
  }
  return raw;
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);
ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 4; // grey + alpha
mkdirSync(join(root, 'public/textures'), { recursive: true });
let total = 0;
for (let level = 1; level <= GRAIN_LEVELS; level++) {
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(tile((level / GRAIN_LEVELS) * MAX_STRENGTH), { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  writeFileSync(join(root, `public/textures/grain-${level}.png`), png);
  total += png.length;
}
console.log(`textures: ${GRAIN_LEVELS} grain tiles, ${(total / 1024).toFixed(0)} KB`);
