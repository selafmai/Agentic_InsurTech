---
name: PAS_os ICaSS build
overview: Implement PAS_os as an API-first ICaSS app using PRD and agent artifacts (_Agents, _Skills, _Tools, _Parameters, _IoT) as single source of truth; ship concert weather demo first, then four remaining coverages and XAI marketplace hooks.
todos:
  - id: scaffold
    content: Scaffold monorepo/API-first ICaSS skeleton (data-core, consent, orchestrator stubs, OpenTelemetry)
    status: in_progress
  - id: config
    content: Load versioned product config from _Parameters.md schemas (YAML/gitops)
    status: completed
  - id: tools-oracles
    content: Implement tool adapters in _Tools.md (oracle-hub, weather, GTFS stubs, trace-store)
    status: in_progress
  - id: agents-runtime
    content: Agent runtime per _Agents.md (supervisor, product-weather-event, prevention, settlement, xai-auditor)
    status: in_progress
  - id: skills-bind
    content: Wire _Skills.md bundles to agents with consent-gate and tool allowlists
    status: in_progress
  - id: xai-cert
    content: XAI harness — synthetic/stress suites, public cert page, QR/UTM for IPID
    status: in_progress
  - id: demo-concert
    content: End-to-end concert QR demo (onboarding, nudges, parametric drink voucher)
    status: in_progress
  - id: api-surface
    content: Expose PRD §8.3 REST APIs (zero-party, consent, enrichment, prevention, parametric, xai)
    status: in_progress
  - id: augment-pro
    content: UW/fraud/sales augmentation export from data-core
    status: in_progress
  - id: products-remaining
    content: Add commute, inheritance, metaverse, meteor product agents + parameters
    status: in_progress
  - id: iot-bridge
    content: Optional IoT ingest per _IoT.md (venue station + consent scopes)
    status: in_progress
  - id: suptech
    content: Regulator export module and material-change feed from XAI
    status: in_progress
  - id: quality
    content: WCAG pass on onboarding/certs; settlement SLO tests; XAI gate in CI
    status: in_progress
---

# PAS_os ICaSS — Implementation Plan

**Sources (read before coding):**

| Document | Path | Role |
|----------|------|------|
| PRD | `/cursor/stores/self/docs/PRD.md` | Scope, NFRs, APIs, acceptance |
| Prevention outline | `/cursor/stores/self/docs/prevention-as-service-xai-outline.md` | Phase tables, pain/gain |
| Agents | `/cursor/stores/self/docs/_Agents.md` | Orchestration, handoffs, observability |
| Skills | `/cursor/stores/self/docs/_Skills.md` | Capability bundles |
| Tools | `/cursor/stores/self/docs/_Tools.md` | Integrations, contracts |
| Parameters | `/cursor/stores/self/docs/_Parameters.md` | Triggers, nudges, stress vectors |
| IoT | `/cursor/stores/self/docs/_IoT.md` | Optional sensors |

---

## Phase 0 — Repository & stack decision

**Goal:** Runnable empty ICaSS with health check and trace export.

| Deliverable | Source sections |
|-------------|-----------------|
| Repo layout per PRD §9.1 | `src/orchestrator`, `data-core`, `xai`, `products/*`, `demos/concert-weather` |
| Stack recommendation | TypeScript Node API + Postgres (policy/consent) + Redis (oracle cache) + worker queue for settlement |
| Env secrets | `_Tools.md` §9 |

**Exit:** `GET /health` + sample trace in collector.

---

## Phase 1 — Data core & consent (P2–P3)

| Task | Maps to |
|------|---------|
| Zero-party entity + versioning | PRD §7.2, `_Parameters.md` schemas |
| Consent scopes API | `_Skills.md` `consent-gate`, PRD §8.3 `/v1/consent` |
| Phase state machine P1–P8 | `_Agents.md` supervisor |
| Lineage on enrichment events | `_Tools.md` `data-core` |

**Exit:** Create policy → grant consent → submit zero-party → phase = P3.

