/** Field lineage per _Tools.md `data-core`. */
export type FieldSource =
  | "zero_party"
  | "oracle"
  | "rag"
  | "inference"
  | "iot";

export interface LineagedField<T = unknown> {
  key: string;
  value: T;
  source: FieldSource;
  capturedAt: string;
  version?: number;
}

export interface ZeroPartyVersion {
  version: number;
  snapshotHash: string;
  fields: Record<string, unknown>;
  capturedAt: string;
}

export interface EnrichmentEvent {
  id: string;
  policyId: string;
  insightId?: string;
  oracleSnapshotHash?: string;
  fields: LineagedField[];
  createdAt: string;
}

export interface PreventionEngagement {
  policyId: string;
  phase: string;
  action: string;
  at: string;
}

export interface PolicyRecord {
  policyId: string;
  productId: string;
  phase: string;
  zeroPartyVersions: ZeroPartyVersion[];
  enrichmentEvents: EnrichmentEvent[];
  engagements: PreventionEngagement[];
}

export interface UwAugmentExport {
  policyId: string;
  agentId: "augment-uw";
  skill: "underwriting-augment";
  featureVector: LineagedField[];
  exportedAt: string;
}

export type FraudSeverity = "low" | "medium" | "high";

export interface FraudFlag {
  code: string;
  severity: FraudSeverity;
  detail: string;
  mismatchedFields?: string[];
}

export interface FraudAugmentExport {
  policyId: string;
  agentId: "augment-fraud";
  skill: "fraud-signal";
  flags: FraudFlag[];
  zeroPartySnapshotHash: string;
  oracleSnapshotHash?: string;
  exportedAt: string;
}

export interface SalesAugmentExport {
  policyId: string;
  agentId: "augment-sales";
  skill: "sales-engage";
  engagementScore: number;
  nextBestPreventionTier?: string;
  ipidCertSnippet?: { certId: string; utmUrl: string };
  exportedAt: string;
}

export type AugmentChannel = "uw" | "fraud" | "sales" | "all";

export interface DashboardAugmentFeed {
  policyId: string;
  uw: UwAugmentExport;
  fraud: FraudAugmentExport;
  sales: SalesAugmentExport;
  exportedAt: string;
}