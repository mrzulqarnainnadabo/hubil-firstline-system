import { afterEach, describe, expect, it } from "vitest";
import type { VercelRequest } from "@vercel/node";
import { authorizeCron, authorizeOperator } from "../server/firstline-api/auth.js";
import { DiagnosticSchema } from "../server/firstline-api/diagnostic.js";
import { chooseContactChannel, hasPermittedManualContact } from "../server/firstline-api/outreach-safety.js";
import { shouldSkipAutopilotState } from "../server/firstline-api/autopilot-safety.js";
import { queryAllDatabasePages, validateNotionDatabaseContract } from "../server/firstline-api/notion.js";
import healthHandler from "../api/health.js";
import { isTradeStageTransitionAllowed, isVerifiedTradeAuthority, requiresComplianceHold, requiresVerifiedTradeAuthority } from "../server/firstline-api/trade-workflow.js";

function request(authorization?: string) {
  return { headers: authorization ? { authorization } : {} } as VercelRequest;
}

afterEach(() => {
  delete process.env.FIRSTLINE_OPS_SECRET;
  delete process.env.CRON_SECRET;
  delete process.env.NOTION_API_KEY;
  delete process.env.NOTION_DATABASE_ID;
  delete process.env.NOTION_TRADE_DATA_SOURCE_ID;
});

describe("FirstLine readiness health endpoint", () => {
  function responseRecorder() {
    let statusCode = 200;
    let body: Record<string, unknown> = {};
    const response = {
      status(code: number) { statusCode = code; return this; },
      json(value: Record<string, unknown>) { body = value; return this; },
    };
    return { response: response as never, get statusCode() { return statusCode; }, get body() { return body; } };
  }

  it("reports degraded readiness when required configuration is missing", () => {
    const recorded = responseRecorder();
    healthHandler(request(), recorded.response);
    expect(recorded.statusCode).toBe(503);
    expect(recorded.body.status).toBe("degraded");
    expect(recorded.body.ready).toBe(false);
  });

  it("reports ready only when Notion, operator and cron configuration is present", () => {
    process.env.NOTION_API_KEY = "notion-test-token";
    process.env.NOTION_DATABASE_ID = "database-id";
    process.env.NOTION_TRADE_DATA_SOURCE_ID = "trade-data-source-id";
    process.env.FIRSTLINE_OPS_SECRET = "operator-secret-with-at-least-32-characters";
    process.env.CRON_SECRET = "cron-secret-with-at-least-32-characters";
    const recorded = responseRecorder();
    healthHandler(request(), recorded.response);
    expect(recorded.statusCode).toBe(200);
    expect(recorded.body.status).toBe("ready");
    expect(recorded.body.ready).toBe(true);
  });
});

describe("FirstLine private API authorization", () => {
  it("fails closed when the operator secret is missing", () => {
    expect(authorizeOperator(request())).toBe("missing");
  });

  it("rejects short configured operator secrets", () => {
    process.env.FIRSTLINE_OPS_SECRET = "too-short";
    expect(authorizeOperator(request("Bearer too-short"))).toBe("missing");
  });

  it("accepts only the configured operator bearer secret", () => {
    process.env.FIRSTLINE_OPS_SECRET = "operator-secret-with-at-least-32-characters";
    expect(authorizeOperator(request("Bearer operator-secret-with-at-least-32-characters"))).toBe("authorized");
    expect(authorizeOperator(request("Bearer wrong-secret-with-at-least-32-characters"))).toBe("invalid");
    expect(authorizeOperator(request())).toBe("invalid");
  });

  it("keeps scheduled-job credentials separate from operator credentials", () => {
    process.env.FIRSTLINE_OPS_SECRET = "operator-secret-with-at-least-32-characters";
    process.env.CRON_SECRET = "cron-secret-with-at-least-32-characters";
    expect(authorizeCron(request("Bearer operator-secret-with-at-least-32-characters"))).toBe("invalid");
    expect(authorizeOperator(request("Bearer cron-secret-with-at-least-32-characters"))).toBe("invalid");
    expect(authorizeCron(request("Bearer cron-secret-with-at-least-32-characters"))).toBe("authorized");
  });

  it("fails closed when the cron secret is missing", () => {
    expect(authorizeCron(request())).toBe("missing");
  });
});

