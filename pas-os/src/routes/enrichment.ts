import { Router } from "express";
import { newId, stubJson } from "../lib/stub-response.js";
import { enrichmentTriggerSchema } from "../schemas/enrichment.js";

export const enrichmentRouter = Router();

/** Trigger enrichment; returns an insight card when ready (stub: synchronous). */
enrichmentRouter.post("/", (req, res) => {
  const body = enrichmentTriggerSchema.parse(req.body);
  const insightId = newId("ins");
  stubJson(res, 202, {
    jobId: newId("enr"),
    policyId: body.policyId,
    status: "completed",
    insight: {
      id: insightId,
      policyId: body.policyId,
      title: "Stub insight",
      summary: "Enrichment adapter not wired; replace with agent runtime.",
      provenance: [
        {
          source: "stub-oracle-hub",
          retrievedAt: new Date().toISOString(),
          lineageId: newId("lin"),
        },
      ],
      createdAt: new Date().toISOString(),
    },
  });
});

/** Fetch a previously issued insight card. */
enrichmentRouter.get("/insights/:insightId", (req, res) => {
  stubJson(res, 200, {
    id: req.params.insightId,
    policyId: "pol_stub",
    title: "Stub insight",
    summary: "Enrichment adapter not wired.",
    provenance: [],
    createdAt: new Date().toISOString(),
  });
});