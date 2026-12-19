export type StressVectorId =
  | "ORACLE_LAG"
  | "FALSE_TRIGGER"
  | "CONSENT_REVOKE_MID_TRIP"
  | "ORACLE_STALE"
  | "AGENT_TOOL_TIMEOUT";

export interface StressVectorDef {
  id: StressVectorId;
  description: string;
}

export interface StressSuitesFile {
  version: string;
  min_pass_rate: number;
  global: { vectors: StressVectorDef[] };
  products: Record<string, { vectors: StressVectorDef[] }>;
}

export interface StressCaseResult {
  id: StressVectorId;
  description: string;
  passed: boolean;
  detail: string;
  durationMs: number;
}

export interface StressRunReport {
  moduleId: string;
  productSlug: string;
  runAt: string;
  passRate: number;
  passed: boolean;
  results: StressCaseResult[];
}

export interface AgentModuleRecord {
  moduleId: string;
  version: string;
  productSlug: string;
  agentGraphHash: string;
  registeredAt: string;
  certId: string | null;
  lastStressReport: StressRunReport | null;
}

export interface PublicCert {
  certId: string;
  moduleId: string;
  version: string;
  productSlug: string;
  agentGraphHash: string;
  issuedAt: string;
  expiresAt: string;
  stressReport: StressRunReport;
  signature: string | null;
  publicCertUrl: string;
  ipidUtmUrl: string;
  redactedTraceSample: Record<string, unknown>;
}