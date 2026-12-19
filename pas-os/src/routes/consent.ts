import { Router } from "express";
import { newId, stubJson } from "../lib/stub-response.js";
import { consentGrantSchema, consentRevokeSchema } from "../schemas/consent.js";

export const consentRouter = Router();

/** Grant consent scopes for a policy. */
consentRouter.post("/", (req, res) => {
  const body = consentGrantSchema.parse(req.body);
  const id = newId("cns");
  stubJson(res, 201, {
    id,
    policyId: body.policyId,
    scopes: body.scopes,
    status: "active",
    grantedAt: body.recordedAt ?? new Date().toISOString(),
    expiresAt: body.expiresAt ?? null,
  });
});

/** List active consent for a policy. */
consentRouter.get("/", (req, res) => {
  const policyId = String(req.query.policyId ?? "");
  if (!policyId) {
    res.status(400).json({
      error: { code: "missing_policy_id", message: "policyId query required" },
    });
    return;
  }
  stubJson(res, 200, { policyId, activeScopes: [], records: [] });
});

/** Revoke consent (all or selected scopes). */
consentRouter.post("/revoke", (req, res) => {
  const body = consentRevokeSchema.parse(req.body);
  stubJson(res, 200, {
    policyId: body.policyId,
    revokedScopes: body.scopes ?? [],
    status: "revoked",
    revokedAt: new Date().toISOString(),
    reason: body.reason ?? null,
  });
});