import fs from "node:fs";
import path from "node:path";
import type { StressSuitesFile, StressVectorDef, StressVectorId } from "./types.js";

const VECTOR_IDS: StressVectorId[] = [
  "ORACLE_LAG",
  "FALSE_TRIGGER",
  "CONSENT_REVOKE_MID_TRIP",
  "ORACLE_STALE",
  "AGENT_TOOL_TIMEOUT",
];

function isVectorId(id: string): id is StressVectorId {
  return (VECTOR_IDS as string[]).includes(id);
}

/** Minimal YAML reader for the stress-suites file shape (no external YAML dep). */
function parseStressSuitesYaml(raw: string): StressSuitesFile {
  const lines = raw.split("\n");
  const result: StressSuitesFile = {
    version: "1.0",
    min_pass_rate: 1,
    global: { vectors: [] },
    products: {},
  };

  let section: "root" | "global" | "products" | "product" = "root";
  let currentProduct: string | null = null;
  let pendingVector: Partial<StressVectorDef> | null = null;

  const flushVector = () => {
    if (!pendingVector?.id || !pendingVector.description) return;
    if (!isVectorId(pendingVector.id)) {
      throw new Error(`Unknown stress vector id: ${pendingVector.id}`);
    }
    const def: StressVectorDef = {
      id: pendingVector.id,
      description: pendingVector.description,
    };
    if (section === "global") {
      result.global.vectors.push(def);
    } else if (section === "product" && currentProduct) {
      result.products[currentProduct].vectors.push(def);
    }
    pendingVector = null;
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    if (trimmed.startsWith("version:")) {
      result.version = trimmed.split(":")[1]?.trim().replaceAll('"', "") ?? "1.0";
      continue;
    }
    if (trimmed.startsWith("min_pass_rate:")) {
      result.min_pass_rate = Number(trimmed.split(":")[1]?.trim());
      continue;
    }
    if (trimmed === "global:") {
      flushVector();
      section = "global";
      currentProduct = null;
      continue;
    }
    if (trimmed === "products:") {
      flushVector();
      section = "products";
      currentProduct = null;
      continue;
    }
    if (
      (section === "products" || section === "product") &&
      trimmed.endsWith(":") &&
      !trimmed.includes(" ") &&
      trimmed !== "vectors:"
    ) {
      flushVector();
      currentProduct = trimmed.slice(0, -1);
      if (!result.products[currentProduct]) {
        result.products[currentProduct] = { vectors: [] };
      }
      section = "product";
      continue;
    }
    if (trimmed === "vectors:") continue;

    if (trimmed.startsWith("- id:")) {
      flushVector();
      pendingVector = { id: trimmed.split(":")[1]?.trim().replaceAll('"', "") as StressVectorId };
      continue;
    }
    if (trimmed.startsWith("description:") && pendingVector) {
      pendingVector.description = trimmed.slice("description:".length).trim().replaceAll('"', "");
    }
  }
  flushVector();
  return result;
}

export function loadStressSuites(configRoot?: string): StressSuitesFile {
  const root = configRoot ?? path.resolve(process.cwd(), "config/xai/stress-suites.yaml");
  const raw = fs.readFileSync(root, "utf8");
  return parseStressSuitesYaml(raw);
}

export function vectorsForProduct(suites: StressSuitesFile, productSlug: string): StressVectorDef[] {
  const byId = new Map<StressVectorId, StressVectorDef>();
  for (const v of suites.global.vectors) {
    byId.set(v.id, v);
  }
  const product = suites.products[productSlug];
  if (product) {
    for (const v of product.vectors) {
      byId.set(v.id, v);
    }
  }
  return [...byId.values()];
}