'use strict';

// Generates the app icons without any image library:
// a dark rounded square with a purple-to-blue play triangle.
// Writes PNGs plus an ICO (PNG-in-ICO, supported since Windows Vista).

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buffer) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Uint32Array(256);
    for (let n = 0; n < 256; n += 1) {
      let c = n;
      for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (const byte of buffer) crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function render(size) {
  const px = Buffer.alloc(size * size * 4);
  const radius = size * 0.18;
  const set = (x, y, r, g, b, a = 255) => {
    const i = (y * size + x) * 4;
    px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = a;
  };
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = Math.max(radius - x, 0, x - (size - 1 - radius));
      const dy = Math.max(radius - y, 0, y - (size - 1 - radius));
      const outside = Math.hypot(dx, dy) > radius;
      if (outside) continue;
      const shade = Math.round(20 + (y / size) * 12);
      set(x, y, shade, shade + 2, shade + 8);
    }
  }
  // play triangle with a vertical gradient (purple -> blue)
  const tipX = size * 0.72;
  const backX = size * 0.30;
  const half = size * 0.235;
  const cy = size / 2;
  for (let y = 0; y < size; y += 1) {
    const t = y / size;
    const r = Math.round(155 + t * 30);
    const g = Math.round(89 + t * 90);
    const b = Math.round(209 + t * 40);
    const spread = (y - cy) / half;
    if (Math.abs(spread) > 1) continue;
    const edge = tipX - Math.abs(spread) * (tipX - backX);
    for (let x = Math.floor(backX); x < Math.floor(edge); x += 1) {
      if (x >= 0 && x < size) set(x, y, r, g, b);
    }
  }
  return encodePng(size, size, px);
}

function encodeIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  const bodies = [];
  for (const { size, data } of pngs) {
    const entry = Buffer.alloc(16);
    entry[0] = size >= 256 ? 0 : size;
    entry[1] = size >= 256 ? 0 : size;
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(entry);
    bodies.push(data);
  }
  return Buffer.concat([header, ...entries, ...bodies]);
}

const out = path.join(__dirname, '..', 'icons');
fs.mkdirSync(out, { recursive: true });
const sizes = [32, 128, 256];
const pngs = sizes.map((size) => ({ size, data: render(size) }));
for (const { size, data } of pngs) {
  const name = size === 256 ? 'icon.png' : `${size}x${size}.png`;
  fs.writeFileSync(path.join(out, name), data);
}
fs.writeFileSync(path.join(out, '128x128@2x.png'), pngs[2].data);
fs.writeFileSync(path.join(out, 'icon.ico'), encodeIco(pngs));
console.log('icons written to', out);
