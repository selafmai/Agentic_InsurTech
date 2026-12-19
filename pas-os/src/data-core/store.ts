import type { PolicyRecord } from "./types.js";

const policies = new Map<string, PolicyRecord>();

export function upsertPolicy(record: PolicyRecord): void {
  policies.set(record.policyId, record);
}

export function getPolicy(policyId: string): PolicyRecord | undefined {
  return policies.get(policyId);
}

export function listPolicyIds(): string[] {
  return [...policies.keys()];
}

export function resetStore(): void {
  policies.clear();
}