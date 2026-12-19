import {
  preventionGeneric,
  productWeatherEvent,
  settlementParametric,
  supervisor,
  xaiAuditor,
} from "./agents/index.js";
import { createHandoff } from "./trace.js";
import type { AgentHandoff, AgentId, AgentResult, AgentStub, Phase } from "./types.js";

const AGENTS: Record<AgentId, AgentStub> = {
  supervisor,
  "product-weather-event": productWeatherEvent,
  "prevention-generic": preventionGeneric,
  "settlement-parametric": settlementParametric,
  "xai-auditor": xaiAuditor,
};

export interface HappyPathInput {
  policyId: string;
  consentScopes: string[];
  zeroPartySnapshotHash: string;
  phase?: Phase;
  payload?: Record<string, unknown>;
}

export interface HappyPathResult {
  traceId: string;
  handoffs: AgentHandoff[];
  xai: AgentResult;
}

/**
 * Runs supervisor → product-weather-event → prevention-generic → settlement-parametric,
 * then xai-auditor async aggregate on the same traceId (per _Agents.md §3.1).
 */
export async function runDemoHappyPath(input: HappyPathInput): Promise<HappyPathResult> {
  const ctx = { trail: [] as AgentHandoff[] };
  const handoffs: AgentHandoff[] = [];

  let current = createHandoff({
    policyId: input.policyId,
    phase: input.phase ?? "P1",
    consentScopes: input.consentScopes,
    zeroPartySnapshotHash: input.zeroPartySnapshotHash,
    payload: input.payload,
  });

  const chain: AgentId[] = [
    "supervisor",
    "product-weather-event",
    "prevention-generic",
    "settlement-parametric",
  ];

  for (const agentId of chain) {
    const agent = AGENTS[agentId];
    const result = await agent.run(current, ctx);
    handoffs.push(result.handoff);
    current = result.next ?? result.handoff;
  }

  const xaiHandoff: AgentHandoff = {
    ...current,
    payload: {
      ...current.payload,
      aggregateFrom: handoffs.map((h) => h.phase),
    },
  };
  const xai = await xaiAuditor.run(xaiHandoff, ctx);
  handoffs.push(xai.handoff);

  return {
    traceId: handoffs[0]!.traceId,
    handoffs,
    xai,
  };
}

export function getAgent(id: AgentId): AgentStub {
  return AGENTS[id];
}

export { AGENTS };