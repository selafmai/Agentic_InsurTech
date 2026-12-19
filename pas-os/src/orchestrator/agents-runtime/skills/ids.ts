/** Canonical IDs from `pas-os/docs/_Agents.md` and `_Skills.md`. */

export const AGENT_IDS = [
  "supervisor",
  "product-weather-event",
  "product-commute-delay",
  "product-digital-inheritance",
  "product-tourism-metaverse",
  "product-meteor-neo",
  "prevention-generic",
  "settlement-parametric",
  "renewal-metrics",
  "xai-auditor",
  "augment-uw",
  "augment-fraud",
  "augment-sales",
] as const;

export type AgentId = (typeof AGENT_IDS)[number];

export const SKILL_IDS = [
  "orchestration",
  "consent-gate",
  "zero-party-forms",
  "weather-product",
  "transit-product",
  "inheritance-product",
  "metaverse-product",
  "neo-product",
  "risk-communication",
  "enrichment",
  "prevention",
  "nudge",
  "pii-redaction",
  "parametric",
  "settlement",
  "underwriting-augment",
  "fraud-signal",
  "sales-engage",
  "renewal",
  "analytics",
  "xai-cert",
  "stress-test",
  "synthetic-data",
] as const;

export type SkillId = (typeof SKILL_IDS)[number];