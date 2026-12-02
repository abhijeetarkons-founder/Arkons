/**
 * Prepares the founder photo and campaign screenshots in brand-source/ for the web.
 * Client campaign names are covered with grey bars. No metric, colour or figure is changed.
 *
 *   node scripts/prepare-work-assets.mjs
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("public/work", { recursive: true });

const redact = (w, h, x, width, rows, bg) =>
  Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${rows
      .map(([top, bottom, fill = bg]) => `<rect x="${x}" y="${top}" width="${width}" height="${bottom - top}" fill="${fill}"/><rect x="${x + 6}" y="${(top + bottom) / 2 - 8}" width="${Math.round(width * 0.62)}" height="16" rx="3" fill="#D3D8E0"/>`)
      .join("")}</svg>`,
  );

// Meta Ads Manager: campaign name column
await sharp("brand-source/work/meta-ads-manager.png")
  .composite([
    {
      input: redact(1666, 507, 108, 382, [[64, 116], [117, 168], [169, 220], [221, 271], [272, 323], [324, 375, "#EDEEF0"], [376, 427], [428, 440]], "#FFFFFF"),
      top: 0,
      left: 0,
    },
  ])
  .webp({ lossless: true })
  .toFile("public/work/meta-ads-manager.webp");

// Google Ads: campaign name column (type icons kept)
await sharp("brand-source/work/google-ads.png")
  .composite([
    {
      input: redact(1657, 637, 172, 350, [[188, 240], [243, 296], [299, 352], [355, 408], [411, 464], [467, 530], [534, 582], [585, 630]], "#FFFFFF"),
      top: 0,
      left: 0,
    },
  ])
  .webp({ lossless: true })
  .toFile("public/work/google-ads.webp");

await sharp("brand-source/work/ga4-snapshot.png").webp({ lossless: true }).toFile("public/work/ga4-snapshot.webp");

// Founder portrait, 4:5, centred on the subject
await sharp("brand-source/founder.jpg").extract({ left: 152, top: 0, width: 1003, height: 1254 }).resize(900).webp({ quality: 84 }).toFile("public/work/founder.webp");
console.log("done");
