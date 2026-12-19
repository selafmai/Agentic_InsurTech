# Product Requirements Document — PAS_os Prevention-as-a-Service & XAI

---

## Document Metadata

- **Product / Feature Name**: PAS_os — Prevention-as-a-Service (PaaS) with Explainable Agentic Insurance (XAI) on ICaSS
- **Owner (PM)**: fAleš #designfailure
- **Tech Lead**: TBD
- **Design Lead**: TBD
- **Stakeholders / Approvers**: Insur.Cap product, compliance, SupTech
- **Status**: Active (v1.0 Draft)
- **Version**: v1.0 Draft
- **Last Updated**: 2026-12-19
- **Canonical Location**: `/cursor/stores/self/docs/PRD.md`
- **Related**: [Prevention PaaS XAI outline](./prevention-as-service-xai-outline.md)

---

## 1) Executive Summary (What & Why)

- **Context & Background**: Insurance incumbents carry legacy fragmentation, slow FNOL, and opaque AI. PAS_os proposes ICaSS (Insurance Company as a Software Solution): parametric, autonomous, API-first, with prevention delivered as a service layer fueled by **zero-party data** and **agentic workflows** certified under **XAI**.

- **Problem**: Risk is still priced and settled on static history and black-box models. Customers share little intentional context; prevention is bolted on after sale. Regulators and buyers cannot observe agentic computation end-to-end.

- **Solution**: Eight-phase prevention lifecycle (discover → govern) where policyholders voluntarily enrich context, agents prevent and parametrically settle, and every product binds **digitally licensed AI agents** attestable via **IPID QR + UTM** public certificates after synthetic stress tests.

- **Primary Value Propositions**:
  1. Lower hazard frequency and severity through information value at each touchpoint.
  2. Instant parametric settlement with shared oracles used for prevention and payout.
  3. Hyper-personalization without hidden scraping—zero-party first, enriched with consent.
  4. XAI marketplace transparency for incumbents and greenfield (proof of ethical computation).
  5. Augmented datasets for underwriting, fraud, and sales with full lineage.

- **Strategic Alignment**: Insur.Cap pillars—Predictive Ecosystem Intelligence, Behavioral Hyper-Personalization, Community-Driven Risk Management—embedded in software-native ICaSS.

---

## 2) Scope Definition (Boundaries)

- **In Scope**:
  - Universal prevention phase model (P1–P8) and data taxonomy.
  - Five MVP coverage concepts (weather/event, commute delay, digital inheritance, tourism 5.0/metaverse, meteor/collision tail).
  - XAI protocol: observability, synthetic/stress testing, QR/UTM cert, Plug & Play API key onboarding.
  - IPID integration pattern (footer QR → public cert).
  - Demo: concert event parametric + prevention (free drink payout).
  - Reference artifacts: `_Skills.md`, `_Agents.md`, `_Tools.md`, `_Parameters.md`, `_IoT.md` (defined in §9).

- **Out of Scope** (v1):
  - Full regulatory licensing in all jurisdictions.
  - Production blockchain/DAO claims adjudication (design only).
  - Hardware IoT manufacturing (integration contracts only).
  - Metaverse platform partnerships (abstraction layer only).

- **Future Considerations / Phase 2+**:
  - XAI marketplace monetization for incumbents.
  - Peer-to-peer community pools and mutual accountability.
  - DAO-assisted dispute resolution.
  - Cross-product dynamic risk profiles across Insur.Cap ecosystem.

---

## 3) Goals, Success, and Constraints (Outcome-first)

### 3.1 One-Line Project Framing

```text
Make me an agentic parametric insurance platform
for policyholders and embedded partners
that helps reduce risk before loss
by delivering prevention-as-a-service powered by zero-party data and explainable AI agents.
```

### 3.2 Primary Goal

