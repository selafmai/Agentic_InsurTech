import { advancePhase, withPayload } from "../trace.js";
import type { AgentResult, AgentStub } from "../types.js";

/** Concert/outdoor onboarding & pricing sketch (P1–P3, P7). */
export const productWeatherEvent: AgentStub = {
  id: "product-weather-event",
  async run(handoff, ctx) {
    ctx.trail.push(handoff);

    const enriched = withPayload(advancePhase(handoff, "P3"), {
      product: {
        module: "weather-event",
        pricingSketch: { band: "standard", currency: "EUR" },
        zeroPartyBundle: handoff.payload.zeroParty ?? {},
      },
    });

    const toPrevention = withPayload(advancePhase(enriched, "P4"), {
      handoffTo: "prevention-generic",
    });

    return {
      handoff: enriched,
      next: toPrevention,
      decision: { reasonCodes: ["onboarding_complete", "price_band_standard"] },
    };
  },
};