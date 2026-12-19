import { advancePhase, withPayload } from "../trace.js";
import type { AgentResult, AgentStub, ProductAgentId, ProductSlug } from "../types.js";

export type ProductOnboardingSpec = {
  agentId: ProductAgentId;
  module: ProductSlug;
  skills: string[];
  tools: string[];
  pricingBand?: string;
  reasonCodes?: string[];
};

/** Shared P1–P3 onboarding stub; binds product YAML id and agent registry metadata. */
export function createProductOnboardingAgent(
  spec: ProductOnboardingSpec,
): AgentStub {
  return {
    id: spec.agentId,
    async run(handoff, ctx): Promise<AgentResult> {
      ctx.trail.push(handoff);

      const enriched = withPayload(advancePhase(handoff, "P3"), {
        product: {
          module: spec.module,
          agentId: spec.agentId,
          skills: spec.skills,
          tools: spec.tools,
          configProductId: spec.module,
          pricingSketch: {
            band: spec.pricingBand ?? "standard",
            currency: "EUR",
          },
          zeroPartyBundle: handoff.payload.zeroParty ?? {},
        },
      });

      const toPrevention = withPayload(advancePhase(enriched, "P4"), {
        handoffTo: "prevention-generic",
      });

      return {
        handoff: enriched,
        next: toPrevention,
        decision: {
          reasonCodes: spec.reasonCodes ?? [
            "onboarding_complete",
            `product_${spec.module.replace(/-/g, "_")}`,
          ],
        },
      };
    },
  };
}