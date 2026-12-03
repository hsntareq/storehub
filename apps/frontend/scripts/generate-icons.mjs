// Generates the StoreHub PWA icons (icon-192.png, icon-512.png,
// icon-512-maskable.png) as a simplified "Checkout Wheel" — orange
// background, white scalloped awning, dark cart basket with slats, tick
// wheel — derived from the StoreHub logo. Zero dependencies: draws pixels
// in plain Node and encodes PNGs by hand (zlib + CRC32).
//
// Why a generator: the GitHub snapshot push used for this repo only carries
// UTF-8 text files, so binary PNGs cannot be committed. The icons are
// generated at build/dev time instead (see "icons"/"prebuild"/"predev"
// scripts in package.json) and are git-ignored.
//
// Usage: node scripts/generate-icons.mjs
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ORANGE = [232, 106, 23]; // #E86A17 — StoreHub brand
const NAVY = [31, 41, 55]; // dark cart
const WHITE = [255, 255, 255];

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "icons");

// --- CRC32 (PNG chunks) ---
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(width, height, rgb) {
  const raw = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 3)] = 0; // filter: none
    rgb.copy(raw, y * (1 + width * 3) + 1, y * width * 3, (y + 1) * width * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// --- 2D helpers (coordinates in 0..1 of the canvas) ---
function distToSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((px - x1) * dx + (py - y1) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
function inRoundedRect(x, y, x0, y0, x1, y1, r) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.max(x0 + r, Math.min(x, x1 - r));
  const cy = Math.max(y0 + r, Math.min(y, y1 - r));
  return (
    Math.hypot(x - cx, y - cy) <= r || (x >= x0 + r && x <= x1 - r) || (y >= y0 + r && y <= y1 - r)
  );
}

// Draw the Checkout Wheel at `size` px. `scale` shrinks the art about the
// centre (0.8 for the maskable icon so it survives the safe-zone crop).
// Renders at 2x and downsamples for smooth edges.
function render(size, scale) {
  const ss = 2;
  const w = size * ss;
  const px = new Float32Array(w * w * 3);
  const set = (x, y, c) => {
    const i = (y * w + x) * 3;
    px[i] = c[0];
    px[i + 1] = c[1];
    px[i + 2] = c[2];
  };
  const fill = (test, color) => {
    for (let y = 0; y < w; y++) {
      const v = (y + 0.5) / w;
      for (let x = 0; x < w; x++) {
        if (test((x + 0.5) / w, v)) set(x, y, color);
      }
    }
  };
  const T = (x, y) => [0.5 + (x - 0.5) * scale, 0.5 + (y - 0.5) * scale];

  fill(() => true, ORANGE);

  // Awning: white bar with a scalloped lower edge.
  {
    const [ax0, ay0] = T(0.21, 0.19);
    const [ax1, ay1] = T(0.79, 0.295);
    const r = 0.03 * scale;
    fill((x, y) => inRoundedRect(x, y, ax0, ay0, ax1, ay1, r), WHITE);
    // Orange scallop cut-outs along the bottom edge leave white lobes.
    for (const cxF of [0.335, 0.5, 0.665]) {
      const [cx, cy] = T(cxF, 0.295);
      const cr = 0.05 * scale;
      fill((x, y) => Math.hypot(x - cx, y - cy) <= cr && y >= cy - cr * 0.4, ORANGE);
    }
  }
  // Handle: dark diagonal bar on the left.
  {
    const [x1, y1] = T(0.135, 0.315);
    const [x2, y2] = T(0.235, 0.465);
    fill((x, y) => distToSeg(x, y, x1, y1, x2, y2) <= 0.027 * scale, NAVY);
  }
  // Basket: dark trapezoid, wide top / narrow bottom.
  {
    const topY = T(0, 0.44)[1];
    const botY = T(0, 0.72)[1];
    const topX0 = T(0.27, 0)[0];
    const topX1 = T(0.83, 0)[0];
    const botX0 = T(0.345, 0)[0];
    const botX1 = T(0.755, 0)[0];
    fill((x, y) => {
      if (y < topY || y > botY) return false;
      const t = (y - topY) / (botY - topY);
      const lx = topX0 + (botX0 - topX0) * t;
      const rx = topX1 + (botX1 - topX1) * t;
      return x >= lx && x <= rx;
    }, NAVY);
  }
  // Slats: three white vertical bars inside the basket.
  for (const cxF of [0.44, 0.545, 0.65]) {
    const [cx, y0] = T(cxF, 0.505);
    const [, y1] = T(0, 0.655);
    const hw = 0.024 * scale;
    const rr = 0.024 * scale;
    fill((x, y) => inRoundedRect(x, y, cx - hw, y0, cx + hw, y1, rr), WHITE);
  }
  // Front wheel: white disc with an orange tick.
  {
    const [cx, cy] = T(0.325, 0.835);
    const r = 0.088 * scale;
    fill((x, y) => Math.hypot(x - cx, y - cy) <= r, WHITE);
    const [tx1, ty1] = T(0.28, 0.835);
    const [tx2, ty2] = T(0.315, 0.872);
    const [tx3, ty3] = T(0.385, 0.79);
    const th = 0.015 * scale;
    fill(
      (x, y) => distToSeg(x, y, tx1, ty1, tx2, ty2) <= th || distToSeg(x, y, tx2, ty2, tx3, ty3) <= th,
      ORANGE,
    );
  }
  // Rear wheel: dark disc.
  {
    const [cx, cy] = T(0.705, 0.835);
    const r = 0.048 * scale;
    fill((x, y) => Math.hypot(x - cx, y - cy) <= r, NAVY);
  }

  // Downsample ss x ss -> 1x1 by averaging.
  const out = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let dy = 0; dy < ss; dy++) {
        for (let dx = 0; dx < ss; dx++) {
          const i = ((y * ss + dy) * w + (x * ss + dx)) * 3;
          r += px[i];
          g += px[i + 1];
          b += px[i + 2];
        }
      }
      const n = ss * ss;
      const o = (y * size + x) * 3;
      out[o] = Math.round(r / n);
      out[o + 1] = Math.round(g / n);
      out[o + 2] = Math.round(b / n);
    }
  }
  return encodePNG(size, size, out);
}

mkdirSync(OUT_DIR, { recursive: true });
for (const [name, size, scale] of [
  ["icon-192.png", 192, 1],
  ["icon-512.png", 512, 1],
  ["icon-512-maskable.png", 512, 0.8],
]) {
  const png = render(size, scale);
  writeFileSync(join(OUT_DIR, name), png);
  console.log(`wrote ${name} (${png.length} bytes)`);
}
