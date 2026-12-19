import { advancePhase, withPayload } from "../trace.js";
import type { AgentResult, AgentStub } from "../types.js";

/** Enrich, nudge, replan (P4–P5). */
export const preventionGeneric: AgentStub = {
  id: "prevention-generic",
  async run(handoff, ctx) {
    ctx.trail.push(handoff);

    const insight = withPayload(advancePhase(handoff, "P5"), {
      prevention: {
        insightCardId: "stub-insight-1",
        nudge: { channel: "push", template: "day_before_weather" },
        provenance: ["weather-oracle:stub"],
      },
    });

    const watch = withPayload(advancePhase(insight, "P6"), {
      handoffTo: "settlement-parametric",
      triggers: ["WX_RAIN_2H", "WX_WIND_GUST"],
    });

    return {
      handoff: insight,
      next: watch,
      decision: {
        reasonCodes: ["prevent_vs_pay_prevent", "enrichment_ok"],
        inputSnapshotHash: handoff.zeroPartySnapshotHash,
      },
    };
  },
};