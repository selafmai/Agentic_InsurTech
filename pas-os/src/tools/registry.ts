import { ConsentError, ToolError } from "./errors.js";
import { createGtfsOracleAdapter } from "./gtfs-oracle.js";
import { createOracleHub, type OracleHub } from "./oracle-hub.js";
import { defaultTraceStore, type TraceStore } from "./trace-store.js";
import type {
  GtfsOracleParams,
  GtfsOraclePayload,
  OracleNormalizedSnapshot,
  ToolInvocationRequest,
  ToolInvocationResult,
  WeatherOracleParams,
  WeatherOraclePayload,
} from "./types.js";
import { createWeatherOracleAdapter } from "./weather-oracle.js";

export const TOOL_IDS = {
  ORACLE_HUB: "oracle-hub",
  WEATHER_ORACLE: "weather-oracle",
  GTFS_ORACLE: "gtfs-oracle",
  TRACE_STORE: "trace-store",
} as const;

const WEATHER_SCOPES_ANY = ["zero_party", "location_event"] as const;
const GTFS_SCOPES_ANY = ["zero_party"] as const;

function assertAnyScope(
  toolId: string,
  requiredAny: readonly string[],
  consentScopes: string[],
): void {
  const granted = new Set(consentScopes);
  if (granted.has("system")) {
    return;
  }
  const satisfied = requiredAny.some((scope) => granted.has(scope));
  if (!satisfied) {
    throw new ConsentError(
      `Tool ${toolId} requires one of consent scopes: ${requiredAny.join(", ")}`,
    );
  }
}

export interface ToolPlatform {
  hub: OracleHub;
  traceStore: TraceStore;
  invoke<T = unknown>(
    request: ToolInvocationRequest,
  ): Promise<ToolInvocationResult<T>>;
}

export function createToolPlatform(options?: {
  hub?: OracleHub;
  traceStore?: TraceStore;
}): ToolPlatform {
  const hub = options?.hub ?? createOracleHub();
  const traceStore = options?.traceStore ?? defaultTraceStore;

  hub.register(TOOL_IDS.WEATHER_ORACLE, createWeatherOracleAdapter());
  hub.register(TOOL_IDS.GTFS_ORACLE, createGtfsOracleAdapter());

  async function invoke<T = unknown>(
    request: ToolInvocationRequest,
  ): Promise<ToolInvocationResult<T>> {
    const started = Date.now();
    try {
      switch (request.toolId) {
        case TOOL_IDS.WEATHER_ORACLE: {
          assertAnyScope(
            request.toolId,
            WEATHER_SCOPES_ANY,
            request.consentScopes,
          );
          const params = request.params as unknown as WeatherOracleParams;
          const snapshot = await hub.normalize<WeatherOraclePayload>(
            TOOL_IDS.WEATHER_ORACLE,
            params,
          );
          traceStore.append({
            traceId: request.traceId,
            name: "tool.weather-oracle",
            startTimeUnixNano: String(started * 1_000_000),
            endTimeUnixNano: String(Date.now() * 1_000_000),
            attributes: {
              toolId: TOOL_IDS.WEATHER_ORACLE,
              policyId: request.policyId ?? "",
              agentId: request.agentId ?? "",
              snapshotHash: snapshot.provenance.snapshotHash,
            },
            status: { code: "OK" },
          });
          return {
            ok: true,
            toolId: request.toolId,
            traceId: request.traceId,
            data: snapshot as T,
          };
        }
        case TOOL_IDS.GTFS_ORACLE: {
          assertAnyScope(
            request.toolId,
            GTFS_SCOPES_ANY,
            request.consentScopes,
          );
          const params = request.params as unknown as GtfsOracleParams;
          const snapshot = await hub.normalize<GtfsOraclePayload>(
            TOOL_IDS.GTFS_ORACLE,
            params,
          );
          traceStore.append({
            traceId: request.traceId,
            name: "tool.gtfs-oracle",
            startTimeUnixNano: String(started * 1_000_000),
            endTimeUnixNano: String(Date.now() * 1_000_000),
            attributes: {
              toolId: TOOL_IDS.GTFS_ORACLE,
              policyId: request.policyId ?? "",
              agentId: request.agentId ?? "",
              snapshotHash: snapshot.provenance.snapshotHash,
            },
            status: { code: "OK" },
          });
          return {
            ok: true,
            toolId: request.toolId,
            traceId: request.traceId,
            data: snapshot as T,
          };
        }
        case TOOL_IDS.ORACLE_HUB: {
          const inner = request.params as {
            feedToolId: string;
            feedParams: unknown;
            rejectStale?: boolean;
          };
          const snapshot = await hub.normalize(
            inner.feedToolId,
            inner.feedParams,
            { rejectStale: inner.rejectStale },
          );
          return {
            ok: true,
            toolId: request.toolId,
            traceId: request.traceId,
            data: snapshot as T,
          };
        }
        case TOOL_IDS.TRACE_STORE: {
          const op = request.params as {
            op: "append" | "query";
            span?: Parameters<TraceStore["append"]>[0];
            query?: { by: "traceId" | "policyId" | "agentId"; value: string };
          };
          if (op.op === "append" && op.span) {
            const saved = traceStore.append({
              ...op.span,
              traceId: op.span.traceId ?? request.traceId,
            });
            return {
              ok: true,
              toolId: request.toolId,
              traceId: request.traceId,
              data: saved as T,
            };
          }
          if (op.op === "query" && op.query) {
            let rows;
            switch (op.query.by) {
              case "traceId":
                rows = traceStore.queryByTraceId(op.query.value);
                break;
              case "policyId":
                rows = traceStore.queryByPolicyId(op.query.value);
                break;
              case "agentId":
                rows = traceStore.queryByAgentId(op.query.value);
                break;
            }
            return {
              ok: true,
              toolId: request.toolId,
              traceId: request.traceId,
              data: rows as T,
            };
          }
          throw new ToolError("INVALID_PARAMS", "trace-store op missing span/query");
        }
        default:
          throw new ToolError("UNKNOWN_TOOL", `Unknown toolId: ${request.toolId}`);
      }
    } catch (err) {
      const toolErr =
        err instanceof ToolError
          ? err
          : new ToolError(
              "TOOL_FAILED",
              err instanceof Error ? err.message : String(err),
              true,
            );
      traceStore.append({
        traceId: request.traceId,
        name: `tool.${request.toolId}`,
        startTimeUnixNano: String(started * 1_000_000),
        endTimeUnixNano: String(Date.now() * 1_000_000),
        attributes: {
          toolId: request.toolId,
          policyId: request.policyId ?? "",
          agentId: request.agentId ?? "",
          errorCode: toolErr.code,
        },
        status: { code: "ERROR", message: toolErr.message },
      });
      return {
        ok: false,
        toolId: request.toolId,
        traceId: request.traceId,
        error: {
          code: toolErr.code,
          message: toolErr.message,
          retryable: toolErr.retryable,
        },
      };
    }
  }

  return { hub, traceStore, invoke };
}

export type { OracleNormalizedSnapshot };