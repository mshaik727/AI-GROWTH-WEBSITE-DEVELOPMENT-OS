# 03 — Target Market and Business Categories

**Project:** AI Growth Website Development OS  
**Status:** Proposed — nothing verified in the repository.  
**Date:** 2026-12-27

## Purpose

Defines the target market (businesses the agency serves) and the business categories used for discovery and classification. All content is proposed; no categories have been loaded into any system.

## 1. Geographic focus

The system discovers businesses across **India**, structured as:

**India → State → City → Business Category → Business**

This hierarchy supports discovery, reporting, and local SEO targeting.

## 2. Target customers (repeated for reference)

Businesses that:

- Do not have a website
- Have an outdated website
- Have a poorly designed website
- Have a slow or mobile-unfriendly website
- Have weak SEO
- Have poor online visibility
- Have an inactive or weak social media presence
- Need better online lead generation

### Exclusions

- Retail-shop-only businesses are excluded.
- Restaurants, hotels, manufacturers, wholesalers, distributors, and other product-selling businesses are **not** automatically excluded simply because they sell products. They are eligible if they fit the target profile above.

## 3. Business categories

The system uses a two-level taxonomy:

- **Parent category** (40 groups) — e.g., professional services, trades, hospitality, healthcare, education, automotive, real estate, etc.
- **Subcategory** (260 entries) — more specific business types within each parent.

### Status of category data

The canonical document "AI Growth OS V4 – Master Business Categories" was **not found** in the project directory. The 40 parent category names were not supplied in this session, and the 260 subcategory entries were not found in any project file.

**The complete subcategory list is documented as missing.** No entries have been fabricated, and no list has been claimed as user-approved. The taxonomy structure below is the intended design only.

### Intended taxonomy structure

| Level | Field | Description |
|-------|-------|-------------|
| Country | country | India |
| State | state | Indian state/union territory |
| City | city | City within the state |
| Parent category | parent_category | One of 40 business groups |
| Subcategory | subcategory | One of 260 specific business types |

### Example (illustrative only — not verified data)

| Country | State | City | Parent category | Subcategory |
|---------|-------|------|-----------------|-------------|
| India | Maharashtra | Mumbai | Professional services | Accountants |
| India | Karnataka | Bengaluru | Trades | Electricians |
| India | Delhi | New Delhi | Healthcare | Dental clinics |

The examples above are for structural illustration only and must not be treated as real discovered businesses.

## 4. Business record fields

Each discovered business record is intended to carry:

- Country
- State
- City
- Parent category
- Subcategory
- Primary business classification
- Secondary business classification
- Business name
- Business website
- Social profiles
- Contact details (phone, email, address)
- Service opportunities (website, SEO, digital marketing, etc.)
- Discovery source
- Discovery status (found / not_found / unverified / unavailable_or_broken)
- Lead qualification status

## 5. Classification approach

- Primary classification: the main business category the business fits.
- Secondary classification: an additional relevant category where applicable.
- Classification is proposed to be assisted by AI (Gemma) with human review — see AI models doc.
- No classification has been implemented or tested.

## 6. Open questions

- What are the exact 40 parent category names?
- Where is the master taxonomy document stored (if it exists)?
- Who approves the 260 subcategory list before it is loaded?
- Are there Indian states/territories to prioritise or exclude for initial discovery?

These are listed in [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).
