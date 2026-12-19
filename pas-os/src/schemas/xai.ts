import { z } from "zod";

export const xaiModuleRegisterSchema = z.object({
  name: z.string().min(1),
  version: z.string().min(1),
  graphHash: z.string().min(8),
  productCodes: z.array(z.string()).default([]),
  apiKeyHint: z.string().optional(),
});

export const xaiTestRunSchema = z.object({
  suite: z.enum(["synthetic", "stress", "full"]).default("synthetic"),
  vectors: z.array(z.string()).optional(),
});

export const xaiCertificateSchema = z.object({
  id: z.string(),
  moduleId: z.string(),
  moduleName: z.string(),
  moduleVersion: z.string(),
  graphHash: z.string(),
  testSuite: z.string(),
  passedAt: z.string().datetime(),
  publicUrl: z.string().url(),
  utm: z
    .object({
      source: z.string(),
      medium: z.string(),
      campaign: z.string().optional(),
    })
    .optional(),
});

export type XaiModuleRegister = z.infer<typeof xaiModuleRegisterSchema>;