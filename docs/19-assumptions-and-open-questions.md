# 19 — Assumptions and Open Questions

**Project:** AI Growth Website Development OS  
**Status:** Proposed — all items require stakeholder input.  
**Date:** 2026-12-27

## Purpose

Captures assumptions made in this documentation and open questions that need answers before implementation proceeds. Nothing here is treated as verified fact.

## 1. Key assumptions (unverified)

- The agency will operate in India, structured by state → city → category.
- The target customers and service list in docs/01–02 match the stakeholder's intent.
- The 40 parent categories and 260 subcategories exist in a document called "AI Growth OS V4 – Master Business Categories" (not found in this repository).
- SQLite is the selected database architecture; installation and integration remain unverified.
- n8n is the intended workflow orchestration tool.
- Qwen is intended for duplicate/entity matching; Gemma for classification and SEO analysis.
- All outreach is draft-only with human approval before sending.
- A ₹0 budget applies: no paid services, no paid fallback models, no card-dependent services.
- The system uses four agency opportunity types: website development, website redesign, SEO services, digital marketing.
- Website statuses: found, not_found, unverified, unavailable_or_broken.
- The 15-node n8n workflow uses corrected connections: Node 12 TRUE → 13 → 14; Node 12 FALSE → 15 → 14. Node 15 is a hold/rejection branch, not a global error handler.
- Database writes (Node 11) and outreach approvals (Node 12) are distinct controls.

## 2. Open questions

| # | Question | Why it matters |
|---|----------|----------------|
| 1 | Where is the canonical "AI Growth OS V4 – Master Business Categories" document? | Needed for the 40 parents + 260 subcategories |
| 2 | What are the exact 40 parent category names? | Required for taxonomy and discovery |
| 3 | Where are the 260 subcategory entries? | Required for taxonomy completeness |
| 4 | Which software (Node.js, n8n, Git, SQLite, Playwright, Chrome, etc.) is actually installed? | Determines what can be built without new installs |
| 5 | Which discovery sources should be evaluated first, if any? | Sources are proposed, not approved |
| 6 | Are Qwen and Gemma available at zero cost under intended usage? | Required before any model use |
| 7 | Which Indian states/cities should be the discovery pilot? | Defines initial scope |
| 8 | Which outreach channel should be the pilot? | Defines initial client-acquisition approach |
| 9 | Who performs human review of leads and drafts? | Required for the approval gate |
| 10 | What are the lead scoring weights and thresholds? | Required for prioritisation logic |
| 11 | What website stack should be used for development/redesign? | Required before building sites |
| 12 | Which Indian communication/privacy laws apply, and has legal counsel reviewed them? | Required before any outreach |
| 13 | Who owns database-write approval (Node 11 policy) vs outreach approval (Node 12)? | Two distinct controls required |
| 14 | Who defines and approves evidence requirements for each opportunity type? | Needed for lead classification |
| 15 | Does a separate JavaScript simulator exist, and what are its three proposed paths? | Needed to scope simulator test coverage |

## 3. Missing information (not invented)

- The master taxonomy document (40 parents, 260 subcategories) — missing from the repository.
- Any evidence of software installation.
- Any n8n workflow JSON.
- Any API keys or credentials (none exist and none will be added).
- Any database file or schema.
- Any test suite or test data.

## 4. Items requiring stakeholder approval

- The overall architecture (six modules, 15-node workflow).
- The taxonomy source and contents.
- The software list and any installations.
- Any provider, AI model, or workflow activation.
- Any outreach campaign or message.

## 5. How to resolve

Please review this document and answer the open questions, or supply the missing documents/files. No implementation work will begin until these are clarified and approved.
