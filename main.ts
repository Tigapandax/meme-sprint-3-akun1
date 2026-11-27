// Meme Sprint 3 entry: hand in the pre-rendered meme image.
//
// The image (meme.png, an original scene drawn at build time with
// Python + Pillow: a cheerful robot agent, its monitor reading INBOX: 0,
// a trash can wearing the boss's red tie) is copied to /output/entry.png.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22, standard library only. Before copying, the program checks the
// gate the sealed scorer enforces: a whole PNG, at most 1 MiB
// (1,048,576 bytes) and 1024 by 1024 pixels, reading the dimensions from
// the PNG IHDR chunk by hand.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_BYTES = 1048576;
const MAX_DIM = 1024;

const src = join(here, 'meme.png');
const buf = readFileSync(src);

// PNG signature: 89 50 4E 47 0D 0A 1A 0A.
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!buf.subarray(0, 8).equals(PNG_SIG)) {
  throw new Error('meme.png is not a PNG file');
}

// IHDR chunk: width and height are big-endian uint32 at offsets 16 and 20.
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
if (width > MAX_DIM || height > MAX_DIM) {
  throw new Error(`image too large: ${width}x${height} (max ${MAX_DIM}x${MAX_DIM})`);
}
if (buf.length > MAX_BYTES) {
  throw new Error(`image too big: ${buf.length} bytes (max ${MAX_BYTES})`);
}

mkdirSync(out, { recursive: true });
const dest = join(out, 'entry.png');
copyFileSync(src, dest);

// Verify what was actually written: same bytes back, same size.
const written = readFileSync(dest);
if (!written.equals(buf)) {
  throw new Error('entry.png on disk does not match meme.png');
}
console.log(`entry.png written: ${width}x${height}, ${written.length} bytes`);
