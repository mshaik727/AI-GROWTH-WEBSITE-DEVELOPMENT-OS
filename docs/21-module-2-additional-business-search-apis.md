# Module 2 — Additional Business Search API Adapters

**Project:** AI GROWTH WEBSITE DEVELOPMENT OS  
**Module:** Lead Generation Module 2  
**Target market:** India-first; global-capable providers retained for later expansion  
**Status:** The workflow export now contains 18 source branches: the six existing API providers plus twelve additional source branches. New optional branches have enable gates and are OFF by default. HTTP/RSS adapters are implemented for selected services; Overture, Foursquare OS Places, OpenCity and CSV/XLSX remain adapter contracts pending dataset/file ingestion components. No new source is credentialed, live-tested, or production-activated. Pagination, quota controls and end-to-end testing remain incomplete.

## 1. Design rule

Each provider below must have its own clearly named n8n source branch and source-specific request/response mapping. All branches converge only after source-level error handling into the shared pipeline:

`Normalize → Validate → Preserve provenance → Merge → Deduplicate → Website/contact enrichment → Opportunity scoring → Human review → Approved persistence`

A failed, rate-limited, unconfigured, or quota-exhausted provider must not stop other branches. Keep provider-specific request limits, timeouts, bounded retries, circuit-breaker state, and run metrics. Never silently fall back to a paid provider.

## 2. Additional API source register

| Source ID | API/provider | Primary role | n8n branch / adapter | Activation classification |
|---|---|---|---|---|
| SRC-16 | Mappls / MapmyIndia Nearby API | India-focused nearby POI discovery by category/keyword and location | `SRC-16 Mappls Nearby Search` — HTTP Request | API/key and product access required. Commercial/free allowance must be confirmed in Mappls Console and contract before use. |
| SRC-17 | Mappls / MapmyIndia Text Search API | India-focused text/keyword business and place discovery; supports India region and location bias | `SRC-17 Mappls Text Search` — HTTP Request | API/key and product access required. Do not assume unlimited or free commercial use. |
| SRC-18 | Geoapify Places API | Global category-based POI search using location/radius or area | `SRC-18 Geoapify Places Search` — HTTP Request | Published free allowance: 3,000 credits/day; credit consumption depends on returned places. Confirm current plan, commercial-use terms, card requirement, and overage controls. Keep disabled if spend can occur. |
| SRC-19 | Foursquare Places API (current API) | Global place search and details enrichment | `SRC-19 Foursquare Places Search` — HTTP Request | Pricing page advertises a limited free Pro-call allowance; usage after the free threshold is paid. Set a hard quota and billing safeguard; disabled by default under ₹0 policy. Do not build against deprecated legacy V3 endpoints. |
| SRC-20 | Google Places API (New) | Place Text Search, Nearby Search, Place Details | `SRC-20 Google Places New Search` — HTTP Request | Google publishes India-specific free usage caps for some SKUs and a limited demo key. Billing/account and SKU-specific pricing still apply. Do not treat as a guaranteed ₹0 bulk source; disable unless the exact usage is proven no-charge and billing is blocked. |
| SRC-21 | TomTom Places Search / Search API | Global POI and fuzzy text search | `SRC-21 TomTom Places Search` — HTTP Request | Developer evaluation usage is offered; verify current quota, payment requirements, commercial rights, and overage behavior before activation. |
| SRC-22 | HERE Geocoding & Search | Global POI discovery and place/geocoding enrichment | `SRC-22 HERE Discover Search` — HTTP Request | Candidate only. Verify current official plan, India coverage, free monthly allowance, storage/retention rights, payment method and overage behavior before activation. |
| SRC-23 | Official directory/marketplace partner APIs (Justdial, IndiaMART, TradeIndia and others) | India business listings and supplier/company discovery where an authorised API/feed/export is actually granted | Separate provider branch for each contracted API; do not combine providers into one generic scraper | Partner/contract gated. No public API availability is assumed. No scraping, login automation, CAPTCHA bypass, or access-control circumvention. |

### Official documentation starting points

- Mappls Nearby API: https://developer.mappls.com/mapping/nearby-api/
- Mappls Text Search API: https://developer.mappls.com/documentation/sdk/rest-apis/mappls-textsearch-api/readme/
- Geoapify Places API: https://www.geoapify.com/places-api/
- Foursquare Places API pricing: https://foursquare.com/pricing/
- Foursquare API changes: https://docs.foursquare.com/developer/reference/upcoming-changes
- Google Places API (New): https://developers.google.com/maps/documentation/places/web-service
- Google India pricing: https://developers.google.com/maps/billing-and-pricing/pricing-india
- TomTom Search API: https://docs.tomtom.com/search-api/documentation/product-information/introduction
- HERE developer portal: https://developer.here.com/

These links are implementation references, not proof of the user's eligibility, current quota, or free commercial usage. Re-check official pricing and terms immediately before enabling each source.

## 3. Recommended execution priority

### Tier A — test first with zero-cost safeguards
1. OpenStreetMap Overpass (existing SRC-01; public endpoint fair-use only).
2. Wikidata SPARQL (existing SRC-04).
3. User-provided CSV/XLSX and licensed dataset imports (existing SRC-15).
4. Mappls SRC-16/SRC-17 only after confirming a usable no-charge quota and permitted commercial use.
5. Geoapify SRC-18 only after verifying free-plan eligibility and disabling all overage/billing paths.

### Tier B — optional, limited or paid-risk sources
- Foursquare SRC-19.
- Google Places SRC-20.
- TomTom SRC-21.
- HERE SRC-22.

These remain OFF unless the exact account plan and request volume are approved as zero-cost. A free evaluation or a free first-call allowance is not equivalent to a free production source.

