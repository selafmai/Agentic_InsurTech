import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { runDemoHappyPath } from "../src/orchestrator/runtime.js";

describe("agent runtime happy path", () => {
  it("propagates traceId across handoffs", async () => {
    const result = await runDemoHappyPath({
      policyId: "pol_test_1",
      consentScopes: ["enrichment:weather", "payout:voucher"],
      zeroPartySnapshotHash: "abc123",
      payload: { zeroParty: { venue: "stub-arena" } },
    });

    assert.equal(result.handoffs.length, 5);
    const traceIds = new Set(result.handoffs.map((h) => h.traceId));
    assert.equal(traceIds.size, 1);
    assert.equal(result.traceId, result.handoffs[0]!.traceId);
    assert.equal(result.handoffs.at(-1)?.phase, "P8");
  });
});