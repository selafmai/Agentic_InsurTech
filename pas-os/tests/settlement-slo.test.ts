import { describe, expect, it } from "vitest";
import { settlementMaxLatencySeconds } from "../src/config/load-global.js";
import { runParametricSettlement } from "../src/orchestrator/settlement/run-settlement.js";

describe("settlement SLO (PRD Flow A / _Parameters.md)", () => {
  it("meets max_latency_seconds after oracle confirmation on demo path", async () => {
    const sloSeconds = settlementMaxLatencySeconds();
    expect(sloSeconds).toBe(60);

    const startedAt = Date.now();
    const result = await runParametricSettlement(
      {
        policyId: "pol-concert-001",
        triggerId: "WX_RAIN_1H",
        oracle: {
          triggerId: "WX_RAIN_1H",
          confirmedAt: new Date(),
          stale: false,
        },
      },
      {
        issuePayout: async () => {
          await new Promise((r) => setTimeout(r, 50));
          return { payoutId: "pay-slo-demo" };
        },
        issueVoucher: async () => "voucher:free-drink",
      },
      startedAt
    );

    expect(result.payoutId).toBeTruthy();
    expect(result.voucherQr).toMatch(/^voucher:/);
    expect(result.sloMet).toBe(true);
    expect(result.latencyMs).toBeLessThanOrEqual(sloSeconds * 1000);
  });

  it("flags SLO breach when payout path exceeds configured cap", async () => {
    const sloSeconds = settlementMaxLatencySeconds();
    const startedAt = Date.now() - (sloSeconds + 1) * 1000;

    const result = await runParametricSettlement(
      {
        policyId: "pol-concert-slo-breach",
        triggerId: "WX_WIND_GUST",
        oracle: {
          triggerId: "WX_WIND_GUST",
          confirmedAt: new Date(),
          stale: false,
        },
      },
      {
        issuePayout: async () => ({ payoutId: "pay-late" }),
      },
      startedAt
    );

    expect(result.sloMet).toBe(false);
  });
});