describe("Public diagnostic input validation", () => {
  const valid = {
    orgType: "A brand or business I'm growing",
    statedOutcome: "Improve customer access and trust.",
    dominantGap: "Being seen, trusted, or taken seriously",
    scale: "Small team",
    horizon: "In the next few months",
    role: "I make the final decisions",
    fullName: "Ada Example",
    contact: "ada@example.com",
    orgName: "Example Studio",
    heardAbout: "Referral",
  };

  it("accepts a valid diagnostic payload", () => {
    expect(DiagnosticSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects missing required diagnostic fields", () => {
    const { contact: _contact, ...incomplete } = valid;
    expect(DiagnosticSchema.safeParse(incomplete).success).toBe(false);
  });

  it("rejects oversized outcome and contact fields", () => {
    expect(DiagnosticSchema.safeParse({ ...valid, statedOutcome: "x".repeat(801) }).success).toBe(false);
    expect(DiagnosticSchema.safeParse({ ...valid, contact: "x" }).success).toBe(false);
  });
});

describe("scheduled triage safety", () => {
  it("does not overwrite parked, active or human-review records", () => {
    expect(shouldSkipAutopilotState("Parked")).toBe(true);
    expect(shouldSkipAutopilotState("Active")).toBe(true);
    expect(shouldSkipAutopilotState("Ready for human")).toBe(true);
    expect(shouldSkipAutopilotState("Waiting for reply")).toBe(false);
    expect(shouldSkipAutopilotState("Needs review")).toBe(false);
  });
});

describe("outreach contact safety", () => {
  it("does not treat a legacy WhatsApp field or phone number as WhatsApp consent", () => {
    expect(chooseContactChannel({ phone: "+2348012345678" })).toBe("phone");
    expect(hasPermittedManualContact({ phone: "+2348012345678" })).toBe(true);
    expect(hasPermittedManualContact({})).toBe(false);
  });

  it("prefers email and never chooses WhatsApp from stored contact fields", () => {
    expect(chooseContactChannel({ email: "person@example.com", phone: "+2348012345678" })).toBe("email");
  });
});

describe("Notion database pagination", () => {
  it("follows cursors and returns all pages within the configured ceiling", async () => {
    const calls: Array<Record<string, unknown>> = [];
    const fake = {
      databases: {
        query: async (args: Record<string, unknown>) => {
          calls.push(args);
          if (!args.start_cursor) {
            return { results: [{ object: "page", id: "one", properties: {} }], has_more: true, next_cursor: "next" };
          }
          return { results: [{ object: "page", id: "two", properties: {} }], has_more: false, next_cursor: null };
        },
      },
    };
    const result = await queryAllDatabasePages(fake as never, "database-id", { maxResults: 10 });
    expect(result.pages.map((page) => page.id)).toEqual(["one", "two"]);
    expect(result.truncated).toBe(false);
    expect(calls).toHaveLength(2);
    expect(calls[1].start_cursor).toBe("next");
  });

  it("marks a scan truncated when the result ceiling is reached", async () => {
    const fake = {
      databases: {
        query: async () => ({
          results: Array.from({ length: 1 }, (_, index) => ({ object: "page", id: String(index), properties: {} })),
          has_more: true,
          next_cursor: "next",
        }),
      },
    };
    const result = await queryAllDatabasePages(fake as never, "database-id", { maxResults: 1 });
    expect(result.pages).toHaveLength(1);
    expect(result.truncated).toBe(true);
  });
});

describe("Notion database contract", () => {
  it("fails closed when required live properties are missing", async () => {
    const fake = { databases: { retrieve: async () => ({ properties: {} }) } };
    await expect(validateNotionDatabaseContract(fake as never, "database-id"))
      .rejects.toThrow('missing property "Name"');
  });
});


describe("trade transaction workflow safeguards", () => {
  it("allows only the next commercial stage and explicit terminal outcomes", () => {
    expect(isTradeStageTransitionAllowed("Enquiry", "Qualification")).toBe(true);
    expect(isTradeStageTransitionAllowed("Enquiry", "Processing")).toBe(false);
    expect(isTradeStageTransitionAllowed("Quotation", "Client approval")).toBe(true);
    expect(isTradeStageTransitionAllowed("Closed", "Qualification")).toBe(false);
  });

  it("records and restores the stage around a compliance hold", () => {
    expect(isTradeStageTransitionAllowed("Processing", "Compliance hold")).toBe(true);
    expect(isTradeStageTransitionAllowed("Compliance hold", "Processing", "Processing")).toBe(true);
    expect(isTradeStageTransitionAllowed("Compliance hold", "Closed", "Processing")).toBe(false);
  });

  it("blocks regulated progression until direct or partner authority is verified", () => {
    expect(requiresVerifiedTradeAuthority("Engagement")).toBe(true);
    expect(requiresVerifiedTradeAuthority("Quotation")).toBe(false);
    expect(isVerifiedTradeAuthority("Verified")).toBe(true);
    expect(isVerifiedTradeAuthority("Partner verified")).toBe(true);
    expect(isVerifiedTradeAuthority("Partner verification pending")).toBe(false);
  });

  it("requires a compliance hold when authority is withdrawn during secured work", () => {
    expect(requiresComplianceHold("Processing", "On hold")).toBe(true);
    expect(requiresComplianceHold("Processing", "Not authorised")).toBe(true);
    expect(requiresComplianceHold("Processing", "Verification pending")).toBe(true);
    expect(requiresComplianceHold("Processing", "On hold", "Compliance hold")).toBe(false);
    expect(requiresComplianceHold("Qualification", "On hold")).toBe(false);
  });
});
