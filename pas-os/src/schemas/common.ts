import { z } from "zod";

export const preventionPhaseSchema = z.enum([
  "P1",
  "P2",
  "P3",
  "P4",
  "P5",
  "P6",
  "P7",
  "P8",
]);

export const policyIdSchema = z.string().min(1);
export const idempotencyKeySchema = z.string().min(1).max(128).optional();

export const errorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});