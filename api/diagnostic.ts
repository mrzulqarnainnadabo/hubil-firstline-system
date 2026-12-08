import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  DiagnosticSchema,
  createNotionClientPage,
  generateBrief,
  type DiagnosticRecord,
} from "./lib/diagnostic.js";
import { notifyFounderIfHigh } from "./lib/notify.js";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const bodySize = Buffer.byteLength(JSON.stringify(req.body ?? {}), "utf8");
  if (bodySize > 32 * 1024) return res.status(413).json({ ok: false, error: "Diagnostic payload is too large" });

  const parsed = DiagnosticSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: "Invalid diagnostic payload",
      details: parsed.error.flatten(),
    });
  }

  const record: DiagnosticRecord = {
    ...parsed.data,
    orgName: parsed.data.orgName ?? "",
    heardAbout: parsed.data.heardAbout ?? "",
    submittedAt: parsed.data.submittedAt ?? new Date().toISOString(),
    receivedAt: new Date().toISOString(),
  };

  if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
    return res.status(503).json({ ok: false, error: "Diagnostic intake is temporarily unavailable" });
  }

  const brief = generateBrief(record);

  console.log(
    JSON.stringify({
      event: "firstline.diagnostic.received",
      orgType: record.orgType,
      dominantGap: record.dominantGap,
      horizon: record.horizon,
      role: record.role,
      track: brief.track,
      priority: brief.priority,
      source: record.source,
      submittedAt: record.submittedAt,
    }),
  );

  let notionPage: { pageId: string; url: string } | null = null;

  try {
    notionPage = await createNotionClientPage(record);
    if (!notionPage) {
      return res.status(503).json({ ok: false, error: "Diagnostic intake is not configured" });
    }
    console.log(JSON.stringify({
      event: "firstline.diagnostic.notion_created",
      pageId: notionPage.pageId,
      track: brief.track,
      status: "Briefed",
    }));
  } catch (err) {
    console.error(JSON.stringify({
      event: "firstline.diagnostic.notion_error",
      message: err instanceof Error ? err.message : "Unknown Notion error",
    }));
    return res.status(502).json({ ok: false, error: "Diagnostic could not be saved. Please try again later." });
  }
