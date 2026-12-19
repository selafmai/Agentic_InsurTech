import {
  buildFraudExport,
  exportAugmentation,
} from "../data-core/augmentation-export.js";
import type { FraudAugmentExport, PolicyRecord } from "../data-core/types.js";

/** augment-fraud — zero-party vs oracle cross-check (_Agents.md). */
export function runAugmentFraud(record: PolicyRecord): FraudAugmentExport {
  return buildFraudExport(record);
}

export function runAugmentFraudByPolicyId(
  policyId: string,
): FraudAugmentExport {
  return exportAugmentation(policyId, "fraud") as FraudAugmentExport;
}