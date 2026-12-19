import type { AgentId } from "./ids.js";

/** Agent → skills and direct tools from `pas-os/docs/_Agents.md` §2.1 */
export interface AgentRegistryEntry {
  agentId: AgentId;
  skillIds: string[];
  /** Tools listed on the agent row (may extend skill union). */
  extraTools: string[];
}

export const AGENT_REGISTRY: AgentRegistryEntry[] = [
  {
    agentId: "supervisor",
    skillIds: ["orchestration", "consent-gate"],
    extraTools: ["consent-api", "policy-store"],
  },
  {
    agentId: "product-weather-event",
    skillIds: ["weather-product", "zero-party-forms"],
    extraTools: ["qr-ingest", "weather-oracle"],
  },
  {
    agentId: "product-commute-delay",
    skillIds: ["transit-product", "zero-party-forms"],
    extraTools: ["gtfs-oracle"],
  },
  {
    agentId: "product-digital-inheritance",
    skillIds: ["inheritance-product", "pii-redaction"],
    extraTools: ["rag-legal", "identity-bridge"],
  },
  {
    agentId: "product-tourism-metaverse",
    skillIds: ["metaverse-product", "zero-party-forms"],
    extraTools: ["platform-status", "rag-scam"],
  },
  {
    agentId: "product-meteor-neo",
    skillIds: ["neo-product", "risk-communication"],
    extraTools: ["ephemerides-api"],
  },
  {
    agentId: "prevention-generic",
    skillIds: ["prevention", "enrichment", "nudge"],
    extraTools: ["web-search", "rag-legal", "rag-scam", "oracle-hub"],
  },
  {
    agentId: "settlement-parametric",
    skillIds: ["parametric", "settlement"],
    extraTools: ["oracle-hub", "payments", "voucher-qr"],
  },
  {
    agentId: "renewal-metrics",
    skillIds: ["renewal", "analytics"],
    extraTools: ["data-core", "suptech-export"],
  },
  {
    agentId: "xai-auditor",
    skillIds: ["xai-cert", "stress-test"],
    extraTools: ["synthetic-data", "qr-utm", "cert-host"],
  },
  {
    agentId: "augment-uw",
    skillIds: ["underwriting-augment"],
    extraTools: ["data-core"],
  },
  {
    agentId: "augment-fraud",
    skillIds: ["fraud-signal"],
    extraTools: ["trace-store"],
  },
  {
    agentId: "augment-sales",
    skillIds: ["sales-engage"],
    extraTools: ["crm-webhook"],
  },
];

const byId = new Map(AGENT_REGISTRY.map((e) => [e.agentId, e]));

export function getAgentRegistryEntry(agentId: string): AgentRegistryEntry | undefined {
  return byId.get(agentId as AgentId);
}