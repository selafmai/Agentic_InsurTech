# PAS_os — tool layer (Phase 2)

API-first tool adapters per project `_Tools.md`:

| Tool ID | Module | Status |
|---------|--------|--------|
| `oracle-hub` | `src/tools/oracle-hub.ts` | Normalize feeds + staleness (`oracle.stale_after_seconds`) |
| `weather-oracle` | `src/tools/weather-oracle.ts` | Sandbox by default; `ORACLE_WEATHER_API_KEY` + `ORACLE_WEATHER_MODE=live` for Open-Meteo |
| `gtfs-oracle` | `src/tools/gtfs-oracle.ts` | Deterministic stub (`GTFS_API_KEY` reserved) |
| `trace-store` | `src/tools/trace-store.ts` | In-memory OTel-compatible spans |

## Usage

```ts
import { createToolPlatform, TOOL_IDS } from "./src/tools/index.js";

const platform = createToolPlatform();

const weather = await platform.invoke({
  toolId: TOOL_IDS.WEATHER_ORACLE,
  traceId: "trace-1",
  consentScopes: ["location_event", "zero_party"],
  policyId: "pol-1",
  agentId: "prevention-generic",
  params: {
    lat: 46.0569,
    lon: 14.5058,
    windowStart: "2026-07-01T18:00:00Z",
    windowEnd: "2026-07-01T23:00:00Z",
  },
});
```

## Scripts

```bash
cd pas-os && npm install && npm test && npm run build
```

Canonical specs live in the PAS_os project store `docs/_Tools.md` (not duplicated here until scaffold merge copies them).