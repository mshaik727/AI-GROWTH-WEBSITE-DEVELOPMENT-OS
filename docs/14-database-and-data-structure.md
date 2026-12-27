# 14 — Database and Data Structure

**Project:** AI Growth Website Development OS  
**Status:** Proposed — nothing verified in the repository.  
**Date:** 2026-12-27

## Purpose

Describes the proposed database design and data structures. SQLite is the proposed and preserved data store. No database file exists yet.

## 1. Database engine

- **Proposed:** SQLite.
- **Constraints:** No Docker, no Redis, no PostgreSQL. Existing records, IDs, timestamps, and audit history must be preserved. No unauthorised destructive database deletion, reset, or migration.
- **Status:** Not installed, not configured, not created.

## 2. Proposed core tables

| Table | Purpose | Key fields (proposed) |
|-------|---------|----------------------|
| businesses | Discovered business records | id, name, address, city, state, country, phone, email, website, social_profiles, parent_category, subcategory, primary_classification, secondary_classification, discovery_source, discovery_status, website_status, created_at, updated_at |
| leads | Qualified lead records | id, business_id, contact_method (phone/email/social), qualification_status, score, priority, human_approved, approved_at, created_at, updated_at |
| opportunities | Detected service opportunities | id, lead_id, opportunity_type (website/seo/local_seo/social/content/leadgen), evidence, status |
| audit_findings | Website/SEO audit results | id, lead_id, area, finding_type (automated/human_review/not_checked), detail, evidence, priority |
| discovery_runs | Each discovery run log | id, state, city, categories, sources, started_at, finished_at, record_count, status |
| outreach_log | Drafts and sends (human-approved) | id, lead_id, channel, draft_content, sent_at, approved_by, response |

## 3. Field notes

- `discovery_status`: found / not_found / unverified / unavailable_or_broken.
- `website_status`: found / not_found / unverified / unavailable_or_broken.
- `contact_method`: phone / email / social (qualification rule requires at least one).
- `qualification_status`: qualified / not_qualified / pending_review / approved / rejected.
- Timestamps: created_at and updated_at are preserved; created_at is never overwritten on update.

## 4. Preservation rules (mandatory)

- No deletion of existing records.
- No reset of IDs or timestamps.
- No destructive migrations.
- Audit history is preserved on upsert (new version or history table, not overwrite).

## 5. What is not verified

- No database file exists.
- No schema has been created.
- No SQL has been written.
- SQLite may not be installed.

## 6. Open questions

- What is the exact schema, including data types and constraints?
- Where should the SQLite file live?
- How are backups handled?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).
