import { createProductOnboardingAgent } from "./product-agent-factory.js";

/** Route windows, delay product (P1–P3, P7). */
export const productCommuteDelay = createProductOnboardingAgent({
  agentId: "product-commute-delay",
  module: "commute-delay",
  skills: ["transit-product", "zero-party-forms"],
  tools: ["gtfs-oracle"],
  reasonCodes: ["onboarding_complete", "route_windows_captured"],
});