```text
[Primary Goal]: I need a PRD-backed ICaSS that ships five prevention-enabled coverages with XAI-certified agents.

[Context]: InsurTech / open insurance, where trust, speed, and transparency matter.

[Examples & Performance]: Success means measurable prevention KPIs, sub-minute parametric payout on verified triggers, and public agent certs linked from IPID—not opaque PDFs only.

[Constraints]: GDPR-style consent, no 24/7 tracking without scope, ethical observability at every agent step; avoid fear-based marketing on tail risks.

[Outcome]: Teams can implement agents, oracles, and certs from one coherent spec.
```

### 3.3 Definition of Success (High-level)

- **Business**: Attach rate on embedded QR (tickets, transit wallet); renewal uplift when prevention engaged.
- **User**: Clear “information value” moments per phase; instant payout when trigger fires.
- **Technical/operational**: 99.9% oracle ingestion; trace coverage on all agent decisions; cert generation < 5 min after test pass.

### 3.4 Hard Constraints (Non-negotiables)

- **Compliance / privacy**: Zero-party and enrichment bounded by recorded consent; sensitive inheritance reasoning redacted in public XAI views.
- **Compatibility**: API-first; agents connect via API key + XAI protocol hooks.
- **Style / UX**: WCAG 2.1 AA on onboarding, consent, IPID-linked cert pages.
- **Transparency**: Every material agentic flow versioned; stress tests before license issuance.

---

## 4) Target Market & User Analysis

### 4.1 Ideal Customer Profile (ICP)

- **Company characteristics**: Insurers, MGAs, event promoters, transit authorities, metaverse platforms, affinity partners.
- **Technology profile**: Open insurance APIs, parametric oracles, willingness to embed QR purchase.
- **Business context**: Need differentiation, fraud reduction, faster settlement, AI governance story.
- **ICP success criteria**: Launch embedded product in weeks (Plug & Play), pass supervisor review with SupTech/XAI exports.

### 4.2 Personas

| Persona | Goals | Pain | Success |
|---------|-------|------|---------|
| **Policyholder** | Avoid loss, fair price, instant help | Opaque pricing, slow claims | Nudges + auto-payout |
| **Underwriter** | Accurate dynamic risk | Data silos, unexplainable AI | Lineage-rich features |
| **Fraud investigator** | Fast signal | Fake delay/FNOL | Agent traces + oracle cross-check |
| **Sales / partner** | Convert at point of need | Low trust in AI | IPID QR cert |
| **Regulator** | Solvency + conduct | Black box | SupTech + XAI stress reports |

---

## 5) User Stories, Flows, and Acceptance Criteria

### 5.1 User Stories

1. As a **concertgoer**, I want to buy weather prevention cover from my ticket QR so that I get nudges before the show and a free drink if extreme weather triggers.
2. As a **commuter**, I want delay insurance tied to my declared route windows so that I am auto-paid when GTFS confirms delay without paperwork.
3. As a **family executor**, I want digital inheritance cover with licensed agents so that asset recovery steps are rehearsed before crisis.
4. As a **metaverse tourist**, I want scam-prevention and downtime parametric cover so that I trust in-world transactions.
5. As a **compliance officer**, I want to open IPID QR and see agent version, tests, and traces so that I approve product distribution.

### 5.2 Critical User Flows

#### Flow A — Purchase via QR + zero-party capture (Demo: concert)

- **Steps**: Scan ticket QR → declare venue/sensitivity → consent → pay → receive prevention feed → trigger day-of → payout perk.
- **Success**: Trigger fires only per published thresholds; payout < 60s; cert URL on IPID resolves.
- **Edge cases**: Oracle lag, consent revoke, false trigger—handled in XAI stress suite.
- **Acceptance**: Given enrolled policy, When oracle exceeds threshold, Then payout + notification + auditable trace.

#### Flow B — XAI license issuance

- **Steps**: Partner registers agent module with API key → synthetic + stress tests → report → QR/UTM generated → embed on IPID.
- **Acceptance**: Fail closed on test failure; cert lists agent graph hash and test pass timestamp.

---

## 6) Requirements (What must be built)

### 6.1 Feature Requirements (Core)

#### F1 — Prevention phase engine (P1–P8)

