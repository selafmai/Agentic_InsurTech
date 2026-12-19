import { createProductOnboardingAgent } from "./product-agent-factory.js";

/** Tail risk, shelter plan (P1–P3, P7). */
export const productMeteorNeo = createProductOnboardingAgent({
  agentId: "product-meteor-neo",
  module: "meteor-neo",
  skills: ["neo-product", "risk-communication"],
  tools: ["ephemerides-api"],
  pricingBand: "tail-compassionate",
  reasonCodes: ["onboarding_complete", "shelter_plan_declared"],
});