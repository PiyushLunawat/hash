/**
 * Generates minimal valid PNG icons for PWA using only Node.js built-ins.
 * No canvas, no sharp, no extra deps.
 */
import { writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import { deflateSync } from "zlib";

const __dir = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(__dir, "../public");

function u32be(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n, 0);
  return b;
}

async function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) {
    c ^= byte;
    for (let j = 0; j < 8; j++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBytes = Buffer.from(type, "ascii");
  const crcInput = Buffer.concat([typeBytes, data]);
  return Buffer.concat([
    u32be(data.length),
    typeBytes,
    data,
    u32be(crc32(crcInput)),
  ]);
}

/**
 * Creates a PNG with:
 *  - solid bg color
 *  - a centered "#" drawn as pixel art (9×9 pixel grid, scaled)
 */
function makePNG(size, bg = [0x17, 0x17, 0x17], fg = [0xf0, 0xf0, 0xf0]) {
  // PNG signature
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR
  const ihdr = pngChunk(
    "IHDR",
    Buffer.concat([
      u32be(size), // width
      u32be(size), // height
      Buffer.from([8, 2, 0, 0, 0]), // 8-bit RGB, deflate, no filter, no interlace
    ]),
  );

  // "#" pixel art pattern (11 cols × 11 rows, 1=fg 0=bg)
  // Simple hash symbol
  const pattern = [
    [0,0,0,1,0,0,0,1,0,0,0],
    [0,0,0,1,0,0,0,1,0,0,0],
    [0,1,1,1,1,1,1,1,1,1,0],
    [0,0,0,1,0,0,0,1,0,0,0],
    [0,0,0,1,0,0,0,1,0,0,0],
    [0,1,1,1,1,1,1,1,1,1,0],
    [0,0,0,1,0,0,0,1,0,0,0],
    [0,0,0,1,0,0,0,1,0,0,0],
  ];

  const patH = pattern.length;    // 8
  const patW = pattern[0].length; // 11

  // Scale factor so pattern fills ~55% of the icon
  const scale = Math.floor((size * 0.55) / Math.max(patH, patW));
  const drawW = patW * scale;
  const drawH = patH * scale;
  const offX = Math.floor((size - drawW) / 2);
  const offY = Math.floor((size - drawH) / 2);

  // Build raw pixel rows (RGB, no alpha)
  const rawRows = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(3 * size);
    for (let x = 0; x < size; x++) {
      const px = x - offX;
      const py = y - offY;
      const col = Math.floor(px / scale);
      const row_ = Math.floor(py / scale);
      const isFg =
        px >= 0 && py >= 0 &&
        col < patW && row_ < patH &&
        pattern[row_][col] === 1;
      const color = isFg ? fg : bg;
      row[x * 3 + 0] = color[0];
      row[x * 3 + 1] = color[1];
      row[x * 3 + 2] = color[2];
    }
    // PNG filter byte 0 (None) prepended to each row
    rawRows.push(Buffer.concat([Buffer.from([0]), row]));
  }

  const raw = Buffer.concat(rawRows);
  const compressed = deflateSync(raw, { level: 9 });
  const idat = pngChunk("IDAT", compressed);
  const iend = pngChunk("IEND", Buffer.alloc(0));

  return Buffer.concat([sig, ihdr, idat, iend]);
}

for (const size of [192, 512]) {
  const png = makePNG(size);
  const dest = resolve(publicDir, `icon-${size}.png`);
  writeFileSync(dest, png);
  console.log(`Generated ${dest} (${png.length} bytes)`);
}
