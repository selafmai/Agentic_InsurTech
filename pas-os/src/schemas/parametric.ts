import { z } from "zod";
import { policyIdSchema } from "./common.js";

export const payoutRequestSchema = z.object({
  policyId: policyIdSchema,
  triggerEventId: z.string().min(1),
  beneficiaryRef: z.string().optional(),
});

export const triggerStatusSchema = z.object({
  policyId: policyIdSchema,
  productCode: z.string(),
  armed: z.boolean(),
  lastEvaluatedAt: z.string().datetime().nullable(),
  activeTriggers: z.array(
    z.object({
      code: z.string(),
      threshold: z.string(),
      oracleSource: z.string(),
      fired: z.boolean(),
    }),
  ),
});

export type PayoutRequest = z.infer<typeof payoutRequestSchema>;