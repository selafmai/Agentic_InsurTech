import type { ProductConfig } from "../config/types.js";
import { loadPasOsConfig } from "../config/loader.js";
import {
  preventionGeneric,
  productCommuteDelay,
  productDigitalInheritance,
  productMeteorNeo,
  productTourismMetaverse,
  productWeatherEvent,
  settlementParametric,
  supervisor,
  xaiAuditor,
} from "./agents/index.js";
import { resolveProductAgentId } from "./product-registry.js";
import { createHandoff, withPayload } from "./trace.js";
import type {
  AgentHandoff,
  AgentId,
  AgentResult,
  AgentStub,
  Phase,
  ProductSlug,
} from "./types.js";

const AGENTS: Record<AgentId, AgentStub> = {
  supervisor,
  "product-weather-event": productWeatherEvent,
  "product-commute-delay": productCommuteDelay,
  "product-digital-inheritance": productDigitalInheritance,
  "product-tourism-metaverse": productTourismMetaverse,
  "product-meteor-neo": productMeteorNeo,
  "prevention-generic": preventionGeneric,
  "settlement-parametric": settlementParametric,
  "xai-auditor": xaiAuditor,
};

export interface HappyPathInput {
  policyId: string;
  consentScopes: string[];
  zeroPartySnapshotHash: string;
  productId?: ProductSlug;
  phase?: Phase;
  payload?: Record<string, unknown>;
  /** When true, loads YAML triggers into the handoff payload. */
  bindProductConfig?: boolean;
}

export interface HappyPathResult {
  traceId: string;
  productId: ProductSlug;
  handoffs: AgentHandoff[];
  xai: AgentResult;
}

function productSlug(input: HappyPathInput): ProductSlug {
  return (input.productId ?? "weather-event") as ProductSlug;
}

function attachProductConfig(
  handoff: AgentHandoff,
  config: ProductConfig | undefined,
): AgentHandoff {
  if (!config) return handoff;
  return withPayload(handoff, {
    productId: config.product_id,
    parametricTriggers: config.parametric_triggers.map((t) => t.id),
    xaiStressVectors: config.xai_stress_vectors,
  });
}

function resolveNextProductAgent(handoff: AgentHandoff): AgentId {
  const route = handoff.payload.routeToAgent;
  if (typeof route === "string" && route in AGENTS) {
    return route as AgentId;
  }
  return resolveProductAgentId(
    typeof handoff.payload.productId === "string"
      ? handoff.payload.productId
      : undefined,
  );
}

/**
 * Runs supervisor → product-* → prevention-generic → settlement-parametric,
 * then xai-auditor async aggregate on the same traceId (per _Agents.md §3.1).
 */
export async function runProductHappyPath(
  input: HappyPathInput,
): Promise<HappyPathResult> {
  const ctx = { trail: [] as AgentHandoff[] };
  const handoffs: AgentHandoff[] = [];
  const slug = productSlug(input);

  let bundle: Awaited<ReturnType<typeof loadPasOsConfig>> | undefined;
  if (input.bindProductConfig !== false) {
    bundle = await loadPasOsConfig();
  }

  let current = createHandoff({
    policyId: input.policyId,
    phase: input.phase ?? "P1",
    consentScopes: input.consentScopes,
    zeroPartySnapshotHash: input.zeroPartySnapshotHash,
    payload: {
      ...input.payload,
      productId: slug,
    },
  });

  current = attachProductConfig(
    current,
    bundle?.products.get(slug),
  );

  const supervisorResult = await supervisor.run(current, ctx);
  handoffs.push(supervisorResult.handoff);
  current = supervisorResult.next ?? supervisorResult.handoff;

  const productAgentId = resolveNextProductAgent(current);
  const productAgent = AGENTS[productAgentId];
  const productResult = await productAgent.run(current, ctx);
  handoffs.push(productResult.handoff);
  current = productResult.next ?? productResult.handoff;

  for (const agentId of ["prevention-generic", "settlement-parametric"] as const) {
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
      xaiStressVectors:
        current.payload.xaiStressVectors ??
        bundle?.products.get(slug)?.xai_stress_vectors,
    },
  };
  const xai = await xaiAuditor.run(xaiHandoff, ctx);
  handoffs.push(xai.handoff);

  return {
    traceId: handoffs[0]!.traceId,
    productId: slug,
    handoffs,
    xai,
  };
}

/** Demo default: weather-event product. */
export function runDemoHappyPath(
  input: Omit<HappyPathInput, "productId">,
): Promise<HappyPathResult> {
  return runProductHappyPath({ ...input, productId: "weather-event" });
}

export function getAgent(id: AgentId): AgentStub {
  return AGENTS[id];
}

export { AGENTS };