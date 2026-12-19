import { Router } from "express";
import type { ConsentScope } from "./types.js";
import { getConsent, grantConsent, revokeConsent } from "./store.js";

export const consentRouter = Router();

consentRouter.get("/:policyId", (req, res) => {
  const grant = getConsent(req.params.policyId);
  if (!grant) {
    res.status(404).json({ error: "consent_not_found" });
    return;
  }
  res.json(grant);
});

consentRouter.post("/grant", (req, res) => {
  const { policyId, scopes } = req.body as {
    policyId?: string;
    scopes?: ConsentScope[];
  };
  if (!policyId || !Array.isArray(scopes) || scopes.length === 0) {
    res.status(400).json({ error: "policyId_and_scopes_required" });
    return;
  }
  res.status(201).json(grantConsent(policyId, scopes));
});

consentRouter.post("/revoke", (req, res) => {
  const { policyId } = req.body as { policyId?: string };
  if (!policyId) {
    res.status(400).json({ error: "policyId_required" });
    return;
  }
  const updated = revokeConsent(policyId);
  if (!updated) {
    res.status(404).json({ error: "consent_not_found" });
    return;
  }
  res.json(updated);
});