import { Router } from "express";
import {
  CONSENT_SCOPES,
  getAgentsRuntime,
  PHASES,
  type ConsentScope,
  type Phase,
} from "./agents-runtime/index.js";

export * from "./types.js";
export * from "./trace.js";
export * from "./runtime.js";
export * from "./agents/index.js";

export const orchestratorRouter = Router();
const runtime = getAgentsRuntime();

orchestratorRouter.get("/status", (_req, res) => {
  res.json({
    module: "orchestrator",
    ready: true,
    agents: "runtime",
    agentsRuntime: "skills-bound",
    agentCount: runtime.listAgentIds().length,
  });
});

orchestratorRouter.get("/agents", (_req, res) => {
  res.json({ agents: runtime.listBindings() });
});

orchestratorRouter.get("/agents/:agentId", (req, res) => {
  const binding = runtime.getBinding(req.params.agentId);
  if (!binding) {
    res.status(404).json({ error: "unknown_agent", agentId: req.params.agentId });
    return;
  }
  res.json(binding);
});

orchestratorRouter.get("/agents/:agentId/allowed-tools", (req, res) => {
  const phase = (req.query.phase as Phase | undefined) ?? "P4";
  if (!PHASES.includes(phase)) {
    res.status(400).json({ error: "invalid_phase", allowed: PHASES });
    return;
  }

  const scopeParam = req.query.scopes;
  const scopes: ConsentScope[] = [];
  if (typeof scopeParam === "string" && scopeParam.length > 0) {
    for (const part of scopeParam.split(",")) {
      const s = part.trim();
      if (CONSENT_SCOPES.includes(s as ConsentScope)) {
        scopes.push(s as ConsentScope);
      }
    }
  }

  const binding = runtime.getBinding(req.params.agentId);
  if (!binding) {
    res.status(404).json({ error: "unknown_agent", agentId: req.params.agentId });
    return;
  }

  const result = runtime.resolveAllowedTools(req.params.agentId, phase, scopes);
  res.json({
    agentId: req.params.agentId,
    phase,
    consentScopes: scopes,
    skillIds: binding.skillIds,
    ...result,
  });
});

orchestratorRouter.post("/consent-gate/evaluate", (req, res) => {
  const body = req.body as {
    agentId?: string;
    phase?: Phase;
    consentScopes?: ConsentScope[];
    toolId?: string;
  };

  const phase = body.phase ?? "P4";
  if (!PHASES.includes(phase)) {
    res.status(400).json({ error: "invalid_phase", allowed: PHASES });
    return;
  }

  const consentScopes = Array.isArray(body.consentScopes) ? body.consentScopes : [];
  if (!body.agentId) {
    res.status(400).json({ error: "agentId_required" });
    return;
  }

  if (body.toolId) {
    const gated = runtime.gateToolInvoke({
      traceId: (req.header("x-trace-id") ?? "trace-stub") as string,
      policyId: (req.header("x-policy-id") ?? "policy-stub") as string,
      phase,
      consentScopes,
      agentId: body.agentId,
      toolId: body.toolId,
    });
    res.json(gated);
    return;
  }

  const result = runtime.resolveAllowedTools(body.agentId, phase, consentScopes);
  res.json(result);
});

export function createSupervisorStub(): { route: string } {
  return { route: "supervisor" };
}