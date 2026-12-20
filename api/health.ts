import type { VercelRequest, VercelResponse } from "@vercel/node";

export default function handler(_req: VercelRequest, res: VercelResponse) {
  const hasNotionKey = Boolean(process.env.NOTION_API_KEY);
  const hasDatabaseId = Boolean(process.env.NOTION_DATABASE_ID);
  const hasTradeDatabaseId = Boolean(process.env.NOTION_TRADE_DATA_SOURCE_ID);
  const hasOperatorSecret = Boolean(process.env.FIRSTLINE_OPS_SECRET && process.env.FIRSTLINE_OPS_SECRET.length >= 32);
  const hasCronSecret = Boolean(process.env.CRON_SECRET && process.env.CRON_SECRET.length >= 32);
  const notionConfigured = hasNotionKey && hasDatabaseId;
  const ready = notionConfigured && hasTradeDatabaseId && hasOperatorSecret && hasCronSecret;
  const missing = [
    !hasNotionKey ? "NOTION_API_KEY" : null,
    !hasDatabaseId ? "NOTION_DATABASE_ID" : null,
    !hasTradeDatabaseId ? "NOTION_TRADE_DATA_SOURCE_ID" : null,
    !hasOperatorSecret ? "FIRSTLINE_OPS_SECRET (minimum 32 characters)" : null,
    !hasCronSecret ? "CRON_SECRET (minimum 32 characters)" : null,
  ].filter((value): value is string => Boolean(value));

  return res.status(ready ? 200 : 503).json({
    status: ready ? "ready" : "degraded",
    ready,
    service: "hubil-firstline-system",
    notionConfigured,
    tradeDatabaseConfigured: hasTradeDatabaseId,
    operatorConfigured: hasOperatorSecret,
    cronConfigured: hasCronSecret,
    checks: {
      NOTION_API_KEY: hasNotionKey ? "present" : "missing",
      NOTION_DATABASE_ID: hasDatabaseId ? "present" : "missing",
      NOTION_TRADE_DATA_SOURCE_ID: hasTradeDatabaseId ? "present" : "missing",
      FIRSTLINE_OPS_SECRET: hasOperatorSecret ? "configured" : "missing_or_too_short",
      CRON_SECRET: hasCronSecret ? "configured" : "missing_or_too_short",
    },
    missingConfiguration: missing,
    hint: ready
      ? "Required Notion, operator and cron configuration is present. Provider-backed smoke tests are still required before production release."
      : "Configure the missing server-side variables in Vercel, then redeploy. Secret values are never returned by this endpoint.",
    timestamp: new Date().toISOString(),
  });
}
