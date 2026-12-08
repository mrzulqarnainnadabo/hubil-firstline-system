import { afterEach, describe, expect, it } from "vitest";
import type { VercelRequest } from "@vercel/node";
import { authorizeCron, authorizeOperator } from "../api/lib/auth.js";
import { DiagnosticSchema } from "../api/lib/diagnostic.js";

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
