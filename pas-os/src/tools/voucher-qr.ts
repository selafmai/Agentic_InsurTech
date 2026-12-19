/**
 * voucher-qr (demo) — issue FREE drink QR on weather trigger (_Tools.md §5)
 */

import { createHash, randomUUID } from "node:crypto";

export interface VoucherIssueInput {
  policyId: string;
  triggerId: string;
  oracleSnapshotHash: string;
  venueCode: string;
  perk?: string;
}

export interface VoucherQrResult {
  voucherId: string;
  redeemQrPayload: string;
  expiresAt: string;
  idempotencyKey: string;
  issuedAt: string;
}

export function oracleSnapshotHash(snapshot: Record<string, unknown>): string {
  return createHash("sha256").update(JSON.stringify(snapshot)).digest("hex").slice(0, 16);
}

export function issueDrinkVoucherQr(input: VoucherIssueInput): VoucherQrResult {
  const idempotencyKey = `${input.policyId}:${input.triggerId}:${input.oracleSnapshotHash}`;
  const voucherId = randomUUID();
  const issuedAt = new Date();
  const expiresAt = new Date(issuedAt.getTime() + 4 * 60 * 60 * 1000);

  const redeemQrPayload = [
    "pasos-voucher://redeem",
    `?voucherId=${encodeURIComponent(voucherId)}`,
    `&venue=${encodeURIComponent(input.venueCode)}`,
    `&perk=${encodeURIComponent(input.perk ?? "free_drink")}`,
    `&trigger=${encodeURIComponent(input.triggerId)}`,
  ].join("");

  return {
    voucherId,
    redeemQrPayload,
    expiresAt: expiresAt.toISOString(),
    idempotencyKey,
    issuedAt: issuedAt.toISOString(),
  };
}

/** In-memory idempotency guard for demo settlement path */
const issued = new Map<string, VoucherQrResult>();

export function issueDrinkVoucherQrIdempotent(input: VoucherIssueInput): VoucherQrResult {
  const key = `${input.policyId}:${input.triggerId}:${input.oracleSnapshotHash}`;
  const existing = issued.get(key);
  if (existing) {
    return existing;
  }
  const created = issueDrinkVoucherQr(input);
  issued.set(key, created);
  return created;
}