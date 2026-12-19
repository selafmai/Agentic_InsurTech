import { z } from "zod";
import { policyIdSchema, preventionPhaseSchema } from "./common.js";

export const zeroPartyDeclarationSchema = z.object({
  policyId: policyIdSchema,
  productCode: z.string().min(1),
  phase: preventionPhaseSchema.default("P2"),
  declarations: z.record(z.unknown()),
  source: z.enum(["qr", "embed", "wallet", "api"]).default("api"),
});

export const zeroPartyPatchSchema = z.object({
  declarations: z.record(z.unknown()).optional(),
  phase: preventionPhaseSchema.optional(),
});

export type ZeroPartyDeclaration = z.infer<typeof zeroPartyDeclarationSchema>;