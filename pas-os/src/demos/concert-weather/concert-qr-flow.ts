import { randomUUID } from "node:crypto";
import { loadWeatherEventConfig } from "../../config/load-weather-event-config.js";
import {
  evaluateWeatherTriggers,
  isOracleStale,
  type OracleSnapshot,
  type TriggerEvaluationContext,
} from "../../products/weather-event/triggers.js";
import {
  mergeZeroParty,
  parseConcertTicketQr,
  type ZeroPartyDraft,
} from "../../tools/qr-ingest.js";
import {
  issueDrinkVoucherQrIdempotent,
  oracleSnapshotHash,
} from "../../tools/voucher-qr.js";

export interface ConsentGrant {
  scopes: string[];
  grantedAt: string;
}

export interface PreventionNudge {
  ruleId: string;
  message: string;
  at: string;
}

export interface ConcertFlowResult {
  traceId: string;
  policyId: string;
  phase: "P6" | "P3";
  zeroParty: ZeroPartyDraft;
  consent: ConsentGrant;
  nudges: PreventionNudge[];
  matchedTriggers: Array<{ triggerId: string; reason: string }>;
  voucher?: {
    redeemQrPayload: string;
    voucherId: string;
    idempotencyKey: string;
    settlementLatencyMs: number;
  };
  decisionRecord: {
    reasonCodes: string[];
    oracleSnapshotHash: string;
  };
}

export interface RunConcertQrFlowInput {
  ticketQr: string;
  declarations: Partial<ZeroPartyDraft>;
  consentScopes?: string[];
  oracle: OracleSnapshot;
  geofence: TriggerEvaluationContext;
  /** Simulate T-24h rain nudge */
  forecastRainProb?: number;
}

function assertZeroPartyComplete(zp: ZeroPartyDraft, required: string[]): void {
  for (const field of required) {
    const v = zp[field as keyof ZeroPartyDraft];
    if (v === undefined || v === null || v === "") {
      throw new Error(`ZERO_PARTY_INCOMPLETE: missing ${field}`);
    }
  }
}

function buildNudges(
  config = loadWeatherEventConfig(),
  forecastRainProb?: number,
): PreventionNudge[] {
  const nudges: PreventionNudge[] = [];
  const at = new Date().toISOString();

  for (const rule of config.nudge_rules) {
    if (rule.id === "NUDGE_SETUP_RAIN" && typeof forecastRainProb === "number") {
      const threshold = typeof rule.value === "number" ? rule.value : 0.6;
      if (forecastRainProb > threshold) {
        nudges.push({
          ruleId: String(rule.id),
          message: "Forecast rain — secure cover and move gear under shelter.",
          at,
        });
      }
    }
    if (rule.id === "NUDGE_HYDRATION") {
      nudges.push({
        ruleId: String(rule.id),
        message: "High UV approaching — hydrate and find shade.",
        at,
      });
    }
  }

  return nudges;
}

/**
 * End-to-end demo path: ticket QR → zero-party + consent → nudges → parametric watch → voucher-qr.
 * Maps to _Agents.md §6 (product-weather-event → prevention-generic → settlement-parametric).
 */
export function runConcertQrFlow(input: RunConcertQrFlowInput): ConcertFlowResult {
  const traceId = randomUUID();
  const policyId = randomUUID();
  const config = loadWeatherEventConfig();
  const settlementStarted = performance.now();

  const ticket = parseConcertTicketQr(input.ticketQr);
  const zeroParty = mergeZeroParty(ticket, {
    sensitivity: "stage_rain",
    backupIndoorPlan: true,
    drinkPreference: "sparkling_water",
    alertChannel: "push",
    ...input.declarations,
  });

  assertZeroPartyComplete(zeroParty, config.zero_party_schema.required);

  const consent: ConsentGrant = {
    scopes: input.consentScopes ?? ["zero_party", "location_event", "settlement"],
    grantedAt: new Date().toISOString(),
  };

  if (!consent.scopes.includes("settlement")) {
    throw new Error("CONSENT_DENIED: settlement scope required for parametric payout");
  }

  const nudges = buildNudges(config, input.forecastRainProb);

  if (isOracleStale(input.oracle)) {
    throw new Error("ORACLE_STALE: settlement blocked per global oracle.stale_after_seconds");
  }

  const matched = evaluateWeatherTriggers(input.oracle, input.geofence, config);

  const snapHash = oracleSnapshotHash({
    precipMm1h: input.oracle.precipMm1h,
    windGustKmh: input.oracle.windGustKmh,
    uvIndex: input.oracle.uvIndex,
    capturedAt: input.oracle.capturedAt,
  });

  const reasonCodes: string[] = [];
  if (matched.length === 0) {
    reasonCodes.push("NO_TRIGGER");
    return {
      traceId,
      policyId,
      phase: "P3",
      zeroParty,
      consent,
      nudges,
      matchedTriggers: [],
      decisionRecord: { reasonCodes, oracleSnapshotHash: snapHash },
    };
  }

  reasonCodes.push("PARAMETRIC_FIRE");
  const primary = matched.find((m) => m.payout.voucher_flag === true) ?? matched[0];

  const voucher = issueDrinkVoucherQrIdempotent({
    policyId,
    triggerId: primary.triggerId,
    oracleSnapshotHash: snapHash,
    venueCode: zeroParty.eventId,
    perk: String(primary.payout.perk ?? "free_drink"),
  });

  const settlementLatencyMs = performance.now() - settlementStarted;

  return {
    traceId,
    policyId,
    phase: "P6",
    zeroParty,
    consent,
    nudges,
    matchedTriggers: matched.map((m) => ({
      triggerId: m.triggerId,
      reason: m.reason,
    })),
    voucher: {
      redeemQrPayload: voucher.redeemQrPayload,
      voucherId: voucher.voucherId,
      idempotencyKey: voucher.idempotencyKey,
      settlementLatencyMs,
    },
    decisionRecord: {
      reasonCodes,
      oracleSnapshotHash: snapHash,
    },
  };
}