| Item | Detail |
|------|--------|
| **Priority** | Critical |
| **Functional** | Orchestrate phases per policy; persist zero-party and enriched entities; emit touchpoint events for “information value” UX |
| **Acceptance** | [ ] All five products mappable to same P1–P8 schema [ ] JTBD hooks per phase (4 each) in outline |

#### F2 — Zero-party data core

| Item | Detail |
|------|--------|
| **Priority** | Critical |
| **Functional** | Structured capture per product; consent granularity; unified data core ingestion |
| **Data types** | See master table in [outline](./prevention-as-service-xai-outline.md) §2 |

#### F3 — Enrichment layer (RAG, web search, APIs)

| Item | Detail |
|------|--------|
| **Priority** | High |
| **Functional** | Tool-using agents; provenance on each enrichment; user correction loop |
| **Outputs** | Augmented dataset streams to UW, fraud, sales dashboards |

#### F4 — Parametric triggers & instant settlement

| Item | Detail |
|------|--------|
| **Priority** | Critical |
| **Functional** | Deterministic triggers per product; smart contract or payment gateway integration; prevention uses same oracles |
| **Demo** | Rain/wind/UV → FREE drink micro-payout |

#### F5 — XAI (Explainable Agentic Insurance)

| Item | Detail |
|------|--------|
| **Priority** | Critical |
| **Functional** | Map orchestration graph; observe task automation, coordination, decision-making, adaptability; reason codes; OTel-style traces |
| **Certification** | Synthetic dataset + edge cases → auto report → QR + UTM public page |
| **Plug & Play** | Per-module API key registration and conformance protocol |
| **Acceptance** | [ ] Ethical observability at step, flow, assistant, output [ ] IPID footer embed documented |

#### F6 — Five coverage products (MVP definitions)

| Product | Parametric trigger (indicative) | Prevention focus |
|---------|--------------------------------|------------------|
| Weather / event | Rain, wind, UV thresholds at geo/time | Venue prep, shade/hydration nudges |
| Commute delay | GTFS delay minutes / cancellation | Reroute, leave-earlier |
| Digital inheritance | Verified death cert + service bundle | Executor checklist, MFA escrow |
| Tourism 5.0 / metaverse | Platform outage / hack oracle | Scam escort, sim trades |
| Meteor / NEO tail | Official alert level | Civil defense checklist, no alarmism |

Pain/gain by phase: [outline](./prevention-as-service-xai-outline.md) §3.

### 6.2 Non-Functional Requirements (NFRs)

- **Performance**: Interactive touchpoints < 200ms P95 where cached; settlement path < 60s after oracle confirmation.
- **Security**: Secrets in HSM/vault; API keys scoped per agent module; no PII on public cert.
- **Reliability**: Oracle fallback and staleness rules; adaptability logs when replanning.
- **Accessibility**: WCAG 2.1 AA on consumer journeys.
- **Maintainability**: Algorithmic homogeneity—one ICaSS codebase, no fragmented legacy paths.
- **Auditability**: SupTech module: solvency + agent material change feed.

### 6.3 Dependencies & Integrations

- **External**: Weather oracles, GTFS-realtime, NASA/JPL ephemerides (meteor), platform status APIs (metaverse), payment rails, identity for death verification (inheritance).
- **Internal**: Unified data core, agent orchestrator, XAI test harness, document service (IPID PDF).
- **Embedded tools**: Web search, RAG corpora (T&C, strikes, world rules), partner APIs.

---

## 7) Data, Domain, and Terminology

### 7.1 Glossary

| Term | Definition |
|------|------------|
| **Zero-party data** | Data a customer intentionally shares (plans, preferences, declarations). |
| **Information value** | Subjective usefulness perceived at a touchpoint after enrichment. |
| **PaaS** | Prevention-as-a-Service—continuous risk reduction product layer. |
| **ICaSS** | Insurance Company as a Software Solution. |
| **XAI** | Explainable Agentic Insurance—workflow observability + certification, not model SHAP alone. |
| **IPID** | Insurance Product Information Document; carries QR to XAI cert. |
| **Oracle** | Authoritative external feed for parametric triggers. |

### 7.2 Domain Model (core entities)

