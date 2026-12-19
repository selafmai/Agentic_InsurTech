import vectors from "./vectors/weather-event.json" with { type: "json" };
import { runParametricSettlement } from "../orchestrator/settlement/run-settlement.js";
import type { SettlementRequest } from "../orchestrator/settlement/types.js";

export type StressVector = {
  id: string;
  description: string;
  expectPass: boolean;
  run: () => Promise<void>;
};

const fastPayout = {
  issuePayout: async () => ({ payoutId: "pay-stress" }),
  issueVoucher: async () => "voucher:demo-drink",
};

function baseRequest(triggerId: string): SettlementRequest {
  return {
    policyId: "pol-demo-concert",
    triggerId,
    oracle: {
      triggerId,
      confirmedAt: new Date(),
      stale: false,
    },
  };
}

export const weatherEventStressVectors: StressVector[] = [
  {
    id: "ORACLE_LAG",
    description: "Settlement still completes within SLO when payout adapter is slow but under cap",
    expectPass: true,
    run: async () => {
      const slowDeps = {
        issuePayout: async () => {
          await new Promise((r) => setTimeout(r, 500));
          return { payoutId: "pay-lag" };
        },
      };
      const result = await runParametricSettlement(
        baseRequest("WX_RAIN_1H"),
        slowDeps
      );
      if (!result.sloMet) throw new Error("SLO missed under ORACLE_LAG scenario");
    },
  },
  {
    id: "FALSE_TRIGGER",
    description: "Stale oracle blocks settlement (no silent payout)",
    expectPass: true,
    run: async () => {
      const req = baseRequest("WX_RAIN_1H");
      req.oracle.stale = true;
      try {
        await runParametricSettlement(req, fastPayout);
        throw new Error("Expected stale oracle to block settlement");
      } catch (e) {
        if (e instanceof Error && e.message === "SETTLEMENT_BLOCKED_STALE_ORACLE") return;
        throw e;
      }
    },
  },
  {
    id: "CONCURRENT_TRIGGERS",
    description: "Rain + wind triggers settle in parallel within SLO",
    expectPass: true,
    run: async () => {
      const results = await Promise.all([
        runParametricSettlement(baseRequest("WX_RAIN_1H"), fastPayout),
        runParametricSettlement(baseRequest("WX_WIND_GUST"), fastPayout),
      ]);
      if (results.some((r) => !r.sloMet)) {
        throw new Error("SLO missed under concurrent triggers");
      }
    },
  },
];

/** Registered vectors for CI gate (extensible per product). */
export function allStressVectors(): StressVector[] {
  const fromConfig = vectors as { ids: string[] };
  const byId = new Map(weatherEventStressVectors.map((v) => [v.id, v]));
  return fromConfig.ids.map((id) => {
    const v = byId.get(id);
    if (!v) throw new Error(`Missing stress vector implementation: ${id}`);
    return v;
  });
}

export type SuiteResult = {
  passed: number;
  failed: number;
  results: { id: string; ok: boolean; error?: string }[];
};

export async function runStressSuite(): Promise<SuiteResult> {
  const results: SuiteResult["results"] = [];
  for (const vector of allStressVectors()) {
    try {
      await vector.run();
      results.push({ id: vector.id, ok: vector.expectPass });
    } catch (err) {
      results.push({
        id: vector.id,
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
  const passed = results.filter((r) => r.ok).length;
  return { passed, failed: results.length - passed, results };
}