import { advancePhase, withPayload } from "../trace.js";
import type { AgentHandoff, AgentResult, AgentStub } from "../types.js";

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

    const routed = withPayload(advancePhase(handoff, "P2"), {
      supervisor: { status: "routed", targetAgent: "product-weather-event" },
    });

    return {
      handoff: routed,
      next: routed,
      decision: { reasonCodes: ["intake_ok", "consent_gate_pass"] },
    };
  },
};