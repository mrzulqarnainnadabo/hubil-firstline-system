import type { Client } from "@notionhq/client";

export type NotionPage = {
  id: string;
  object: string;
  url?: string;
  last_edited_time?: string;
  parent?: { database_id?: string };
  properties: Record<string, any>;
};

export type DatabaseQueryResult = {
  pages: NotionPage[];
  truncated: boolean;
};

/**
 * Read a database through all available cursors, with a hard safety ceiling.
 * The caller must surface truncated=true rather than imply the scan was complete.
 */
export async function queryAllDatabasePages(
  notion: Client,
  databaseId: string,
  options: { maxResults?: number; filter?: Record<string, any> } = {},
): Promise<DatabaseQueryResult> {
  const maxResults = Math.min(Math.max(options.maxResults ?? 2000, 1), 10000);
  const pages: NotionPage[] = [];
  let cursor: string | undefined;
  let hasMore = false;

  do {
    const remaining = maxResults - pages.length;
    const result = await notion.databases.query({
      database_id: databaseId,
      page_size: Math.min(100, remaining),
      ...(options.filter ? { filter: options.filter as any } : {}),
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    pages.push(...result.results.filter((item: any) => item.object === "page") as NotionPage[]);
    hasMore = Boolean(result.has_more && result.next_cursor);
    cursor = hasMore ? result.next_cursor ?? undefined : undefined;
  } while (cursor && pages.length < maxResults);

  return { pages, truncated: hasMore };
}

export function readNotionText(properties: Record<string, any>, name: string): string {
  const property = properties[name];
  if (!property) return "";
  if (property.type === "title" || property.type === "rich_text") {
    const chunks = property[property.type] ?? [];
    return chunks.map((item: any) => item.plain_text ?? item.text?.content ?? "").join("").trim();
  }
  if (property.type === "select") return property.select?.name ?? "";
  if (property.type === "email") return property.email ?? "";
  if (property.type === "phone_number") return property.phone_number ?? "";
  if (property.type === "url") return property.url ?? "";
  return "";
}

export function readNotionDate(properties: Record<string, any>, name: string): string {
  return properties[name]?.date?.start ?? "";
}

const REQUIRED_DATABASE_PROPERTIES: Record<string, string> = {
  Name: "title",
  "Contact Person": "rich_text",
  "Diagnostic Source": "select",
  Status: "select",
  Source: "select",
  Package: "select",
  "Raw Diagnostic Notes": "rich_text",
  "Stated Outcome": "rich_text",
  Priority: "select",
  "Recommended Track": "select",
  "Automation State": "select",
  "Next Action": "rich_text",
  "Follow-up Due": "date",
  "Last Automation Run": "date",
  "Business Type": "select",
  Phone: "phone_number",
  Email: "email",
  "Org Type": "select",
  "Dominant Gap": "select",
  Horizon: "select",
  Role: "select",
  Readiness: "select",
  "Heard About": "rich_text",
  "Date Added": "created_time",
};

const REQUIRED_SELECT_OPTIONS: Record<string, string[]> = {
  "Diagnostic Source": ["FirstLine Diagnostic"],
  Status: ["Briefed"],
  Source: ["Direct"],
  Package: ["Not Yet Decided"],
  Priority: ["High", "Medium", "Watch"],
  "Automation State": ["Ready for human", "Follow-up due", "Parked", "Active", "Waiting for reply"],
  "Business Type": ["Other"],
  "Org Type": ["Government / public institution", "Company / organisation", "Brand / business", "Community / civic programme", "Other"],
  "Dominant Gap": ["Being seen or trusted", "Delivery on time / standard", "People / info / decisions organised", "Data / digital / AI", "Access to partners / institutions", "Coordination across units", "Other"],
  Horizon: ["Next few months", "This year", "2–3 years"],
  Role: ["Final decisions", "Strongly influences", "Carries out the work", "Exploring for someone else"],
  Readiness: ["Ready now", "Exploring", "Just researching"],
};

/** Fail before writing if the live Notion database contract has drifted. */
export async function validateNotionDatabaseContract(notion: Client, databaseId: string): Promise<void> {
  const database = await notion.databases.retrieve({ database_id: databaseId });
  const properties = (database as any).properties ?? {};
  const issues: string[] = [];

  for (const [name, expectedType] of Object.entries(REQUIRED_DATABASE_PROPERTIES)) {
    const property = properties[name];
    if (!property) {
      issues.push(`missing property "${name}"`);
      continue;
    }
    if (property.type !== expectedType) {
      issues.push(`"${name}" must be ${expectedType}, found ${String(property.type)}`);
      continue;
    }
    const requiredOptions = REQUIRED_SELECT_OPTIONS[name];
    if (requiredOptions) {
      const available = new Set((property.select?.options ?? []).map((option: any) => option.name));
      for (const option of requiredOptions) {
        if (!available.has(option)) issues.push(`"${name}" is missing select option "${option}"`);
      }
    }
  }

  if (issues.length) {
    throw new Error(`Hubil Clients schema contract failed: ${issues.join("; ")}`);
  }
}
