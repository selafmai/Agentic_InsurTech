# _Skills.md — PAS_os Agent Skills Catalog

**Version:** 1.0 · **Consumers:** agents in `_Agents.md`

Skills are **composable capability bundles** (prompt + tools + guardrails) agents load at runtime.

---

## 1. Platform skills

### `orchestration`

- **Purpose:** Route requests to product agents; maintain phase state machine P1–P8.
- **Inputs:** `channel` (qr, app, metaverse, api), `productHint`, `sessionId`
- **Outputs:** `routedAgentId`, `phase`, `traceId`
- **Guardrails:** No skip of P2 consent for P4+.

### `consent-gate`

- **Purpose:** Enforce granular scopes before enrichment/settlement.
- **Scopes:** `zero_party`, `location_trip_window`, `iot_optional`, `inheritance_sensitive`, `metaverse_session`
- **Outputs:** `allowedTools[]`, `denyReason?`

### `zero-party-forms`

- **Purpose:** Structured capture per product (JSON schema driven from `_Parameters.md`).
- **UX:** WCAG AA; validate; version snapshots.

---

## 2. Product skills

| Skill ID | Product | Key behaviors |
|----------|---------|---------------|
| `weather-product` | Weather / event | Venue, set times, UV sensitivity, backup indoor plan |
| `transit-product` | Commute delay | Route IDs, time windows, meeting criticality, WFH toggle |
| `inheritance-product` | Digital inheritance | Asset inventory, beneficiaries, platform list, escrow prefs |
| `metaverse-product` | Tourism 5.0 | Worlds, NFT tickets, avatar value tiers, trade risk appetite |
| `neo-product` | Meteor / NEO | Concern tier, region, shelter plan; calm risk communication |
| `risk-communication` | NEO (shared) | No fear-mongering; cite official sources only |

---

## 3. Prevention & enrichment

### `enrichment`

- **Tools:** `_Tools.md` — RAG, web search, API oracles (consent-filtered)
- **Outputs:** `InsightCard[]` with `provenance`, `informationValueScore` (1–5 heuristic)
- **JTBD support:** fuse picture, trust provenance, correct inference, opt-in sensors

### `prevention` / `nudge`

- **Decision:** `prevent_vs_pay` with reason codes (`NUDGE_REROUTE`, `NUDGE_SHELTER`, `CHECKLIST_STEP`, …)
- **Gamification hooks:** streaks, premium credit flags (commute, weather)

### `pii-redaction`

- **Purpose:** Inheritance + public XAI views; strip secrets from traces.

---

## 4. Parametric & settlement

### `parametric`

- **Reads:** trigger definitions from `_Parameters.md`
- **Behavior:** Evaluate oracle snapshot; idempotent payout keys

### `settlement`

- **Integrations:** payment gateway / voucher (demo: drink QR)
- **SLA:** < 60s from oracle confirm to user notification

---

## 5. Professional augmentation skills

| Skill | Audience | Output |
|-------|----------|--------|
| `underwriting-augment` | UW | Dynamic risk feature vector + lineage |
| `fraud-signal` | Fraud | Mismatch flags (zero-party vs oracle) |
| `sales-engage` | Sales | Next-best prevention tier, IPID cert snippet |

---

## 6. XAI skills

### `xai-cert`

- Run conformance protocol; map agent graph hash; attach test report.

### `stress-test`

- Execute edge vectors: `ORACLE_LAG`, `FALSE_TRIGGER`, `CONSENT_REVOKE_MID_TRIP`, `ORACLE_STALE`, `AGENT_TOOL_TIMEOUT`

### `synthetic-data`

- Generate labeled scenarios per product for auditor (no production PII).

---

## 7. Skill → phase matrix

| Phase | Skills typically active |
|-------|------------------------|
| P1 | `orchestration`, product-* , `sales-engage` |
| P2 | `consent-gate`, `xai-cert` (read-only cert lookup) |
| P3 | `zero-party-forms`, product-* |
| P4 | `enrichment`, `underwriting-augment` |
| P5 | `prevention`, `nudge`, `fraud-signal` |
| P6 | `parametric`, `settlement` |
| P7 | `renewal`, `analytics`, `sales-engage` |
| P8 | `xai-cert`, `stress-test`, `synthetic-data` |

---

## 8. Extension protocol

New partner skill:

1. Define skill ID + tool allowlist in `_Tools.md`.
2. Register in `_Agents.md` as optional submodule.
3. Add stress cases to `_Parameters.md`.
4. Pass `xai-auditor` before API key production.