import { Router } from "express";
import type { AugmentChannel } from "./types.js";
import { exportAugmentation } from "./augmentation-export.js";
import { listEnrichmentEvents } from "./enrichment.js";

export * from "./types.js";
export * from "./store.js";
export * from "./augmentation-export.js";
export { createAugmentRouter } from "./http.js";

export const dataCoreRouter = Router();

function parseChannel(raw: unknown): AugmentChannel {
  if (raw === "uw" || raw === "fraud" || raw === "sales" || raw === "all") {
    return raw;
  }
  return "all";
}

dataCoreRouter.get("/status", (_req, res) => {
  res.json({
    module: "data-core",
    ready: true,
    features: ["enrichment-events", "augment-export"],
  });
});

dataCoreRouter.get("/enrichment/:policyId", (req, res) => {
  res.json({ policyId: req.params.policyId, events: listEnrichmentEvents(req.params.policyId) });
});

dataCoreRouter.get("/augment/export/:policyId", (req, res) => {
  const channel = parseChannel(req.query.channel);
  try {
    res.json(exportAugmentation(req.params.policyId, channel));
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown_error";
    const status = message.includes("not found") ? 404 : 500;
    res.status(status).json({ error: message });
  }
});