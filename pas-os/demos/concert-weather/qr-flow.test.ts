import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadWeatherEventConfig } from "../../src/config/load-weather-event-config.js";
import { runConcertQrFlow } from "../../src/demos/concert-weather/concert-qr-flow.js";
import {
  buildDemoTicketQr,
  parseConcertTicketQr,
} from "../../src/tools/qr-ingest.js";
import {
  evaluateWeatherTriggers,
  type OracleSnapshot,
} from "../../src/products/weather-event/triggers.js";
import { issueDrinkVoucherQrIdempotent } from "../../src/tools/voucher-qr.js";

describe("weather-event config (_Parameters §2)", () => {
  it("loads WX_* trigger IDs from gitops yaml", () => {
    const cfg = loadWeatherEventConfig();
    const ids = cfg.parametric_triggers.map((t) => t.id).sort();
    assert.deepEqual(ids, ["WX_RAIN_1H", "WX_UV_HIGH", "WX_WIND_GUST"]);
  });
});

describe("qr-ingest", () => {
  it("round-trips demo concert ticket QR", () => {
    const qr = buildDemoTicketQr({
      eventId: "test-fest",
      venueLat: 46.05,
      venueLon: 14.5,
      windowStart: "2026-01-01T12:00:00Z",
      windowEnd: "2026-01-01T20:00:00Z",
    });
    const parsed = parseConcertTicketQr(qr);
    assert.equal(parsed.eventId, "test-fest");
    assert.equal(parsed.sku, "weather-event-concert-v1");
  });
});

describe("concert QR flow (PRD Flow A)", () => {
  const baseOracle: OracleSnapshot = {
    precipMm1h: 0,
    windGustKmh: 10,
    uvIndex: 3,
    capturedAt: new Date().toISOString(),
    staleAfterSeconds: 300,
  };

  const ticketQr = buildDemoTicketQr({
    eventId: "ljubljana-open-air",
    venueLat: 46.0569,
    venueLon: 14.5058,
    windowStart: "2026-08-01T17:00:00Z",
    windowEnd: "2026-08-01T22:00:00Z",
  });

  it("fires WX_RAIN_1H and issues voucher-qr under 60s SLO", () => {
    const result = runConcertQrFlow({
      ticketQr,
      declarations: { sensitivity: "stage_rain", backupIndoorPlan: true },
      forecastRainProb: 0.8,
      oracle: { ...baseOracle, precipMm1h: 4.5 },
      geofence: { insideVenueGeofence: true, withinEventWindow: true },
    });

    assert.equal(result.phase, "P6");
    assert.ok(result.voucher);
    assert.match(result.voucher.redeemQrPayload, /^pasos-voucher:\/\/redeem/);
    assert.ok(
      result.matchedTriggers.some((t) => t.triggerId === "WX_RAIN_1H"),
    );
    assert.ok(result.nudges.some((n) => n.ruleId === "NUDGE_SETUP_RAIN"));
    assert.ok(result.voucher.settlementLatencyMs < 60_000);
  });

  it("does not trigger outside venue geofence (FALSE_TRIGGER stress)", () => {
    const matched = evaluateWeatherTriggers(
      { ...baseOracle, precipMm1h: 10 },
      { insideVenueGeofence: false, withinEventWindow: true },
    );
    assert.equal(matched.length, 0);
  });

  it("voucher-qr idempotency matches payments idempotency contract", () => {
    const a = issueDrinkVoucherQrIdempotent({
      policyId: "pol-1",
      triggerId: "WX_RAIN_1H",
      oracleSnapshotHash: "abc123",
      venueCode: "venue-a",
    });
    const b = issueDrinkVoucherQrIdempotent({
      policyId: "pol-1",
      triggerId: "WX_RAIN_1H",
      oracleSnapshotHash: "abc123",
      venueCode: "venue-a",
    });
    assert.equal(a.voucherId, b.voucherId);
  });
});