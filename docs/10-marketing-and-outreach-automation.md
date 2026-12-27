# 10 — Marketing and Outreach Automation

**Project:** AI Growth Website Development OS  
**Status:** Proposed — nothing verified in the repository.  
**Date:** 2026-12-27

## Purpose

Describes how marketing outreach is intended to be automated using n8n workflows, while keeping all outreach draft-only and human-approved. Nothing has been built or activated.

## 1. Draft-only principle (mandatory)

No message, email, WhatsApp message, call, or campaign is sent automatically. Automation may:

- Draft messages and emails.
- Schedule follow-up reminders.
- Track responses and statuses.

A human must approve and trigger every actual send.

## 2. Proposed automation areas

| Area | What automation may do | What a human must do |
|------|------------------------|----------------------|
| Social media prospecting | List prospects, draft connection requests | Approve and send |
| Social content & engagement | Draft posts, suggest replies | Approve and publish |
| Phone calls | Log call tasks, record outcomes | Place the call |
| Email campaigns | Draft emails, schedule send reminders | Approve and send each email |
| WhatsApp Business | Draft WhatsApp messages | Approve and send |
| Business messaging | Draft messages on other platforms | Approve and send |
| Website audit reports | Generate draft audit PDFs | Review and send |
| Proposals & quotations | Generate draft proposals | Review and send |
| Follow-up management | Track follow-up dates and statuses | Decide when to follow up |
| Client onboarding | Prepare onboarding checklists | Execute onboarding |
| Project progress | Track milestones, draft updates | Approve and send updates |
| Client reporting | Draft reports | Review and send |

## 3. n8n role

n8n is proposed as the workflow orchestration layer (see [docs/13-n8n-15-node-workflow.md](docs/13-n8n-15-node-workflow.md)). The 15-node discovery workflow is the selected design. Marketing automation workflows are proposed additions, not yet built.

## 4. Consent and compliance (repeated)

All automated drafts must respect:
- Consent and opt-out rules.
- Indian communication and privacy rules (to be confirmed with legal counsel).
- No sending without human approval.

## 5. What is not verified

- No n8n workflows are installed or activated.
- No email/WhatsApp/social provider credentials exist.
- No message templates exist.
- No automation has been tested.

## 6. Open questions

- Which n8n nodes/credentials would be used for outreach (if any are approved)?
- How are drafts stored and presented for human approval?
- What is the follow-up schedule per channel?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).
