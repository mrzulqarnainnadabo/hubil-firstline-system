# Hubil Group — Corporate & Commercial Platform

Hubil Group is the corporate identity of **Hubil Global Services Ltd**. This repository contains the public corporate front door, commercial service pathways and existing FirstLine operating foundation.

**Entity distinction**
- **Hubil Global Services Ltd** is the legal company.
- **Hubil Group** is the corporate identity across its business interests.
- **Hubil FirstLine** is a digital operations initiative within the wider Group; it is not the parent company or a separate legal contracting entity unless corporate records establish otherwise.

## Public experience

- `/` — Hubil Group corporate homepage and business portfolio.
- `/trade` — trade services front door and enquiry journey.
- `/firstline` — existing FirstLine business diagnostic.
- `/ops` — private operator command centre.
- `/ops/outreach` — human-reviewed outreach planning.
- `/ops/trade` — private import/export transaction desk.

The corporate homepage separates client, partner and supplier engagement routes. Partnership and supplier links open a pre-addressed email draft; they do not submit data to Hubil. The trade enquiry form remains deliberately disabled by default. It only accepts submissions when both `TRADE_ENQUIRIES_ENABLED=true` (server) and `VITE_TRADE_ENQUIRIES_ENABLED=true` (public UI) are set after privacy, legal controller details, retention rules and live handling arrangements are approved. The API independently fails closed if the server flag is absent or false.

## Corporate content and publication rules

- Do not invent company history, business units, licences, clients, transactions, revenue, geographic reach or achievements.
- Publish additional business lines only after confirming their operating scope, contracting entity, responsible management and evidence.
- Keep completed corporate records, licences, client contracts, shipment files, personal data and confidential agreements in private access-controlled storage. This public repository may contain templates and non-confidential implementation documentation only.
- Distinguish direct Hubil services from services delivered by separately identified and appropriately authorised partners.
- Do not publish customs representation claims until the exact legal entity, current authorisation, scope and port/station are independently verified.
- Social profile links and handles must not be added until the exact official usernames are confirmed.

## Existing operating foundation

The FirstLine foundation preserves:
- Public diagnostic and structured lead intake.
- Notion as the existing operational source of truth.
- Private operator summary, client search, state actions and quality inspection.
- Draft-only outreach planning.
- Scheduled triage with fail-closed operator and cron authentication.
- Human approval for all client-facing communication.

The private trade transaction desk is available at `/ops/trade`. Its operator credential is stored in browser session storage for the active session; sign out to clear it, and do not use shared or public devices.

## Trade enquiry controls

The trade enquiry form is deliberately disabled by default. Both `TRADE_ENQUIRIES_ENABLED` and `VITE_TRADE_ENQUIRIES_ENABLED` must be explicitly enabled only after the privacy notice, legal controller details, retention rules, monitoring and live handling arrangements are approved. The server API independently fails closed. The Notion trade data source exists, but the server-side Notion integration has not passed an end-to-end read/write smoke test. Do not activate public intake based on the UI alone.

The application does not calculate duties, classify goods, issue permits or make customs declarations. No customs representation for compensation should be undertaken unless current authorisation, legal entity, scope and port/station are verified.

## Business development

See:
- [Hubil Group business-development operating model](docs/group-redesign/business-development-system.md)
- [Corporate evidence and content readiness register](docs/group-redesign/content-evidence-register.md)
- [Import, export and customs agency operating model](docs/trade-agency/operating-model.md)
- [Corporate evidence register template](docs/trade-agency/evidence-register-template.md)

The business-development model is a proposed workflow, not a claim that a CRM, partner network, supplier registry or public intake system is already live.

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

- Keep changes on feature branches and review the resulting pull request and CI checks.
- Merge only changes explicitly authorised by the project owner.
- Treat Production deployment as a separate release decision; do not deploy until the canonical Vercel project, environment variables, current limits and release target are confirmed.
- Keep public enquiry intake disabled until privacy, legal controller details, retention rules and live handling arrangements are approved.
- Verify licence status, entity name, expiry and port/station scope before making public claims or undertaking regulated work.
- Do not send outreach automatically.
- Do not store customer shipment documents or sensitive identity/financial data in the public repository.

Powered by Hubil Group Systems.
