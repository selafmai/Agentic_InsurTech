import { cpSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const demoDist = path.join(root, "demo-web", "dist");
const publicDir = path.join(root, "public");

if (!existsSync(path.join(demoDist, "index.html"))) {
  console.error("copy-publish-assets: run demo-web build first (missing demo-web/dist/index.html)");
  process.exit(1);
}

mkdirSync(publicDir, { recursive: true });
cpSync(demoDist, publicDir, { recursive: true, force: true });
console.log(`copy-publish-assets: synced demo-web/dist → public/`);