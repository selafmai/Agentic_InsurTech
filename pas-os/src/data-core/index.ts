import { Router } from "express";
import { listEnrichmentEvents } from "./enrichment.js";

export const dataCoreRouter = Router();

dataCoreRouter.get("/status", (_req, res) => {
  res.json({ module: "data-core", ready: true, features: ["enrichment-events"] });
});

dataCoreRouter.get("/enrichment/:policyId", (req, res) => {
  res.json({ policyId: req.params.policyId, events: listEnrichmentEvents(req.params.policyId) });
});