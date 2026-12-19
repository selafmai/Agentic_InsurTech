import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

export type GlobalConfig = {
  settlement: { max_latency_seconds: number };
  oracle: { stale_after_seconds: number };
  xai: { min_pass_rate: number; cert: { ttl_days: number } };
};

const CONFIG_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "config"
);

let cached: GlobalConfig | null = null;

export function loadGlobalConfig(): GlobalConfig {
  if (cached) return cached;
  const raw = readFileSync(path.join(CONFIG_DIR, "global.yaml"), "utf8");
  cached = YAML.parse(raw) as GlobalConfig;
  return cached;
}

export function settlementMaxLatencySeconds(): number {
  return loadGlobalConfig().settlement.max_latency_seconds;
}

export function xaiMinPassRate(): number {
  return loadGlobalConfig().xai.min_pass_rate;
}