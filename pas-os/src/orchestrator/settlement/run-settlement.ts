import { settlementMaxLatencySeconds } from "../../config/load-global.js";
import type { SettlementRequest, SettlementResult } from "./types.js";

export type SettlementDeps = {
  issuePayout: (policyId: string, triggerId: string) => Promise<{ payoutId: string }>;
  issueVoucher?: (policyId: string) => Promise<string>;
};

/**
 * Parametric settlement path after oracle confirmation (demo / integration shape).
 * Records wall-clock latency for SLO enforcement per _Parameters.md.
 */
export async function runParametricSettlement(
  request: SettlementRequest,
  deps: SettlementDeps,
  startedAt = Date.now()
): Promise<SettlementResult> {
  if (request.oracle.stale) {
    throw new Error("SETTLEMENT_BLOCKED_STALE_ORACLE");
  }

  const { payoutId } = await deps.issuePayout(request.policyId, request.triggerId);
  let voucherQr: string | undefined;
  if (deps.issueVoucher) {
    voucherQr = await deps.issueVoucher(request.policyId);
  }

  const latencyMs = Date.now() - startedAt;
  const sloSeconds = settlementMaxLatencySeconds();
  const sloMet = latencyMs <= sloSeconds * 1000;

  return {
    policyId: request.policyId,
    payoutId,
    voucherQr,
    latencyMs,
    sloMet,
  };
}