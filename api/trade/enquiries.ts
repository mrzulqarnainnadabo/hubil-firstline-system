import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createTradePage, validateTradeDataSource } from "../../server/firstline-api/trade-notion.js";
import { z } from "zod";

const EnquirySchema = z.object({
  direction: z.enum(["Import", "Export", "Transit / other"]),
  service: z.enum(["Customs agency enquiry", "Import coordination", "Export coordination", "Trade documentation", "Shipment coordination", "Other"]),
  goods: z.string().trim().min(2).max(300),
  origin: z.string().trim().max(100).optional().default(""),
  destination: z.string().trim().min(2).max(100),
  route: z.string().trim().max(160).optional().default(""),
  shipmentSize: z.string().trim().max(120).optional().default(""),
  timeline: z.string().trim().min(2).max(100),
  name: z.string().trim().min(2).max(120),
  company: z.string().trim().max(160).optional().default(""),
  contact: z.string().trim().min(7).max(120),
  consent: z.literal(true),
  website: z.string().max(200).optional(),
});

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[0-9][0-9\s().-]{6,24}$/;

function richText(value: string) {
  return { rich_text: value ? [{ text: { content: value.slice(0, 1900) } }] : [] };
}

function select(name: string) {
  return { select: { name } };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  if (process.env.TRADE_ENQUIRIES_ENABLED !== "true") {
    return res.status(503).json({ ok: false, error: "Online trade enquiries are not yet open. Please contact Hubil for general information." });
  }

  const origin = req.headers.origin;
  const host = req.headers.host;
  if (typeof origin === "string" && typeof host === "string") {
    try {
      if (new URL(origin).host !== host) return res.status(403).json({ ok: false, error: "Request origin not allowed" });
    } catch {
      return res.status(403).json({ ok: false, error: "Request origin not allowed" });
    }
  }

  const parsed = EnquirySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, error: "Please check the required enquiry details." });
  const input = parsed.data;

  // Quietly accept honeypot submissions without creating records.
  if (input.website) return res.status(202).json({ ok: true, message: "Enquiry received." });
  if (!emailPattern.test(input.contact) && !phonePattern.test(input.contact)) {
    return res.status(400).json({ ok: false, error: "Enter a valid email address or phone number." });
  }

  const apiKey = process.env.NOTION_API_KEY;
  const dataSourceId = process.env.NOTION_TRADE_DATA_SOURCE_ID;
  if (!apiKey || !dataSourceId) {
    return res.status(503).json({ ok: false, error: "Trade enquiries are temporarily unavailable. Please contact Hubil directly." });
  }

  try {
    await validateTradeDataSource(apiKey, dataSourceId);
    const isEmail = emailPattern.test(input.contact);
    const page = await createTradePage(apiKey, dataSourceId, {
        Name: { title: [{ text: { content: `${input.direction} · ${input.goods} · ${input.name}`.slice(0, 190) } }] },
        Direction: select(input.direction),
        Service: select(input.service),
        Stage: select("Enquiry"),
        Priority: select("Normal"),
        "Client name": richText(input.name),
        Company: richText(input.company),
        Contact: richText(input.contact),
        Email: { email: isEmail ? input.contact : null },
        Phone: { phone_number: !isEmail ? input.contact : null },
        "Goods / commodity": richText(input.goods),
        "Country of origin": richText(input.origin),
        Destination: richText(input.destination),
        "Port / route": richText(input.route),
        "Estimated shipment size": richText(input.shipmentSize),
        Timeline: richText(input.timeline),
        "Documents status": select("Not received"),
        "Authority status": select("Not checked"),
        "Next action": richText("Review enquiry, verify client and qualify the goods, route and requested service."),
        "Client consent to contact": { checkbox: true },
        "Internal notes": richText("Received through the public Hubil Group trade enquiry form. No shipment documents were collected at intake."),
    });
    const props = (page as any).properties ?? {};
    const sequence = props.Reference?.unique_id?.number ?? props.Reference?.auto_increment_id?.number;
    const reference = typeof sequence === "number" ? `HUB-TR-${sequence}` : page.id.replace(/-/g, "").slice(0, 8).toUpperCase();

    return res.status(201).json({
      ok: true,
      reference,
      message: "Your enquiry has been received for review. This is not confirmation of an engagement or customs clearance.",
    });
  } catch (error) {
    console.error("hubil.trade.enquiry.create_failed", error instanceof Error ? error.message : "Unknown Notion error");
    return res.status(502).json({ ok: false, error: "We could not save the enquiry. Please contact Hubil directly." });
  }
}
