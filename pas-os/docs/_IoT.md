# _IoT.md — Optional IoT & Sensor Integration (Consent-Bound)

**Version:** 1.0 · IoT **augments** zero-party data; never replaces consent or oracles for parametric settlement unless explicitly configured.

---

## 1. Principles

| Principle | Detail |
|-----------|--------|
| **Opt-in only** | Separate consent scope `iot_optional` per device class |
| **Purpose limitation** | Device data used only for stated product (e.g. venue microclimate, not 24/7 home surveillance) |
| **Oracle precedence** | Parametric payouts default to authoritative oracles; IoT may inform prevention only unless product cert says otherwise |
| **Minimization** | Aggregate where possible (e.g. 15-min buckets) |

---

## 2. Device classes

| Class | Use case | Product(s) | Data points |
|-------|----------|------------|-------------|
| **Wearable** | UV exposure, heat stress | Weather/event | UV dose proxy, hydration reminders |
| **Venue station** | Organizer-deployed | Weather/event | Local wind/rain gauge (calibration logged) |
| **Home sensor** | Flood/temp (future) | Weather (home extension) | Water, temp |
| **Vehicle / phone motion** | Commute context (optional) | Commute delay | Motion bursts — **trip window only** |
| **Smart locker / vault signal** | Recovery readiness | Inheritance | Tamper, access attempt count (no content) |
| **VR headset telemetry** | Session integrity | Metaverse | Session ID, perf drops (no biometrics v1) |

---

## 3. Integration architecture

```mermaid
flowchart LR
  D[Device] --> G[IoT Gateway]
  G --> I[iot-ingest service]
  I --> C[consent check]
  C --> DC[data-core]
  DC --> V[prevention-generic]
```

### Tool IDs (register in `_Tools.md`)

- `iot-wearable-ingest`
- `iot-venue-station-ingest`
- `iot-commute-motion-ingest` (trip-window gated)
- `iot-vault-signal-ingest`

---

## 4. Consent UX copy (requirements)

- Clear duration and location bounds
- One-tap revoke → supervisor replan; delete derived features within SLA (e.g. 24h)

---

## 5. Venue demo (concert)

| Sensor | Role |
|--------|------|
| Organizer rain gauge | Compare to weather-oracle; XAI documents delta distribution |
| Optional wearable UV | Personal nudge intensity |

**Settlement:** still `weather-oracle` unless MGA config adds `IOT_RAIN_CONFIRM` secondary trigger (off by default in v1).

---

## 6. Security

- Device pairing via short-lived tokens
- mTLS or signed payloads from gateway
- No firmware secrets in agent prompts

---

## 7. SupTech / XAI

- IoT-derived features appear in augmentation export with `source: iot`
- Stress test: device flood / spoof attempts → fraud-signal must flag

---

## 8. Phase 2 backlog

- Home flood IoT parametric (dual oracle + IoT consensus)
- Community crowdsourced hazard map (Insur.Cap pillar 3) feeding prevention only