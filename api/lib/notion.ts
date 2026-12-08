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
