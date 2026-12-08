# Hubil Clients Notion contract

Verified against the connected Notion database **Hubil Clients** and data source `collection://306257b0-4ab5-41c4-9a10-24a623ab4d09` on 8 December 2026. The application validates the required property names/types before creating a FirstLine diagnostic record. No live schema changes were made.

| Property | Notion API type | Used by |
| --- | --- | --- |
| Name | title | Diagnostic intake, operations |
| Contact Person | rich_text | Diagnostic intake, operations |
| Diagnostic Source | select | Diagnostic intake |
| Status | select | Diagnostic intake, triage |
| Source | select | Diagnostic intake |
| Package | select | Diagnostic intake |
| Raw Diagnostic Notes | rich_text | Diagnostic intake |
| Stated Outcome | rich_text | Diagnostic intake |
| Priority | select | Diagnostic intake, operations |
| Recommended Track | select | Diagnostic intake, operations |
| Automation State | select | Diagnostic intake, triage |
| Next Action | rich_text | Diagnostic intake, triage |
| Follow-up Due | date | Diagnostic intake, triage |
| Last Automation Run | date | Diagnostic intake, triage |
| Business Type | select | Diagnostic intake |
| Phone | phone_number | Diagnostic intake, operations |
| Email | email | Diagnostic intake, operations |
| Org Type | select | Diagnostic intake, operations |
| Dominant Gap | select | Diagnostic intake, operations |
| Horizon | select | Diagnostic intake |
| Role | select | Diagnostic intake |
| Readiness | select | Diagnostic intake |
| Heard About | rich_text | Diagnostic intake |
| Date Added | created_time | Scheduled triage |

The validator also checks the select options required for initial diagnostic writes and automation states. It does not rename, add, remove or rewrite any Notion properties.

## Contact and consent

The database has a legacy `WhatsApp` text property, but the public diagnostic's generic contact field does not prove permission to contact someone through WhatsApp. The current intake writes phone numbers to `Phone` and email addresses to `Email`; it does not copy them into `WhatsApp`. Outreach preparation ignores the legacy WhatsApp property until a distinct consent field and consent capture process are approved.
