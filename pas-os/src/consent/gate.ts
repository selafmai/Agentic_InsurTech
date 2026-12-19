import type { ConsentScope } from "./types.js";
import { hasActiveScope } from "./store.js";

export class ConsentDeniedError extends Error {
  readonly code = "CONSENT_DENIED";
  readonly policyId: string;
  readonly missingScope: ConsentScope;

  constructor(policyId: string, missingScope: ConsentScope) {
    super(`Missing active consent scope ${missingScope} for policy ${policyId}`);
    this.name = "ConsentDeniedError";
    this.policyId = policyId;
    this.missingScope = missingScope;
  }
}

export function assertActiveConsent(policyId: string, scope: ConsentScope): void {
  if (!hasActiveScope(policyId, scope)) {
    throw new ConsentDeniedError(policyId, scope);
  }
}