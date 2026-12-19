import { randomUUID } from "node:crypto";

import type { AgentHandoff, Phase } from "./types.js";

export function createTraceId(): string {
  return randomUUID();
}

export function createHandoff(
  partial: Pick<
    AgentHandoff,
    "policyId" | "phase" | "consentScopes" | "zeroPartySnapshotHash"
  > &
    Partial<Pick<AgentHandoff, "traceId" | "payload">>,
): AgentHandoff {
  return {
    traceId: partial.traceId ?? createTraceId(),
    policyId: partial.policyId,
    phase: partial.phase,
    consentScopes: partial.consentScopes,
    zeroPartySnapshotHash: partial.zeroPartySnapshotHash,
    payload: partial.payload ?? {},
  };
}

export function advancePhase(handoff: AgentHandoff, phase: Phase): AgentHandoff {
  return { ...handoff, phase };
}

export function withPayload(
  handoff: AgentHandoff,
  patch: Record<string, unknown>,
): AgentHandoff {
  return {
    ...handoff,
    payload: { ...handoff.payload, ...patch },
  };
}