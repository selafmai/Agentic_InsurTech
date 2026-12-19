# PAS_os (ICaSS)

API-first Insurance Company-as-a-Service. Canonical specs live in `docs/`.

## Run locally

```bash
cd pas-os
npm install
npm run dev
```

Default port: `PORT` env or `3000`.

## Modules

- **orchestrator** — agent runtime and supervisor handoffs
- **data-core** — zero-party, consent, lineage stubs
- **tools** — oracle-hub, weather, GTFS, trace-store (`src/tools/`)
- **xai** — explainability and certification stubs
- **products** — coverage modules
- **demos/concert-weather** — parametric concert demo

## Integration demo UI

```bash
npm run build:all   # demo-web + API
npm start           # serves API + static UI at /
```

Local Vite dev (proxies `/v1` to API on port 3000):

```bash
npm run dev &          # API
cd demo-web && npm run dev
```

## Scripts

```bash
npm test
npm run build
```