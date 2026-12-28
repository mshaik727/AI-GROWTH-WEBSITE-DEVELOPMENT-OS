# 05 — Business Discovery System

**Project:** AI Growth Website Development OS  
**Status:** Proposed — nothing verified in the repository.  
**Date:** 2026-12-27

## Purpose

Describes how the system is intended to discover businesses across India, with or without websites, and turn them into qualified leads. All of this is proposed; nothing has been built or tested.

## 1. Discovery flow

```
India → State → City → Business Category → Business → Website & Digital Marketing Opportunity → Qualified Lead
```

The system is intended to:

1. Iterate over Indian states and cities.
2. For each city, query business data by parent category and subcategory.
3. For each business found, determine whether it has a website.
4. Assess the website and digital presence (audit system).
5. Score and qualify the lead (lead intelligence).
6. Route to human review and approval.

## 2. Website statuses (accurate, not assumed)

A missing website in a data provider's response is **not** proof that a business has no website. The system is intended to use these statuses:

| Status | Meaning | Evidence required |
|--------|---------|-------------------|
| found | Website located and reachable | HTTP response / page content |
| not_found | Website checked and confirmed absent | Provider confirms no website; manual check |
| unverified | Website presence unknown / could not be checked | No conclusive evidence either way |
| unavailable_or_broken | Website exists but does not load or is broken | HTTP error / failed page load evidence |

A business must not be labelled "no website" solely because a provider did not return one.

## 3. Proposed discovery sources (NOT approved)

The following sources are proposed only. None are confirmed integrations. Availability, pricing, terms, and limits must be verified before activation. Unknown or paid services must remain disabled.

| Source | Proposed use | Status |
|--------|--------------|--------|
| Google Places | Business listings by category and location | Proposed — unverified |
| Geoapify | Place search and geocoding | Proposed — unverified |
| OpenStreetMap | Business and POI data | Proposed — unverified |
| Foursquare | Business venues and categories | Proposed — unverified |
| HERE | Location and place data | Proposed — unverified |
| TomTom | Maps, search, business data | Proposed — unverified |
| Bright Data | Web data collection | Proposed — unverified (likely paid) |
| LangSearch | Search-based discovery | Proposed — unverified |

**Default-deny rule:** No source is activated until pricing, terms, and limits are verified and approved. Any source with unknown pricing or a card requirement remains disabled.

## 4. Supporting both business types

The discovery system handles:

- **Businesses with websites:** proceed to website and SEO audit.
- **Businesses without websites:** flagged as website-development opportunities; proceed to lead qualification based on contact availability.

## 5. Agency opportunity classification

Every discovered business is assigned one of four agency opportunity types. A business without a website and a business with a poor website remain separate opportunity types; they are not mixed into one generic lead category.

| # | Opportunity type | Definition | Evidence required |
|---|------------------|------------|-------------------|
| 01 | Website development | No website found; website unavailable or broken; no important business functionality; business needs a new website. | Website status not_found / unverified / unavailable_or_broken; discovery source record. |
| 02 | Website redesign | Outdated design; poor mobile usability; slow website; poor navigation or user experience. | Website audit findings (design/mobile/speed/UX). |
| 03 | SEO services | Missing metadata; weak local SEO; technical SEO problems; poor search visibility supported by evidence. | SEO audit findings with evidence (titles, meta, headings, technical, local). |
| 04 | Digital marketing | Limited online presence; weak social media activity; limited content marketing; advertising and lead-generation opportunities. | Social profile audit; content audit; presence audit. |

Each detected opportunity is recorded with the evidence that supports it. These are proposed classifications, not verified data.

## 6. Data captured per discovery

For each business, the system attempts to capture:

- Business name
- Address (street, city, state, country)
- Phone number
- Email
- Website URL (if any)
- Social profile URLs
- Category (parent + subcategory)
- Discovery source
- Discovery status (found / not_found / unverified / unavailable_or_broken)
- Timestamp of discovery

## 7. Evidence and sourcing

Every discovered business record must record:
- Which source provided the data.
- When it was discovered.
- Whether the website status is found, not_found, unverified, or unavailable_or_broken.
- What evidence supports the website status.

No business record may be created without at least a source and timestamp.

## 8. What is not verified

- No discovery source has been integrated.
- No API keys exist (and none will be stored in documentation).
- No discovery has been run against any real location.
- No pricing or rate limits have been confirmed.

## 9. Open questions

- Which discovery sources does the stakeholder want to evaluate first?
- What is the monthly discovery volume target (states, cities, categories)?
- Are there specific Indian states or cities to pilot?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).

---

## 10. Multi-source search implementation register (2026-12-29)
The detailed provider inventory, n8n adapter pattern, normalized record contract, contact-data rules, zero-cost gate and acceptance tests are maintained in [docs/20-multi-source-search-registry.md](20-multi-source-search-registry.md).

Practical first sources are OpenStreetMap Overpass, LangSearch (only after its current free allowance and card/payment conditions are verified), locally self-hosted SearXNG, Wikidata, Google Alerts RSS where available, and approved CSV/XLSX imports. Foursquare OS Places, Overture Maps, data.gov.in and OpenCity are dataset/import adapters, not assumed unlimited live APIs. Google Search and Google Maps remain human-assisted research in this design; do not scrape their result pages or treat Maps Platform as an unlimited free API.

All providers remain proposed/disabled until the per-provider pricing, card requirement, terms, quotas, commercial-use rights and rate limits are documented. The registry supersedes the older discovery-source examples above where they conflict.
