# Hubil Group — Trade & Commercial Services

Hubil Group's first commercial digital priority is import, export and customs agency services. This repository contains the public trade enquiry experience and the existing FirstLine operating foundation.

**Important entity distinction:** Hubil Group is the parent company. Hubil FirstLine is a digital front door and operating-system project within the Group; it is not a replacement legal entity.

## Public experience

- `/` — Hubil Group trade services front door.
- `/firstline` — existing FirstLine business diagnostic.
- `/ops` — private operator command centre.
- `/ops/outreach` — human-reviewed outreach planning.
- `/ops/trade` — private import/export transaction desk.

The trade enquiry form is deliberately disabled by default. It only accepts submissions when both `TRADE_ENQUIRIES_ENABLED=true` (server) and `VITE_TRADE_ENQUIRIES_ENABLED=true` (public UI) are set after the privacy notice, legal controller details, retention rules and live handling arrangements are approved. The API independently fails closed if the server flag is absent or false. The private data source must also be shared with the app integration and `NOTION_TRADE_DATA_SOURCE_ID` configured. It does not create an engagement, confirm authority or establish that a regulated service can be performed. Public claims about licences, port scope and direct capabilities must be approved against current corporate evidence before publication.

## Existing operating foundation

The FirstLine foundation preserves:
- Public diagnostic and structured lead intake.
- Notion as the existing operational source of truth.
- Private operator summary, client search, state actions and quality inspection.
- Draft-only outreach planning.
- Scheduled triage with fail-closed operator and cron authentication.
- Human approval for all client-facing communication.

The secure operating foundation is currently represented by the draft PR `#3`; the newer trade-agency work is built on that branch to preserve its security and operating controls.

## Trade agency operations

The private **Hubil Trade Transactions** Notion database is the operational register for trade enquiries and transaction stages. Share it with the same Notion internal integration used by `NOTION_API_KEY` and set `NOTION_TRADE_DATA_SOURCE_ID` (the private database's data-source identifier). The public form does not accept shipment documents. The operator desk uses the existing `FIRSTLINE_OPS_SECRET` and is available at `/ops/trade`.

Stage transitions are controlled; progression into engagement, processing, clearance, delivery, reconciliation and closure requires Hubil or partner authority to be marked verified. This is an application guardrail, not a substitute for legal review.

## Trade agency documentation

- [Import, export and customs agency operating model](docs/trade-agency/operating-model.md)
- [Corporate evidence register template](docs/trade-agency/evidence-register-template.md)

The evidence-register file is a blank template only. Completed corporate documents and confidential evidence must remain in private, access-controlled storage and must never be committed to this public repository.

## Regulatory and capability boundary

The application must distinguish direct licensed customs representation from trade coordination, document review and services delivered by licensed partners. No customs representation for compensation should be undertaken unless the relevant current authorisation, legal entity, scope and port/station are verified. The application does not calculate duties, classify goods, issue permits or make customs declarations.

Relevant official resources:
- Nigeria Customs Service: https://customs.gov.ng/
- B’Odogwu Nigeria Trade Portal: https://bodogwu.customs.gov.ng/manifest
- NCS Licences and Permits: https://licences.customs.gov.ng/signup.php
- NEPC export documentation: https://nepc.gov.ng/get-started/export-documents-procedures/
- Nigeria Trade Portal: https://tip.nsw.gov.ng/trading-with-nigeria/export-procedure

## Development

Requirements: Node.js 22 and pnpm 10.4.1.

```bash
corepack enable
corepack prepare pnpm@10.4.1 --activate
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
```

Do not run live Notion writes against production for testing. Use an explicitly approved test record or test database. Never expose server-side secrets in browser code, source control, logs or screenshots.

## Release discipline

- Work on feature branches and draft pull requests.
- Do not merge or deploy production without explicit approval.
- Verify licence status, entity name, expiry and port/station scope before public claims.
- Do not send outreach automatically.
- Do not store customer shipment documents or sensitive identity/financial data in the public repository.

Powered by Hubil Group Systems.
