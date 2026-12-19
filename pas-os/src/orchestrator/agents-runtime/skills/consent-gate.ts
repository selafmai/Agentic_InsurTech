import { TOOL_CONSENT_REQUIREMENTS } from "./catalog.js";
import type { ConsentGateResult, ConsentScope, Phase } from "../types.js";

const PLATFORM_TOOLS = new Set([
  "consent-api",
  "policy-store",
  "data-core",
  "trace-store",
  "cert-host",
  "synthetic-data",
  "qr-utm",
  "suptech-export",
  "crm-webhook",
]);

function phaseNumber(phase: Phase): number {
  return Number.parseInt(phase.slice(1), 10);
}

/** `_Skills.md` orchestration guardrail: no skip of P2 consent for P4+. */
export function p2ConsentRequiredForPhase(phase: Phase): boolean {
  return phaseNumber(phase) >= 4;
}

function requiredScopesForTool(toolId: string): ConsentScope[] {
  if (PLATFORM_TOOLS.has(toolId)) {
    return [];
  }
  return TOOL_CONSENT_REQUIREMENTS[toolId] ?? [];
}

function hasScopes(active: Set<string>, required: ConsentScope[]): boolean {
  return required.every((s) => active.has(s));
}

export interface ConsentGateInput {
  phase: Phase;
  activeScopes: ConsentScope[];
  candidateTools: string[];
}

/**
 * `consent-gate` skill — enforce scopes before enrichment/settlement tools run.
 * @see pas-os/docs/_Skills.md
 */
export function evaluateConsentGate(input: ConsentGateInput): ConsentGateResult {
  const active = new Set<string>(input.activeScopes);

  if (p2ConsentRequiredForPhase(input.phase) && !active.has("zero_party")) {
    return {
      allowedTools: [],
      denyReason: "P4+ flows require zero_party consent (complete P2 before enrichment or settlement).",
    };
  }

  const allowedTools: string[] = [];
  const denied: { toolId: string; missing: ConsentScope[] }[] = [];

  for (const toolId of input.candidateTools) {
    const required = requiredScopesForTool(toolId);
    if (hasScopes(active, required)) {
      allowedTools.push(toolId);
    } else {
      denied.push({
        toolId,
        missing: required.filter((s) => !active.has(s)),
      });
    }
  }

  if (allowedTools.length === 0 && denied.length > 0) {
    const first = denied[0];
    return {
      allowedTools: [],
      denyReason: `Tool ${first.toolId} denied; missing scopes: ${first.missing.join(", ")}`,
    };
  }

  return { allowedTools };
}

export function assertToolAllowed(
  toolId: string,
  phase: Phase,
  activeScopes: ConsentScope[],
  agentAllowlist: string[],
): ConsentGateResult {
  if (!agentAllowlist.includes(toolId)) {
    return {
      allowedTools: [],
      denyReason: `Tool ${toolId} not in agent skill allowlist.`,
    };
  }
  return evaluateConsentGate({
    phase,
    activeScopes,
    candidateTools: [toolId],
  });
}