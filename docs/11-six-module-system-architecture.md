# 11 — Six-Module System Architecture

**Project:** AI Growth Website Development OS  
**Status:** Proposed — nothing verified in the repository.  
**Date:** 2026-12-27

## Purpose

Describes the six proposed modules of the system, their responsibilities, inputs, outputs, dependencies, and interactions. Nothing has been built.

## 2. The six modules

| # | Module | Responsibility |
|---|--------|----------------|
| 1 | Business Discovery | Find businesses across India by state, city, and category |
| 2 | Data Processing | Normalise, deduplicate, and verify business records |
| 3 | Business Intelligence | Classify businesses, assess websites and SEO, detect opportunities |
| 4 | Lead Intelligence | Score and qualify leads, prioritise outreach |
| 5 | Lead Management | Store, track, and manage lead records through the funnel |
| 6 | Marketing Automation | Draft outreach, manage follow-ups, prepare proposals |

## 3. Module details

### Module 1 — Business Discovery

- **Responsibility:** Iterate India → state → city → category → business; collect business data from proposed sources.
- **Inputs:** States, cities, categories, discovery source configuration.
- **Outputs:** Raw business records (name, address, phone, email, website, social, category, source, status).
- **Dependencies:** Discovery sources (Google Places, Geoapify, OSM, Foursquare, HERE, TomTom, Bright Data, LangSearch — all proposed/unverified).
- **Interactions:** Sends raw records to Module 2.

### Module 2 — Data Processing

- **Responsibility:** Normalise phones/addresses/names; detect and merge duplicates; verify contacts.
- **Inputs:** Raw business records from Module 1.
- **Outputs:** Normalised, deduplicated business records.
- **Dependencies:** Qwen (proposed) for entity matching.
- **Interactions:** Sends cleaned records to Module 3.

### Module 3 — Business Intelligence

- **Responsibility:** Classify businesses (primary/secondary); assess website and digital presence; detect website/SEO/social/content opportunities.
- **Inputs:** Cleaned business records from Module 2.
- **Outputs:** Classified records with opportunity tags and audit findings.
- **Dependencies:** Gemma (proposed) for classification and SEO analysis; audit tooling (proposed).
- **Interactions:** Sends opportunity-assessed records to Module 4.

### Module 4 — Lead Intelligence

- **Responsibility:** Apply qualification rule (phone OR email OR social); score opportunities; prioritise leads.
- **Inputs:** Classified records from Module 3.
- **Outputs:** Qualified, scored, prioritised leads.
- **Dependencies:** Scoring model (not defined).
- **Interactions:** Sends qualified leads to Module 5 and to human review.

### Module 5 — Lead Management

- **Responsibility:** Store lead records; track status through the funnel (new → contacted → proposal → client → retained).
- **Inputs:** Qualified leads from Module 4.
- **Outputs:** Managed lead pipeline.
- **Dependencies:** SQLite database (proposed, preserved).
- **Interactions:** Feeds approved leads to Module 6 for outreach.

### Module 6 — Marketing Automation

- **Responsibility:** Draft outreach (email, WhatsApp, social, phone tasks), manage follow-ups, prepare proposals and audit reports.
- **Inputs:** Approved leads from Module 5.
- **Outputs:** Draft messages, follow-up tasks, proposals.
- **Dependencies:** n8n (proposed) as orchestration layer.
- **Interactions:** All sends require human approval.

## 4. Data flow

```
Module 1 Discovery
       ↓ (raw records)
Module 2 Data Processing
       ↓ (cleaned records)
Module 3 Business Intelligence
       ↓ (classified + opportunities)
Module 4 Lead Intelligence
       ↓ (qualified + scored + prioritised)
Module 5 Lead Management
       ↓ (approved leads)
Module 6 Marketing Automation
       ↓ (human-approved outreach)
Client acquired → Project delivery → Reporting → Retention
```

Human review gates occur at Module 4 (qualification) and before any Module 6 send.

## 5. Database

SQLite is the proposed data store. Existing records, IDs, timestamps, and audit history must be preserved. No destructive migrations. No Docker, Redis, or PostgreSQL.

## 6. What is not verified

- No module has been implemented.
- No database exists.
- No inter-module interfaces are defined.
- No n8n workflows are active.

## 7. Open questions

- Which module is built first?
- How do modules communicate (direct database, file queue, n8n)?
- Who owns each module's implementation?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).
