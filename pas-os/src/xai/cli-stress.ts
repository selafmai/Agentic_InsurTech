#!/usr/bin/env node
/**
 * Run XAI stress suite from the shell (CI gate helper).
 * Usage: npm run xai:stress -- --module product-weather-event --product weather-event
 */
import { runStressSuite } from "./stress-runner.js";

function readArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx === -1 || idx + 1 >= process.argv.length) return undefined;
  return process.argv[idx + 1];
}

async function main() {
  const moduleId = readArg("--module") ?? "product-weather-event";
  const productSlug = readArg("--product") ?? "weather-event";

  const report = await runStressSuite({ moduleId, productSlug });
  console.log(JSON.stringify(report, null, 2));

  if (!report.passed) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});