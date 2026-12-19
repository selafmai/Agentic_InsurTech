import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { exportAugmentation } from "../src/data-core/augmentation-export.js";
import { upsertPolicy } from "../src/data-core/store.js";

const policyId = "pol-demo-weather-001";

upsertPolicy({
  policyId,
  productId: "weather-event",
  phase: "P5",
  zeroPartyVersions: [
    {
      version: 1,
      snapshotHash: "zp-hash-demo",
      capturedAt: new Date().toISOString(),
      fields: { venue: "Tivoli Ljubljana", eventDate: "2026-12-20" },
    },
  ],
  enrichmentEvents: [
    {
      id: "enr-sample",
      policyId,
      oracleSnapshotHash: "oracle-demo",
      createdAt: new Date().toISOString(),
      fields: [
        {
          key: "windGustKph",
          value: 42,
          source: "oracle",
          capturedAt: new Date().toISOString(),
        },
      ],
    },
  ],
  engagements: [
    {
      policyId,
      phase: "P5",
      action: "prevention-insight",
      at: new Date().toISOString(),
    },
  ],
});

const feed = exportAugmentation(policyId, "all");
const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "fixtures");
mkdirSync(outDir, { recursive: true });
const out = join(outDir, "dashboard-augment-feed.sample.json");
writeFileSync(out, `${JSON.stringify(feed, null, 2)}\n`);
console.log(`Wrote ${out}`);