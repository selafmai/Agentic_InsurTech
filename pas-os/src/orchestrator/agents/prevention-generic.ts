import { advancePhase, withPayload } from "../trace.js";
import type { AgentResult, AgentStub } from "../types.js";

function triggerIdsFromProduct(handoff: { payload: Record<string, unknown> }): string[] {
  const product = handoff.payload.product;
  if (product && typeof product === "object" && "stressVectorHint" in product) {
    const hint = (product as { stressVectorHint?: unknown }).stressVectorHint;
    if (Array.isArray(hint)) return hint.map(String);
  }
  const triggers = handoff.payload.parametricTriggers;
  if (Array.isArray(triggers)) return triggers.map(String);
  return ["WX_RAIN_1H", "WX_WIND_GUST"];
}

/** Enrich, nudge, replan (P4–P5). */
export const preventionGeneric: AgentStub = {
  id: "prevention-generic",
  async run(handoff, ctx) {
    ctx.trail.push(handoff);

    const module =
      handoff.payload.product &&
      typeof handoff.payload.product === "object" &&
      "module" in handoff.payload.product
        ? String((handoff.payload.product as { module: unknown }).module)
        : "weather-event";

    const insight = withPayload(advancePhase(handoff, "P5"), {
      prevention: {
        insightCardId: `stub-insight-${module}`,
        nudge: {
          channel: "push",
          template: module === "commute-delay" ? "delay_alt_route" : "prevention_generic",
        },
        provenance: [`product-config:${module}`],
      },
    });

    const watch = withPayload(advancePhase(insight, "P6"), {
      handoffTo: "settlement-parametric",
      triggers: triggerIdsFromProduct(handoff),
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