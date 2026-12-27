# 16 — Security, Privacy and Zero-Cost Policy

**Project:** AI Growth Website Development OS  
**Status:** Proposed policy — nothing verified in the repository.  
**Date:** 2026-12-27

## Purpose

States mandatory security, privacy, and cost rules for the AI Growth Website Development OS. These rules are non-negotiable and apply to all implementation work.

## 1. Zero-cost rules (mandatory)

| Rule | Requirement |
|------|-------------|
| ₹0 budget | No money may be spent on any service, model, or tool |
| No paid services | Only free-under-intended-use software may be used |
| No paid fallback models | No paid model as a fallback for any free model |
| No card-dependent services | No service requiring a credit card, even for a "free trial" |
| No unexpected charges | No service that could charge without explicit approval |
| Unknown pricing = disabled | Any service with unverified pricing remains off |
| Default-deny provider gate | Providers are off by default; enabled only after verification and approval |
| No external API calls during mock tests | Tests use synthetic/mock data only |

## 2. No-technology list (mandatory)

- No Docker
- No Ollama
- No Redis
- No PostgreSQL
- SQLite is preserved; no unauthorised database deletion, reset, or destructive migration
- Existing records, IDs, timestamps, and audit history are preserved

## 3. Secrets rule (mandatory)

- No API keys, passwords, tokens, credentials, or other secrets in documentation.
- No secrets in Git.
- Secrets, if needed at runtime, must be handled outside this documentation (e.g., environment variables not committed).

## 4. Workflow and model activation (mandatory)

- No n8n workflow is activated without approval.
- No AI model is activated without verification of availability, free usage, and limits.
- No provider is activated without verification of pricing, terms, and limits.

## 5. Outreach consent and privacy (mandatory)

- All outreach is draft-only; human approval required before sending.
- Consent must be respected; opt-outs honoured immediately and permanently.
- Applicable Indian communication and privacy rules must be confirmed before outreach begins (legal counsel recommended).
- Personal data (phone, email, name, address) handled per applicable privacy rules.

## 6. What is not verified

- No security audit has been performed.
- No access controls are implemented.
- No encryption at rest or in transit is configured.
- No compliance review against Indian law has been done.

## 7. Open questions

- Who is the security owner for this project?
- Which Indian laws/regulations apply to the planned outreach?
- Where are runtime secrets stored (if ever needed)?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).
