// png.mjs — 零依赖 PNG 生成（apple-touch-icon，与 favicon 同源设计）
import { deflateSync } from 'node:zlib';

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (const b of buf) crc = table[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

export function makeIconPng(size = 180) {
  // 背景 hsl(217 16% 16.5%) ≈ #222833；accent hsl(36 69% 71%) ≈ #dfb381
  const bg = [34, 40, 51];
  const accent = [223, 179, 129];
  const raw = Buffer.alloc(size * (size * 3 + 1));
  const corner = 20;
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 3 + 1);
    raw[rowStart] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      // 圆角裁剪
      let inside = true;
      const dx = x < corner ? corner - x : x >= size - corner ? x - (size - corner - 1) : 0;
      const dy = y < corner ? corner - y : y >= size - corner ? y - (size - corner - 1) : 0;
      if (dx > 0 && dy > 0 && dx * dx + dy * dy > corner * corner) inside = false;
      // 房形标记（与 favicon.svg 同源几何：M16 5 L27 16 H21.5 V26 H10.5 V16 H5，×5.625）
      let px = 0;
      if (inside) {
        const apex = 28, eave = 90, cx = 90;
        if (y >= apex && y <= eave && Math.abs(x - cx) <= (y - apex)) px = 1;
        if (y > eave && y <= 146 && x >= 59 && x <= 121) px = 1;
        if (y > 146 && y < 152 && x >= 59 && x <= 121) px = 1; // 底部小圆角余量
      }
      const c = px ? accent : bg;
      const o = rowStart + 1 + x * 3;
      raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit, RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
