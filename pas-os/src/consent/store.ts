import type { ConsentGrant, ConsentScope } from "./types.js";

const grants = new Map<string, ConsentGrant>();

export function grantConsent(policyId: string, scopes: ConsentScope[]): ConsentGrant {
  const grant: ConsentGrant = {
    policyId,
    scopes: [...new Set(scopes)],
    grantedAt: new Date().toISOString(),
  };
  grants.set(policyId, grant);
  return grant;
}

export function revokeConsent(policyId: string): ConsentGrant | undefined {
  const existing = grants.get(policyId);
  if (!existing) return undefined;
  const updated: ConsentGrant = {
    ...existing,
    revokedAt: new Date().toISOString(),
  };
  grants.set(policyId, updated);
  return updated;
}

export function getConsent(policyId: string): ConsentGrant | undefined {
  return grants.get(policyId);
}

export function hasActiveScope(policyId: string, scope: ConsentScope): boolean {
  const grant = grants.get(policyId);
  if (!grant || grant.revokedAt) return false;
  return grant.scopes.includes(scope);
}

/** Test helper */
export function clearConsentStore(): void {
  grants.clear();
}