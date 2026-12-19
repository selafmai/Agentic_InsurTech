import type { ConsentScope, Phase, SkillBundle } from "../types.js";

/**
 * Skill bundles — tool allowlists per `_Skills.md`.
 * Tool IDs align with `pas-os/docs/_Tools.md`.
 */
export const SKILL_CATALOG: Record<string, SkillBundle> = {
  orchestration: {
    skillId: "orchestration",
    toolAllowlist: ["consent-api", "policy-store"],
    guardrails: ["No skip of P2 consent for P4+."],
  },
  "consent-gate": {
    skillId: "consent-gate",
    toolAllowlist: ["consent-api"],
  },
  "zero-party-forms": {
    skillId: "zero-party-forms",
    toolAllowlist: ["policy-store", "data-core"],
  },
  "weather-product": {
    skillId: "weather-product",
    toolAllowlist: ["qr-ingest", "weather-oracle"],
  },
  "transit-product": {
    skillId: "transit-product",
    toolAllowlist: ["gtfs-oracle"],
  },
  "inheritance-product": {
    skillId: "inheritance-product",
    toolAllowlist: ["rag-legal", "identity-bridge"],
  },
  "metaverse-product": {
    skillId: "metaverse-product",
    toolAllowlist: ["platform-status", "rag-scam"],
  },
  "neo-product": {
    skillId: "neo-product",
    toolAllowlist: ["ephemerides-api"],
  },
  "risk-communication": {
    skillId: "risk-communication",
    toolAllowlist: [],
    guardrails: ["No fear-mongering; cite official sources only."],
  },
  enrichment: {
    skillId: "enrichment",
    toolAllowlist: ["web-search", "rag-legal", "rag-scam", "oracle-hub"],
  },
  prevention: {
    skillId: "prevention",
    toolAllowlist: ["web-search", "rag-legal", "rag-scam", "oracle-hub"],
  },
  nudge: {
    skillId: "nudge",
    toolAllowlist: ["oracle-hub"],
  },
  "pii-redaction": {
    skillId: "pii-redaction",
    toolAllowlist: ["trace-store"],
  },
  parametric: {
    skillId: "parametric",
    toolAllowlist: ["oracle-hub"],
  },
  settlement: {
    skillId: "settlement",
    toolAllowlist: ["oracle-hub", "payments", "voucher-qr"],
  },
  "underwriting-augment": {
    skillId: "underwriting-augment",
    toolAllowlist: ["data-core"],
  },
  "fraud-signal": {
    skillId: "fraud-signal",
    toolAllowlist: ["trace-store", "data-core"],
  },
  "sales-engage": {
    skillId: "sales-engage",
    toolAllowlist: ["crm-webhook"],
  },
  renewal: {
    skillId: "renewal",
    toolAllowlist: ["data-core"],
  },
  analytics: {
    skillId: "analytics",
    toolAllowlist: ["data-core", "suptech-export"],
  },
  "xai-cert": {
    skillId: "xai-cert",
    toolAllowlist: ["cert-host", "trace-store"],
  },
  "stress-test": {
    skillId: "stress-test",
    toolAllowlist: ["synthetic-data", "trace-store"],
  },
  "synthetic-data": {
    skillId: "synthetic-data",
    toolAllowlist: ["synthetic-data"],
  },
};

/** Consent scopes required before a tool may run (`_Tools.md` + `_Skills.md`). */
export const TOOL_CONSENT_REQUIREMENTS: Record<string, ConsentScope[]> = {
  "weather-oracle": ["zero_party", "location_trip_window"],
  "gtfs-oracle": ["zero_party", "location_trip_window"],
  "qr-ingest": ["zero_party"],
  "web-search": ["zero_party"],
  "rag-legal": ["zero_party"],
  "rag-scam": ["zero_party"],
  "oracle-hub": ["zero_party"],
  rag: ["zero_party"],
  apis: ["zero_party"],
  "identity-bridge": ["zero_party", "inheritance_sensitive"],
  "platform-status": ["zero_party", "metaverse_session"],
  "ephemerides-api": ["zero_party"],
  payments: ["zero_party"],
  "voucher-qr": ["zero_party"],
};

/** Skills typically active per phase (`_Skills.md` §7). */
export const PHASE_TYPICAL_SKILLS: Record<Phase, string[]> = {
  P1: ["orchestration", "sales-engage"],
  P2: ["consent-gate", "xai-cert"],
  P3: ["zero-party-forms"],
  P4: ["enrichment", "underwriting-augment"],
  P5: ["prevention", "nudge", "fraud-signal"],
  P6: ["parametric", "settlement"],
  P7: ["renewal", "analytics", "sales-engage"],
  P8: ["xai-cert", "stress-test", "synthetic-data"],
};