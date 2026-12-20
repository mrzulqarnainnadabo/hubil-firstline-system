import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Client } from "@notionhq/client";
import { authorizeOperator } from "../../server/firstline-api/auth.js";
import { queryAllDatabasePages, readNotionText } from "../../server/firstline-api/notion.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Method not allowed" });
  const authorization = authorizeOperator(req);
  if (authorization === "missing") return res.status(503).json({ ok: false, error: "Operations access is not configured" });
  if (authorization !== "authorized") return res.status(401).json({ ok: false, error: "Unauthorized" });
  if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
    return res.status(503).json({ ok: false, error: "Notion is not configured" });
  }

  const notion = new Client({ auth: process.env.NOTION_API_KEY });
  const { pages, truncated } = await queryAllDatabasePages(notion, process.env.NOTION_DATABASE_ID, { maxResults: 2000 });
  const rows = pages.map((p: any) => {
    const props = p.properties as Record<string, any>;
    return {
      id: p.id,
      url: p.url,
      name: readNotionText(props, "Name"),
      status: readNotionText(props, "Status"),
      priority: readNotionText(props, "Priority"),
      automationState: readNotionText(props, "Automation State"),
      nextAction: readNotionText(props, "Next Action"),
      track: readNotionText(props, "Recommended Track"),
    };
  });

  const count = (fn: (r: any) => boolean) => rows.filter(fn).length;
  return res.status(200).json({
    ok: true,
    totals: {
      all: rows.length,
      new: count((r) => r.status === "Lead" || r.status === "Briefed"),
      discovery: count((r) => r.status === "Discovery"),
      proposals: count((r) => r.status === "Proposal"),
      active: count((r) => r.status === "Active"),
      highPriority: count((r) => r.priority === "High"),
      needsAttention: count((r) => ["Needs review", "Follow-up due", "Ready for human"].includes(r.automationState)),
      waiting: count((r) => r.automationState === "Waiting for reply"),
    },
    attention: rows
      .filter((r) => ["Needs review", "Follow-up due", "Ready for human"].includes(r.automationState))
      .sort((a, b) => (a.priority === "High" ? -1 : 0) - (b.priority === "High" ? -1 : 0))
      .slice(0, 20),
    scanned: rows.length,
    truncated,
    generatedAt: new Date().toISOString(),
  });
}
