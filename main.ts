// Tiny Robot Coffee Buddy Art Jam — entrypoint.
// Copies the shipped artwork (robot.png, 1024x1024 PNG) to /output/entry.png
// and self-checks the sealed gate: whole PNG, at most 1 MiB, 1024 by 1024.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "robot.png");
const outDir = "/output";
const out = join(outDir, "entry.png");

const buf = readFileSync(src);

// PNG signature check.
const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!buf.subarray(0, 8).equals(sig)) throw new Error("robot.png is not a PNG");

// IHDR: width and height are big-endian uint32 at bytes 16 and 20.
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`robot.png must be 1024x1024, got ${width}x${height}`);
}
if (buf.length > 1048576) {
  throw new Error(`robot.png exceeds 1 MiB: ${buf.length} bytes`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(out, buf);

// Read-back verification: the written file must be byte-identical to the
// shipped artwork, so the graded output is exactly the verified image.
const written = readFileSync(out);
if (!written.equals(buf)) throw new Error("entry.png differs from robot.png");
const sha = createHash("sha256").update(written).digest("hex");
console.log(`wrote ${out}: ${width}x${height} PNG, ${buf.length} bytes, sha256 ${sha}`);
