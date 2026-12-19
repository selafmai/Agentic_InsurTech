# PAS_os (ICaSS)

API-first Insurance Certification-as-a-Service skeleton. Canonical specs live in `docs/`.

## Phase 0 (scaffold)

- TypeScript Node HTTP API
- `GET /health`
- OpenTelemetry bootstrap stub (`src/otel.ts`)
- Module stubs: `orchestrator`, `data-core`, `xai`, `products`, `suptech`
- Demo placeholder: `demos/concert-weather` (wired from repo root)

## Run locally

```bash
cd pas-os
npm install
npm run dev
```

Default port: `PORT` env or `3000`.