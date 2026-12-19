import type {
  ParametricTrigger,
  WeatherEventProductConfig,
} from "../../config/load-weather-event-config.js";
import { loadWeatherEventConfig } from "../../config/load-weather-event-config.js";

export interface OracleSnapshot {
  precipMm1h: number;
  windGustKmh: number;
  uvIndex: number;
  uvHighMinutes?: number;
  capturedAt: string;
  staleAfterSeconds: number;
}

export interface TriggerEvaluationContext {
  insideVenueGeofence: boolean;
  withinEventWindow: boolean;
}

export interface MatchedTrigger {
  triggerId: string;
  payout: Record<string, unknown>;
  reason: string;
}

function compare(op: ParametricTrigger["condition"]["op"], a: number, b: number): boolean {
  switch (op) {
    case "gte":
      return a >= b;
    case "gt":
      return a > b;
    case "lte":
      return a <= b;
    case "lt":
      return a < b;
    case "eq":
      return a === b;
    default:
      return false;
  }
}

function metricValue(metric: string, oracle: OracleSnapshot): number {
  switch (metric) {
    case "precip_mm_1h":
      return oracle.precipMm1h;
    case "wind_gust_kmh":
      return oracle.windGustKmh;
    case "uv_index":
      return oracle.uvIndex;
    default:
      return NaN;
  }
}

function evaluateOne(
  trigger: ParametricTrigger,
  oracle: OracleSnapshot,
  ctx: TriggerEvaluationContext,
): MatchedTrigger | null {
  const { condition, payout, id } = trigger;

  if (condition.geofence === "venue" && !ctx.insideVenueGeofence) {
    return null;
  }
  if (condition.window === "event" && !ctx.withinEventWindow) {
    return null;
  }

  const value = metricValue(condition.metric, oracle);
  if (!Number.isFinite(value)) {
    return null;
  }

  if (condition.metric === "uv_index" && condition.duration_minutes != null) {
    const minutes = oracle.uvHighMinutes ?? 0;
    if (minutes < condition.duration_minutes) {
      return null;
    }
  }

  if (!compare(condition.op, value, condition.value)) {
    return null;
  }

  return {
    triggerId: id,
    payout,
    reason: `${condition.metric} ${condition.op} ${condition.value} (observed ${value})`,
  };
}

export function evaluateWeatherTriggers(
  oracle: OracleSnapshot,
  ctx: TriggerEvaluationContext,
  config: WeatherEventProductConfig = loadWeatherEventConfig(),
): MatchedTrigger[] {
  return config.parametric_triggers
    .map((t) => evaluateOne(t, oracle, ctx))
    .filter((m): m is MatchedTrigger => m !== null);
}

export function isOracleStale(oracle: OracleSnapshot, nowMs = Date.now()): boolean {
  const captured = Date.parse(oracle.capturedAt);
  if (Number.isNaN(captured)) {
    return true;
  }
  return nowMs - captured > oracle.staleAfterSeconds * 1000;
}