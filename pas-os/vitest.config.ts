import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    testTimeout: 120_000,
  },
  resolve: {
    alias: {
      "@pas-os": path.resolve(__dirname, "src"),
    },
  },
});