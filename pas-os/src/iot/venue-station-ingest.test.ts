import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { grantConsent, clearConsentStore } from "../consent/store.js";
import { clearEnrichmentEvents, listEnrichmentEvents } from "../data-core/enrichment.js";
import { IOT_VENUE_STATION_SCOPE } from "../consent/types.js";
import { ingestVenueStation } from "./venue-station-ingest.js";

const baseInput = {
  policyId: "pol-demo-1",
  stationId: "venue-gauge-a",
  eventId: "evt-concert-2026",
  observedAt: "2026-07-04T20:00:00.000Z",
  readings: { rainMm: 2.1, windKph: 18 },
  calibration: { refOracle: "weather-oracle", offsetRainMm: 0.1, loggedAt: "2026-07-01T10:00:00.000Z" },
};

describe("iot-venue-station-ingest", () => {
  beforeEach(() => {
    clearConsentStore();
    clearEnrichmentEvents();
  });

  it("rejects without iot_optional:venue_station consent", () => {
    const result = ingestVenueStation(baseInput);
    assert.equal(result.ok, false);
    if (result.ok) return;
    assert.equal(result.error, "consent");
  });

  it("records iot enrichment when consent is granted", () => {
    grantConsent(baseInput.policyId, ["zero_party", IOT_VENUE_STATION_SCOPE]);
    const result = ingestVenueStation(baseInput);
    assert.equal(result.ok, true);
    if (!result.ok) return;
    const events = listEnrichmentEvents(baseInput.policyId);
    assert.equal(events.length, 1);
    assert.equal(events[0]?.source, "iot");
    assert.equal(events[0]?.toolId, "iot-venue-station-ingest");
    assert.equal(events[0]?.payload.settlementEligible, false);
  });
});