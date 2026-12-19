/** Mirrors `_Agents.md` / `_Skills.md` contracts. */

export const PHASES = [
  "P1",
  "P2",
  "P3",
  "P4",
  "P5",
  "P6",
  "P7",
  "P8",
] as const;

export type Phase = (typeof PHASES)[number];

/** Granular scopes from `_Skills.md` `consent-gate`. */
export const CONSENT_SCOPES = [
  "zero_party",
  "location_trip_window",
  "iot_optional",
  "inheritance_sensitive",
  "metaverse_session",
] as const;

export type ConsentScope = (typeof CONSENT_SCOPES)[number];

export interface ConsentGateResult {
  allowedTools: string[];
  denyReason?: string;
}

export interface AgentSkillBinding {
  agentId: string;
  skillIds: string[];
  toolAllowlist: string[];
}

export interface SkillBundle {
  skillId: string;
  toolAllowlist: string[];
  /** Extra consent scopes any tool in this bundle may require (union applied at gate). */
  guardrails?: string[];
}

export interface ToolInvokeContext {
  traceId: string;
  policyId: string;
  phase: Phase;
  consentScopes: ConsentScope[];
  agentId: string;
  toolId: string;
}