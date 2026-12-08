# Foundation handover and activation checklist

## Required environment

| Variable | Purpose | Required |
| --- | --- | --- |
| `NOTION_API_KEY` | Server-side Notion integration token | Yes for operational data |
| `NOTION_DATABASE_ID` | Hubil Clients database ID | Yes for operational data |
| `FIRSTLINE_OPS_SECRET` | Private operator API bearer secret; minimum 32 characters | Yes for /ops |
| `CRON_SECRET` | Separate Vercel scheduled-job bearer secret; minimum 32 characters | Yes for cron |
| `FIRSTLINE_AUTOPILOT_WEBHOOK_URL` | Optional internal notification webhook | No |
| `VITE_ANALYTICS_ENDPOINT`, `VITE_ANALYTICS_WEBSITE_ID` | Optional browser-visible analytics configuration | No |
| `BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY` | Optional development storage proxy | No |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`, `FOUNDER_WHATSAPP_TO` | Optional founder-only high-priority alert channel | No |
| `RESEND_API_KEY`, `FOUNDER_EMAIL_TO`, `NOTIFY_EMAIL_FROM` | Optional founder-only email alert channel | No |
| `PORT`, `NODE_ENV` | Local Express runtime | No |

Never copy real values into this file, source control, screenshots or issue comments. Set variables separately for Preview and Production in Vercel. Rotate credentials after access changes.

## Activation sequence

1. Confirm the Hubil Clients database is the approved source of truth and share it with the integration.
2. Verify the required Notion property names and types against `api/lib/diagnostic.ts` and the automation contracts. Check select options before enabling writes.
3. Configure Notion credentials, operator secret and cron secret in the correct Vercel environments.
4. Configure Vercel Cron for weekdays at 07:00 UTC and verify the scheduled request is authenticated.
5. Open `/api/health`; it must report configuration presence without exposing secret values.
6. Test public diagnostic submission using a controlled test record, then verify the resulting Notion properties.
7. Test `/ops` with an invalid key (401) and with the valid operator key. Confirm no private data is returned before authorization.
8. Verify client search, state actions, quality inspection and outreach draft generation. Confirm outreach performs zero sends.
9. Verify cron with missing/wrong secret (503/401) and a valid scheduled invocation in a controlled test context.
10. Confirm deployment URL, commit SHA, test results, data contract and rollback owner in the release record.

## Known boundary

The operator secret is a shared single-operator credential. It is not individual accounts, role-based permissions, or an auditable per-person identity system. Do not grant broad team access until a stronger identity and role model is implemented and accepted.
