import { createHash } from "node:crypto";
import { resolveStaleAfterSeconds } from "../config/defaults.js";
import { OracleStaleError } from "./errors.js";
import type {
  OracleNormalizedSnapshot,
  StalenessMetadata,
  ToolProvenance,
} from "./types.js";

export interface OracleFeedResult<T> {
  payload: T;
  feedId: string;
  source: ToolProvenance["source"];
  fetchedAt?: Date;
  geoTimeBox?: OracleNormalizedSnapshot["geoTimeBox"];
}

export type OracleAdapter<TParams, TPayload> = (
  params: TParams,
) => Promise<OracleFeedResult<TPayload>>;

function snapshotHash(toolId: string, payload: unknown, fetchedAt: string): string {
  const h = createHash("sha256");
  h.update(toolId);
  h.update(fetchedAt);
  h.update(JSON.stringify(payload));
  return h.digest("hex").slice(0, 16);
}

export function computeStaleness(
  fetchedAt: Date,
  staleAfterSeconds: number,
  now = new Date(),
): StalenessMetadata {
  const ageSeconds = Math.max(
    0,
    Math.floor((now.getTime() - fetchedAt.getTime()) / 1000),
  );
  return {
    staleAfterSeconds,
    ageSeconds,
    isStale: ageSeconds > staleAfterSeconds,
  };
}

export class OracleHub {
  private readonly adapters = new Map<string, OracleAdapter<unknown, unknown>>();
  private readonly staleAfterSeconds: number;

  constructor(options?: { staleAfterSeconds?: number }) {
    this.staleAfterSeconds =
      options?.staleAfterSeconds ?? resolveStaleAfterSeconds();
  }

  register<TParams, TPayload>(
    toolId: string,
    adapter: OracleAdapter<TParams, TPayload>,
  ): void {
    this.adapters.set(
      toolId,
      adapter as OracleAdapter<unknown, unknown>,
    );
  }

  async normalize<TPayload>(
    toolId: string,
    params: unknown,
    options?: { rejectStale?: boolean; now?: Date },
  ): Promise<OracleNormalizedSnapshot<TPayload>> {
    const adapter = this.adapters.get(toolId);
    if (!adapter) {
      throw new Error(`Oracle adapter not registered: ${toolId}`);
    }

    const feed = await adapter(params);
    const fetchedAt = feed.fetchedAt ?? options?.now ?? new Date();
    const fetchedAtIso = fetchedAt.toISOString();
    const staleness = computeStaleness(
      fetchedAt,
      this.staleAfterSeconds,
      options?.now,
    );

    if (options?.rejectStale && staleness.isStale) {
      throw new OracleStaleError(
        `Oracle ${toolId} snapshot is stale (${staleness.ageSeconds}s > ${staleness.staleAfterSeconds}s)`,
      );
    }

    const provenance: ToolProvenance = {
      source: feed.source,
      feedId: feed.feedId,
      fetchedAt: fetchedAtIso,
      snapshotHash: snapshotHash(toolId, feed.payload, fetchedAtIso),
    };

    return {
      toolId,
      payload: feed.payload as TPayload,
      provenance,
      staleness,
      geoTimeBox: feed.geoTimeBox,
    };
  }

  listRegistered(): string[] {
    return [...this.adapters.keys()].sort();
  }
}

export function createOracleHub(options?: {
  staleAfterSeconds?: number;
}): OracleHub {
  return new OracleHub(options);
}