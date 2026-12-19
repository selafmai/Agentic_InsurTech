# _Tools.md — PAS_os Tool & Integration Registry

**Version:** 1.0 · API-first; all tools invoked only through consent-aware agent layer.

---

## 1. Tool categories

| Category | Examples | Consent typical |
|----------|----------|-----------------|
| **Internal platform** | policy-store, consent-api, data-core, trace-store | system |
| **Oracle / API** | weather, GTFS, ephemerides, platform-status | product-specific |
| **Knowledge** | RAG corpora, web search | `zero_party` + topic scope |
| **Payments & perks** | payments, voucher-qr | settlement |
| **XAI** | synthetic-data, qr-utm, cert-host | partner / regulator |
| **Embeddings** | crm-webhook, suptech-export | B2B contract |

---

## 2. Internal platform tools

### `policy-store`

- **Ops:** CRUD policy, phase state, trigger subscriptions
- **Auth:** service + user JWT

### `consent-api`

- **Ops:** grant, revoke, list scopes, hash for audit
- **Events:** `consent.changed` → supervisor replan

### `data-core`

- **Ops:** zero-party versions, enrichment events, augmentation export (UW/fraud/sales)
- **Lineage:** each field `source: zero_party | oracle | rag | inference`

### `trace-store`

- **Ops:** append OTel-compatible spans; query by `traceId`, `policyId`, `agentId`

### `oracle-hub`

- **Ops:** normalize feeds; staleness metadata; shared by prevention + settlement

---

## 3. External oracle tools

| Tool ID | Product(s) | Feed | Notes |
|---------|------------|------|-------|
| `weather-oracle` | Weather/event | Precip, wind gust, UV index | Geo+time boxed to event |
| `gtfs-oracle` | Commute | Realtime delays, cancellations | Agency IDs from zero-party |
| `identity-bridge` | Inheritance | Death cert verification (jurisdiction TBD) | High sensitivity |
| `platform-status` | Metaverse | Uptime, incident, chain halt | Abstract adapter pattern |
| `ephemerides-api` | Meteor/NEO | NASA/JPL-class public data | Official alert levels only |

### `qr-ingest`

- Parse partner ticket QR → prefilled zero-party + SKU

---

## 4. Knowledge tools

### `rag-legal`

- **Corpus:** platform ToS, inheritance law summaries (jurisdiction packs), insurance wordings
- **Guardrail:** no legal advice; checklist output only

### `rag-scam`

- **Corpus:** metaverse scam patterns, phishing templates (curated)

### `web-search`

- **Use:** strikes, civil defense updates, concert venue news
- **Rule:** cite sources in `InsightCard.provenance`

---

## 5. Payment & demo tools

### `payments`

- Parametric payout rails; idempotency key = `policyId + triggerId + oracleSnapshotHash`

### `voucher-qr` (demo)

- Issue FREE drink QR on weather trigger

### `crm-webhook`

- Optional partner conversion events

---

## 6. XAI tools

### `synthetic-data`

- Generate scenarios per `_Parameters.md` stress vectors

### `qr-utm`

- Build UTM links to public cert pages; embed in IPID PDF generator

### `cert-host`

- Public read-only page: agent versions, graph hash, test pass date, redacted trace sample

### `suptech-export`

- Regulator-facing aggregates: solvency hooks + material agent changes

---

## 7. Tool invocation contract

```json
{
  "toolId": "weather-oracle",
  "traceId": "uuid",
  "consentScopes": ["zero_party", "location_event"],
  "params": { "lat": 0, "lon": 0, "windowStart": "ISO", "windowEnd": "ISO" },
  "idempotencyKey": "optional"
}
```

**Failures:** timeout → adaptability replan; never silent fallback on settlement paths.

---

## 8. IoT bridge

See `_IoT.md` — devices register as optional tools `iot-*` with explicit consent scopes.

### `iot-venue-station-ingest`

- **Consent:** `iot_optional:venue_station` (active grant on `policyId`)
- **HTTP:** `POST /v1/iot/venue-station/ingest` (gateway may terminate mTLS upstream)
- **Body:** `policyId`, `stationId`, `eventId`, `observedAt`, `readings` (rain/wind), `calibration` (oracle offset logged)
- **Lineage:** `data-core` enrichment events with `source: iot`; `settlementEligible: false` unless product cert enables `IOT_RAIN_CONFIRM`

---

## 9. Environment variables (implementation)

| Variable | Tool |
|----------|------|
| `ORACLE_WEATHER_API_KEY` | weather-oracle |
| `GTFS_API_KEY` | gtfs-oracle |
| `PAYMENTS_API_KEY` | payments |
| `XAI_CERT_SIGNING_KEY` | cert-host |
| `RAG_VECTOR_STORE_URL` | rag-* |

Bind via platform secret manager; never embed in IPID or public cert.