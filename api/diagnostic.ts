import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  DiagnosticSchema,
  createNotionClientPage,
  generateBrief,
  type DiagnosticRecord,
} from "../server/firstline-api/diagnostic.js";
import { notifyFounderIfHigh } from "../server/firstline-api/notify.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  // Public intake remains closed unless management explicitly enables it
  // after privacy, consent, retention, monitoring and abuse controls are approved.
  if (process.env.FIRSTLINE_DIAGNOSTIC_ENABLED !== "true") {
    return res.status(503).json({
      ok: false,
      error: "Diagnostic intake is temporarily closed. Please contact Hubil directly.",
    });
  }

  const bodySize = Buffer.byteLength(JSON.stringify(req.body ?? {}), "utf8");
  if (bodySize > 32 * 1024) {
    return res.status(413).json({ ok: false, error: "Diagnostic payload is too large" });
  }

  const parsed = DiagnosticSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: "Invalid diagnostic payload",
      details: parsed.error.flatten(),
    });
  }

  if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
    return res.status(503).json({ ok: false, error: "Diagnostic intake is temporarily unavailable" });
  }

  const record: DiagnosticRecord = {
    ...parsed.data,
    orgName: parsed.data.orgName ?? "",
    heardAbout: parsed.data.heardAbout ?? "",
    submittedAt: parsed.data.submittedAt ?? new Date().toISOString(),
    receivedAt: new Date().toISOString(),
  };
  const brief = generateBrief(record);

  console.log(JSON.stringify({
    event: "firstline.diagnostic.received",
    orgType: record.orgType,
    dominantGap: record.dominantGap,
    horizon: record.horizon,
    role: record.role,
    track: brief.track,
    priority: brief.priority,
    source: record.source,
    submittedAt: record.submittedAt,
  }));

  let notionPage: { pageId: string; url: string };
  try {
    const created = await createNotionClientPage(record);
    if (!created) {
      return res.status(503).json({ ok: false, error: "Diagnostic intake is not configured" });
    }
    notionPage = created;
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

  try {
    await notifyFounderIfHigh({
      priority: brief.priority,
      track: brief.track,
      orgType: record.orgType,
      fullName: record.fullName,
      contact: record.contact,
      orgName: record.orgName,
      dominantGap: record.dominantGap,
      notionUrl: notionPage.url,
    });
  } catch (err) {
    console.error(JSON.stringify({
      event: "firstline.notify.error",
      message: err instanceof Error ? err.message : "Unknown notification error",
    }));
  }

  return res.status(201).json({
    ok: true,
    message: "Diagnostic received. A Hubil specialist will review the brief and continue with you if there is a fit.",
    reference: record.submittedAt,
    track: brief.track,
    priority: brief.priority,
    notion: { created: true, pageId: notionPage.pageId },
  });
}
