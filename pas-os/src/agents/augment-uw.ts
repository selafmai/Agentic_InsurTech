import { buildUwExport, exportAugmentation } from "../data-core/augmentation-export.js";
import type { PolicyRecord, UwAugmentExport } from "../data-core/types.js";

/** augment-uw — feature lineage for underwriting (_Agents.md). */
export function runAugmentUw(record: PolicyRecord): UwAugmentExport {
  return buildUwExport(record);
}

export function runAugmentUwByPolicyId(policyId: string): UwAugmentExport {
  return exportAugmentation(policyId, "uw") as UwAugmentExport;
}