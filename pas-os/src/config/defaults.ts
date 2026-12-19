/** Defaults aligned with `_Parameters.md` §1 global prevention parameters. */
export const DEFAULT_ORACLE_STALE_AFTER_SECONDS = 300;

export function resolveStaleAfterSeconds(env = process.env): number {
  const raw = env.ORACLE_STALE_AFTER_SECONDS;
  if (raw === undefined || raw === "") {
    return DEFAULT_ORACLE_STALE_AFTER_SECONDS;
  }
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_ORACLE_STALE_AFTER_SECONDS;
}