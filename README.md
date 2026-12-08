# Hubil FirstLine — Digital Product Operating System Foundation

Hubil FirstLine is the first operational layer of Hubil Group's repeatable digital-product delivery system. It preserves the existing Vite/React application, Vercel serverless functions, Notion operational database, GitHub source control and Vercel hosting.

> This repository currently contains the public diagnostic, initial lead intelligence, private operator views and safe follow-up preparation. The six lifecycle workspaces are the operating model for future phases; they are not all implemented yet.

## Current capabilities

- Public, mobile-first business diagnostic.
- Rules-based brief, priority, recommended track and next-action preparation.
- Server-side Notion lead creation in Hubil Clients.
- Private operator Command Centre, client search, state actions and quality inspection.
- Outreach planning that prepares drafts only.
- Weekday Vercel Cron follow-up triage.
- Human approval remains mandatory for all client-facing communication.

## Technology and data ownership

- Frontend: Vite + React + TypeScript.
- API: Vercel serverless functions; Express server retained for local/non-Vercel hosting.
- Operational source of truth: Notion (Hubil Clients).
- Hosting: Vercel.
- Source control and CI: GitHub Actions.

No Supabase, Firebase or replacement database is introduced. Notion remains the operational source of truth.

## Repository structure

```text
api/
  cron/                 # Scheduled triage
  ops/                  # Private operator endpoints
  lib/                  # Authorization, Notion access, diagnostic and safety contracts
client/src/
  components/           # Public diagnostic and shared UI
  config/                # Site and diagnostic configuration
  pages/                 # Public and operator pages
docs/
  architecture/
  operating-methodology/
  quality-standards/
  handover/
server/                  # Local Express runtime
shared/                  # Cross-runtime constants
tests/                   # Foundation security, validation and pagination tests
```

## Local setup

Requirements: Node.js 22 and pnpm 10.4.1.

```bash
corepack enable
corepack prepare pnpm@10.4.1 --activate
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

The public application runs on the Vite development server. API integration tests requiring real Notion access should be run only against a designated test database.

## Configuration

Set these variables server-side in Vercel or in a local server environment. Never prefix secrets with `VITE_`.

| Variable | Purpose |
| --- | --- |
| `NOTION_API_KEY` | Notion integration token |
| `NOTION_DATABASE_ID` | Hubil Clients database ID |
| `FIRSTLINE_OPS_SECRET` | Private operator API key; minimum 32 characters |
| `CRON_SECRET` | Separate scheduled-job credential; minimum 32 characters |
| `FIRSTLINE_AUTOPILOT_WEBHOOK_URL` | Optional internal due-work notification webhook |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`, `FOUNDER_WHATSAPP_TO` | Optional founder-only alert channel |
| `RESEND_API_KEY`, `FOUNDER_EMAIL_TO`, `NOTIFY_EMAIL_FROM` | Optional founder-only email alerts |
| `PORT`, `NODE_ENV` | Local Express runtime |

The operator and cron secrets are separate and fail closed if missing or shorter than 32 characters. The operator key is entered manually in the private workspace and kept in tab-scoped session storage. This is a shared operator credential, not individual accounts or role-based access.

## API surface

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Reports service and configuration presence only |
| POST | `/api/diagnostic` | Public | Validates and processes an inbound diagnostic |
| GET | `/api/ops/summary` | Operator | Pipeline totals and attention queue |
| GET | `/api/ops/clients` | Operator | Search client records |
| POST | `/api/ops/action` | Operator | Change allowed automation state |
| GET | `/api/ops/quality` | Operator | Data-quality and possible-duplicate review |
| GET | `/api/ops/outreach-plan` | Operator | Prepare outreach drafts; sends nothing |
| GET | `/api/cron/firstline-autopilot` | Cron | Scheduled follow-up triage |

Operator endpoints require `Authorization: Bearer <FIRSTLINE_OPS_SECRET>`. Cron requires `Authorization: Bearer <CRON_SECRET>`. Missing credentials return a configuration error; invalid credentials return 401.

## Automation safety

- No prospect outreach is sent by the outreach planner.
- Phone numbers are not interpreted as WhatsApp consent.
- Legacy values in a WhatsApp property do not establish consent; WhatsApp outreach remains disabled until an explicit consent model exists.
- Parked, Active and Ready for human records are excluded from autopilot triage so scheduled runs cannot overwrite an operator's pending decision.
- Delivered and Support records are excluded from proactive outreach planning.
- Follow-up cooldowns remain in place.
- Notion scans paginate and report when their configured ceiling is reached.

## Quality commands

```bash
pnpm check
pnpm test
pnpm build
```

TypeScript checks include the API functions. Unit tests cover authorization, public diagnostic validation, outreach channel safety and Notion pagination. Live Notion and Vercel Cron smoke tests require configured credentials and must be performed in a controlled environment.

## Deployment

1. Connect the repository to the intended Vercel project.
2. Set the required variables separately for Preview and Production.
3. Verify the Hubil Clients integration is connected to the Notion database and that the property names/types match the application contract.
4. Configure the Vercel Cron schedule in `vercel.json`.
5. Deploy only after GitHub Actions passes.
6. Verify `/api/health`, operator authorization, diagnostic intake and cron authentication without exposing secret values.

Do not deploy a branch or enable scheduled writes against production Notion until the integration schema and credentials have been verified.

## Operating methodology

See:
- [System architecture](docs/architecture/system-architecture.md)
- [Notion data contract](docs/architecture/notion-data-contract.md)
- [Operating playbook](docs/operating-methodology/firstline-operating-playbook.md)
- [Quality and acceptance](docs/quality-standards/quality-and-acceptance.md)
- [Foundation activation checklist](docs/handover/foundation-activation-checklist.md)

## Six-stage target operating model

1. Client acquisition
2. Discovery and strategy
3. Design and experience
4. Engineering and delivery
5. Launch and handover
6. Maintenance and growth

The methodology is documented now; dedicated workspaces for all six stages are deliberately out of scope for this foundation milestone.

---

Powered by Hubil Group Systems · MIT License
