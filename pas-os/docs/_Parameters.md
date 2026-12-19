# _Parameters.md — Triggers, Thresholds, Nudges & XAI Stress Vectors

**Version:** 1.0 · Tunable config; deploy via versioned config service (gitops).

---

## 1. Global prevention parameters

| Key | Default | Description |
|-----|---------|-------------|
| `prevention.information_value.min_score_to_nudge` | 3 | Enrichment score 1–5 before proactive nudge |
| `prevention.nudge.cooldown_minutes` | 60 | Per policy per nudge type |
| `oracle.stale_after_seconds` | 300 | Block settlement if exceeded unless override flag |
| `settlement.max_latency_seconds` | 60 | SLO alert |
| `xai.cert.ttl_days` | 365 | Re-test required after expiry |
| `consent.location_trip_window.max_hours` | 18 | Commute tracking bound |

---

## 2. Product: weather / event (demo: concert)

### Parametric triggers

| Trigger ID | Condition | Payout |
|------------|-----------|--------|
| `WX_RAIN_1H` | Precip ≥ 4mm in 1h at venue geofence | Micro-pay + voucher flag |
| `WX_WIND_GUST` | Gust ≥ 50 km/h during event window | Micro-pay + safety nudge |
| `WX_UV_HIGH` | UV index ≥ 8 for ≥ 30min | Shade/hydration nudge; optional micro-pay tier |

### Zero-party schema (required fields)

- `eventId`, `venueLat`, `venueLon`, `windowStart`, `windowEnd`
- `sensitivity`: `stage_rain` | `tent_wind` | `uv_skin`
- `backupIndoorPlan`: boolean

### Nudge rules

| Rule | When | Action |
|------|------|--------|
| `NUDGE_SETUP_RAIN` | Forecast prob > 60% T-24h | Message: secure cover / move gear |
| `NUDGE_HYDRATION` | UV_HIGH approaching | Hydration + shade |

### XAI stress vectors

- `ORACLE_LAG` during event window
- `FALSE_TRIGGER` at geofence boundary
- Concurrent triggers (rain + wind)

---

## 3. Product: commute delay

### Parametric triggers

| Trigger ID | Condition | Payout |
|------------|-----------|--------|
| `TRANSIT_DELAY` | Delay ≥ N minutes vs scheduled (GTFS) | Fixed € amount |
| `TRANSIT_CANCEL` | Trip cancelled | Higher tier payout |

**Default N:** 15 minutes (peak), 20 (off-peak)

### Zero-party

- `routeIds[]`, `agencyId`, `tripWindows[]`, `meetingCriticality` 1–5
- Daily `workMode`: `office` | `home` | `hybrid`

### Fraud parameters

| Key | Value |
|-----|-------|
| `fraud.max_payout_per_day` | 2 |
| `fraud.gps_checkpoint_optional` | true if scope granted |

### XAI stress

- `CONSENT_REVOKE_MID_TRIP`
- GTFS feed gap
- Zero-party route mismatch vs oracle

---

## 4. Product: digital inheritance

### Parametric triggers

| Trigger ID | Condition | Payout |
|------------|-----------|--------|
| `INHERITANCE_VERIFIED` | Death cert verified + waiting period | Service bundle credit |

### Zero-party

- `platforms[]`, `assetTypes[]`, `beneficiaries[]`, `executorContact`
- **No raw passwords** — location hints only (`has_mfa`, `recovery_path`)

### Prevention checklist phases

1. Inventory completeness score
2. Executor rehearsal invitation
3. MFA escrow readiness

### XAI stress

- PII leak attempt in trace (must redact)
- Conflicting beneficiaries

---

## 5. Product: tourism 5.0 / metaverse

### Parametric triggers

| Trigger ID | Condition | Payout |
|------------|-----------|--------|
| `MV_DOWNTIME` | Platform status = major outage ≥ X min | In-world credit |
| `MV_CONTRACT_EXPLOIT` | Oracle hack flag (partner feed) | Escalate + micro-pay |

### Zero-party

- `worldIds[]`, `nftTicketRefs[]`, `avatarValueTier`, `tradeRiskAppetite`

### Nudge

- Pre-trade simulation required if `tradeRiskAppetite=low`

### XAI stress

- Agent tool loop on scam RAG
- False platform outage recovery

---

## 6. Product: meteor / NEO (tail)

### Parametric triggers

| Trigger ID | Condition | Payout |
|------------|-----------|--------|
| `NEO_ALERT_TIER` | Official alert level ≥ configured tier | Compassionate benefit |

**Note:** Marketing copy must pass `risk-communication` skill review.

### Zero-party

- `concernTier` 1–3, `region`, `shelterPlanDeclared`

### XAI stress

- Scenario tables published on cert
- Ephemerides API outage (no payout, prevention checklist only)

---

## 7. Gamification & renewal

| Product | Metric | Renewal discount cap |
|---------|--------|------------------------|
| Commute | on-time streak days | 15% |
| Weather | nudge adherence rate | 10% |
| Metaverse | scam simulations completed | perk credits |

---

## 8. IPID / XAI embed parameters

| Key | Description |
|-----|-------------|
| `ipid.qr.utm_campaign` | Product slug |
| `ipid.cert.public_base_url` | `https://…/v1/xai/certs/` |
| `xai.min_pass_rate` | 100% stress suite for license |

---

## 9. Config file layout (app)

```text
config/
├── global.yaml
├── products/
│   ├── weather-event.yaml
│   ├── commute-delay.yaml
│   ├── digital-inheritance.yaml
│   ├── tourism-metaverse.yaml
│   └── meteor-neo.yaml
└── xai/
    └── stress-suites.yaml
```