#!/usr/bin/env node
import { xaiMinPassRate } from "../config/load-global.js";
import { allStressVectors, runStressSuite } from "./stress-suite.js";

const minRate = xaiMinPassRate();
const total = allStressVectors().length;

const suite = await runStressSuite();
const passRate = total === 0 ? 0 : suite.passed / total;

console.log(
  JSON.stringify(
    {
      gate: "xai-stress-suite",
      passRate,
      minPassRate: minRate,
      passed: suite.passed,
      failed: suite.failed,
      results: suite.results,
    },
    null,
    2
  )
);

if (passRate < minRate || suite.failed > 0) {
  console.error("XAI gate failed: promotion blocked per PRD §10.2");
  process.exit(1);
}

console.log("XAI gate passed");
process.exit(0);