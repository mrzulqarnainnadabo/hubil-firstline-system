# FirstLine operating playbook

This is the operating procedure for the current foundation and the future six-stage system. A procedure marked **manual** must not be represented as an automated workspace capability.

## 1. Client acquisition

1. Identify a real business or institution with a visible digital, customer-access, trust, delivery or coordination problem.
2. Record the public source, date checked, observed issue and evidence. Separate observation from inference.
3. Qualify fit against audience, urgency, decision authority, ability to act and likely value.
4. Prepare a specific, respectful outreach draft tied to the observed problem.
5. A human reviews the target, channel, wording and permission before any message is sent. A phone number is not WhatsApp consent.
6. Record response and next action in Hubil Clients. Park unsuitable or unresponsive prospects rather than repeatedly pursuing them.

Current automation: the public diagnostic captures inbound interest; outreach-plan prepares internal drafts only. Prospect research and outbound sending remain human-led.

## 2. Discovery and business diagnosis

1. Confirm who owns the problem and who approves a solution.
2. Understand the business model, audience, customer journey, current tools, operating constraints and desired outcome.
3. Ask for evidence: existing site, analytics, process documents, examples, customer feedback and relevant metrics.
4. Map current state, friction, root causes, risks and unknowns.
5. Agree the success measure before proposing a solution.
6. Produce a discovery brief and obtain client confirmation of factual accuracy.

## 3. Project scoping and approval

1. Translate the agreed diagnosis into outcomes, deliverables and explicit exclusions.
2. Define assumptions, dependencies, client responsibilities, timeline, acceptance criteria and support period.
3. Separate essential scope from optional improvements.
4. Estimate effort and price internally; do not promise dates or outcomes before capacity and dependencies are checked.
5. Present a written proposal.
6. Begin engineering only after written scope and commercial approval are recorded.

## 4. Design review

1. Establish creative direction from the client's brand, audience and context.
2. Define information hierarchy, key journeys, responsive behaviour and accessibility requirements.
3. Review low-cost structure/wireframes before polishing.
4. Validate real content, responsive states, forms, error states and empty states.
5. Record feedback as actionable decisions; distinguish required corrections from preference changes.
6. Obtain explicit approval of the agreed design direction before implementation expands.

## 5. Engineering standards

1. Inspect existing code, routes, dependencies, integrations and data contracts before changing anything.
2. Preserve working behaviour and public routes.
3. Keep secrets and privileged integrations server-side.
4. Validate all external input at API boundaries.
5. Use least privilege, fail-closed authorization, bounded pagination and sanitized errors.
6. Keep Notion as the source of truth; no parallel database without an approved architecture decision.
7. Make integrations observable and safe to retry. Do not claim a write succeeded until the provider confirms it.
8. Avoid unnecessary dependencies and destructive migrations.

## 6. QA and acceptance

A release candidate must pass:
- TypeScript checks including API functions.
- Production frontend and server build.
- Automated authorization, validation, Notion mock and automation safety tests.
- Regression checks for the public diagnostic and existing API contracts.
- Manual desktop and mobile review.
- Notion integration smoke test in a controlled test database or explicitly approved test record.
- Security review of private endpoints, secrets, CORS, logging and returned fields.

Record test command, result, commit SHA and any skipped provider-dependent checks. A green build does not prove production Notion connectivity.

## 7. Launch checklist

- Confirm approved scope and client acceptance criteria.
- Confirm production branch, commit and build result.
- Confirm Vercel project, domain, environment target and deployment status.
- Verify all required variables are present without printing their values.
- Verify Notion integration access and expected property schema.
- Smoke-test public health, diagnostic validation and private operator authorization.
- Confirm cron authentication and schedule.
- Check logs for errors and ensure no client-facing outreach was triggered.
- Record release URL, commit SHA, date and rollback procedure.

## 8. Client handover

1. Demonstrate agreed workflows using the client's real use cases.
2. Provide the live URL, administrator access procedure, user guide and known limitations.
3. Transfer source, domain, hosting and integration ownership as agreed.
4. Explain data ownership, backup/export responsibilities and credential rotation.
5. Obtain written acceptance or a punch list with owners and due dates.
6. Close delivery only when critical acceptance items are resolved or explicitly accepted as exceptions.

## 9. Maintenance and support

1. Define response windows, support channels, severity levels and included hours.
2. Monitor availability, errors, integrations and relevant product metrics.
3. Triage incidents by impact; protect data first, communicate status, then restore service.
4. Schedule dependency and security updates with regression tests.
5. Review analytics and client feedback on an agreed cadence.
6. Propose improvements as scoped work; do not silently expand the maintenance agreement.
7. Review renewal value and support fit before the contract ends.

## 10. Client and project lifecycle

| Lifecycle | Entry condition | Exit condition |
| --- | --- | --- |
| Prospect | Evidence-backed target identified | Qualified, parked or disqualified |
| Lead | Inbound diagnostic or approved contact | Discovery agreed or lead closed |
| Discovery | Client agrees to diagnosis | Validated brief and success measures |
| Proposal | Scope and estimate prepared | Approved, declined or expired |
| Approved | Written scope and commercial approval | Project kickoff complete |
| Design | Approved discovery and scope | Design direction accepted |
| Engineering | Design and scope baselined | QA and acceptance criteria passed |
| QA | Feature-complete candidate | Critical defects resolved; acceptance passed |
| Launch | Release approved | Production smoke tests and handover complete |
| Support | Handover accepted | Contract ends or renewed |

Use existing Notion status options only. Do not create new select options or migrate existing client records without approval.
