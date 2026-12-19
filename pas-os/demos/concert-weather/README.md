# Concert weather demo (PAS_os / ICaSS)

End-to-end **Flow A** slice: ticket QR → zero-party → consent → prevention nudges → parametric `WX_*` triggers → `voucher-qr` free drink.

## Artifacts

| Piece | Location |
|-------|----------|
| Weather triggers & nudges (gitops) | `config/products/weather-event.yaml` |
| QR ingest | `src/tools/qr-ingest.ts` |
| Voucher stub | `src/tools/voucher-qr.ts` |
| Orchestrated flow | `src/demos/concert-weather/concert-qr-flow.ts` |

Specs: Project store `docs/_Parameters.md` §2, `docs/_Agents.md` §6, `docs/_Tools.md` (`qr-ingest`, `voucher-qr`).

## Run

```bash
cd pas-os
npm install
npm run demo:concert
npm test
```

## Demo QR format

```text
pasos://concert/{eventId}?lat=…&lon=…&start=ISO&end=ISO&sku=weather-event-concert-v1
```

## Acceptance (this milestone)

- [x] QR parses to zero-party draft
- [x] `WX_RAIN_1H` / `WX_WIND_GUST` / `WX_UV_HIGH` from versioned config
- [x] Trigger → `voucher-qr` with idempotency key `policyId + triggerId + oracleSnapshotHash`
- [x] Settlement path exercised in tests (< 60s SLO)