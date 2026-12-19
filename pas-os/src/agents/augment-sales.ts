import {
  buildSalesExport,
  exportAugmentation,
} from "../data-core/augmentation-export.js";
import type { PolicyRecord, SalesAugmentExport } from "../data-core/types.js";

/** augment-sales — engagement and proactive offer hints (_Agents.md). */
export function runAugmentSales(record: PolicyRecord): SalesAugmentExport {
  return buildSalesExport(record);
}

export function runAugmentSalesByPolicyId(
  policyId: string,
): SalesAugmentExport {
  return exportAugmentation(policyId, "sales") as SalesAugmentExport;
}