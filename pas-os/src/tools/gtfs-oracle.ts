import type { OracleAdapter, OracleFeedResult } from "./oracle-hub.js";
import type { GtfsOracleParams, GtfsOraclePayload } from "./types.js";

const STUB_FEED_ID = "gtfs-stub-v1";

function stubRouteDelay(routeId: string): { delayMinutes: number; cancelled: boolean } {
  let hash = 0;
  for (let i = 0; i < routeId.length; i++) {
    hash = (hash * 31 + routeId.charCodeAt(i)) >>> 0;
  }
  const cancelled = hash % 17 === 0;
  const delayMinutes = cancelled ? 0 : (hash % 25);
  return { delayMinutes, cancelled };
}

/**
 * GTFS realtime stub — returns deterministic delays per route until `GTFS_API_KEY` integration lands.
 */
export function createGtfsOracleAdapter(options?: {
  apiKey?: string;
}): OracleAdapter<GtfsOracleParams, GtfsOraclePayload> {
  const apiKey = options?.apiKey ?? process.env.GTFS_API_KEY;

  return async (
    params: GtfsOracleParams,
  ): Promise<OracleFeedResult<GtfsOraclePayload>> => {
    void apiKey;

    const routes = params.routeIds.map((routeId) => {
      const { delayMinutes, cancelled } = stubRouteDelay(routeId);
      return {
        routeId,
        delayMinutes,
        cancelled,
        scheduledDeparture: params.tripWindowStart,
      };
    });

    return {
      payload: {
        agencyId: params.agencyId,
        routes,
      },
      feedId: STUB_FEED_ID,
      source: "sandbox",
      geoTimeBox: {
        windowStart: params.tripWindowStart,
        windowEnd: params.tripWindowEnd,
      },
    };
  };
}