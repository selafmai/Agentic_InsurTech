import { assertActiveConsent, ConsentDeniedError } from "../consent/gate.js";
import { IOT_VENUE_STATION_SCOPE } from "../consent/types.js";
import { appendEnrichmentEvent } from "../data-core/enrichment.js";

export const TOOL_ID = "iot-venue-station-ingest" as const;

export interface VenueStationCalibration {
  refOracle?: string;
  offsetRainMm?: number;
  loggedAt: string;
}

export interface VenueStationReadings {
  rainMm?: number;
  windKph?: number;
  gustKph?: number;
}

export interface VenueStationIngestInput {
  policyId: string;
  stationId: string;
  eventId: string;
  observedAt: string;
  /** Defaults to 15 per _IoT.md minimization */
  bucketMinutes?: number;
  readings: VenueStationReadings;
  calibration: VenueStationCalibration;
  idempotencyKey?: string;
}

export type VenueStationIngestResult =
  | { ok: true; enrichmentEventId: string; toolId: typeof TOOL_ID }
  | { ok: false; error: "validation" | "consent"; message: string };

function validateInput(input: VenueStationIngestInput): string | null {
  if (!input.policyId?.trim()) return "policyId required";
  if (!input.stationId?.trim()) return "stationId required";
  if (!input.eventId?.trim()) return "eventId required";
  if (!input.observedAt?.trim()) return "observedAt required";
  if (!input.calibration?.loggedAt?.trim()) return "calibration.loggedAt required";
  const bucket = input.bucketMinutes ?? 15;
  if (bucket <= 0 || bucket > 60) return "bucketMinutes must be 1–60";
  const r = input.readings ?? {};
  if (r.rainMm === undefined && r.windKph === undefined && r.gustKph === undefined) {
    return "at least one reading required";
  }
  return null;
}

/**
 * Organizer-deployed venue rain/wind gauge ingest (_IoT.md §2, §5).
 * Prevention-only by default; settlement remains weather-oracle unless configured.
 */
export function ingestVenueStation(
  input: VenueStationIngestInput
): VenueStationIngestResult {
  const validationError = validateInput(input);
  if (validationError) {
    return { ok: false, error: "validation", message: validationError };
  }

  try {
    assertActiveConsent(input.policyId, IOT_VENUE_STATION_SCOPE);
  } catch (err) {
    if (err instanceof ConsentDeniedError) {
      return { ok: false, error: "consent", message: err.message };
    }
    throw err;
  }

  const bucketMinutes = input.bucketMinutes ?? 15;
  const recorded = appendEnrichmentEvent({
    policyId: input.policyId,
    source: "iot",
    toolId: TOOL_ID,
    observedAt: input.observedAt,
    payload: {
      stationId: input.stationId,
      eventId: input.eventId,
      bucketMinutes,
      readings: input.readings,
      calibration: input.calibration,
      idempotencyKey: input.idempotencyKey,
      purpose: "prevention",
      settlementEligible: false,
    },
    lineage: [
      { field: "readings.rainMm", source: "iot" },
      { field: "readings.windKph", source: "iot" },
      { field: "readings.gustKph", source: "iot" },
      { field: "calibration", source: "iot" },
    ],
  });

  return { ok: true, enrichmentEventId: recorded.id, toolId: TOOL_ID };
}