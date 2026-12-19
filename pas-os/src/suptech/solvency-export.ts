import type { SolvencyHookPayload, SupTechExportParams } from "./types.js";

/**
 * Solvency and conduct hooks for regulator portals (PRD NFR auditability).
 * Stub: aggregate prevention KPIs from data-core renewal-metrics agent path.
 */
export async function buildSolvencyHooks(
  params: Pick<SupTechExportParams, "reportingPeriod"> = {},
): Promise<SolvencyHookPayload> {
  const asOf = new Date().toISOString();
  const reportingPeriod =
    params.reportingPeriod ?? new Date().toISOString().slice(0, 7);

  return {
    asOf,
    reportingPeriod,
    preventionKpis: {},
    parametricExposureSummary: undefined,
    lineageNote:
      "stub: aggregate from data-core enrichment + settlement logs with consent filters",
  };
}