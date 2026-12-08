/** States that require an operator decision must not be rewritten by scheduled triage. */
export function shouldSkipAutopilotState(state: string): boolean {
  return ["Parked", "Active", "Ready for human"].includes(state);
}
