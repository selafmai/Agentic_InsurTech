import { advancePhase, withPayload } from "../trace.js";
import type { AgentResult, AgentStub } from "../types.js";

/** Oracle watch, payout, notify (P6). */
export const settlementParametric: AgentStub = {
  id: "settlement-parametric",
  async run(handoff, ctx) {
    ctx.trail.push(handoff);

    const settled = withPayload(advancePhase(handoff, "P6"), {
      settlement: {
        status: "watching",
        oracleHubRef: "stub-oracle-hub",
        payout: null,
      },
    });

    return {
      handoff: settled,
      decision: { reasonCodes: ["parametric_watch_armed"] },
    };
  },
};