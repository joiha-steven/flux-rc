// Writes the home-screen icons in assets/ from the brand mark (the favicon in index.html: an orange square
// on a dark rounded square, viewBox 16 with rx 3 and the square from 4 to 12). Run: npm run icons.
// No dependencies: a tiny PNG encoder on node:zlib, edges anti-aliased by 4x4 supersampling.
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const DARK = [0x20, 0x21, 0x1f];
const ORANGE = [0xeb, 0xa4, 0x3b];

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
function png(size, pixel) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  for (let y = 0; y < size; y++) {
    const row = y * (1 + size * 4);
    for (let x = 0; x < size; x++) Buffer.from(pixel(x, y)).copy(raw, row + 1 + x * 4);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6, 0, 0, 0], 8); // 8-bit RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** Colour at (u, v) in mark units (0..16), or null outside. `rounded` keeps the favicon's corners. */
function mark(u, v, rounded) {
  if (u >= 4 && u < 12 && v >= 4 && v < 12) return ORANGE;
  if (!rounded) return DARK;
  const r = 3;
  const cx = Math.min(Math.max(u, r), 16 - r);
  const cy = Math.min(Math.max(v, r), 16 - r);
  return (u - cx) ** 2 + (v - cy) ** 2 <= r * r ? DARK : null;
}

function icon(size, rounded) {
  const n = 4;
  return png(size, (x, y) => {
    let r = 0, g = 0, b = 0, a = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const c = mark(((x + (i + 0.5) / n) * 16) / size, ((y + (j + 0.5) / n) * 16) / size, rounded);
      if (c) { r += c[0]; g += c[1]; b += c[2]; a++; }
    }
    return a ? [Math.round(r / a), Math.round(g / a), Math.round(b / a), Math.round((a * 255) / (n * n))] : [0, 0, 0, 0];
  });
}

// "any" icons keep the rounded corners; maskable and Apple icons fill the square (the system crops them).
// The orange square spans 50% of the side, inside the maskable safe circle (radius 40%).
const ICONS = [
  ['icon-192.png', 192, true],
  ['icon-512.png', 512, true],
  ['icon-maskable-512.png', 512, false],
  ['icon-180.png', 180, false],
];
for (const [file, size, rounded] of ICONS) {
  writeFileSync(join(root, 'assets', file), icon(size, rounded));
  console.log(`wrote assets/${file}`);
}
