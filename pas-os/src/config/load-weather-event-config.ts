import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../..");

export type ComparisonOp = "gte" | "gt" | "lte" | "lt" | "eq";

export interface ParametricTrigger {
  id: string;
  condition: {
    metric: string;
    op: ComparisonOp;
    value: number;
    geofence?: string;
    window?: string;
    duration_minutes?: number;
  };
  payout: Record<string, unknown>;
}

export interface WeatherEventProductConfig {
  productId: string;
  demo: string;
  parametric_triggers: ParametricTrigger[];
  zero_party_schema: {
    required: string[];
    sensitivity_enum: string[];
  };
  nudge_rules: Array<Record<string, unknown>>;
  xai_stress_vectors: string[];
}

export function loadWeatherEventConfig(
  baseDir = repoRoot,
): WeatherEventProductConfig {
  const path = join(baseDir, "config/products/weather-event.yaml");
  const raw = readFileSync(path, "utf8");
  return parseYaml(raw) as WeatherEventProductConfig;
}