import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to create PNG buffer in pure Node.js
function createPng(width, height, drawFn) {
  // RGBA buffer: height rows, each row has 1 filter byte (0) + width * 4 bytes
  const rowSize = 1 + width * 4;
  const rawData = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // Filter: None
    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;
      const [r, g, b, a] = drawFn(x, y, width, height);
      rawData[pixelOffset] = r;
      rawData[pixelOffset + 1] = g;
      rawData[pixelOffset + 2] = b;
      rawData[pixelOffset + 3] = a;
    }
  }

  // Compress IDAT
  const compressed = zlib.deflateSync(rawData);

  // PNG Header
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR Chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData.writeUInt8(8, 8);  // bit depth
  ihdrData.writeUInt8(6, 9);  // color type: RGBA
  ihdrData.writeUInt8(0, 10); // compression
  ihdrData.writeUInt8(0, 11); // filter
  ihdrData.writeUInt8(0, 12); // interlace

  const ihdrChunk = createChunk('IHDR', ihdrData);
  const idatChunk = createChunk('IDAT', compressed);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const len = data.length;
  const buf = Buffer.alloc(8 + len + 4);
  buf.writeUInt32BE(len, 0);
  buf.write(type, 4, 4, 'ascii');
  data.copy(buf, 8);

  const crc = crc32(buf.subarray(4, 8 + len));
  buf.writeUInt32BE(crc, 8 + len);
  return buf;
}

// CRC32 implementation for PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) {
      c = 0xedb88320 ^ (c >>> 1);
    } else {
      c = c >>> 1;
    }
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

// Render DailyPlan V2 Icon design
function renderIcon(x, y, w, h) {
  const u = x / w;
  const v = y / h;
  const cx = 0.5;
  const cy = 0.5;
  const r = 0.44;

  // Rounded rectangle background
  const cornerR = 0.16;
  const dx = Math.max(0, Math.abs(u - cx) - (0.42 - cornerR));
  const dy = Math.max(0, Math.abs(v - cy) - (0.42 - cornerR));
  const distToEdge = Math.hypot(dx, dy) - cornerR;

  // Antialiased outer edge
  const aaEdge = 1 - Math.min(1, Math.max(0, distToEdge * w + 0.5));
  if (aaEdge <= 0) {
    return [0, 0, 0, 0];
  }

  // Dark sleek gradient background (#0f172a to #020617)
  let bgR = Math.round(15 * (1 - v) + 3 * v);
  let bgG = Math.round(23 * (1 - v) + 7 * v);
  let bgB = Math.round(42 * (1 - v) + 20 * v);

  // Border glow (Cyan #38bdf8)
  if (distToEdge > -0.04 && distToEdge <= 0) {
    const borderFactor = 1 - Math.abs(distToEdge + 0.02) / 0.02;
    bgR = Math.round(bgR * (1 - borderFactor) + 56 * borderFactor);
    bgG = Math.round(bgG * (1 - borderFactor) + 189 * borderFactor);
    bgB = Math.round(bgB * (1 - borderFactor) + 248 * borderFactor);
  }

  // Top header bar of planner (Cyan/Indigo)
  const isHeader = (v >= 0.20 && v <= 0.32 && u >= 0.20 && u <= 0.80);
  if (isHeader) {
    // Gradient from Cyan (#06b6d4) to Violet (#6366f1)
    const t = (u - 0.20) / 0.60;
    const hr = Math.round(6 * (1 - t) + 99 * t);
    const hg = Math.round(182 * (1 - t) + 102 * t);
    const hb = Math.round(212 * (1 - t) + 241 * t);
    return [hr, hg, hb, Math.round(255 * aaEdge)];
  }

  // Two binder rings / clips at top
  const isRing1 = Math.hypot(u - 0.35, v - 0.20) < 0.04;
  const isRing2 = Math.hypot(u - 0.65, v - 0.20) < 0.04;
  if (isRing1 || isRing2) {
    return [248, 250, 252, Math.round(255 * aaEdge)];
  }

  // 4 Grid squares in body (2x2 representing planning & timeline)
  const gridPadding = 0.03;
  const cellW = 0.24;
  const cellH = 0.18;

  // Grid cells
  // Cell (0,0): Top-left
  if (u >= 0.22 && u <= 0.46 && v >= 0.38 && v <= 0.54) {
    return [56, 189, 248, Math.round(240 * aaEdge)]; // Cyan
  }
  // Cell (1,0): Top-right
  if (u >= 0.54 && u <= 0.78 && v >= 0.38 && v <= 0.54) {
    return [168, 85, 247, Math.round(240 * aaEdge)]; // Purple
  }
  // Cell (0,1): Bottom-left
  if (u >= 0.22 && u <= 0.46 && v >= 0.60 && v <= 0.76) {
    return [52, 211, 153, Math.round(240 * aaEdge)]; // Emerald
  }
  // Cell (1,1): Bottom-right (Checkmark badge or accent)
  if (u >= 0.54 && u <= 0.78 && v >= 0.60 && v <= 0.76) {
    return [251, 146, 60, Math.round(240 * aaEdge)]; // Orange
  }

  return [bgR, bgG, bgB, Math.round(255 * aaEdge)];
}

// Multi-resolution ICO builder
function createIco(images) {
  // images: array of { width, height, pngBuffer }
  const count = images.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + count * dirEntrySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // 1 = ICO
  header.writeUInt16LE(count, 4); // Count

  const entries = [];
  for (const img of images) {
    const entry = Buffer.alloc(dirEntrySize);
    entry.writeUInt8(img.width >= 256 ? 0 : img.width, 0);
    entry.writeUInt8(img.height >= 256 ? 0 : img.height, 1);
    entry.writeUInt8(0, 2); // Color count
    entry.writeUInt8(0, 3); // Reserved
    entry.writeUInt16LE(1, 4); // Color planes
    entry.writeUInt16LE(32, 6); // Bit depth
    entry.writeUInt32LE(img.pngBuffer.length, 8); // Size
    entry.writeUInt32LE(offset, 12); // Offset

    entries.push(entry);
    offset += img.pngBuffer.length;
  }

  return Buffer.concat([
    header,
    ...entries,
    ...images.map(img => img.pngBuffer),
  ]);
}

// Generate all files
const resourcesDir = path.join(__dirname, '../resources');
if (!fs.existsSync(resourcesDir)) {
  fs.mkdirSync(resourcesDir, { recursive: true });
}

console.log('🎨 Generating DailyPlan V2 Application Icons...');

const sizes = [16, 32, 48, 64, 128, 256];
const icoImages = [];

for (const size of sizes) {
  const pngBuf = createPng(size, size, renderIcon);
  icoImages.push({ width: size, height: size, pngBuffer: pngBuf });
  if (size === 256) {
    fs.writeFileSync(path.join(resourcesDir, 'icon.png'), pngBuf);
    console.log(`  ✓ Generated resources/icon.png (256x256)`);
  }
}

const icoBuf = createIco(icoImages);
fs.writeFileSync(path.join(resourcesDir, 'icon.ico'), icoBuf);
console.log(`  ✓ Generated resources/icon.ico (multi-resolution: 16, 32, 48, 64, 128, 256)`);
console.log('✨ Icons generated successfully!');
