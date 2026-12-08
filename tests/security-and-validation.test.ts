import { afterEach, describe, expect, it } from "vitest";
import type { VercelRequest } from "@vercel/node";
import { authorizeCron, authorizeOperator } from "../api/lib/auth.js";
import { DiagnosticSchema } from "../api/lib/diagnostic.js";
import { chooseContactChannel, hasPermittedManualContact } from "../api/lib/outreach-safety.js";
import { shouldSkipAutopilotState } from "../api/lib/autopilot-safety.js";
import { queryAllDatabasePages, validateNotionDatabaseContract } from "../api/lib/notion.js";

function request(authorization?: string) {
  return { headers: authorization ? { authorization } : {} } as VercelRequest;
}

afterEach(() => {
  delete process.env.FIRSTLINE_OPS_SECRET;
  delete process.env.CRON_SECRET;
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
