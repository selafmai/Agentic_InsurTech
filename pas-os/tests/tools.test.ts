import { describe, expect, it } from "vitest";
import { computeStaleness, createOracleHub } from "../src/tools/oracle-hub.js";
import { createGtfsOracleAdapter } from "../src/tools/gtfs-oracle.js";
import {
  createToolPlatform,
  TOOL_IDS,
} from "../src/tools/registry.js";
import { InMemoryTraceStore } from "../src/tools/trace-store.js";
import { createWeatherOracleAdapter } from "../src/tools/weather-oracle.js";
import { OracleStaleError } from "../src/tools/errors.js";

describe("oracle-hub staleness", () => {
  it("flags stale snapshots beyond threshold", () => {
    const fetched = new Date("2026-01-01T12:00:00Z");
    const now = new Date("2026-01-01T12:10:00Z");
    const meta = computeStaleness(fetched, 300, now);
    expect(meta.isStale).toBe(true);
    expect(meta.ageSeconds).toBe(600);
  });
});

describe("weather-oracle sandbox", () => {
  it("returns geo-time boxed payload with provenance hash", async () => {
    const hub = createOracleHub();
    hub.register(
      TOOL_IDS.WEATHER_ORACLE,
      createWeatherOracleAdapter({ forceSandbox: true }),
    );
    const snapshot = await hub.normalize(TOOL_IDS.WEATHER_ORACLE, {
      lat: 46.05,
      lon: 14.5,
      windowStart: "2026-07-01T18:00:00Z",
      windowEnd: "2026-07-01T23:00:00Z",
    });
    expect(snapshot.payload).toMatchObject({
      precipMm1h: expect.any(Number),
      windGustKmh: expect.any(Number),
      uvIndex: expect.any(Number),
    });
    expect(snapshot.provenance.snapshotHash).toHaveLength(16);
    expect(snapshot.geoTimeBox?.lat).toBe(46.05);
  });
});

describe("gtfs-oracle stub", () => {
  it("returns per-route delays", async () => {
    const adapter = createGtfsOracleAdapter();
    const feed = await adapter({
      agencyId: "agency-1",
      routeIds: ["R1", "R2"],
      tripWindowStart: "2026-07-01T07:00:00Z",
      tripWindowEnd: "2026-07-01T09:00:00Z",
    });
    expect(feed.payload.routes).toHaveLength(2);
    expect(feed.feedId).toBe("gtfs-stub-v1");
  });
});

describe("tool platform", () => {
  it("invokes weather and records trace spans", async () => {
    const traceStore = new InMemoryTraceStore();
    const platform = createToolPlatform({ traceStore });
    const result = await platform.invoke({
      toolId: TOOL_IDS.WEATHER_ORACLE,
      traceId: "t-weather",
      consentScopes: ["zero_party", "location_event"],
      policyId: "pol-99",
      params: {
        lat: 40,
        lon: -74,
        windowStart: "2026-08-01T20:00:00Z",
        windowEnd: "2026-08-01T22:00:00Z",
      },
    });
    expect(result.ok).toBe(true);
    const spans = traceStore.queryByTraceId("t-weather");
    expect(spans.length).toBeGreaterThan(0);
    expect(spans[0].attributes.policyId).toBe("pol-99");
  });

  it("rejects settlement-critical stale oracle via hub", async () => {
    const hub = createOracleHub({ staleAfterSeconds: 60 });
    hub.register(
      TOOL_IDS.WEATHER_ORACLE,
      createWeatherOracleAdapter({ forceSandbox: true }),
    );
    const old = new Date("2020-01-01T00:00:00Z");
    hub.register("stale-feed", async () => ({
      payload: { ok: true },
      feedId: "test",
      source: "sandbox",
      fetchedAt: old,
    }));
    await expect(
      hub.normalize("stale-feed", {}, { rejectStale: true, now: new Date() }),
    ).rejects.toBeInstanceOf(OracleStaleError);
  });
});