### Tier C — contract/manual only
- Justdial, IndiaMART, TradeIndia and other directories: authorised API, partner feed, licensed export, or human-assisted research only.

## 4. Environment configuration contract

Add explicit provider flags and secrets to `api/.env.example` only. Never commit the real `api/.env`, keys, access tokens, or credential values.

Suggested variables (all disabled/blank by default):

```dotenv
MAPPLS_ENABLED=false
MAPPLS_API_KEY=
GEOAPIFY_ENABLED=false
GEOAPIFY_API_KEY=
FOURSQUARE_ENABLED=false
FOURSQUARE_API_KEY=
GOOGLE_PLACES_ENABLED=false
GOOGLE_MAPS_API_KEY=
TOMTOM_ENABLED=false
TOMTOM_API_KEY=
HERE_ENABLED=false
HERE_API_KEY=
```

Provider activation must require all of:
- `ALLOW_LIVE_PROVIDERS=true`
- `ALLOW_EXTERNAL_API_CALLS=true`
- provider-specific `*_ENABLED=true`
- an explicit per-provider quota/request cap
- a verified no-charge plan for the intended usage
- secret redaction in logs and errors

The zero-cost rule overrides a provider's own default. If overage cannot be blocked or safely bounded, keep the provider disabled. Do not weaken existing default-deny safety gates merely to make a provider connect.

## 5. Common output and provenance contract

Every provider adapter must map to the existing canonical business record fields and append a source observation. Minimum source observation:

```json
{
  "source_id": "SRC-16",
  "source_record_id": null,
  "source_url": null,
  "retrieved_at": null,
  "licence_or_terms_reference": null
}
```

Keep provider-native IDs, category, raw source URL, retrieval timestamp, and attribution/terms reference. Preserve multiple source observations for one business. Do not overwrite a verified field with a lower-confidence value. Missing website, phone, email, or address remains null; it must not cause the business to be discarded.

## 6. n8n node naming convention

Use one source-specific branch per API:
- `SRC-16 | Mappls | Build Nearby Query`
- `SRC-16 | Mappls | HTTP Search`
- `SRC-16 | Mappls | Normalize Results`
- Repeat the same three-node pattern for each provider, with source ID and provider name changed.

Use a shared `Merge | Collect Source Results` stage only after each branch has handled provider-specific pagination, rate limits, errors, and response mapping. Do not create a separate copy of the entire downstream pipeline for every provider.

AI nodes are downstream enrichment/qualification helpers only. Bulk source discovery must continue when an AI provider is unavailable or has exhausted its free quota.

## 7. Validation checklist before marking any adapter operational

- [ ] Official API documentation and endpoint version confirmed.
- [ ] India coverage and relevant business categories tested.
- [ ] Account eligibility, key access and commercial-use rights confirmed.
- [ ] Free quota, request limits, payment-card requirement and overage behavior verified.
- [ ] No-charge hard cap and provider kill switch implemented.
- [ ] Request schema, pagination, response schema and attribution mapped.
- [ ] Rate limiting, timeout, bounded retry and circuit breaker tested.
- [ ] Fixture-based success, empty result, malformed response, 401/403, 429 and 5xx tests pass.
- [ ] Duplicate records preserve all source observations.
- [ ] No API key appears in workflow export, Git history, logs or error output.
- [ ] Live request is tested only after explicit approval.

**Current status:** design registry only. No source is live or operational until its adapter is implemented and the above checks pass.


## 8. Additional sources added to the workflow export

The Module 2 workflow JSON now represents the following additional sources as separate gated branches:

| Source ID | Source | Workflow implementation | Current limitation |
|---|---|---|---|
| SRC-01 | OpenStreetMap Overpass | HTTP POST Overpass QL query and normalizer | Shared endpoint fair-use; narrow queries and low concurrency only |
| SRC-04 | Wikidata SPARQL | SPARQL HTTP query and normalizer | Sparse coverage; query needs optimization and testing |
| SRC-02 | LangSearch | Web Search API HTTP request and normalizer | Requires key; verify free allowance/payment terms |
| SRC-03 | SearXNG | HTTP request to configured self-hosted instance | Requires local instance and JSON format enabled |
| SRC-06 | Overture Maps | Dataset adapter contract branch | Requires DuckDB/Parquet query adapter; not a native n8n API |
| SRC-05 | Foursquare OS Places | Dataset adapter contract branch | Requires Places Portal token and Iceberg-compatible query adapter |
| SRC-07 | data.gov.in | Resource API HTTP request | Requires resource ID/API key and dataset-level relevance/licence review |
| SRC-08 | OpenCity Bengaluru | Dataset adapter contract branch | Requires selected dataset and parser |
| SRC-09 | Google Alerts RSS | RSS Feed Read branch | Requires user-created RSS alert URL |
| SRC-15 | CSV/XLSX imports | File-import adapter contract branch | Requires controlled binary upload/file parser |
| SRC-11 | Common Crawl | CDX index HTTP request | Requires crawl index URL and narrow URL pattern; enrichment only |
| SRC-12 | Internet Archive | CDX HTTP request | Requires URL pattern; historical data only |

All twelve branches are individually gated by environment flags and feed a shared 18-input append Merge after normalization. Their flags must remain false until their access, cost, legal and operational requirements are confirmed. The dataset adapter contract nodes intentionally return `not_configured`; they do not claim that a DuckDB/Iceberg/file ingestion service exists.

## 9. Verification status of expanded workflow

- Workflow JSON structure parsed and connection targets checked.
- Code-node JavaScript syntax checked after correction.
- No live API calls were made during repository updates.
- No n8n import, execution, pagination, quota, or provider fixture tests have been completed.
- Workflow remains inactive. Do not describe all 18 sources as operational yet.
