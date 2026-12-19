import { exportSupTechBundle } from "./suptech-export.js";
import { listMaterialChanges } from "./material-change-feed.js";
import type { SupTechExportParams } from "./types.js";

export interface HttpStubRequest {
  method: string;
  path: string;
  query: Record<string, string | undefined>;
  headers: Record<string, string | undefined>;
}

export interface HttpStubResponse {
  status: number;
  body: unknown;
}

const TRACE_HEADER = "x-trace-id";

/**
 * HTTP stubs for regulator / B2B embedding (parallel to tool invoke).
 * Wire into API surface when Phase 6 completes.
 */
export async function handleSupTechRoute(
  req: HttpStubRequest,
): Promise<HttpStubResponse | null> {
  if (req.method !== "GET") {
    return null;
  }

  const traceId =
    req.headers[TRACE_HEADER] ?? req.headers["x-request-id"] ?? "suptech-stub";

  if (req.path === "/v1/suptech/export") {
    const params: SupTechExportParams = {
      since: req.query.since,
      reportingPeriod: req.query.reportingPeriod,
      includeRedactedTraces: req.query.includeRedactedTraces === "true",
    };
    const body = await exportSupTechBundle(params, traceId);
    return { status: 200, body };
  }

  if (req.path === "/v1/suptech/material-changes") {
    const body = await listMaterialChanges({
      cursor: req.query.cursor,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
    });
    return { status: 200, body };
  }

  return null;
}