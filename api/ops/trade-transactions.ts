import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Client } from "@notionhq/client";
import { z } from "zod";
import { authorizeOperator } from "../../server/firstline-api/auth.js";
import { createTradePage, queryTradePages, readTradeDate, readTradeProperty, retrieveTradePage, updateTradePage, validateTradeDataSource } from "../../server/firstline-api/trade-notion.js";
import { TRADE_STAGES, isTradeStageTransitionAllowed, isVerifiedTradeAuthority, requiresComplianceHold, requiresVerifiedTradeAuthority } from "../../server/firstline-api/trade-workflow.js";

const AUTHORITY = ["Not checked", "Verification pending", "Verified", "Partner verification pending", "Partner verified", "Not authorised", "On hold"] as const;
const DOCUMENTS = ["Not received", "Partially received", "Under review", "Complete", "Exception"] as const;
const PRIORITIES = ["Low", "Normal", "High"] as const;
const RISKS = ["Restricted / prohibited goods", "Permit required", "Classification uncertain", "Origin concern", "Value / invoice concern", "Document inconsistency", "Counterparty verification", "Payment concern", "Partner dependency"] as const;
const UpdateSchema = z.object({
  pageId: z.string().uuid(),
  stage: z.enum(TRADE_STAGES).optional(),
  authorityStatus: z.enum(AUTHORITY).optional(),
  documentsStatus: z.enum(DOCUMENTS).optional(),
  priority: z.enum(PRIORITIES).optional(),
  riskFlags: z.array(z.enum(RISKS)).max(RISKS.length).optional(),
  nextAction: z.string().trim().max(500).optional(),
  followUpDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  internalNote: z.string().trim().max(1000).optional(),
}).refine((value) => Object.keys(value).some((key) => key !== "pageId"), { message: "At least one update is required." });

function readSelect(properties: Record<string, any>, name: string) {
  return properties[name]?.select?.name ?? "";
}

function readMultiSelect(properties: Record<string, any>, name: string): string[] {
  return (properties[name]?.multi_select ?? []).map((item: any) => item.name);
}

function richText(value: string) {
  return { rich_text: value ? [{ text: { content: value.slice(-1900) } }] : [] };
}

function select(name: string) {
  return { select: { name } };
}

function date(start: string | null) {
  return { date: start ? { start } : null };
}

function toTransaction(page: any) {
  const props = page.properties ?? {};
  return {
    id: page.id,
    url: page.url,
    reference: typeof props.Reference?.unique_id?.number === "number" ? `HUB-TR-${props.Reference.unique_id.number}` : "",
    name: readTradeProperty(props, "Name"),
    clientName: readNotionText(props, "Client name"),
    company: readNotionText(props, "Company"),
    contact: readNotionText(props, "Contact"),
    email: readNotionText(props, "Email"),
    phone: readNotionText(props, "Phone"),
    direction: readSelect(props, "Direction"),
    service: readSelect(props, "Service"),
    goods: readNotionText(props, "Goods / commodity"),
    origin: readNotionText(props, "Country of origin"),
    destination: readNotionText(props, "Destination"),
    route: readNotionText(props, "Port / route"),
    shipmentSize: readNotionText(props, "Estimated shipment size"),
    timeline: readNotionText(props, "Timeline"),
    stage: readSelect(props, "Stage"),
    stageBeforeHold: readSelect(props, "Stage before hold"),
    priority: readSelect(props, "Priority"),
    documentsStatus: readSelect(props, "Documents status"),
    authorityStatus: readSelect(props, "Authority status"),
    riskFlags: readMultiSelect(props, "Risk flags"),
    nextAction: readNotionText(props, "Next action"),
    followUpDate: readTradeDate(props, "Follow-up date"),
    internalNotes: readNotionText(props, "Internal notes"),
    consent: Boolean(props["Client consent to contact"]?.checkbox),
    updatedAt: page.last_edited_time,
  };
}

