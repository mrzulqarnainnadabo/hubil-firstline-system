import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Client } from "@notionhq/client";
import { authorizeCron } from "../../server/firstline-api/auth.js";
import { shouldSkipAutopilotState } from "../../server/firstline-api/autopilot-safety.js";
import { queryAllDatabasePages, readNotionDate, readNotionText } from "../../server/firstline-api/notion.js";

const DATABASE_ID = process.env.NOTION_DATABASE_ID;

function daysSince(value: string): number {
  const then = new Date(`${value}T00:00:00Z`).getTime();
  return Math.floor((Date.now() - then) / 86_400_000);
}

function richText(content: string) {
  return { rich_text: [{ text: { content: content.slice(0, 1900) } }] };
}

function select(name: string) {
  return { select: { name } };
}

function date(start: string) {
  return { date: { start } };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const authorization = authorizeCron(req);
  if (authorization === "missing") {
    return res.status(503).json({ ok: false, error: "Cron authentication is not configured" });
  }
  if (authorization !== "authorized") {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }
  if (!process.env.NOTION_API_KEY || !DATABASE_ID) {
    return res.status(503).json({ ok: false, error: "Notion automation is not configured" });
  }

  try {
    const notion = new Client({ auth: process.env.NOTION_API_KEY });
    const today = new Date().toISOString().slice(0, 10);
    const { pages, truncated } = await queryAllDatabasePages(notion, DATABASE_ID, {
      maxResults: 2000,
      filter: {
        or: [
          { property: "Status", select: { equals: "Briefed" } },
          { property: "Status", select: { equals: "Discovery" } },
          { property: "Status", select: { equals: "Proposal" } },
        ],
      },
    });

    let reviewed = 0;
    let due = 0;
    let reminders = 0;
    const actions: Array<Record<string, string>> = [];

    for (const page of pages) {
      reviewed += 1;
      const properties = page.properties;
      const name = readNotionText(properties, "Name") || "Unnamed client";
      const status = readNotionText(properties, "Status");
      const state = readNotionText(properties, "Automation State");
      const priority = readNotionText(properties, "Priority");
      const nextAction = readNotionText(properties, "Next Action");
      const followUp = readNotionDate(properties, "Follow-up Due");
      const lastRun = readNotionDate(properties, "Last Automation Run");

      if (shouldSkipAutopilotState(state)) continue;

      const created = properties["Date Added"]?.created_time;
      const age = created ? daysSince(created) : 0;
      const overdue = followUp ? followUp <= today : false;
      const stale = !followUp && age >= (priority === "High" ? 1 : priority === "Medium" ? 3 : 7);
      if (!overdue && !stale) continue;

      due += 1;
      const next = nextAction || (status === "Briefed"
        ? "Review the diagnostic brief and approve the first human message."
        : "Review the opportunity and decide the next client-facing step.");

      await notion.pages.update({
        page_id: page.id,
        properties: {
          "Automation State": select("Follow-up due"),
          "Next Action": richText(next),
          "Follow-up Due": date(today),
          "Last Automation Run": date(today),
        } as any,
      });

      actions.push({ name, status, priority, action: next, pageId: page.id });

      if (lastRun !== today) {
        reminders += 1;
        const webhook = process.env.FIRSTLINE_AUTOPILOT_WEBHOOK_URL;
        if (webhook) {
          try {
            await fetch(webhook, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                type: "firstline.follow_up_due",
                client: name,
                status,
                priority,
                action: next,
                pageId: page.id,
              }),
            });
          } catch (error) {
            console.error("firstline.autopilot.webhook_error", error);
          }
        }
      }
    }

    console.log(JSON.stringify({
      event: "firstline.autopilot.completed",
      reviewed,
      due,
      reminders,
      truncated,
      at: new Date().toISOString(),
    }));
    return res.status(200).json({
      ok: true, reviewed, due, reminders, actions, truncated,
      ranAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("firstline.autopilot.error", error);
    return res.status(502).json({ ok: false, error: "Automation could not complete its Notion operation" });
  }
}
