/** Regulator-facing payloads for `suptech-export` (_Tools.md §6). */

export type MaterialChangeType = "logic" | "model" | "config" | "tooling";

export interface MaterialAgentChange {
  moduleId: string;
  agentId: string;
  graphHash: string;
  certId?: string;
  changeType: MaterialChangeType;
  detectedAt: string;
  summary: string;
  xaiTestPass?: boolean;
  requiresRecert: boolean;
}

export interface PreventionKpiSlice {
  engagementRate?: number;
  claimsPreventedProxy?: number;
  activePolicies?: number;
}

export interface SolvencyHookPayload {
  asOf: string;
  reportingPeriod: string;
  preventionKpis: PreventionKpiSlice;
  parametricExposureSummary?: Record<string, unknown>;
  lineageNote: string;
}

export interface SupTechExportBundle {
  bundleId: string;
  generatedAt: string;
  traceId: string;
  solvency: SolvencyHookPayload;
  materialChanges: MaterialAgentChange[];
  redactedTraceSampleIds: string[];
}

export interface ToolInvocationContext {
  toolId: "suptech-export";
  traceId: string;
  consentScopes: string[];
  params: SupTechExportParams;
  idempotencyKey?: string;
}

export interface SupTechExportParams {
  since?: string;
  reportingPeriod?: string;
  includeRedactedTraces?: boolean;
}

export interface MaterialChangeFeedCursor {
  cursor?: string;
  limit?: number;
}