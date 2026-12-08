import { timingSafeEqual } from "node:crypto";
import type { VercelRequest } from "@vercel/node";

export type AuthorizationState = "authorized" | "missing" | "invalid";

function checkBearer(req: VercelRequest, secretName: string): AuthorizationState {
  const expected = process.env[secretName];
  if (!expected || expected.length < 32) return "missing";

  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) return "invalid";

  const supplied = Buffer.from(header.slice(7), "utf8");
  const configured = Buffer.from(expected, "utf8");
  if (supplied.length !== configured.length) return "invalid";
  return timingSafeEqual(supplied, configured) ? "authorized" : "invalid";
}

/** Operator access is independent of the scheduled-job credential. */
export function authorizeOperator(req: VercelRequest): AuthorizationState {
  return checkBearer(req, "FIRSTLINE_OPS_SECRET");
}

/** Vercel Cron uses its own credential and can never inherit operator access. */
export function authorizeCron(req: VercelRequest): AuthorizationState {
  return checkBearer(req, "CRON_SECRET");
}
