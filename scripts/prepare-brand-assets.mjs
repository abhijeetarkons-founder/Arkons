/**
 * Derives web-ready files from the official Arkons artwork in brand-source/.
 * The artwork is only cropped to its bounds, scaled proportionally and keyed
 * off its black backdrop (black becomes transparency). Nothing is redrawn or recoloured.
 *
 *   node scripts/prepare-brand-assets.mjs
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const SRC = "brand-source";
const OUT = "public/brand";
await mkdir(OUT, { recursive: true });

/** Converts a logo on pure black into the same logo on transparency. */
async function keyBlack(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const a = max < 8 ? 0 : max; // drop compression noise in the backdrop
    out[j + 3] = a;
    if (a) for (let c = 0; c < 3; c++) out[j + c] = Math.min(255, Math.round((data[i + c] * 255) / a));
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } });
}

const lockup = await (await keyBlack(`${SRC}/full-wordmark-logo.png`)).png().toBuffer();
const trimmed = await sharp(lockup).trim({ threshold: 12 }).png().toBuffer();
const meta = await sharp(trimmed).metadata();
console.log("lockup", meta.width, meta.height);
await sharp(trimmed).resize({ width: 900 }).webp({ quality: 92, alphaQuality: 95 }).toFile(`${OUT}/arkons-logo.webp`);
await sharp(trimmed).resize({ width: 900 }).png({ compressionLevel: 9 }).toFile(`${OUT}/arkons-logo.png`);

// Site icons (favicon, Google, phones) are built from the circle logo by scripts/prepare-icons.mjs.

// Social sharing image, the full lockup on its own black field.
const og = await sharp(`${SRC}/full-wordmark-logo.png`).resize({ width: 1200 }).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#000" } })
  .composite([{ input: og, gravity: "centre" }])
  .png({ palette: true, quality: 90 })
  .toFile("src/app/opengraph-image.png");

