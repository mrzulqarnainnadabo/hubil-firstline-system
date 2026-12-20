# FirstLine quality and acceptance standard

## Required automated gates

Run before proposing a merge:
```bash
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
``

The TypeScript project must include `api/**`, not only the browser and Express code. Tests must cover authorization missing/invalid/success paths, separation of operator and cron secrets, public request validation, Notion pagination and safety rules.

## Security acceptance

- Private `/api/ops/*` routes reject missing, short, malformed and incorrect operator credentials.
- Cron rejects missing or incorrect `CRON_SECRET`; it never inherits operator authorization.
- No secret is present in `client/src`, Vite-exposed variables or API response bodies.
- Notion API key and database access stay server-side.
- Notion page mutation verifies that the target page belongs to the configured Hubil Clients database.
- Public diagnostic accepts only validated data and does not return private Notion properties.
- No wildcard CORS is configured for private endpoints.
- Logs do not include secrets or unnecessary client contact data.

## Data and automation acceptance

- All database scans paginate and report when a safety ceiling truncates the result.
- Missing Notion configuration returns a controlled 503.
- Parked, Active, Delivered and Support records are excluded from proactive outreach planning.
- A phone number alone never selects WhatsApp as a permitted channel.
- Outreach planning creates drafts only; sends performed must remain zero.
- Cooldown and last-run safeguards are retained.
- Provider failures return sanitized errors and do not falsely report success.

## Manual release evidence

A production release is not accepted solely because GitHub Actions is green. Verify the Vercel deployment, production environment variable presence, Notion database access/property schema, cron execution and private operator sign-in. Use a designated test record and remove it only under an approved data-handling procedure.
