import type { OracleAdapter, OracleFeedResult } from "./oracle-hub.js";
import type { WeatherOracleParams, WeatherOraclePayload } from "./types.js";

const SANDBOX_FEED_ID = "weather-sandbox-v1";

function sandboxWeather(lat: number, lon: number): WeatherOraclePayload {
  const seed = Math.abs(Math.sin(lat * 12.9898 + lon * 78.233)) % 1;
  const precipMm1h = Math.round(seed * 12 * 10) / 10;
  const windGustKmh = Math.round(20 + seed * 45);
  const uvIndex = Math.round(2 + seed * 9);
  return {
    precipMm1h,
    windGustKmh,
    uvIndex,
    summary:
      precipMm1h >= 4
        ? "Rain likely in window"
        : windGustKmh >= 50
          ? "Strong gusts possible"
          : uvIndex >= 8
            ? "High UV during event"
            : "Conditions within typical range",
  };
}

async function fetchLiveWeather(
  params: WeatherOracleParams,
  apiKey: string,
): Promise<WeatherOraclePayload> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(params.lat));
  url.searchParams.set("longitude", String(params.lon));
  url.searchParams.set("hourly", "precipitation,wind_gusts_10m,uv_index");
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("start_date", params.windowStart.slice(0, 10));
  url.searchParams.set("end_date", params.windowEnd.slice(0, 10));

  const res = await fetch(url.toString(), {
    headers: { "User-Agent": "PAS_os/weather-oracle" },
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) {
    throw new Error(`Weather API HTTP ${res.status}`);
  }
  void apiKey;

  const body = (await res.json()) as {
    hourly?: {
      precipitation?: number[];
      wind_gusts_10m?: number[];
      uv_index?: number[];
    };
  };

  const precip = body.hourly?.precipitation?.[0] ?? 0;
  const gust = body.hourly?.wind_gusts_10m?.[0] ?? 0;
  const uv = body.hourly?.uv_index?.[0] ?? 0;

  return {
    precipMm1h: precip,
    windGustKmh: gust,
    uvIndex: uv,
    summary: "Open-Meteo hourly sample for event window",
  };
}

export function createWeatherOracleAdapter(options?: {
  apiKey?: string;
  /** When true, always use deterministic sandbox output. */
  forceSandbox?: boolean;
  /** When true, call external forecast API (requires network). */
  useLive?: boolean;
}): OracleAdapter<WeatherOracleParams, WeatherOraclePayload> {
  const apiKey = options?.apiKey ?? process.env.ORACLE_WEATHER_API_KEY;
  const liveRequested =
    options?.useLive === true ||
    process.env.ORACLE_WEATHER_MODE === "live";
  const useSandbox =
    options?.forceSandbox === true ||
    !liveRequested ||
    !apiKey?.trim();

  return async (
    params: WeatherOracleParams,
  ): Promise<OracleFeedResult<WeatherOraclePayload>> => {
    const geoTimeBox = {
      lat: params.lat,
      lon: params.lon,
      windowStart: params.windowStart,
      windowEnd: params.windowEnd,
    };

    if (useSandbox) {
      return {
        payload: sandboxWeather(params.lat, params.lon),
        feedId: SANDBOX_FEED_ID,
        source: "sandbox",
        geoTimeBox,
      };
    }

    const payload = await fetchLiveWeather(params, apiKey!);
    return {
      payload,
      feedId: "open-meteo-v1",
      source: "oracle",
      geoTimeBox,
    };
  };
}