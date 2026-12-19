# PAS_os (ICaSS) — Phase 7 professional augmentation

API-first slice: **UW / fraud / sales** augmentation exports from `data-core`, wired to agents `augment-uw`, `augment-fraud`, and `augment-sales` per project `docs/_Agents.md` and `_Tools.md`.

## Layout

```text
pas-os/src/data-core/     zero-party + enrichment store, augmentation export
pas-os/src/agents/        augment-* agent entrypoints
```

## Dashboard feed

- **HTTP:** `GET /v1/augment/export/:policyId?channel=uw|fraud|sales|all`
- **Library:** `exportAugmentation(policyId, channel)` from `data-core`

## Scripts

```bash
cd pas-os && npm install && npm test
npm run sample-feed   # writes fixtures/dashboard-augment-feed.sample.json
```

Canonical product specs live in the PAS_os Agent Store `docs/` (_Agents, _Skills, _Tools).