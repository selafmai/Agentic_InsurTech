export type OracleSnapshot = {
  triggerId: string;
  confirmedAt: Date;
  stale: boolean;
};

export type SettlementRequest = {
  policyId: string;
  triggerId: string;
  oracle: OracleSnapshot;
};

export type SettlementResult = {
  policyId: string;
  payoutId: string;
  voucherQr?: string;
  latencyMs: number;
  sloMet: boolean;
};