- **Policyholder** — consents, zero-party profile.
- **Policy** — product, phases state, triggers.
- **AgentModule** — version, API key, graph hash, cert status.
- **EnrichmentEvent** — source, provenance, perceived value score (optional).
- **PreventionAction** — nudge, reroute, checklist step.
- **TriggerEvent** — oracle snapshot, payout record.
- **XAICertificate** — QR, UTM, test report, public URL.

```mermaid
erDiagram
  Policyholder ||--o{ Policy : holds
  Policy ||--o{ PreventionAction : receives
  Policy ||--o{ TriggerEvent : may_trigger
  Policy }o--|| Product : instance_of
  Product ||--o{ AgentModule : binds
  AgentModule ||--|| XAICertificate : attested_by
  Policyholder ||--o{ EnrichmentEvent : generates
```

---

## 8) Architecture, Tech Stack, and Interfaces

### 8.1 System Architecture

```mermaid
graph TB
  subgraph Client
    U[Policyholder / Partner]
    QR[QR / IPID / Metaverse UI]
  end
  subgraph ICaSS
    ORCH[Agent Orchestrator]
    PRE[Prevention Agents]
    SET[Settlement Agents]
    XAI[XAI Auditor + Cert]
    DC[Unified Data Core]
  end
  subgraph Tools
    RAG[RAG]
    WS[Web Search]
    API[Oracles / APIs]
  end
  subgraph External
    PAY[Payments]
    REG[SupTech Portal]
  end
  U --> QR --> ORCH
  ORCH --> PRE --> SET
  PRE --> RAG & WS & API
  ORCH --> DC
  PRE & SET --> XAI
  SET --> PAY
  XAI --> REG
```

### 8.2 Technology Stack (decisions TBD in implementation)

- **Frontend**: Embedded widgets + wallet passes + metaverse hooks.
- **Backend**: API-first microservices or modular monolith (ICaSS homogeneous).
- **Agents**: Supervisor + product + prevention + settlement + XAI auditor.
- **Observability**: OpenTelemetry-compatible traces; decision records with reason codes.
- **CI/CD**: XAI tests gate agent module promotion.

### 8.3 API Design (high level)

| Area | Purpose |
|------|---------|
| `/v1/zero-party` | Capture & update declarations |
| `/v1/consent` | Grant/revoke scopes |
| `/v1/enrichment` | Trigger enrichment; return insight cards |
| `/v1/prevention` | Nudge / action log |
| `/v1/parametric` | Trigger status & payout |
| `/v1/xai/modules` | Register module, run tests, fetch cert |
| `/v1/xai/certs/{id}` | Public cert page (UTM target) |

### 8.4 Prevention master table (requirements reference)

Full phase table, touchpoints, 4 JTBD per phase, and agentic focus: **see [outline §2](./prevention-as-service-xai-outline.md)**.

---

## 9) Codebase Structure & Components

### 9.1 Expected Directory Layout (PAS_os repo)

```text
PAS_os/
├── docs/
│   ├── PRD.md
│   └── prevention-as-service-xai-outline.md
├── _PRD.md              # symlink or copy for agent convention
├── _Skills.md
├── _Agents.md
├── _Tools.md
├── _Parameters.md
├── _IoT.md
├── src/
│   ├── orchestrator/
│   ├── products/
│   │   ├── weather-event/
│   │   ├── commute-delay/
│   │   ├── digital-inheritance/
│   │   ├── tourism-metaverse/
│   │   └── meteor-neo/
│   ├── xai/
│   ├── data-core/
│   └── suptech/
└── demos/
    └── concert-weather/
```

### 9.2 Agent hierarchy

| Agent | Responsibility |
|-------|----------------|
| **Supervisor** | Route product, enforce consent |
| **Product** | Onboarding, pricing sketch |
| **Prevention** | Enrich, nudge, replan |
| **Settlement** | Oracle watch, payout |
| **XAI Auditor** | Tests, cert, trace export |

---

## 10) Quality Assurance & Testing Strategy

### 10.1 Testing Approach

