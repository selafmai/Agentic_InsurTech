import { randomUUID } from "node:crypto";
import type { TraceSpan } from "./types.js";

export interface TraceStore {
  append(span: Omit<TraceSpan, "spanId"> & { spanId?: string }): TraceSpan;
  queryByTraceId(traceId: string): TraceSpan[];
  queryByPolicyId(policyId: string): TraceSpan[];
  queryByAgentId(agentId: string): TraceSpan[];
}

function matchesAttribute(
  span: TraceSpan,
  key: string,
  value: string,
): boolean {
  const v = span.attributes[key];
  return v !== undefined && String(v) === value;
}

/** In-memory OTel-compatible span store; swap for durable backend in production. */
export class InMemoryTraceStore implements TraceStore {
  private readonly spans: TraceSpan[] = [];

  append(
    span: Omit<TraceSpan, "spanId"> & { spanId?: string },
  ): TraceSpan {
    const record: TraceSpan = {
      ...span,
      spanId: span.spanId ?? randomUUID().replace(/-/g, "").slice(0, 16),
    };
    this.spans.push(record);
    return record;
  }

  queryByTraceId(traceId: string): TraceSpan[] {
    return this.spans.filter((s) => s.traceId === traceId);
  }

  queryByPolicyId(policyId: string): TraceSpan[] {
    return this.spans.filter((s) => matchesAttribute(s, "policyId", policyId));
  }

  queryByAgentId(agentId: string): TraceSpan[] {
    return this.spans.filter((s) => matchesAttribute(s, "agentId", agentId));
  }
}

export const defaultTraceStore = new InMemoryTraceStore();