import { z } from "zod";
import { policyIdSchema } from "./common.js";

export const enrichmentTriggerSchema = z.object({
  policyId: policyIdSchema,
  intent: z
    .enum(["prevention_insight", "underwriting_signal", "fraud_signal"])
    .default("prevention_insight"),
  context: z.record(z.unknown()).optional(),
});

export const insightCardSchema = z.object({
  id: z.string(),
  policyId: policyIdSchema,
  title: z.string(),
  summary: z.string(),
  provenance: z.array(
    z.object({
      source: z.string(),
      retrievedAt: z.string().datetime(),
      lineageId: z.string().optional(),
    }),
  ),
  createdAt: z.string().datetime(),
});

export type EnrichmentTrigger = z.infer<typeof enrichmentTriggerSchema>;