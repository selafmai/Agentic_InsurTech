/**
 * Internal agent message contracts — see docs/_Agents.md §4
 */

export type Phase = "P1" | "P2" | "P3" | "P4" | "P5" | "P6" | "P7" | "P8";

export interface AgentHandoff {
  traceId: string;
  policyId: string;
  phase: Phase;
  consentScopes: string[];
  zeroPartySnapshotHash: string;
  payload: Record<string, unknown>;
}

export interface AgentContext {
  /** Prior handoffs in this trace (append-only for observability). */
  trail: AgentHandoff[];
}

export interface AgentResult {
  handoff: AgentHandoff;
  /** Optional downstream handoff (supervisor / chain routing). */
  next?: AgentHandoff;
  decision?: {
    reasonCodes: string[];
    inputSnapshotHash?: string;
  };
}

export type ProductAgentId =
  | "product-weather-event"
  | "product-commute-delay"
  | "product-digital-inheritance"
  | "product-tourism-metaverse"
  | "product-meteor-neo";

export type PlatformAgentId =
  | "supervisor"
  | "prevention-generic"
  | "settlement-parametric"
  | "xai-auditor";

export type AgentId = ProductAgentId | PlatformAgentId;

/** Kebab-case product_id from config/products/*.yaml */
export type ProductSlug =
  | "weather-event"
  | "commute-delay"
  | "digital-inheritance"
  | "tourism-metaverse"
  | "meteor-neo";

export interface AgentStub {
  id: AgentId;
  run(handoff: AgentHandoff, ctx: AgentContext): Promise<AgentResult>;
}