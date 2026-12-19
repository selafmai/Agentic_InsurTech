import { resolveProductAgentId } from "../product-registry.js";
import { advancePhase, withPayload } from "../trace.js";
import type { AgentResult, AgentStub } from "../types.js";

function productIdFromPayload(payload: Record<string, unknown>): string | undefined {
  if (typeof payload.productId === "string") return payload.productId;
  const product = payload.product;
  if (product && typeof product === "object" && "configProductId" in product) {
    const id = (product as { configProductId?: unknown }).configProductId;
    if (typeof id === "string") return id;
  }
  return undefined;
}

/** Routes intake, enforces consent gate stub, fans out to product agent. */
export const supervisor: AgentStub = {
  id: "supervisor",
  async run(handoff, ctx) {
    ctx.trail.push(handoff);

    if (handoff.consentScopes.length === 0) {
      return {
        handoff: withPayload(handoff, {
          supervisor: { status: "blocked", reason: "missing_consent_scopes" },
        }),
        decision: { reasonCodes: ["consent_gate_fail"] },
      };
    }

    const targetAgent = resolveProductAgentId(productIdFromPayload(handoff.payload));

    const routed = withPayload(advancePhase(handoff, "P2"), {
      supervisor: { status: "routed", targetAgent },
      productId: productIdFromPayload(handoff.payload) ?? "weather-event",
    });

    return {
      handoff: routed,
      next: withPayload(routed, { routeToAgent: targetAgent }),
      decision: { reasonCodes: ["intake_ok", "consent_gate_pass"] },
    };
  },
};