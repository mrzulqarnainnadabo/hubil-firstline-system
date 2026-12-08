import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Client } from "@notionhq/client";
import { authorizeOperator } from "../../server/firstline-api/auth.js";
import { queryAllDatabasePages, readNotionText, readNotionDate } from "../../server/firstline-api/notion.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Method not allowed" });
  const authorization = authorizeOperator(req);
  if (authorization === "missing") return res.status(503).json({ ok: false, error: "Operations access is not configured" });
  if (authorization !== "authorized") return res.status(401).json({ ok: false, error: "Unauthorized" });
  if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
    return res.status(503).json({ ok: false, error: "Notion is not configured" });
  }

  const q = String(req.query.q ?? "").trim().toLowerCase();
  const status = String(req.query.status ?? "").trim();
  const priority = String(req.query.priority ?? "").trim();
  const automationState = String(req.query.automationState ?? "").trim();
  const limit = Math.min(Math.max(Number(req.query.limit ?? 50) || 50, 1), 100);

  const notion = new Client({ auth: process.env.NOTION_API_KEY });
  const { pages, truncated } = await queryAllDatabasePages(notion, process.env.NOTION_DATABASE_ID, { maxResults: 2000 });

  const clients = pages.map((page: any) => {
    const props = page.properties as Record<string, any>;
    const name = readNotionText(props, "Name");
    return {
      id: page.id,
      url: page.url,
      name,
      contactPerson: readNotionText(props, "Contact Person"),
      status: readNotionText(props, "Status"),
      priority: readNotionText(props, "Priority"),
      automationState: readNotionText(props, "Automation State"),
      nextAction: readNotionText(props, "Next Action"),
      followUpDue: readNotionDate(props, "Follow-up Due"),
      track: readNotionText(props, "Recommended Track"),
      orgType: readNotionText(props, "Org Type"),
      dominantGap: readNotionText(props, "Dominant Gap"),
      phone: readNotionText(props, "Phone"),
      email: readNotionText(props, "Email"),
      whatsapp: readNotionText(props, "WhatsApp"),
      updatedAt: page.last_edited_time,
    };
  });

  const filtered = clients
    .filter((client) => !status || client.status === status)
    .filter((client) => !priority || client.priority === priority)
    .filter((client) => !automationState || client.automationState === automationState)
    .filter((client) => {
      if (!q) return true;
      return [client.name, client.contactPerson, client.email, client.phone, client.whatsapp, client.status, client.track, client.orgType, client.dominantGap]
        .join(" ")
        .toLowerCase()
        .includes(q);
    })
    .sort((a, b) => {
      if (q) {
        const aq = a.name.toLowerCase().startsWith(q) ? 0 : 1;
        const bq = b.name.toLowerCase().startsWith(q) ? 0 : 1;
        if (aq !== bq) return aq - bq;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    })
    .slice(0, limit);

  return res.status(200).json({ ok: true, query: q, total: filtered.length, clients: filtered, scanned: pages.length, truncated, generatedAt: new Date().toISOString() });
}
