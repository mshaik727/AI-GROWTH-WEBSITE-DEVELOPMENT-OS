# 17 — Testing and Validation

**Project:** AI Growth Website Development OS  
**Status:** Proposed — nothing verified in the repository.  
**Date:** 2026-12-27

## Purpose

Describes how the system is intended to be tested and validated. No tests exist yet; nothing has been validated.

## 1. Testing principles

| Principle | Requirement |
|-----------|-------------|
| No live API calls in mock tests | All tests use synthetic/mock data only |
| Zero-cost rule | Testing must not incur charges |
| No destructive database tests | Existing records, IDs, timestamps preserved |
| No unapproved activation | No workflow/model/provider activated for testing without approval |
| Evidence-based | Every test result must record what was tested and the outcome |

## 2. Proposed test areas

| Area | What to test | Data used |
|------|--------------|-----------|
| Discovery source queries | Query construction, response parsing | Mock source responses |
| Data normalisation | Phone, address, name formats | Synthetic records |
| Duplicate detection | Matching by phone/email/website/name+address | Synthetic duplicate pairs |
| Qualification rule | Phone OR email OR social required | Synthetic leads (pass and fail cases) |
| Opportunity detection | Website/SEO/social/content triggers | Synthetic website audit results |
| Lead scoring | Score computation and ranking | Synthetic scored leads |
| Safe upsert | Insert vs update; history preservation | Synthetic DB records |
| Human review gate | No outreach without approval | Simulated approval/rejection |
| Report generation | Report contains automated vs human-review distinction | Synthetic findings |

## 3. Simulator tests (scope note)

A separate JavaScript simulator tests the three proposed workflow paths but does **not** prove actual n8n compatibility. Simulator results are indicative only.

## 4. Future test plan (structural, branch, error, data-preservation)

| Test type | What to test |
|-----------|--------------|
| Structural checks | Node order and connections match the 15-node specification |
| Invalid-input validation | Node 02 rejects invalid or missing configuration |
| Error handling | Per-source failure in Node 04 does not stop the run |
| Branch testing | Both TRUE and FALSE paths from Node 12 (→ 13 → 14, and → 15 → 14) |
| Data preservation | Node 11 upsert preserves original created-at and IDs |
| No silent drops | No node silently drops records |
| No auto-approve | Node 12 does not approve without human action |
| Zero-cost | No live API calls during mock tests; synthetic data only |

## 5. What must not happen in testing

- No calls to Google Places, Geoapify, OpenStreetMap, Foursquare, HERE, TomTom, Bright Data, LangSearch, or any other provider.
- No calls to Qwen, Gemma, OpenRouter, FreeLLMAPI, or any AI model API.
- No real emails, WhatsApp messages, phone calls, or social posts.
- No writes to a real database that could alter existing records (none exist yet, but rule applies going forward).

## 6. Validation gates

Before any item moves from proposed to implemented:

1. Stakeholder reviews the design doc.
2. Required software is confirmed installed (or a decision is made not to use it).
3. A mock test passes using synthetic data.
4. Human approval is given to implement (not activate).
5. Separate approval is given to activate any workflow/model/provider.

## 7. What is not verified

- No test suite exists.
- No test data exists.
- No CI pipeline exists.
- No tests have been run.

## 8. Open questions

- What test framework should be used (if any)?
- Where should test data live?
- Who signs off on test results?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).
