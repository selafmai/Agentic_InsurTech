import { Router } from "express";
import { newId, stubJson } from "../lib/stub-response.js";
import {
  nudgeRequestSchema,
  preventionActionSchema,
} from "../schemas/prevention.js";

export const preventionRouter = Router();

/** Queue or record a prevention nudge. */
preventionRouter.post("/nudges", (req, res) => {
  const body = nudgeRequestSchema.parse(req.body);
  stubJson(res, 202, {
    nudgeId: newId("ndg"),
    policyId: body.policyId,
    phase: body.phase,
    channel: body.channel,
    templateId: body.templateId,
    status: "queued",
    queuedAt: new Date().toISOString(),
  });
});

/** Log a prevention touchpoint / user action. */
preventionRouter.post("/actions", (req, res) => {
  const body = preventionActionSchema.parse(req.body);
  stubJson(res, 201, {
    id: newId("pva"),
    ...body,
    occurredAt: body.occurredAt ?? new Date().toISOString(),
  });
});

/** List prevention actions for a policy. */
preventionRouter.get("/actions", (req, res) => {
  const policyId = String(req.query.policyId ?? "");
  if (!policyId) {
    res.status(400).json({
      error: { code: "missing_policy_id", message: "policyId query required" },
    });
    return;
  }
  stubJson(res, 200, { policyId, items: [] });
});