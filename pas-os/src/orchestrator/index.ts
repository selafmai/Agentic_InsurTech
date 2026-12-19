import { Router } from "express";

import { runProductHappyPath } from "./runtime.js";
import type { ProductSlug } from "./types.js";

export { AGENTS, getAgent, runDemoHappyPath, runProductHappyPath } from "./runtime.js";
export type { HappyPathInput, HappyPathResult } from "./runtime.js";
export { PRODUCT_SLUG_TO_AGENT } from "./product-registry.js";

export const orchestratorRouter = Router();

orchestratorRouter.get("/status", (_req, res) => {
  res.json({
    module: "orchestrator",
    ready: true,
    productAgents: [
      "product-weather-event",
      "product-commute-delay",
      "product-digital-inheritance",
      "product-tourism-metaverse",
      "product-meteor-neo",
    ],
  });
});

orchestratorRouter.post("/happy-path", async (req, res) => {
  try {
    const body = req.body as {
      policyId?: string;
      consentScopes?: string[];
      zeroPartySnapshotHash?: string;
      productId?: ProductSlug;
    };
    const result = await runProductHappyPath({
      policyId: body.policyId ?? "pol_demo",
      consentScopes: body.consentScopes ?? ["enrichment:stub"],
      zeroPartySnapshotHash: body.zeroPartySnapshotHash ?? "demo-hash",
      productId: body.productId,
    });
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: message });
  }
});

export function createSupervisorStub(): { route: string } {
  return { route: "supervisor" };
}