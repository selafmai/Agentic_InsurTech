import type {
  AugmentChannel,
  DashboardAugmentFeed,
  EnrichmentEvent,
  FraudAugmentExport,
  FraudFlag,
  LineagedField,
  PolicyRecord,
  SalesAugmentExport,
  UwAugmentExport,
  ZeroPartyVersion,
} from "./types.js";
import { getPolicy } from "./store.js";

function latestZeroParty(record: PolicyRecord): ZeroPartyVersion | undefined {
  if (record.zeroPartyVersions.length === 0) return undefined;
  return record.zeroPartyVersions.reduce((a, b) =>
    a.version >= b.version ? a : b,
  );
}

function mergeFeatureVector(events: EnrichmentEvent[]): LineagedField[] {
  const byKey = new Map<string, LineagedField>();
  for (const event of events) {
    for (const field of event.fields) {
      const existing = byKey.get(field.key);
      if (!existing || field.capturedAt >= existing.capturedAt) {
        byKey.set(field.key, field);
      }
    }
  }
  return [...byKey.values()].sort((a, b) => a.key.localeCompare(b.key));
}

function zeroPartyAsLineaged(zp: ZeroPartyVersion): LineagedField[] {
  return Object.entries(zp.fields).map(([key, value]) => ({
    key,
    value,
    source: "zero_party" as const,
    capturedAt: zp.capturedAt,
    version: zp.version,
  }));
}

export function buildUwExport(record: PolicyRecord): UwAugmentExport {
  const zp = latestZeroParty(record);
  const fromZero = zp ? zeroPartyAsLineaged(zp) : [];
  const fromEnrichment = mergeFeatureVector(record.enrichmentEvents);
  const byKey = new Map<string, LineagedField>();
  for (const field of [...fromZero, ...fromEnrichment]) {
    const existing = byKey.get(field.key);
    if (!existing || field.capturedAt >= existing.capturedAt) {
      byKey.set(field.key, field);
    }
  }
  const featureVector = [...byKey.values()].sort((a, b) =>
    a.key.localeCompare(b.key),
  );

  return {
    policyId: record.policyId,
    agentId: "augment-uw",
    skill: "underwriting-augment",
    featureVector,
    exportedAt: new Date().toISOString(),
  };
}

function compareZeroPartyToOracle(record: PolicyRecord): FraudFlag[] {
  const zp = latestZeroParty(record);
  if (!zp) return [];

  const flags: FraudFlag[] = [];
  const oracleFields = new Map<string, LineagedField>();
  for (const event of record.enrichmentEvents) {
    for (const field of event.fields) {
      if (field.source === "oracle") {
        oracleFields.set(field.key, field);
      }
    }
  }

  for (const [key, zpValue] of Object.entries(zp.fields)) {
    const oracle = oracleFields.get(key);
    if (oracle === undefined) continue;
    if (JSON.stringify(oracle.value) !== JSON.stringify(zpValue)) {
      flags.push({
        code: "ZERO_PARTY_ORACLE_MISMATCH",
        severity: "medium",
        detail: `Declared ${key} differs from oracle snapshot`,
        mismatchedFields: [key],
      });
    }
  }

  return flags;
}

export function buildFraudExport(record: PolicyRecord): FraudAugmentExport {
  const zp = latestZeroParty(record);
  const latestOracle = record.enrichmentEvents
    .filter((e) => e.oracleSnapshotHash)
    .at(-1);

  return {
    policyId: record.policyId,
    agentId: "augment-fraud",
    skill: "fraud-signal",
    flags: compareZeroPartyToOracle(record),
    zeroPartySnapshotHash: zp?.snapshotHash ?? "",
    oracleSnapshotHash: latestOracle?.oracleSnapshotHash,
    exportedAt: new Date().toISOString(),
  };
}

export function buildSalesExport(record: PolicyRecord): SalesAugmentExport {
  const engagementCount = record.engagements.length;
  const preventionActions = record.engagements.filter((e) =>
    e.action.startsWith("nudge") || e.action.startsWith("prevention"),
  ).length;

  const engagementScore = Math.min(
    100,
    engagementCount * 12 + preventionActions * 8,
  );

  let nextBestPreventionTier: string | undefined;
  if (engagementScore < 40) nextBestPreventionTier = "starter-insight";
  else if (engagementScore < 70) nextBestPreventionTier = "proactive-nudge";
  else nextBestPreventionTier = "premium-prevention-bundle";

  return {
    policyId: record.policyId,
    agentId: "augment-sales",
    skill: "sales-engage",
    engagementScore,
    nextBestPreventionTier,
    ipidCertSnippet: {
      certId: `xai-${record.productId}`,
      utmUrl: `https://cert.pas-os.example/v1/xai/certs/xai-${record.productId}?utm_source=sales-augment`,
    },
    exportedAt: new Date().toISOString(),
  };
}

export function buildDashboardFeed(record: PolicyRecord): DashboardAugmentFeed {
  const exportedAt = new Date().toISOString();
  return {
    policyId: record.policyId,
    uw: { ...buildUwExport(record), exportedAt },
    fraud: { ...buildFraudExport(record), exportedAt },
    sales: { ...buildSalesExport(record), exportedAt },
    exportedAt,
  };
}

export type AugmentExportResult =
  | UwAugmentExport
  | FraudAugmentExport
  | SalesAugmentExport
  | DashboardAugmentFeed;

export function exportAugmentation(
  policyId: string,
  channel: AugmentChannel = "all",
): AugmentExportResult {
  const record = getPolicy(policyId);
  if (!record) {
    throw new Error(`Policy not found: ${policyId}`);
  }

  switch (channel) {
    case "uw":
      return buildUwExport(record);
    case "fraud":
      return buildFraudExport(record);
    case "sales":
      return buildSalesExport(record);
    case "all":
      return buildDashboardFeed(record);
    default: {
      const _exhaustive: never = channel;
      throw new Error(`Unknown channel: ${_exhaustive}`);
    }
  }
}