import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { exportAugmentation } from "../src/data-core/augmentation-export.js";
import { resetStore, upsertPolicy } from "../src/data-core/store.js";
import {
  runAugmentFraud,
  runAugmentSales,
  runAugmentUw,
} from "../src/agents/index.js";
import type { PolicyRecord } from "../src/data-core/types.js";

const samplePolicy = (): PolicyRecord => ({
  policyId: "pol-demo-weather-001",
  productId: "weather-event",
  phase: "P5",
  zeroPartyVersions: [
    {
      version: 1,
      snapshotHash: "zp-hash-abc",
      capturedAt: "2026-12-19T09:00:00.000Z",
      fields: {
        venueLat: 46.0569,
        venueLon: 14.5058,
        eventDate: "2026-12-20",
      },
    },
  ],
  enrichmentEvents: [
    {
      id: "enr-1",
      policyId: "pol-demo-weather-001",
      oracleSnapshotHash: "oracle-hash-xyz",
      createdAt: "2026-12-19T10:00:00.000Z",
      fields: [
        {
          key: "venueLat",
          value: 46.1,
          source: "oracle",
          capturedAt: "2026-12-19T10:00:00.000Z",
        },
        {
          key: "precipProbability",
          value: 0.72,
          source: "oracle",
          capturedAt: "2026-12-19T10:00:00.000Z",
        },
      ],
    },
  ],
  engagements: [
    {
      policyId: "pol-demo-weather-001",
      phase: "P5",
      action: "nudge-umbrella",
      at: "2026-12-19T10:05:00.000Z",
    },
  ],
});

describe("data-core augmentation export", () => {
  beforeEach(() => {
    resetStore();
    upsertPolicy(samplePolicy());
  });

  it("exports UW feature vector with lineage", () => {
    const uw = runAugmentUw(samplePolicy());
    assert.equal(uw.agentId, "augment-uw");
    assert.ok(uw.featureVector.some((f) => f.key === "precipProbability"));
    assert.ok(uw.featureVector.some((f) => f.source === "zero_party"));
  });

  it("flags zero-party vs oracle mismatch for fraud", () => {
    const fraud = runAugmentFraud(samplePolicy());
    assert.equal(fraud.agentId, "augment-fraud");
    assert.ok(
      fraud.flags.some((f) => f.code === "ZERO_PARTY_ORACLE_MISMATCH"),
    );
  });

  it("builds sales engagement export", () => {
    const sales = runAugmentSales(samplePolicy());
    assert.equal(sales.agentId, "augment-sales");
    assert.ok(sales.engagementScore > 0);
    assert.ok(sales.ipidCertSnippet?.utmUrl.includes("utm_source"));
  });

  it("returns combined dashboard feed from data-core", () => {
    const feed = exportAugmentation("pol-demo-weather-001", "all");
    assert.ok("uw" in feed && "fraud" in feed && "sales" in feed);
    assert.equal(feed.policyId, "pol-demo-weather-001");
  });
});