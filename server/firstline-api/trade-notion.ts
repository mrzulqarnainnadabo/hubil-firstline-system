const API_BASE = "https://api.notion.com/v1";
const NOTION_VERSION = "2025-09-03";

type NotionObject = Record<string, any>;

async function request(token: string, path: string, method: "GET" | "POST" | "PATCH", body?: unknown): Promise<NotionObject> {
  const response = await fetch(`${API_BASE}/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    cache: "no-store",
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = typeof result.code === "string" ? result.code : "unknown_error";
    throw new Error(`Notion API ${response.status}: ${code}`);
  }
  return result as NotionObject;
}

function normaliseId(value: string): string {
  return value.replace(/-/g, "");
}

const REQUIRED_PROPERTIES: Record<string, string> = {
  Name: "title",
  Reference: "unique_id",
  Direction: "select",
  Service: "select",
  Stage: "select",
  Priority: "select",
  "Client name": "rich_text",
  Company: "rich_text",
  Contact: "rich_text",
  Email: "email",
  Phone: "phone_number",
  "Goods / commodity": "rich_text",
  "Country of origin": "rich_text",
  Destination: "rich_text",
  "Port / route": "rich_text",
  "Estimated shipment size": "rich_text",
  Timeline: "rich_text",
  "Documents status": "select",
  "Authority status": "select",
  "Risk flags": "multi_select",
  "Next action": "rich_text",
  "Follow-up date": "date",
  "Internal notes": "rich_text",
  "Client consent to contact": "checkbox",
  "Created": "created_time",
  "Last edited": "last_edited_time",
  "Stage before hold": "select",
};

const REQUIRED_OPTIONS: Record<string, string[]> = {
  Direction: ["Import", "Export", "Transit / other"],
  Service: ["Customs agency enquiry", "Import coordination", "Export coordination", "Trade documentation", "Shipment coordination", "Other"],
  Stage: ["Enquiry", "Qualification", "Document review", "Quotation", "Client approval", "Engagement", "Processing", "Clearance / export completion", "Delivery", "Reconciliation", "Compliance hold", "Closed", "Rejected", "Cancelled"],
  Priority: ["Low", "Normal", "High"],
  "Documents status": ["Not received", "Partially received", "Under review", "Complete", "Exception"],
  "Authority status": ["Not checked", "Verification pending", "Verified", "Partner verification pending", "Partner verified", "Not authorised", "On hold"],
};

export async function validateTradeDataSource(token: string, dataSourceId: string): Promise<void> {
  const source = await request(token, `data_sources/${normaliseId(dataSourceId)}`, "GET");
  const schema = source.properties ?? {};
  const issues: string[] = [];
  for (const [name, expected] of Object.entries(REQUIRED_PROPERTIES)) {
    const property = schema[name];
    if (!property) {
      issues.push(`missing ${name}`);
      continue;
    }
    const actual = property.type === "auto_increment_id" ? "unique_id" : property.type === "text" ? "rich_text" : property.type;
    if (actual !== expected) issues.push(`${name}: expected ${expected}, found ${actual}`);
    const required = REQUIRED_OPTIONS[name];
    if (required) {
      const available = new Set((property.select?.options ?? []).map((option: any) => option.name));
      for (const option of required) if (!available.has(option)) issues.push(`${name}: missing option ${option}`);
    }
  }
  if (issues.length) throw new Error(`Trade register schema mismatch: ${issues.join("; ")}`);
}

export async function createTradePage(token: string, dataSourceId: string, properties: Record<string, any>): Promise<NotionObject> {
  return request(token, "pages", "POST", {
    parent: { data_source_id: normaliseId(dataSourceId) },
    properties,
  });
}

export async function queryTradePages(token: string, dataSourceId: string, maxResults = 2000): Promise<{ pages: NotionObject[]; truncated: boolean }> {
  const limit = Math.min(Math.max(maxResults, 1), 10000);
  const pages: NotionObject[] = [];
  let cursor: string | undefined;
  let hasMore = false;
  do {
    const remaining = limit - pages.length;
    const result = await request(token, `data_sources/${normaliseId(dataSourceId)}/query`, "POST", {
      page_size: Math.min(100, remaining),
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    pages.push(...(result.results ?? []).filter((item: any) => item.object === "page"));
    hasMore = Boolean(result.has_more && result.next_cursor);
    cursor = hasMore ? result.next_cursor : undefined;
  } while (cursor && pages.length < limit);
  return { pages, truncated: hasMore };
}

export async function retrieveTradePage(token: string, pageId: string): Promise<NotionObject> {
  return request(token, `pages/${normaliseId(pageId)}`, "GET");
}

export async function updateTradePage(token: string, pageId: string, properties: Record<string, any>): Promise<NotionObject> {
  return request(token, `pages/${normaliseId(pageId)}`, "PATCH", { properties });
}

export function readTradeProperty(properties: Record<string, any>, name: string): string {
  const property = properties[name];
  if (!property) return "";
  if (property.type === "title" || property.type === "rich_text") {
    return (property[property.type] ?? []).map((item: any) => item.plain_text ?? item.text?.content ?? "").join("").trim();
  }
  if (property.type === "select") return property.select?.name ?? "";
  if (property.type === "email") return property.email ?? "";
  if (property.type === "phone_number") return property.phone_number ?? "";
  return "";
}

export function readTradeDate(properties: Record<string, any>, name: string): string {
  return properties[name]?.date?.start ?? "";
}