function configured(res: VercelResponse) {
  const authorization = authorizeOperator({ headers: { authorization: (res as any).__authorization } } as any);
  return authorization;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "PATCH"].includes(req.method ?? "")) {
    res.setHeader("Allow", "GET, PATCH");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  const authorization = authorizeOperator(req);
  if (authorization === "missing") return res.status(503).json({ ok: false, error: "Operations access is not configured" });
  if (authorization !== "authorized") return res.status(401).json({ ok: false, error: "Unauthorized" });
  if (!process.env.NOTION_API_KEY || !process.env.NOTION_TRADE_DATA_SOURCE_ID) {
    return res.status(503).json({ ok: false, error: "Trade transaction storage is not configured" });
  }

  const notion = new Client({ auth: process.env.NOTION_API_KEY });
  const databaseId = process.env.NOTION_TRADE_DATABASE_ID;

  if (req.method === "GET") {
    try {
      await validateTradeDataSource(apiKey, dataSourceId);\n      const { pages, truncated } = await queryTradePages(apiKey, dataSourceId, 2000);
      const q = String(req.query.q ?? "").trim().toLowerCase();
      const stage = String(req.query.stage ?? "").trim();
      const transactions = pages.map(toTransaction)
        .filter((item) => !stage || item.stage === stage)
        .filter((item) => !q || [item.reference, item.name, item.clientName, item.company, item.goods, item.origin, item.destination, item.contact].join(" ").toLowerCase().includes(q))
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      return res.status(200).json({ ok: true, transactions, scanned: pages.length, truncated, generatedAt: new Date().toISOString() });
    } catch (error) {
      console.error("hubil.trade.transactions.read_failed", error instanceof Error ? error.message : "Unknown Notion error");
      return res.status(502).json({ ok: false, error: "Unable to read trade transactions." });
    }
  }

  const parsed = UpdateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, error: "Invalid transaction update." });
  const input = parsed.data;

  try {
    const page = await notion.pages.retrieve({ page_id: input.pageId });
    const parentId = (page as any).parent?.database_id?.replace(/-/g, "");
    if (page.object !== "page" || parentId !== databaseId.replace(/-/g, "")) return res.status(404).json({ ok: false, error: "Transaction not found." });

    const current = toTransaction(page);
    if (input.stage && !isTradeStageTransitionAllowed(current.stage, input.stage, current.stageBeforeHold)) {
      return res.status(409).json({ ok: false, error: `Invalid stage transition: ${current.stage} → ${input.stage}.` });
    }
    const nextAuthority = input.authorityStatus ?? current.authorityStatus;
    if (requiresComplianceHold(current.stage, nextAuthority, input.stage)) {
      return res.status(409).json({ ok: false, error: "Move this transaction to Compliance hold before recording an authority hold or restriction." });
    }
    if (input.stage && requiresVerifiedTradeAuthority(input.stage) && !isVerifiedTradeAuthority(nextAuthority)) {
      return res.status(409).json({ ok: false, error: "Authority must be verified for Hubil or its named partner before this stage can begin." });
    }

    const updates: Record<string, any> = {};
    if (input.stage) {
      updates.Stage = select(input.stage);
      if (input.stage === "Compliance hold") updates["Stage before hold"] = select(current.stage);
      else if (current.stage === "Compliance hold") updates["Stage before hold"] = { select: null };
    }
    if (input.authorityStatus) updates["Authority status"] = select(input.authorityStatus);
    if (input.documentsStatus) updates["Documents status"] = select(input.documentsStatus);
    if (input.priority) updates.Priority = select(input.priority);
    if (input.riskFlags) updates["Risk flags"] = { multi_select: input.riskFlags.map((name) => ({ name })) };
    if (input.nextAction !== undefined) updates["Next action"] = richText(input.nextAction);
    if (input.followUpDate !== undefined) updates["Follow-up date"] = date(input.followUpDate);
    if (input.internalNote) {
      const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
      const next = [current.internalNotes, `[${stamp} UTC] ${input.internalNote}`].filter(Boolean).join("\n");
      updates["Internal notes"] = richText(next);
    }
    if (!Object.keys(updates).length) return res.status(400).json({ ok: false, error: "No changes supplied." });

    await updateTradePage(apiKey, input.pageId, updates);
    return res.status(200).json({ ok: true, pageId: input.pageId, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("hubil.trade.transactions.update_failed", error instanceof Error ? error.message : "Unknown Notion error");
    return res.status(502).json({ ok: false, error: "Unable to update the trade transaction." });
  }
}
