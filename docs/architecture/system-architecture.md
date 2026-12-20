# FirstLine foundation architecture

## Current implementation boundary

FirstLine currently consists of a public Vite/React diagnostic experience, Vercel serverless API functions, Notion as the operational system of record, GitHub for source control, and Vercel for hosting. The Express server remains available for local/non-Vercel operation.

The six operating stages are a target operating model, not six fully implemented workspaces. The current code provides the public diagnostic, rules-based brief generation, initial Notion intake, an operations summary, client search, state actions, quality inspection, outreach preparation, and scheduled follow-up triage.

## Trust boundaries

- Public: `POST /api/diagnostic` and `GET /api/health`.
- Private operator API: `/api/ops/*`, protected by `FIRSTLINE_OPS_SECRET`.
- Scheduled automation: `/api/cron/firstline-autopilot`, protected separately by `CRON_SECRET`.
- Notion: accessed only from server-side API functions. Tokens must never be prefixed with `VITE_` or imported into browser code.
- Client-facing communication: generated as drafts. No API in this foundation sends prospect outreach.

Both secrets must be at least 32 characters and configured server-side. Missing credentials fail closed. The operator key is manually entered into the private workspace and held in tab-scoped session storage; it is not compiled into the client bundle. This is a single shared operator credential, not individual user identity or role-based access. Rotate it when staff access changes.

## Data ownership

Notion's Hubil Clients database remains the canonical record. FirstLine reads and writes only through the integration connected to that database. No database replacement or destructive migration is part of this milestone.

Database property names and select options are contracts. Before enabling writes in a new environment, verify the integration has access and that every property used by the diagnostic mapping and automation exists with the expected Notion type and options. Never rename or delete live properties as a deployment shortcut.

## Runtime layout

- `client/src`: public diagnostic and private operator interface.
- `api/`: Vercel functions.
- `api/lib/auth.ts`: independent operator and cron authorization.
- `api/lib/notion.ts`: shared paginated database reader and typed property access.
- `api/lib/diagnostic.ts`: public payload schema, diagnostic classification, brief and Notion intake.
- `server/`: local Express runtime.
- `shared/`: cross-runtime constants.
- `tests/`: API foundation tests.

## Operational constraints

- Keep all Notion access server-side.
- Paginate database scans and expose a truncation indicator when the configured safety ceiling is reached.
- Keep the Notion integration least-privileged to the required database.
- Keep the scheduled job idempotent at the record-state level and preserve Parked/Active records.
- Do not send email, SMS, WhatsApp or other prospect outreach automatically.
- A phone number alone is not WhatsApp consent.
- Do not expose client records through public health or diagnostic responses.
- Use same-origin API requests; wildcard CORS is not required.
