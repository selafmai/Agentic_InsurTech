import { describe, expect, it } from "vitest";
import { xaiMinPassRate } from "../src/config/load-global.js";
import { allStressVectors, runStressSuite } from "../src/xai/stress-suite.js";

describe("XAI stress suite (weather-event)", () => {
  it("registers vectors from _Parameters.md", () => {
    const ids = allStressVectors().map((v) => v.id);
    expect(ids).toEqual(["ORACLE_LAG", "FALSE_TRIGGER", "CONCURRENT_TRIGGERS"]);
  });

  it("passes at configured min_pass_rate", async () => {
    const suite = await runStressSuite();
    const total = allStressVectors().length;
    expect(suite.failed).toBe(0);
    expect(suite.passed / total).toBeGreaterThanOrEqual(xaiMinPassRate());
  });
});