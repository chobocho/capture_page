const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(data) {
  let crc = 0xFFFFFFFF;
  const table = new Int32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  for (let i = 0; i < data.length; i++) {
    crc = table[(crc ^ data[i]) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function makeChunk(type, data) {
  const typeAndData = Buffer.concat([Buffer.from(type), data]);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([len, typeAndData, crc]);
}

function createIconPng(size) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rawData = Buffer.alloc(size * (1 + size * 4));
  const cx = size / 2, cy = size / 2;
  const outerR = size * 0.42;
  const innerR = size * 0.25;
  const lensR = size * 0.18;
  const cornerR = size * 0.12;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    rawData[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      const px = rowStart + 1 + x * 4;
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);

      // Rounded rectangle body
      const margin = size * 0.08;
      const inBody = x >= margin && x < size - margin && y >= margin + size * 0.05 && y < size - margin;

      if (!inBody) {
        rawData[px] = 0;
        rawData[px + 1] = 0;
        rawData[px + 2] = 0;
        rawData[px + 3] = 0; // transparent
      } else if (dist <= lensR) {
        // Lens center - dark blue
        rawData[px] = 26;
        rawData[px + 1] = 27;
        rawData[px + 2] = 46;
        rawData[px + 3] = 255;
      } else if (dist <= innerR) {
        // Lens ring - white
        rawData[px] = 230;
        rawData[px + 1] = 232;
        rawData[px + 2] = 240;
        rawData[px + 3] = 255;
      } else if (dist <= outerR && y < cy + size * 0.1) {
        // Flash area top
        rawData[px] = 160;
        rawData[px + 1] = 255;
        rawData[px + 2] = 210;
        rawData[px + 3] = 255;
      } else {
        // Camera body - mint green
        rawData[px] = 124;
        rawData[px + 1] = 249;
        rawData[px + 2] = 195;
        rawData[px + 3] = 255;
      }
    }
  }

  const compressed = zlib.deflateSync(rawData);
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

const outDir = path.resolve(__dirname, '..', 'public', 'icons');
[16, 32, 48, 128].forEach(size => {
  const png = createIconPng(size);
  fs.writeFileSync(path.join(outDir, `icon-${size}.png`), png);
  console.log(`Created icon-${size}.png (${png.length} bytes)`);
});
