import { z } from "zod";
import { policyIdSchema } from "./common.js";

export const consentScopeSchema = z.enum([
  "enrichment.rag",
  "enrichment.web_search",
  "enrichment.api",
  "iot.venue",
  "iot.trip_window",
  "marketing.partner",
  "payout.instant",
]);

export const consentGrantSchema = z.object({
  policyId: policyIdSchema,
  scopes: z.array(consentScopeSchema).min(1),
  expiresAt: z.string().datetime().optional(),
  recordedAt: z.string().datetime().optional(),
});

export const consentRevokeSchema = z.object({
  policyId: policyIdSchema,
  scopes: z.array(consentScopeSchema).optional(),
  reason: z.string().max(500).optional(),
});

export type ConsentGrant = z.infer<typeof consentGrantSchema>;