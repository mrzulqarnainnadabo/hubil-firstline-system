export type ContactChannel = "email" | "phone" | "manual";

export function chooseContactChannel(input: {
  email?: string;
  phone?: string;
}): ContactChannel {
  if (input.email?.trim()) return "email";
  if (input.phone?.trim()) return "phone";
  return "manual";
}

/**
 * A legacy WhatsApp field is deliberately not an eligibility signal.
 * Only explicit email or a phone number for a human-reviewed call can
 * create an outreach candidate. WhatsApp requires a separate consent model.
 */
export function hasPermittedManualContact(input: {
  email?: string;
  phone?: string;
}): boolean {
  return Boolean(input.email?.trim() || input.phone?.trim());
}
