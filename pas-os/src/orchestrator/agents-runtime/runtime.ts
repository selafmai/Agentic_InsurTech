import { AGENT_IDS } from "./skills/ids.js";
import {
  allowedToolsForAgent,
  buildAgentSkillBinding,
  listAgentSkillBindings,
  resolveAgentToolAllowlist,
} from "./skills/bind.js";
import { assertToolAllowed } from "./skills/consent-gate.js";
import { SKILL_CATALOG } from "./skills/catalog.js";
import type { ConsentScope, Phase, ToolInvokeContext } from "./types.js";

export class AgentsRuntime {
  /** All bindings wired from `_Skills.md` → `_Agents.md`. */
  listBindings() {
    return listAgentSkillBindings();
  }

  getBinding(agentId: string) {
    return buildAgentSkillBinding(agentId);
  }

  listAgentIds(): string[] {
    return [...AGENT_IDS];
  }

  getSkillCatalog() {
    return SKILL_CATALOG;
  }

  resolveAllowedTools(agentId: string, phase: Phase, consentScopes: ConsentScope[]) {
    return allowedToolsForAgent(agentId, phase, consentScopes);
  }

  /** Gate a single tool invocation for an agent turn. */
  gateToolInvoke(ctx: ToolInvokeContext) {
    const allowlist = resolveAgentToolAllowlist(ctx.agentId);
    return assertToolAllowed(ctx.toolId, ctx.phase, ctx.consentScopes, allowlist);
  }
}

let singleton: AgentsRuntime | undefined;

export function getAgentsRuntime(): AgentsRuntime {
  if (!singleton) {
    singleton = new AgentsRuntime();
  }
  return singleton;
}