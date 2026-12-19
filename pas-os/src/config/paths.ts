import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Config dir for gitops YAML — works in local dev and serverless deploy. */
export function resolveConfigRoot(): string {
  const cwdConfig = path.join(process.cwd(), "config");
  if (existsSync(cwdConfig)) {
    return cwdConfig;
  }
  const fromDist = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../config",
  );
  if (existsSync(fromDist)) {
    return fromDist;
  }
  return cwdConfig;
}

export function resolvePublicDir(): string {
  const candidates = [
    path.join(process.cwd(), "public"),
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public"),
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../demo-web/dist"),
  ];
  for (const dir of candidates) {
    if (existsSync(path.join(dir, "index.html"))) {
      return dir;
    }
  }
  return candidates[0]!;
}