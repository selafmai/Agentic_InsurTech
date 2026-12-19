# _Agents.md — PAS_os Agentic Orchestration

**Version:** 1.0 · **Sources:** [PRD](./PRD.md), [outline](./prevention-as-service-xai-outline.md)

---

## 1. Design principles

| Principle | Implementation |
|-----------|----------------|
| **Algorithmic homogeneity** | All products share supervisor → product → prevention → settlement → xai-auditor pattern |
| **Consent-bound** | No agent runs enrichment without active consent scope |
| **Observable by default** | Every turn emits trace span + decision record when branching |
| **Plug & Play modules** | Product-specific agents register via API key + XAI conformance |

---

## 2. Agent registry

### 2.1 Core platform agents

| Agent ID | Role | Phases | Skills (see `_Skills.md`) | Tools |
|----------|------|--------|----------------------------|-------|
| `supervisor` | Route intake, enforce consent, escalate human | P1–P8 | `orchestration`, `consent-gate` | `consent-api`, `policy-store` |
| `product-weather-event` | Concert/outdoor onboarding & pricing sketch | P1–P3, P7 | `weather-product`, `zero-party-forms` | `qr-ingest`, `weather-oracle` |
| `product-commute-delay` | Route windows, delay product | P1–P3, P7 | `transit-product`, `zero-party-forms` | `gtfs-oracle` |
| `product-digital-inheritance` | Vault inventory, beneficiaries | P1–P3, P7 | `inheritance-product`, `pii-redaction` | `rag-legal`, `identity-bridge` |
| `product-tourism-metaverse` | Virtual itinerary, avatar value | P1–P3, P7 | `metaverse-product`, `zero-party-forms` | `platform-status`, `rag-scam` |
| `product-meteor-neo` | Tail risk, shelter plan | P1–P3, P7 | `neo-product`, `risk-communication` | `ephemerides-api` |
| `prevention-generic` | Enrich, nudge, replan | P4–P5 | `prevention`, `enrichment`, `nudge` | `web-search`, `rag`, `apis` |
| `settlement-parametric` | Oracle watch, payout, notify | P6 | `parametric`, `settlement` | `oracle-hub`, `payments` |
| `renewal-metrics` | KPIs, repricing hints | P7 | `renewal`, `analytics` | `data-core`, `suptech-export` |
| `xai-auditor` | Tests, cert, public report | P8 | `xai-cert`, `stress-test` | `synthetic-data`, `qr-utm` |
| `augment-uw` | Feature lineage for underwriting | P4–P7 | `underwriting-augment` | `data-core` |
| `augment-fraud` | Cross-check zero-party vs oracle | P4–P6 | `fraud-signal` | `trace-store` |
| `augment-sales` | Engagement, proactive offer | P1, P4–P5 | `sales-engage` | `crm-webhook` |

### 2.2 Agentic workflow dimensions (map & observe)

| Dimension | Supervisor behavior | Observability signal |
|-----------|---------------------|----------------------|
| **Task automation** | Cron/stream handlers for oracle ingestion, renewal batch | `automation.success_rate`, `latency_p95` |
| **Coordination** | Handoff messages between product → prevention → settlement | `handoff.queue_depth`, `handoff.id` |
| **Decision-making** | `prevent_vs_pay`, `price_band`, `fraud_hold` | `decision.reason_codes[]`, `input_snapshot_hash` |
| **Adaptability** | Replan when oracle stale or user updates zero-party | `plan.version`, `plan.diff` |

---

## 3. Orchestration graphs

### 3.1 Happy path (all products)

```mermaid
sequenceDiagram
  participant U as User/Partner
  participant S as supervisor
  participant P as product-* 
  participant V as prevention-generic
  participant T as settlement-parametric
  participant X as xai-auditor
  U->>S: QR / onboarding
  S->>P: eligible + consent OK
  P->>V: zero-party bundle
  V->>V: enrich (RAG/API/search)
  V->>U: insight + nudge
  V->>T: watch triggers
  T->>U: payout on fire
  X-->>S: trace aggregate (async)
```

### 3.2 XAI certification path (partner module)

1. Partner submits `AgentModule` + API key.
2. `xai-auditor` loads synthetic suite from `_Parameters.md` stress vectors.
3. On pass: generate cert, QR, UTM; bind to product IPID.
4. On fail: report with failing step/agent/tool span.

---

## 4. Message contracts (internal)

```typescript
// Illustrative — implement in app
interface AgentHandoff {
  traceId: string;
  policyId: string;
  phase: "P1" | "P2" | "P3" | "P4" | "P5" | "P6" | "P7" | "P8";
  consentScopes: string[];
  zeroPartySnapshotHash: string;
  payload: Record<string, unknown>;
}
```

---

## 5. Human-in-the-loop

| Trigger | Agent action |
|---------|--------------|
| Fraud hold score > threshold | `supervisor` pauses payout; notify investigator |
| Inheritance legal conflict flag | Redacted case to human + stop automated release |
| Meteor alert level jump | Adaptability replan + optional human comms review |
| XAI test regression on deploy | Block promotion; require `xai-auditor` sign-off |

---

## 6. Demo binding: concert weather

| Step | Agent |
|------|-------|
| Ticket QR purchase | `product-weather-event` |
| Day-before nudges | `prevention-generic` + `weather-oracle` |
| Trigger → free drink | `settlement-parametric` |
| IPID footer cert | `xai-auditor` (pre-bind at product publish) |

---

## 7. Implementation checklist

- [x] Agent runtime (supervisor loop + tool MCP/API adapters) — stubs in `src/orchestrator/`
- [x] Trace propagation (`traceId` on all handoffs)
- [ ] Decision record store
- [ ] Per-product agent config from `_Parameters.md`
- [ ] XAI gate in CI/CD