import fs from 'fs';
import zlib from 'zlib';
import path from 'path';

// CRC32 table
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);

  const toCrc = Buffer.concat([typeBuf, data]);
  const crcVal = crc32(toCrc);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crcVal, 0);

  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function createPNG(width, height, pixelFn) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 6; // color type: RGBA
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  // Raw scanlines: width * 4 bytes + 1 filter byte per line
  const rawData = Buffer.alloc(height * (1 + width * 4));
  let offset = 0;

  for (let y = 0; y < height; y++) {
    rawData[offset++] = 0; // Filter: None
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = pixelFn(x / (width - 1 || 1), y / (height - 1 || 1), x, y, width, height);
      rawData[offset++] = Math.max(0, Math.min(255, Math.round(r)));
      rawData[offset++] = Math.max(0, Math.min(255, Math.round(g)));
      rawData[offset++] = Math.max(0, Math.min(255, Math.round(b)));
      rawData[offset++] = Math.max(0, Math.min(255, Math.round(a)));
    }
  }

  const compressed = zlib.deflateSync(rawData);
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function renderOdenIcon(nx, ny, x, y, size) {
  // Center is (0.5, 0.5)
  const cx = 0.5;
  const cy = 0.5;
  const dx = nx - cx;
  const dy = ny - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Background rounded rect
  const cornerRadius = 0.22;
  const qx = Math.max(0, Math.abs(dx) - (0.5 - cornerRadius));
  const qy = Math.max(0, Math.abs(dy) - (0.5 - cornerRadius));
  const cornerDist = Math.sqrt(qx * qx + qy * qy);

  if (cornerDist > cornerRadius) {
    return [0, 0, 0, 0]; // Transparent outside icon bounds
  }

  // Base background dark shade
  let r = 12;
  let g = 13;
  let b = 14;
  let a = 255;

  // Background border highlight
  if (Math.abs(cornerDist - cornerRadius) < (1.5 / size) ||
      (qx === 0 && Math.abs(Math.abs(dy) - 0.49) < (1.5 / size)) ||
      (qy === 0 && Math.abs(Math.abs(dx) - 0.49) < (1.5 / size))) {
    r = 45;
    g = 45;
    b = 45;
  }

  // Central radial amber aura
  if (dist < 0.45) {
    const aura = Math.pow(1 - dist / 0.45, 2) * 0.4;
    r = r * (1 - aura) + 245 * aura;
    g = g * (1 - aura) + 158 * aura;
    b = b * (1 - aura) + 11 * aura;
  }

  // Hexagon math
  const hexRadius = 0.32;
  const innerHexRadius = 0.30;
  const angle = Math.atan2(dy, dx);
  // Hexagon distance formula in polar coordinates
  const hexDist = dist * Math.cos((Math.abs(angle) % (Math.PI / 3)) - (Math.PI / 6));

  // Outer Hexagon stroke
  if (hexDist >= innerHexRadius && hexDist <= hexRadius) {
    const t = (hexDist - innerHexRadius) / (hexRadius - innerHexRadius);
    r = 245 * (1 - t) + 217 * t;
    g = 158 * (1 - t) + 119 * t;
    b = 11 * (1 - t) + 6 * t;
  }

  // 6 Radial connecting struts from center to hex vertices
  for (let i = 0; i < 6; i++) {
    const vAngle = (i * Math.PI) / 3;
    const vx = Math.cos(vAngle);
    const vy = Math.sin(vAngle);
    // Projection of (dx, dy) onto (vx, vy)
    const proj = dx * vx + dy * vy;
    if (proj > 0.06 && proj < 0.34) {
      const perpDist = Math.abs(dx * vy - dy * vx);
      if (perpDist < (size > 32 ? 0.015 : 0.035)) {
        r = 245;
        g = 158;
        b = 11;
      }
    }
  }

  // 6 Vertex Nodes
  for (let i = 0; i < 6; i++) {
    const vAngle = (i * Math.PI) / 3;
    const vx = cx + hexRadius * Math.cos(vAngle) / Math.cos(Math.PI / 6);
    const vy = cy + hexRadius * Math.sin(vAngle) / Math.cos(Math.PI / 6);
    const nodeDist = Math.sqrt((nx - vx) * (nx - vx) + (ny - vy) * (ny - vy));
    const nodeR = size > 32 ? 0.035 : 0.055;
    if (nodeDist <= nodeR) {
      if (nodeDist <= nodeR * 0.5) {
        r = 254;
        g = 243;
        b = 199;
      } else {
        r = 245;
        g = 158;
        b = 11;
      }
    }
  }

  // Center Iris / Core Node
  const coreRadius = size > 32 ? 0.09 : 0.12;
  if (dist <= coreRadius) {
    if (dist <= coreRadius * 0.35) {
      r = 255;
      g = 255;
      b = 255;
    } else if (dist <= coreRadius * 0.7) {
      r = 245;
      g = 158;
      b = 11;
    } else {
      r = 20;
      g = 20;
      b = 20;
    }
  }

  return [r, g, b, a];
}

// Generate ICO file containing PNGs
function createICO(pngBuffers) {
  const count = pngBuffers.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO type 1
  header.writeUInt16LE(count, 4); // count

  const dirEntries = [];
  let offset = 6 + count * 16;

  for (const item of pngBuffers) {
    const entry = Buffer.alloc(16);
    entry[0] = item.width >= 256 ? 0 : item.width;
    entry[1] = item.height >= 256 ? 0 : item.height;
    entry[2] = 0; // color count
    entry[3] = 0; // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(item.buffer.length, 8); // size in bytes
    entry.writeUInt32LE(offset, 12); // file offset

    dirEntries.push(entry);
    offset += item.buffer.length;
  }

  return Buffer.concat([header, ...dirEntries, ...pngBuffers.map(b => b.buffer)]);
}

const outDir = path.resolve('public');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const sizes = [
  { name: 'favicon-16x16.png', size: 16 },
  { name: 'favicon-32x32.png', size: 32 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'android-chrome-192x192.png', size: 192 },
  { name: 'android-chrome-512x512.png', size: 512 }
];

const icoBuffers = [];

for (const { name, size } of sizes) {
  const png = createPNG(size, size, (nx, ny, x, y, w, h) => renderOdenIcon(nx, ny, x, y, size));
  fs.writeFileSync(path.join(outDir, name), png);
  console.log(`Generated ${name} (${size}x${size})`);

  if (size === 16 || size === 32 || size === 48) {
    icoBuffers.push({ width: size, height: size, buffer: png });
  }
}

// Write favicon.ico
const ico = createICO(icoBuffers);
fs.writeFileSync(path.join(outDir, 'favicon.ico'), ico);
console.log('Generated favicon.ico with 16x16 and 32x32 embedded PNGs');