- **Unit**: Trigger logic, consent enforcement.
- **Integration**: Oracle → prevention → payout path.
- **XAI**: Synthetic datasets + stress (oracle lag, false trigger, consent revoke, fraud patterns).
- **UAT**: Concert demo; commute delay dry-run with GTFS sandbox.
- **Security**: Agent scope abuse, API key leakage scenarios.

### 10.2 Quality Gates

- No agent module promoted without XAI test pass.
- Public cert required before IPID QR embed.
- Material logic change triggers re-certification.

---

## 11) Delivery Plan

### 11.1 Task Breakdown (effort S/M/L)

| Task | Effort | Dependencies | Acceptance |
|------|--------|--------------|------------|
| Data core + consent model | M | — | Five products share schema |
| XAI harness + cert pages | L | Data core | QR/UTM flow works |
| Weather/event demo | M | XAI, oracles | Live parametric + drink payout |
| Commute delay MVP | M | GTFS | Auto-claim on delay |
| Inheritance / metaverse / meteor | L each | Core | Phased after demo |

### 11.2 Roadmap

- **Phase 1 – Foundation**: ICaSS skeleton, P1–P8 engine, XAI protocol draft.
- **Phase 2 – Demo**: Concert weather QR product end-to-end.
- **Phase 3 – Expand**: Remaining four coverages.
- **Phase 4 – Marketplace**: Incumbent cert comparison, SupTech feeds.

---

## 12) Metrics & KPIs

| KPI | Baseline | Target | Data source | Cadence |
|-----|----------|--------|-------------|---------|
| Prevention engagement rate | — | >40% MAU policies | Touchpoint events | Weekly |
| Trigger-to-payout time | — | <60s | Settlement logs | Daily |
| XAI cert coverage | 0 | 100% production agents | Cert registry | Release |
| Claims prevented (proxy) | — | Product-specific | Nudge + no-trigger | Monthly |
| Fraud dispute rate | — | −30% vs indemnity-only | Ops | Quarterly |

---

## 13) Risks, Assumptions, and Open Questions

### 13.1 Risks

| Risk | Mitigation |
|------|------------|
| Oracle failure / lag | Staleness rules, XAI stress tests |
| Regulatory rejection of AI | IPID QR + SupTech + redacted public traces |
| Metaverse / meteor perceived as gimmick | Ethical framing, tail risk transparency |
| Over-tracking commuters | Trip-window consent only |

### 13.2 Assumptions

- Partners allow QR embed on tickets and IPID footers.
- Oracles are legally acceptable trigger sources in target markets.

### 13.3 Open Questions

- [ ] Which jurisdiction is first for IPID + digi-licence?
- [ ] Smart contract vs traditional payment for v1 settlement?
- [ ] Metaverse oracle authority (platform vs third party)?

---

## 14) Review, Approval, and Change Log

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| 2026-12-19 | v1.0 Draft | Initial PRD from prevention + XAI outline | PAS_os Project |

---

## Appendix A) XAI observability checklist

- [ ] Orchestration graph exported per release
- [ ] Task automation metrics (success, latency)
- [ ] Coordination handoff logs
- [ ] Decision records + reason codes + input hash
- [ ] Adaptability diffs on replan
- [ ] Synthetic + stress report archived
- [ ] QR + UTM live on IPID

## Appendix B) ICaSS feature matrix

| ICaSS feature | PRD linkage |
|---------------|-------------|
| Parametric foundation | §6.1 F4, triggers per product |
| Full operational autonomy | §8 agents |
| Instantaneous settlement | Flow A acceptance |
| Data-centricity | §6.1 F2–F3 |
| API-first | §8.3 |
| Zero technical debt | Greenfield scope §2 |
| Automated Supervision | §6.2 NFRs, §8.1 REG |

## Appendix C) Insur.Cap strategic pillars

1. **Predictive Ecosystem Intelligence** — dynamic risk profiles, ecosystem engine (§1, §6).
2. **Hyper-Personalization / behavioral economics** — behaviorally driven premiums, gamification (§4, commute/weather).
3. **Community-Driven Risk Management** — crowdsourced maps, P2P pools (metaverse §3.4, future §2).

---

*End of PRD*