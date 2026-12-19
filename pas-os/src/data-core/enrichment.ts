export type EnrichmentSource = "zero_party" | "oracle" | "rag" | "inference" | "iot";

export interface EnrichmentEvent {
  id: string;
  policyId: string;
  source: EnrichmentSource;
  toolId: string;
  observedAt: string;
  payload: Record<string, unknown>;
  lineage: { field: string; source: EnrichmentSource }[];
}

const events: EnrichmentEvent[] = [];

export function appendEnrichmentEvent(
  event: Omit<EnrichmentEvent, "id">
): EnrichmentEvent {
  const record: EnrichmentEvent = {
    ...event,
    id: crypto.randomUUID(),
  };
  events.push(record);
  return record;
}

export function listEnrichmentEvents(policyId: string): EnrichmentEvent[] {
  return events.filter((e) => e.policyId === policyId);
}

export function clearEnrichmentEvents(): void {
  events.length = 0;
}