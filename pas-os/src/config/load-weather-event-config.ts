import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { resolveConfigRoot } from "./paths.js";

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
  configRoot = resolveConfigRoot(),
): WeatherEventProductConfig {
  const path = join(configRoot, "products/weather-event.yaml");
  const raw = readFileSync(path, "utf8");
  return parseYaml(raw) as WeatherEventProductConfig;
}