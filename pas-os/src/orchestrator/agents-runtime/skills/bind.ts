import { getAgentRegistryEntry } from "./agent-registry.js";
import { SKILL_CATALOG } from "./catalog.js";
import { evaluateConsentGate } from "./consent-gate.js";
import type { AgentSkillBinding, ConsentScope, Phase } from "../types.js";

function uniqueSorted(ids: string[]): string[] {
  return [...new Set(ids)].sort();
}

/** Union skill tool allowlists + agent row tools (`_Agents.md`). */
export function resolveAgentToolAllowlist(agentId: string): string[] {
  const entry = getAgentRegistryEntry(agentId);
  if (!entry) {
    return [];
  }

  const fromSkills: string[] = [];
  for (const skillId of entry.skillIds) {
    const bundle = SKILL_CATALOG[skillId];
    if (bundle) {
      fromSkills.push(...bundle.toolAllowlist);
    }
  }

  return uniqueSorted([...fromSkills, ...entry.extraTools]);
}

export function buildAgentSkillBinding(agentId: string): AgentSkillBinding | undefined {
  const entry = getAgentRegistryEntry(agentId);
  if (!entry) {
    return undefined;
  }
  return {
    agentId,
    skillIds: [...entry.skillIds],
    toolAllowlist: resolveAgentToolAllowlist(agentId),
  };
}

export function listAgentSkillBindings(): AgentSkillBinding[] {
  return (
    [
      "supervisor",
      "product-weather-event",
      "product-commute-delay",
      "product-digital-inheritance",
      "product-tourism-metaverse",
      "product-meteor-neo",
      "prevention-generic",
      "settlement-parametric",
      "renewal-metrics",
      "xai-auditor",
      "augment-uw",
      "augment-fraud",
      "augment-sales",
    ] as const
  )
    .map((id) => buildAgentSkillBinding(id))
    .filter((b): b is AgentSkillBinding => b !== undefined);
}

export function allowedToolsForAgent(
  agentId: string,
  phase: Phase,
  activeScopes: ConsentScope[],
): ReturnType<typeof evaluateConsentGate> {
  const allowlist = resolveAgentToolAllowlist(agentId);
  return evaluateConsentGate({
    phase,
    activeScopes,
    candidateTools: allowlist,
  });
}