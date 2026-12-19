import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    exclude: ["tests/agents-runtime.test.ts"],
    testTimeout: 120_000,
  },
  resolve: {
    alias: {
      "@pas-os": path.resolve(__dirname, "src"),
    },
  },
});