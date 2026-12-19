import { Router } from "express";
import { newId, stubJson } from "../lib/stub-response.js";
import {
  zeroPartyDeclarationSchema,
  zeroPartyPatchSchema,
} from "../schemas/zero-party.js";

export const zeroPartyRouter = Router();

/** Capture zero-party declarations for a policy. */
zeroPartyRouter.post("/", (req, res) => {
  const body = zeroPartyDeclarationSchema.parse(req.body);
  const id = newId("zpd");
  stubJson(res, 201, {
    id,
    ...body,
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
});

/** List declarations for a policy. */
zeroPartyRouter.get("/", (req, res) => {
  const policyId = String(req.query.policyId ?? "");
  if (!policyId) {
    res.status(400).json({
      error: { code: "missing_policy_id", message: "policyId query required" },
    });
    return;
  }
  stubJson(res, 200, {
    policyId,
    items: [],
  });
});

/** Get one declaration record. */
zeroPartyRouter.get("/:declarationId", (req, res) => {
  stubJson(res, 200, {
    id: req.params.declarationId,
    policyId: "pol_stub",
    productCode: "weather-event",
    phase: "P3",
    declarations: {},
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
});

/** Update declarations (new version). */
zeroPartyRouter.patch("/:declarationId", (req, res) => {
  const patch = zeroPartyPatchSchema.parse(req.body);
  stubJson(res, 200, {
    id: req.params.declarationId,
    policyId: "pol_stub",
    productCode: "weather-event",
    phase: patch.phase ?? "P3",
    declarations: patch.declarations ?? {},
    version: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
});