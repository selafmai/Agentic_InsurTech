import test from "node:test";
import assert from "node:assert/strict";
import { evaluateConsentGate } from "./consent-gate.js";
import { allowedToolsForAgent } from "./bind.js";

test("P4 without zero_party consent denies enrichment tools", () => {
  const result = evaluateConsentGate({
    phase: "P4",
    activeScopes: [],
    candidateTools: ["weather-oracle"],
  });
  assert.equal(result.allowedTools.length, 0);
  assert.match(result.denyReason ?? "", /zero_party/);
});

test("P4 with zero_party and location allows weather-oracle", () => {
  const result = evaluateConsentGate({
    phase: "P4",
    activeScopes: ["zero_party", "location_trip_window"],
    candidateTools: ["weather-oracle"],
  });
  assert.deepEqual(result.allowedTools, ["weather-oracle"]);
});

test("prevention-generic allowlist filtered by consent", () => {
  const denied = allowedToolsForAgent("prevention-generic", "P5", []);
  assert.equal(denied.allowedTools.length, 0);

  const allowed = allowedToolsForAgent("prevention-generic", "P5", ["zero_party"]);
  assert.ok(allowed.allowedTools.includes("web-search"));
});