# 04 — Master Business Taxonomy

**Project:** AI Growth Website Development OS  
**Status:** Proposed — nothing verified in the repository.  
**Date:** 2026-12-27

## Purpose

Defines the design of the master business taxonomy used to classify and organise discovered businesses. The taxonomy is intended to support country → state → city → parent category → subcategory drill-down, plus primary/secondary classifications, websites, social profiles, contact details, and service opportunities.

## 1. Canonical source document (not found)

The user's canonical document is:

**"AI Growth OS V4 – Master Business Categories"**

It is described as containing **40 parent business groups** and **260 subcategories**.

### Verification result

This document was **not found** in the project directory (`D:\AI GROWTH WEBSITE DEVELOPMENT OS`), which was empty. The 40 parent category names were not supplied in this session. No file containing 260 subcategory entries exists in the project.

**Therefore: the complete subcategory list is missing.** No entries have been fabricated. No list has been claimed as user-approved. This doc records the intended design only.

## 2. Intended taxonomy design

| Field | Purpose | Example |
|-------|---------|---------|
| country | Country of the business | India |
| state | Indian state / union territory | Maharashtra |
| city | City within the state | Mumbai |
| parent_category | One of 40 parent business groups | Professional services |
| subcategory | One of 260 specific business types | Accountants |
| business_name | Name of the business | Example & Co. |
| primary_classification | Main category assigned | Professional services |
| secondary_classification | Additional relevant category | Financial services |
| business_website | Website URL, if any | https://example.co.in |
| social_profiles | Linked social profile URLs | … |
| contact_details | Phone, email, address | … |
| service_opportunities | Website / SEO / digital marketing gaps | … |

## 3. Hierarchy

```
India
  └─ Maharashtra
        └─ Mumbai
              ├─ Professional services
              │     ├─ Accountants
              │     ├─ Lawyers
              │     └─ …
              ├─ Trades
              │     ├─ Electricians
              │     ├─ Plumbers
              │     └─ …
              └─ …
```

The 40 parent categories and 260 subcategories are intended to populate this tree. Until the source document is located, the tree is empty.

## 4. Classification rules (proposed)

- Each business is assigned one **primary** classification (parent + subcategory).
- A business may also have a **secondary** classification where it genuinely fits a second category.
- Classification is proposed to use Gemma (AI) with human review — not yet implemented.
- A business with no clear category is left unclassified, not guessed.

## 5. Agency opportunity classification

Every discovered business is assigned one of four agency opportunity types. A business without a website and a business with a poor website remain separate opportunity types; they are not mixed into one generic lead category.

| # | Opportunity type | Definition | Evidence required |
|---|------------------|------------|-------------------|
| 01 | Website development | No website found; website unavailable or broken; no important business functionality; business needs a new website. | Website status not_found / unverified / unavailable_or_broken; discovery source record. |
| 02 | Website redesign | Outdated design; poor mobile usability; slow website; poor navigation or user experience. | Website audit findings (design/mobile/speed/UX). |
| 03 | SEO services | Missing metadata; weak local SEO; technical SEO problems; poor search visibility supported by evidence. | SEO audit findings with evidence (titles, meta, headings, technical, local). |
| 04 | Digital marketing | Limited online presence; weak social media activity; limited content marketing; advertising and lead-generation opportunities. | Social profile audit; content audit; presence audit. |

Each detected opportunity is recorded with the evidence that supports it. These are proposed classifications, not verified data.

## 6. Service opportunities (legacy — superseded by section 5)

Each taxonomy leaf can imply service opportunities:

| Subcategory example | Likely service opportunities |
|---------------------|------------------------------|
| Business with no website | Website development (01) |
| Outdated website | Website redesign (02) |
| Slow site | SEO services (03) |
| Weak local presence | SEO services (03) |
| Inactive social | Digital marketing (04) |

These are proposed associations, not verified data.

## 7. What is missing (not invented)

- The exact names of the 40 parent categories.
- The complete list of 260 subcategories.
- Any mapping from subcategory to service opportunities.
- Evidence requirements per opportunity type have not been validated against real data.

## 8. Open questions

- Where is the canonical "AI Growth OS V4 – Master Business Categories" document?
- If it does not exist yet, who will supply the 40 parent names and 260 subcategories?
- Who approves the taxonomy before it is used in discovery and classification?
- Who defines and approves the evidence requirements for each opportunity type?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).
