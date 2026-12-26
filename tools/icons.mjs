// Minimalist receipt & split-line icon in deep blueprint teal (#1E5B66) on warm paper (#FCFAF7).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x1e5b66;
  const paper = 0xfcfaf7;
  const ink = 0x23201d;
  const accent = 0x1e5b66;
  const line = 0xd6d0c6;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      let color = bg;

      // Centered receipt sheet with subtle serrated bottom
      const left = 0.22;
      const right = 0.78;
      const top = 0.16;
      const teeth = 7;
      const toothPhase = ((u - left) / (right - left)) * teeth;
      const toothTri = 1 - Math.abs((toothPhase % 1) * 2 - 1);
      const bottom = 0.80 + toothTri * 0.045;

      if (u >= left && u <= right && v >= top && v <= bottom) {
        color = paper;
        // Top header bar
        if (v >= 0.24 && v <= 0.275 && u >= 0.30 && u <= 0.60) color = accent;
        // Item lines
        else if (v >= 0.34 && v <= 0.365 && u >= 0.30 && u <= 0.52) color = ink;
        else if (v >= 0.34 && v <= 0.365 && u >= 0.62 && u <= 0.70) color = ink;
        else if (v >= 0.42 && v <= 0.445 && u >= 0.30 && u <= 0.48) color = ink;
        else if (v >= 0.42 && v <= 0.445 && u >= 0.60 && u <= 0.70) color = ink;
        // Dashed divider
        else if (v >= 0.52 && v <= 0.535 && u >= 0.28 && u <= 0.72 && Math.floor(u * 26) % 2 === 0) color = line;
        // Split / total emphasis line
        else if (v >= 0.60 && v <= 0.64 && u >= 0.30 && u <= 0.70) color = accent;
        // Two small share pills
        else if (v >= 0.70 && v <= 0.73 && ((u >= 0.30 && u <= 0.46) || (u >= 0.54 && u <= 0.70))) color = line;
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
