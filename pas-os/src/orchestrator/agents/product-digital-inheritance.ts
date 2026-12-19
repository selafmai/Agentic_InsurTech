import { createProductOnboardingAgent } from "./product-agent-factory.js";

/** Vault inventory, beneficiaries (P1–P3, P7). */
export const productDigitalInheritance = createProductOnboardingAgent({
  agentId: "product-digital-inheritance",
  module: "digital-inheritance",
  skills: ["inheritance-product", "pii-redaction"],
  tools: ["rag-legal", "identity-bridge"],
  pricingBand: "executor-service",
  reasonCodes: ["onboarding_complete", "inventory_checklist_started"],
});