import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { PRODUCT_SLUG_TO_AGENT } from "./product-registry.js";
import { runDemoHappyPath, runProductHappyPath } from "./runtime.js";

describe("agent runtime happy path", () => {
  it("propagates traceId across handoffs (weather demo)", async () => {
    const result = await runDemoHappyPath({
      policyId: "pol_test_1",
      consentScopes: ["enrichment:weather", "payout:voucher"],
      zeroPartySnapshotHash: "abc123",
      payload: { zeroParty: { venue: "stub-arena" } },
    });

    assert.equal(result.handoffs.length, 5);
    const traceIds = new Set(result.handoffs.map((h) => h.traceId));
    assert.equal(traceIds.size, 1);
    assert.equal(result.handoffs.at(-1)?.phase, "P8");
  });

  const remainingProducts = [
    "commute-delay",
    "digital-inheritance",
    "tourism-metaverse",
    "meteor-neo",
  ] as const;

  for (const productId of remainingProducts) {
    it(`routes ${productId} through registry agent`, async () => {
      const result = await runProductHappyPath({
        policyId: `pol_${productId}`,
        consentScopes: ["enrichment:stub"],
        zeroPartySnapshotHash: "hash",
        productId,
        payload: { zeroParty: { stub: true } },
      });

      const expectedAgent = PRODUCT_SLUG_TO_AGENT[productId];
      const productHandoff = result.handoffs.find(
        (h) =>
          h.payload.product &&
          typeof h.payload.product === "object" &&
          (h.payload.product as { agentId?: string }).agentId === expectedAgent,
      );
      assert.ok(productHandoff, `missing handoff for ${expectedAgent}`);
      assert.deepEqual(
        (productHandoff!.payload.product as { module: string }).module,
        productId,
      );
      assert.ok(
        Array.isArray(result.handoffs[0]!.payload.xaiStressVectors) ||
          Array.isArray(result.xai.handoff.payload.xaiStressVectors),
      );
    });
  }
});