---

## Phase 2 — Tool layer & oracles (P4)

| Task | Maps to |
|------|---------|
| `oracle-hub` normalization + staleness | `_Parameters.md` global, `_Tools.md` |
| `weather-oracle` (real or sandbox) | Demo product |
| `gtfs-oracle` stub | Commute MVP |
| RAG + web search adapters (behind consent) | `_Tools.md` §4 |
| `InsightCard` API | `_Skills.md` `enrichment` |

**Exit:** Prevention agent returns provenance-rich insight for test policy.

---

## Phase 3 — Agent runtime (P1–P6)

| Task | Maps to |
|------|---------|
| Supervisor routing + handoffs | `_Agents.md` §2–3 |
| Decision records + reason codes | XAI observability |
| `product-weather-event` + `prevention-generic` + `settlement-parametric` | Demo path |
| Plug & Play module registration | `_Agents.md` §3.2, PRD F5 |

**Exit:** Sequence diagram in `_Agents.md` §3.1 satisfied in integration test.

---

## Phase 4 — XAI certification (P8)

| Task | Maps to |
|------|---------|
| Synthetic data generator | `_Skills.md` `synthetic-data` |
| Stress suite runner | `_Parameters.md` per-product vectors |
| Public cert + QR/UTM | `_Tools.md` `cert-host`, `qr-utm` |
| CI gate: no promote without pass | PRD §10.2 |

**Exit:** IPID PDF footer link resolves to cert; failed test blocks release.

---

## Phase 5 — Concert demo (MVP)

| Task | Maps to |
|------|---------|
| QR ingest | `_Tools.md` `qr-ingest` |
| Triggers WX_* | `_Parameters.md` §2 |
| `voucher-qr` payout | PRD demo, `_Tools.md` |
| Consumer UI widget (embed) | PRD NFR accessibility |

**Exit:** PRD Flow A acceptance (trigger → payout < 60s).

---

## Phase 6 — API surface & embeddings

Implement PRD §8.3 endpoints; partner webhook for sales (`crm-webhook`).

**Exit:** OpenAPI published; embed partner can buy via QR API only.

---

## Phase 7 — Professional augmentation

| Stream | Agent skill |
|--------|-------------|
| Underwriting export | `augment-uw` |
| Fraud flags | `augment-fraud` |
| Sales engagement | `augment-sales` |

**Exit:** Sample dashboard feed from `data-core`.

---

## Phase 8 — Remaining four products

Clone product agent pattern; load configs from `config/products/*.yaml` derived from `_Parameters.md` §3–6.

**Exit:** Each product has XAI stress suite pass record.

---

## Phase 9 — IoT & SupTech (optional parallel)

| Track | Doc |
|-------|-----|
| IoT ingest trip-window / venue | `_IoT.md` |
| Regulator export | `_Tools.md` `suptech-export`, PRD NFR |

---

## Dependency graph

```mermaid
graph TD
  P0[Phase 0 Scaffold] --> P1[Phase 1 Data+Consent]
  P1 --> P2[Phase 2 Tools]
  P2 --> P3[Phase 3 Agents]
  P3 --> P4[Phase 4 XAI]
  P4 --> P5[Phase 5 Demo]
  P5 --> P6[Phase 6 APIs]
  P6 --> P7[Phase 7 Augment]
  P6 --> P8[Phase 8 Products]
  P2 --> P9a[Phase 9 IoT]
  P4 --> P9b[Phase 9 SupTech]
```

---

## Success criteria (from PRD)

- [ ] Prevention engagement events logged per phase
- [ ] Settlement SLO < 60s on demo
- [ ] 100% agent traces on decision branches
- [ ] XAI cert on every production agent module
- [ ] WCAG 2.1 AA on onboarding + cert pages

---

## Next execution step

Start **Phase 0**: create Origin/Git repo `PAS_os`, scaffold services, copy `docs/` artifacts into repo `docs/` as canonical specs.