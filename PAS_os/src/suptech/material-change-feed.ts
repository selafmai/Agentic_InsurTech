import type { MaterialAgentChange, MaterialChangeFeedCursor } from "./types.js";

/**
 * Material agent change feed sourced from XAI module registry / cert promotions.
 * Stub: wire to `src/xai` cert registry and CI promotion events.
 */
export async function listMaterialChanges(
  options: MaterialChangeFeedCursor = {},
): Promise<{ items: MaterialAgentChange[]; nextCursor?: string }> {
  const limit = options.limit ?? 50;
  void limit;

  // TODO: subscribe to xai-auditor events (module registered, graph hash change, cert revoked)
  return {
    items: [],
    nextCursor: options.cursor,
  };
}

export async function recordMaterialChangeFromXai(
  _event: unknown,
): Promise<MaterialAgentChange | null> {
  // TODO: map XAI harness promotion webhook to MaterialAgentChange
  return null;
}