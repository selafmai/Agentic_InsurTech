import { createProductOnboardingAgent } from "./product-agent-factory.js";

/** Virtual itinerary, avatar value (P1–P3, P7). */
export const productTourismMetaverse = createProductOnboardingAgent({
  agentId: "product-tourism-metaverse",
  module: "tourism-metaverse",
  skills: ["metaverse-product", "zero-party-forms"],
  tools: ["platform-status", "rag-scam"],
  reasonCodes: ["onboarding_complete", "world_inventory_captured"],
});