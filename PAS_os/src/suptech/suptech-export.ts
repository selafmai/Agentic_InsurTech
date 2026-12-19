import { buildSolvencyHooks } from "./solvency-export.js";
import { listMaterialChanges } from "./material-change-feed.js";
import type {
  SupTechExportBundle,
  SupTechExportParams,
  ToolInvocationContext,
} from "./types.js";

function newBundleId(): string {
  return `suptech_${Date.now()}`;
}

/**
 * `suptech-export` tool — regulator-facing aggregates (_Tools.md).
 * B2B contract; no PII on public cert samples.
 */
export async function exportSupTechBundle(
  params: SupTechExportParams,
  traceId: string,
): Promise<SupTechExportBundle> {
  const [solvency, materialFeed] = await Promise.all([
    buildSolvencyHooks({ reportingPeriod: params.reportingPeriod }),
    listMaterialChanges({
      cursor: params.since,
      limit: 100,
    }),
  ]);

  return {
    bundleId: newBundleId(),
    generatedAt: new Date().toISOString(),
    traceId,
    solvency,
    materialChanges: materialFeed.items,
    redactedTraceSampleIds: params.includeRedactedTraces ? [] : [],
  };
}

/** Tool invocation entry matching _Tools.md §7 contract. */
export async function invokeSuptechExport(
  ctx: ToolInvocationContext,
): Promise<SupTechExportBundle> {
  if (ctx.toolId !== "suptech-export") {
    throw new Error(`unexpected toolId: ${ctx.toolId}`);
  }
  return exportSupTechBundle(ctx.params, ctx.traceId);
}