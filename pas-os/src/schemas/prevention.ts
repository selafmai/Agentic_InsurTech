import { z } from "zod";
import { policyIdSchema, preventionPhaseSchema } from "./common.js";

export const nudgeRequestSchema = z.object({
  policyId: policyIdSchema,
  phase: preventionPhaseSchema,
  channel: z.enum(["push", "sms", "email", "in_app", "wallet"]),
  templateId: z.string().min(1),
  payload: z.record(z.unknown()).optional(),
});

export const preventionActionSchema = z.object({
  policyId: policyIdSchema,
  phase: preventionPhaseSchema,
  actionType: z.enum(["nudge_sent", "nudge_opened", "user_action", "replan"]),
  detail: z.record(z.unknown()).optional(),
  occurredAt: z.string().datetime().optional(),
});

export type PreventionAction = z.infer<typeof preventionActionSchema>;