/**
 * Builds the site icons (browser tab, Google search results, phones) from the official
 * circle logo in brand-source/circle-logo.webp. The artwork is only cropped to its circle;
 * the white corners outside the circle become transparent. Nothing is redrawn or recoloured.
 *
 *   node scripts/prepare-icons.mjs
 */
import sharp from "sharp";
import { writeFile } from "node:fs/promises";

const SRC = "brand-source/circle-logo.webp";
// Circle centre and radius in the source image, measured from its edges (slightly inside the edge to drop the white fringe)
const CX = 625.5;
const CY = 622;
const R = 607;
const NAVY = "#0A0F1C";

const side = R * 2;
const cropped = await sharp(SRC)
  .extract({ left: Math.round(CX - R), top: Math.round(CY - R), width: side, height: side })
  .png()
  .toBuffer();
const mask = Buffer.from(`<svg width="${side}" height="${side}"><circle cx="${R}" cy="${R}" r="${R}" fill="#fff"/></svg>`);
const circle = await sharp(cropped).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();

const round = (size) => sharp(circle).resize(size, size, { kernel: "lanczos3" }).png({ compressionLevel: 9 }).toBuffer();

// Google uses a square icon whose size is a multiple of 48px
await writeFile("src/app/icon.png", await round(192));
// Phones fill transparency with black, so the home-screen icon sits on the brand navy
await sharp(circle).resize(156, 156).extend({ top: 12, bottom: 12, left: 12, right: 12, background: NAVY }).flatten({ background: NAVY }).png().toFile("src/app/apple-icon.png");
// For the web app manifest
await writeFile("public/icon-512.png", await round(512));

// favicon.ico with 16, 32 and 48 px images (PNG-compressed entries, supported by all current browsers)
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map(round));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const entries = sizes.map((size, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(size, 0); // width
  e.writeUInt8(size, 1); // height
  e.writeUInt8(0, 2); // palette
  e.writeUInt8(0, 3); // reserved
  e.writeUInt16LE(1, 4); // colour planes
  e.writeUInt16LE(32, 6); // bits per pixel
  e.writeUInt32LE(pngs[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += pngs[i].length;
  return e;
});
await writeFile("src/app/favicon.ico", Buffer.concat([header, ...entries, ...pngs]));
console.log("icons written: favicon.ico (16/32/48), icon.png 192, apple-icon.png 180, icon-512.png");
