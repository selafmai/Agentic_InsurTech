import { advancePhase, withPayload } from "../trace.js";
import type { AgentResult, AgentStub } from "../types.js";

/** Oracle watch, payout, notify (P6). */
export const settlementParametric: AgentStub = {
  id: "settlement-parametric",
  async run(handoff, ctx) {
    ctx.trail.push(handoff);

    const settled = withPayload(advancePhase(handoff, "P7"), {
      settlement: {
        status: "watching",
        oracleHub: "stub",
        payoutEligible: false,
      },
    });

    return {
      handoff: withPayload(advancePhase(settled, "P8"), {
        settlement: { status: "cycle_complete", latencyMs: 0 },
      }),
      decision: { reasonCodes: ["parametric_watch_armed"] },
    };
  },
};