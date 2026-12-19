import type { AgentId, ProductAgentId, ProductSlug } from "./types.js";

export const PRODUCT_SLUG_TO_AGENT: Record<ProductSlug, ProductAgentId> = {
  "weather-event": "product-weather-event",
  "commute-delay": "product-commute-delay",
  "digital-inheritance": "product-digital-inheritance",
  "tourism-metaverse": "product-tourism-metaverse",
  "meteor-neo": "product-meteor-neo",
};

export function resolveProductAgentId(
  productId: string | undefined,
): ProductAgentId {
  const slug = (productId ?? "weather-event") as ProductSlug;
  const agentId = PRODUCT_SLUG_TO_AGENT[slug];
  if (!agentId) {
    throw new Error(`Unknown product_id for routing: ${productId}`);
  }
  return agentId;
}

export function isProductAgentId(id: AgentId): id is ProductAgentId {
  return id.startsWith("product-");
}