/** Tool invocation contract — `_Tools.md` §7 */

export type ConsentScope =
  | "system"
  | "zero_party"
  | "location_event"
  | "settlement"
  | "partner"
  | string;

export interface ToolInvocationRequest<TParams = Record<string, unknown>> {
  toolId: string;
  traceId: string;
  consentScopes: ConsentScope[];
  params: TParams;
  idempotencyKey?: string;
  policyId?: string;
  agentId?: string;
}

export interface ToolProvenance {
  source: "oracle" | "sandbox" | "system";
  feedId: string;
  fetchedAt: string;
  snapshotHash: string;
}

export interface StalenessMetadata {
  staleAfterSeconds: number;
  ageSeconds: number;
  isStale: boolean;
}

export interface OracleNormalizedSnapshot<TPayload = Record<string, unknown>> {
  toolId: string;
  payload: TPayload;
  provenance: ToolProvenance;
  staleness: StalenessMetadata;
  geoTimeBox?: {
    lat?: number;
    lon?: number;
    windowStart?: string;
    windowEnd?: string;
  };
}

export interface ToolInvocationResult<TData = unknown> {
  ok: boolean;
  toolId: string;
  traceId: string;
  data?: TData;
  error?: { code: string; message: string; retryable?: boolean };
}

/** OTel-compatible span fragment for `trace-store` */
export interface TraceSpan {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  name: string;
  startTimeUnixNano: string;
  endTimeUnixNano?: string;
  attributes: Record<string, string | number | boolean>;
  status?: { code: "OK" | "ERROR"; message?: string };
}

export interface WeatherOracleParams {
  lat: number;
  lon: number;
  windowStart: string;
  windowEnd: string;
}

export interface WeatherOraclePayload {
  precipMm1h: number;
  windGustKmh: number;
  uvIndex: number;
  summary: string;
}

export interface GtfsOracleParams {
  agencyId: string;
  routeIds: string[];
  tripWindowStart: string;
  tripWindowEnd: string;
}

export interface GtfsOraclePayload {
  agencyId: string;
  routes: Array<{
    routeId: string;
    delayMinutes: number;
    cancelled: boolean;
    scheduledDeparture?: string;
  }>;
}