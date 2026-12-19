# PAS_os ICaSS — API surface (stubs)

REST stubs for [PRD §8.3](https://github.com/selafmai/Agentic_InsurTech/blob/main/pas-os/docs/openapi.yaml) areas:

- Zero-party declarations
- Consent grant/revoke
- Enrichment / insight cards
- Prevention nudges and action log
- Parametric triggers and payouts
- XAI module registration, test runs, public certs

## Run locally

```bash
cd pas-os
npm install
npm run dev
```

- Health: `GET http://localhost:3000/health`
- OpenAPI: `docs/openapi.yaml`

Responses include `_stub: true` until data-core, agents, and oracles are wired.

## Auth (planned)

Partner and module calls will use API keys (`Authorization: Bearer …`) per PRD F5 Plug & Play; not enforced in this stub pass.