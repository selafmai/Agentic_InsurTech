import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import type {
  GlobalConfig,
  PasOsConfigBundle,
  ProductConfig,
  StressSuitesConfig,
} from "./types.js";

const PRODUCT_FILES = [
  "weather-event.yaml",
  "commute-delay.yaml",
  "digital-inheritance.yaml",
  "tourism-metaverse.yaml",
  "meteor-neo.yaml",
] as const;

function parseFile<T>(raw: string, filePath: string): T {
  try {
    return parseYaml(raw) as T;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Invalid YAML in ${filePath}: ${message}`);
  }
}

async function readYamlFile<T>(filePath: string): Promise<T> {
  const raw = await readFile(filePath, "utf8");
  return parseFile<T>(raw, filePath);
}

/** Resolve default config directory adjacent to package root (`pas-os/config`). */
export function defaultConfigRoot(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, "../../config");
}

export type LoadPasOsConfigOptions = {
  configRoot?: string;
};

/**
 * Load versioned PAS_os product config from gitops YAML (_Parameters.md layout).
 */
export async function loadPasOsConfig(
  options: LoadPasOsConfigOptions = {},
): Promise<PasOsConfigBundle> {
  const configRoot = path.resolve(options.configRoot ?? defaultConfigRoot());

  const global = await readYamlFile<GlobalConfig>(
    path.join(configRoot, "global.yaml"),
  );

  const products = new Map<string, ProductConfig>();
  const productsDir = path.join(configRoot, "products");

  for (const file of PRODUCT_FILES) {
    const product = await readYamlFile<ProductConfig>(
      path.join(productsDir, file),
    );
    if (product.product_id !== path.basename(file, ".yaml")) {
      throw new Error(
        `product_id mismatch in ${file}: expected ${path.basename(file, ".yaml")}, got ${product.product_id}`,
      );
    }
    products.set(product.product_id, product);
  }

  const stressSuites = await readYamlFile<StressSuitesConfig>(
    path.join(configRoot, "xai", "stress-suites.yaml"),
  );

  return {
    global,
    products,
    stressSuites,
    configRoot,
    loadedAt: new Date().toISOString(),
  };
}

/** List product config filenames present on disk (for gitops drift checks). */
export async function listProductConfigFiles(
  configRoot?: string,
): Promise<string[]> {
  const root = path.resolve(configRoot ?? defaultConfigRoot());
  const entries = await readdir(path.join(root, "products"), {
    withFileTypes: true,
  });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith(".yaml"))
    .map((e) => e.name)
    .sort();
}

export function getProductConfig(
  bundle: PasOsConfigBundle,
  productId: string,
): ProductConfig {
  const product = bundle.products.get(productId);
  if (!product) {
    throw new Error(
      `Unknown product_id "${productId}"; loaded: ${[...bundle.products.keys()].join(", ")}`,
    );
  }
  return product;
}