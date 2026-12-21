# Hubil Group — Business Development Operating Model

**Status:** Proposed operating model for management review. It is not a record of existing customers, suppliers, partners, signed agreements or won opportunities.

## 1. Purpose

Create one controlled process for turning credible introductions and enquiries into qualified opportunities, approved proposals, commercial agreements and accountable delivery.

The public website is the entry point. It is not the CRM and must not imply that a relationship exists merely because someone submits an enquiry.

## 2. Four engagement routes

| Route | Who it is for | First review | Desired next step |
|---|---|---|---|
| Client enquiry | Buyer seeking a defined service | Need, fit, scope, timing and delivery capacity | Discovery call or written clarification |
| Partnership proposal | Company or institution proposing collaboration | Strategic fit, capability complementarity, risk and mutual value | Partner discussion and due diligence |
| Supplier interest | Vendor offering goods or services | Legal identity, capability, quality, pricing and references | Supplier assessment |
| Institutional / procurement | Tendering body, agency or institutional buyer | Eligibility, deadlines, authority, bid capacity and conflicts | Bid/no-bid decision |

Do not force all four routes through one generic form. During the current closed-intake phase, website links may open an email draft; no public registration or document upload is enabled.

## 3. Opportunity stages

1. **Captured** — source and initial context recorded.
2. **Assigned** — accountable owner identified.
3. **Qualified** — need, fit, authority, capacity and timing reviewed.
4. **Discovery** — human conversation and scope clarification.
5. **Proposal preparation** — costs, assumptions, delivery partners and risks reviewed.
6. **Approval** — authorised management approves commercial terms.
7. **Submitted** — proposal or offer sent by a human.
8. **Negotiation** — changes, dependencies and decisions recorded.
9. **Won / Lost / Deferred** — outcome and reason recorded.
10. **Delivery handover** — accepted scope, owner, timeline and obligations transferred to delivery.

No opportunity should remain active without an owner, a next action and a due date.

## 4. Minimum internal record

- Unique opportunity ID.
- Organisation and contact.
- Source / referral / campaign.
- Engagement route and business line.
- Need or opportunity summary.
- Evidence and verification status.
- Fit, capacity and risk assessment.
- Owner and next action.
- Stage and stage-change date.
- Expected value only when supported by a real quote or buyer information.
- Proposal / agreement reference.
- Outcome and reason.
- Access classification and retention/deletion requirement.

Do not put passwords, OTPs, bank login details, identity documents or confidential shipment files in general lead notes.

## 5. Qualification checklist

Before treating an enquiry as qualified, answer:

- Is the organisation and contact genuine?
- What exact outcome or service is requested?
- Which legal entity would contract?
- Is the work within verified capability and authority?
- Is there a credible budget or procurement process?
- What is the timeline and decision process?
- What delivery capacity or partner is required?
- Are there regulatory, financial, reputational or conflict risks?
- What is the next action, owner and date?

Unknown information stays marked unknown. Do not turn assumptions into a positive qualification.

## 6. Partner and supplier due diligence

Verify as relevant:
- Registered legal identity, ownership and authorised signatory.
- Current licences, registrations and scope.
- Actual staff, assets, operating locations and service capacity.
- References and evidence of prior performance.
- Insurance, safety and quality arrangements.
- Financial and payment terms.
- Conflicts, sanctions, fraud and reputational concerns.
- Data protection, confidentiality and IP terms.
- Responsibility, liability, subcontracting and termination conditions.

A supplier profile is not approval. A partner's licence does not become Hubil's licence. Written agreements and management approval are required before commitments.

## 7. Acquisition rhythm (initial proposed targets)

These are management starting targets, not existing performance or guaranteed outcomes.

| Weekly activity | Starting target |
|---|---:|
| Relevant organisations researched | 10 |
| Personalised approaches | 5 |
| Existing relationship follow-ups | 5 |
| Specific referral requests | 2 |
| Partner conversations | 2 |
| Evidence-backed public update | 1 |

Track qualified opportunities, meetings, proposals, wins, losses, revenue collected and reasons for outcomes. Do not report messages sent as business results.

## 8. Management dashboard

Minimum useful measures:
- New enquiries by route and source.
- Unassigned and overdue opportunities.
- Qualified opportunities by business line.
- Meetings held and next actions.
- Proposals due / submitted / awaiting decision.
- Partner and supplier reviews awaiting evidence.
- Won, lost and deferred opportunities with reasons.
- Contracted value versus collected revenue (separate measures).
- Delivery handovers and open exceptions.

Do not display vanity metrics or invented zeros. If a metric is not tracked, show “Not yet tracked”.

## 9. Activation gates

Before a public form or supplier registration system is activated:
1. Approve the privacy notice and data controller details.
2. Define purpose, lawful basis, retention, access and deletion.
3. Confirm who monitors each inbox and response expectations.
4. Test the full submission-to-record workflow in a non-production test database.
5. Test validation, spam controls, rate limits, access control and failure handling.
6. Approve document types and secure storage; avoid collecting unnecessary sensitive files.
7. Obtain management sign-off for live intake.
8. Confirm a durable rate-limit / abuse-control design and alert ownership; do not rely on process-memory throttling in serverless functions.
9. Verify the live Notion write path against a dedicated test database before pointing production intake at any operational database.
10. Confirm that the user-facing success state is shown only after the record is durably saved.

The FirstLine diagnostic API is fail-closed: it returns `503` unless `FIRSTLINE_DIAGNOSTIC_ENABLED=true` is explicitly configured in the production environment. Keep the variable absent or set to `false` until every gate above is evidenced and management approves activation. The website currently directs prospects to direct human contact rather than collecting form submissions.

Until these gates are met, use direct human conversations and human-reviewed follow-up. No automated outreach or auto-acceptance.
