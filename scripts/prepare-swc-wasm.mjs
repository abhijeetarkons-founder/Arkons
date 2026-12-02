/**
 * Runs after `npm install`.
 *
 * On hosts whose glibc is older than Next.js's native compiler needs (Hostinger's build
 * servers, for example), Next falls back to the WebAssembly compiler. Next 16 then looks
 * for it only in node_modules/next/wasm and otherwise downloads it mid-build, which can fail.
 * This copies the installed @next/swc-wasm-nodejs there so no download is ever needed.
 */
import { cpSync, existsSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);

try {
  const source = dirname(require.resolve("@next/swc-wasm-nodejs/package.json"));
  const nextDir = dirname(require.resolve("next/package.json"));
  const target = join(nextDir, "wasm", "@next", "swc-wasm-nodejs");
  const version = (p) => JSON.parse(readFileSync(join(p, "package.json"), "utf8")).version;

  if (existsSync(join(target, "package.json")) && version(target) === version(source)) process.exit(0);
  rmSync(target, { recursive: true, force: true });
  cpSync(source, target, { recursive: true });
  console.log(`[prepare-swc-wasm] WebAssembly compiler ${version(source)} ready for Next.js ${version(nextDir)}`);
} catch (e) {
  // Never block an install over this; the native compiler works on most machines.
  console.warn(`[prepare-swc-wasm] skipped: ${e instanceof Error ? e.message : e}`);
}
