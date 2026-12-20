export const TRADE_STAGES = [
  "Enquiry", "Qualification", "Document review", "Quotation", "Client approval",
  "Engagement", "Processing", "Clearance / export completion", "Delivery",
  "Reconciliation", "Compliance hold", "Closed", "Rejected", "Cancelled",
] as const;

export const VERIFIED_AUTHORITY = ["Verified", "Partner verified"] as const;

const TERMINAL = new Set(["Closed", "Rejected", "Cancelled"]);
const SECURED = new Set([
  "Engagement", "Processing", "Clearance / export completion", "Delivery",
  "Reconciliation", "Closed",
]);

const NEXT: Record<string, string[]> = {
  "Enquiry": ["Qualification", "Rejected", "Cancelled"],
  "Qualification": ["Document review", "Rejected", "Cancelled"],
  "Document review": ["Quotation", "Rejected", "Cancelled"],
  "Quotation": ["Client approval", "Rejected", "Cancelled"],
  "Client approval": ["Engagement", "Rejected", "Cancelled"],
  "Engagement": ["Processing", "Cancelled"],
  "Processing": ["Clearance / export completion", "Cancelled"],
  "Clearance / export completion": ["Delivery", "Reconciliation", "Cancelled"],
  "Delivery": ["Reconciliation", "Cancelled"],
  "Reconciliation": ["Closed"],
  "Compliance hold": ["Qualification", "Document review", "Quotation", "Client approval", "Engagement", "Processing", "Clearance / export completion", "Delivery", "Reconciliation", "Rejected", "Cancelled"],
  "Closed": [],
  "Rejected": [],
  "Cancelled": [],
};

export function isTradeStageTransitionAllowed(current: string, next: string, stageBeforeHold = ""): boolean {
  if (current === next) return true;
  if (TERMINAL.has(current)) return false;
  if (next === "Compliance hold") return true;
  if (current === "Compliance hold") {
    return next === (stageBeforeHold || "Qualification") || next === "Qualification" || next === "Rejected" || next === "Cancelled";
  }
  return NEXT[current]?.includes(next) ?? false;
}

export function requiresVerifiedTradeAuthority(stage: string): boolean {
  return SECURED.has(stage);
}

export function isVerifiedTradeAuthority(status: string): boolean {
  return (VERIFIED_AUTHORITY as readonly string[]).includes(status);
}

export function requiresComplianceHold(currentStage: string, nextAuthority: string, nextStage?: string): boolean {
  return SECURED.has(currentStage) &&
    ["On hold", "Not authorised"].includes(nextAuthority) &&
    nextStage !== "Compliance hold";
}
