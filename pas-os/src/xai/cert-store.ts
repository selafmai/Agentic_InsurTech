import { createHmac, randomUUID } from "node:crypto";
import type { AgentModuleRecord, PublicCert, StressRunReport } from "./types.js";

const modules = new Map<string, AgentModuleRecord>();
const certs = new Map<string, PublicCert>();

const CERT_TTL_DAYS = Number(process.env.XAI_CERT_TTL_DAYS ?? 365);

function signPayload(payload: string): string | null {
  const key = process.env.XAI_CERT_SIGNING_KEY;
  if (!key) return null;
  return createHmac("sha256", key).update(payload).digest("hex");
}

export function getModule(moduleId: string): AgentModuleRecord | undefined {
  return modules.get(moduleId);
}

export function getCert(certId: string): PublicCert | undefined {
  return certs.get(certId);
}

export interface RegisterModuleInput {
  moduleId: string;
  version: string;
  productSlug: string;
  agentGraphHash: string;
  publicCertUrl: string;
  ipidUtmUrl: string;
  stressReport: StressRunReport;
}

export function registerModuleWithCert(input: RegisterModuleInput): PublicCert | null {
  if (!input.stressReport.passed) {
    modules.set(input.moduleId, {
      moduleId: input.moduleId,
      version: input.version,
      productSlug: input.productSlug,
      agentGraphHash: input.agentGraphHash,
      registeredAt: new Date().toISOString(),
      certId: null,
      lastStressReport: input.stressReport,
    });
    return null;
  }

  const certId = randomUUID();
  const issuedAt = new Date();
  const expiresAt = new Date(issuedAt);
  expiresAt.setUTCDate(expiresAt.getUTCDate() + CERT_TTL_DAYS);

  const signature = signPayload(
    `${certId}|${input.agentGraphHash}|${input.stressReport.runAt}|${input.version}`,
  );

  const cert: PublicCert = {
    certId,
    moduleId: input.moduleId,
    version: input.version,
    productSlug: input.productSlug,
    agentGraphHash: input.agentGraphHash,
    issuedAt: issuedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    stressReport: input.stressReport,
    signature,
    publicCertUrl: input.publicCertUrl,
    ipidUtmUrl: input.ipidUtmUrl,
    redactedTraceSample: {
      traceId: "00000000-0000-4000-8000-000000000001",
      agentId: input.moduleId,
      phase: "P8",
      decision: "stress_suite_pass",
      reasonCode: "XAI_CONFORMANCE",
      policyId: "[REDACTED]",
    },
  };

  certs.set(certId, cert);
  modules.set(input.moduleId, {
    moduleId: input.moduleId,
    version: input.version,
    productSlug: input.productSlug,
    agentGraphHash: input.agentGraphHash,
    registeredAt: issuedAt.toISOString(),
    certId,
    lastStressReport: input.stressReport,
  });

  return cert;
}