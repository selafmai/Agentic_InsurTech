import { createProductOnboardingAgent } from "./product-agent-factory.js";

/** Concert/outdoor onboarding & pricing sketch (P1–P3, P7). */
export const productWeatherEvent = createProductOnboardingAgent({
  agentId: "product-weather-event",
  module: "weather-event",
  skills: ["weather-product", "zero-party-forms"],
  tools: ["qr-ingest", "weather-oracle"],
  reasonCodes: ["onboarding_complete", "price_band_standard"],
});