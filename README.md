# FirstLine — Hubil Group Business & Personal Visibility System

> A mobile-first diagnostic for growing businesses and individual professionals.

**FirstLine Business Presence Diagnostic** is a polished front-line assessment experience designed to help Hubil Group qualify businesses before proposing a customer-facing presence system. Rather than operating as a generic lead form, it collects the audience type, dominant friction, scale, time horizon, decision role, explicitly stated buying readiness, intended outcome and contact details. Customer access channels are confirmed during discovery, not assumed from this form.

[![CI](https://github.com/mrzulqarnainnadabo/hubil-firstline-system/actions/workflows/ci.yml/badge.svg)](https://github.com/mrzulqarnainnadabo/hubil-firstline-system/actions/workflows/ci.yml)

## Purpose

The system is built for business owners who want to look established, stay reachable, and create a more intentional customer journey. It supports growing businesses and individual professionals, creators, influencers, consultants, speakers and public personalities who need a clearer digital presence and a credible destination for links shared through social profiles, applications, proposals and introductions.

| Capability | What it provides |
| --- | --- |
| **Diagnostic-first entry** | An eight-step assessment that separates audience type, business friction, timing, decision role and stated buying readiness before contact becomes the primary route. |
| **Premium mobile experience** | Responsive, fast-loading editorial interface built around the screens customers use most. |
| **Structured prospect record** | Typed schema mapped to the live **Hubil Clients** Notion database. |
| **Submission endpoint** | `POST /api/diagnostic` validates and creates a Notion prospect record; it returns an error rather than a false success if the workspace write fails. |
| **Operational contact routes** | Secondary WhatsApp, phone, and email support in a clear FirstLine operational panel. |
| **Easy client adaptation** | Central configuration files for brand details, imagery, messaging, and contact routes. |

## Primary contact

For Hubil Group and FirstLine enquiries, use **+234 803 698 4766** on WhatsApp: [https://wa.me/2348036984766](https://wa.me/2348036984766).

## Project structure

```text
client/
  src/
    components/DiagnosticFlow.tsx  # Eight-step diagnostic + API submit
    config/site.ts                 # Hubil/FirstLine identity and contact details
    config/diagnostic.ts           # Data model + live Notion property map
    pages/Home.tsx                 # Landing experience
api/
  diagnostic.ts                    # Vercel serverless POST /api/diagnostic
  health.ts                        # Vercel serverless GET /api/health
  lib/diagnostic.ts                # Shared schema + Notion helper
server/
  index.ts                         # Express (local / non-Vercel hosts)
vercel.json                        # Static + serverless routing
```

## Customizing for a client

| File | Change here |
| --- | --- |
| `client/src/config/site.ts` | Company name, positioning, contact routes, email, images, leadership. |
| `client/src/config/diagnostic.ts` | Diagnostic choices and Notion property map. |

## Local development

```bash
pnpm install
cp .env.example .env   # add Notion secrets if testing the integration
pnpm dev
```

Production checks:

```bash
pnpm check
pnpm build
pnpm start
```

### API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check; reports whether Notion is configured |
| `POST` | `/api/diagnostic` | Submit a completed diagnostic; success is returned only after the Hubil Clients page is saved |

## Deploy on Vercel (recommended)

The project is ready for Vercel:

1. In the [Vercel dashboard](https://vercel.com) create a new project and import **mrzulqarnainnadabo/hubil-firstline-system** (or reconnect the Git link if a project already exists).
2. Framework preset can stay **Other**. `vercel.json` already sets build/install/output.
3. Add environment variables:

```env
NOTION_API_KEY=secret_...
NOTION_DATABASE_ID=86a2b54bbdf247b2831923cb6590aa82
```

4. Deploy. Every push to `main` will auto-deploy.
5. Verify `https://your-app.vercel.app/api/health` returns `"notionConfigured": true` after the secrets are set.

Serverless handlers live in `/api`. The Express server in `server/` remains available for local production-style runs or non-Vercel hosts.

## Notion → Hubil Clients

The live database is **Hubil Clients**:
https://www.notion.so/86a2b54bbdf247b2831923cb6590aa82

| Diagnostic field | Notion property |
| --- | --- |
| Business name | **Name** (title) |
| Contact name | **Contact Person** |
| Best contact, if it is a phone number | **Phone** + **WhatsApp** |
| Best contact, if it is an email address | **Email** only |
| Business type | **Business Type** (normalized) |
| Customer access | Not collected by the current diagnostic; confirm during discovery |
| Frustration | **Biggest Frustration** |
| Stated buying readiness | **Readiness** (asked explicitly; never inferred from timing) |
| — | **Diagnostic Source** = FirstLine Diagnostic |
| — | **Status** = Briefed (requires human review before outreach) |

### Enable on your host

1. Create an internal integration at [notion.so/my-integrations](https://www.notion.so/my-integrations).
2. Open **Hubil Clients** → ⋯ → Add connections → select your integration.
3. Set on the deployment environment (Vercel → Settings → Environment Variables):

```env
NOTION_API_KEY=secret_...
NOTION_DATABASE_ID=86a2b54bbdf247b2831923cb6590aa82
```

Without these variables the API returns a save error and the form does not show success. Configure and verify the Notion integration before accepting live submissions.

## Brand stewardship

FirstLine is a **Hubil Group System**. The experience should remain calm, selective, and operationally credible: it is designed to assess readiness, not chase attention.

---

Powered by Hubil Group Systems · MIT License
