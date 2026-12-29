# Multi-Source Search Registry
**Project:** AI Growth Website Development OS  
**Revision:** 2026-12-30  
**Status:** Module 2 contains 18 independent source branches: 8 API-key sources and 10 no-API-key sources. The workflow remains inactive and no provider is claimed live-tested or production-operational. OpenCity CKAN metadata search and token-protected CSV/XLSX upload routes are implemented; The local DuckDB adapter service for Overture and Foursquare OS Places is now included under `api/adapters`; it still needs local installation, a Foursquare Places Portal token and live query tests.

## 1. Purpose
Discover legitimate business prospects for website development, redesign, SEO, local SEO, e-commerce and digital marketing. Initial geographic pilot: Bengaluru, India; city, locality, category and keywords remain configurable.

## 2. Practical provider register

| ID | Provider / source | n8n integration | Data/use | Cost and activation gate |
|---|---|---|---|---|
| SRC-01 | OpenStreetMap Overpass API | HTTP Request | Business/POI name, category, location, public tags; phone/email/website only when mapped | Open data; respect OSM attribution, Overpass fair-use and rate limits. Do not use public instances for heavy production bulk workloads. |
| SRC-02 | LangSearch | HTTP Request; optional official MCP where supported | Web search results, snippets, source URLs and page context; discover official business contact pages | Conditional free allowance, not unlimited. Verify current plan, daily/token limits, card requirement and terms before enabling. Disable if any payment method or charge is required. |
| SRC-03 | SearXNG (self-hosted) | HTTP Request to own instance | Metasearch across configured upstream engines | Software is open source; hosting, electricity and upstream access are not automatically free. Use existing local machine only; obey each upstream's terms and rate limits. |
| SRC-04 | Wikidata Query Service / SPARQL | HTTP Request | Structured organisation/place facts and identifiers | Public service; query limits and data licensing/attribution apply. Not a comprehensive business directory. |
| SRC-05 | Foursquare Open Source Places (OS Places) | HTTP Request to local Iceberg adapter | Place records from published open dataset | Dataset terms, attribution, version and commercial-use rights must be checked for each release. Do not assume a free unlimited API. |
| SRC-06 | Overture Maps | HTTP Request to local DuckDB/GeoParquet adapter | Places and geospatial business records | Open dataset; check release-specific licence, attribution, coverage and update cadence. |
| SRC-07 | data.gov.in | HTTP Request / dataset import | Indian public datasets and sector/business-related data where published | Dataset/API-specific terms, key requirements and reuse licence must be checked. |
| SRC-08 | OpenCity Bengaluru | Public CKAN package-search API | Bengaluru civic and public dataset metadata; not necessarily business leads | Dataset-specific licence, attribution, completeness and update frequency apply. |
| SRC-09 | Google Alerts RSS (where an RSS feed is available) | RSS Feed Read / Trigger | New public mentions, business launches and sector news | Free monitoring; coverage and feed availability are not guaranteed. |
| SRC-10 | GitHub Search API | HTTP Request | Discover open-source audit, crawler and enrichment tools; not a general business lead source | Public API rate limits and GitHub terms apply. |
| SRC-11 | Common Crawl | Latest-index catalogue + CDX HTTP requests | Public web crawl index for research and discovery | Free dataset access; substantial local processing/storage may be required. Honour site policies and data rights. |
| SRC-12 | Internet Archive CDX | HTTP Request | Historical website snapshots and change research | Public service subject to availability and usage policies; not a current-contact source. |
| SRC-13 | Google Search | Human-assisted research; only approved/authorised interfaces for automation | Discover official websites, public contact pages and business information | Manual research is separate from API access. No scraping result pages or bypassing restrictions. No assumption of a free unrestricted search API. |
| SRC-14 | Google Maps | Human-assisted research; approved API only if separately approved | Local business discovery and verification | Manual research only in this design. Maps Platform API has billing/usage conditions; not an unlimited free bulk lead API. |
| SRC-15 | CSV / XLSX imports | Webhook upload + Extract From File (CSV/XLSX) | User-provided or appropriately licensed business datasets | No provider fee; verify provenance, licence, consent and data quality before import. |

### Research-only / manual directories
Justdial, IndiaMART, TradeIndia, Clutch, Yellow Pages, LinkedIn, chambers of commerce and other directories are **manual or authorised-access only** unless a documented, permitted API/export is available. Do not scrape, bypass login, defeat CAPTCHAs, or automate around access controls.

## 3. Recommended implementation order
**Phase 1 — practical first adapters:** SRC-01 Overpass, SRC-02 LangSearch (only after free-plan gate), SRC-03 self-hosted SearXNG (local), SRC-04 Wikidata, SRC-09 Alerts RSS, SRC-15 CSV/XLSX.
**Phase 2 — open dataset adapters:** SRC-05 Foursquare OS Places, SRC-06 Overture Maps, SRC-07 data.gov.in, SRC-08 OpenCity.
**Phase 3 — optional research enrichment:** SRC-10 GitHub, SRC-11 Common Crawl, SRC-12 Internet Archive, and human-assisted SRC-13/SRC-14.
Do not block the workflow if an optional provider is unavailable. Run providers independently and merge their outputs.

## 4. n8n node pattern
1. Manual Trigger or Schedule Trigger.
2. Set / Edit Fields: target city, locality, category, keywords, enabled source IDs, run ID.
3. Build source-specific query items.
4. Execute enabled source adapters independently (HTTP Request, RSS Feed Read, CKAN metadata search, secure file upload, or a local DuckDB/Iceberg adapter).
5. Normalize each provider response to the common record schema.
6. Merge results; retain one provenance record per source observation.
7. Deduplicate using website domain, normalized phone, provider ID, and name + address; never merge on name alone.
8. Verify official website and contact page.
9. Run local website/SEO checks and PageSpeed only within documented free quotas.
10. Score evidence-backed website/SEO opportunities; route uncertain cases to human review.
11. Store records only under the project's approved database-write policy.
12. Keep all outreach draft-only until a human approves it.

## 5. Canonical normalized record
```json
{
  "business_name": null,
  "category": null,
  "address": null,
  "locality": null,
  "city": "Bengaluru",
  "country": "India",
  "website_url": null,
  "phone_public": null,
  "email_public": null,
  "contact_page_url": null,
  "social_urls": [],
  "source_observations": [
    {
      "source_id": "SRC-01",
      "source_record_id": null,
      "source_url": null,
      "retrieved_at": null,
      "licence_or_terms_reference": null
    }
  ],
  "website_status": "unverified",
  "phone_status": "unverified",
  "email_status": "unverified",
  "opportunity_types": [],
  "audit_evidence": [],
  "review_status": "pending"
}
```

Only populate contact fields when a source lawfully and publicly provides them. Preserve the exact source URL and retrieval timestamp. A missing value is null, not a claim that the business lacks that contact method.

## 6. Public business contact discovery
- Prefer phone numbers and email addresses explicitly published on the business's official website, contact page, or permitted business listing.
- OSM phone, email and website tags may be used when present, but are often absent and may be stale.
- Web-search snippets are leads to a source page, not proof that a contact is current. Visit and verify the official page where permitted.
- Extract only business contact channels clearly presented for public business enquiries. Do not harvest personal addresses, infer email formats, enumerate staff emails, or collect sensitive/personal data.
- Record provenance, retrieval time and verification status. Keep unverified values separate from verified ones.
- Email syntax checks do not prove mailbox ownership or deliverability. Phone format checks do not prove the number is active or belongs to the business.
- Do not send messages automatically. Outreach remains draft-only with human approval and applicable Indian privacy/telecom/anti-spam compliance review.

## 7. Strict zero-cost provider gate
The project target is ₹0 in additional service/API/subscription spend. Before enabling any provider, document:
1. Official pricing and whether the intended use is genuinely free.
2. Whether a credit card/payment method is required.
3. API quotas, rate limits, fair-use rules and concurrency restrictions.
4. Commercial-use, redistribution, attribution and data-retention terms.
5. Whether the provider can unexpectedly bill or automatically upgrade.
6. A tested disable/fallback path that does not invoke paid services.

If any answer is unknown, card-dependent, paid, or capable of unapproved charges, keep that provider disabled. “Open source” does not mean hosting and operation are cost-free. “Free tier” does not mean unlimited or permanent.

## 8. Failure handling and observability
- One provider failure must not stop other providers.
- Apply per-provider timeout, retry with bounded backoff, rate limiting and circuit-breaker/disable flags.
- Do not retry 401/403, CAPTCHA, terms blocks or quota exhaustion indefinitely.
- Log provider ID, run ID, request time, response status, records returned, errors and quota state; never log secrets.
- Keep raw responses only when permitted and for a documented retention period.
- Do not represent a source as integrated/tested until a real controlled test is recorded.

## 9. Acceptance tests
- Each provider adapter has mock fixtures and schema tests before live use.
- Live smoke tests are individually approved and stay within free quotas.
- Duplicate records retain all source observations.
- Public phone/email extraction includes source URL and retrieval timestamp.
- Missing contact details remain null/unverified.
- Paid/card-required providers remain disabled.
- Provider outage, timeout, rate-limit and malformed-response tests pass.
- No outreach is sent by any discovery workflow.


## 10. Current Module 2 workflow mapping

The current workflow export contains 18 independent source branches: 8 API-key sources (Mappls, Geoapify, Foursquare Places Search, Google Places, TomTom, HERE, LangSearch and data.gov.in) plus 10 no-API-key sources (Overpass, Wikidata, SearXNG, Overture, Foursquare OS Places, OpenCity, Google Alerts RSS, CSV/XLSX, Common Crawl and Internet Archive). All 18 have independent normalizers; the 17 non-file discovery sources have individual enable gates, while CSV/XLSX uses separate token-protected webhook gates. OpenCity now calls the public CKAN package-search API and emits dataset candidates (not business leads). CSV/XLSX now has separate token-protected raw-body webhooks and native Extract From File nodes. Common Crawl discovers the latest index catalogue automatically before querying. Overpass and Wikidata use the configured Bengaluru search centre; SearXNG, Alerts RSS, Common Crawl and Internet Archive remain gated on their required endpoint/feed/domain settings. The local DuckDB adapter service is included for both Overture GeoParquet and Foursquare OS Places Iceberg; install/start it locally, configure the Foursquare Places Portal token, and run controlled live tests before enabling. Keep every source disabled until configuration, licence, quota and zero-cost checks pass. The workflow has not been imported or live-executed in the user's n8n instance.

## 11. Additional business-search API adapters

The Module 2 API expansion is maintained in [docs/21-module-2-additional-business-search-apis.md](21-module-2-additional-business-search-apis.md). It adds Mappls Nearby and Text Search, Geoapify Places, Foursquare Places, Google Places API (New), TomTom Search/Places, HERE Search, and separately authorised directory-partner API adapters. Each receives its own n8n source branch and retains the existing default-deny and zero-cost activation gates. These are proposed adapters, not yet connected or validated as operational.


## 12. Module 2 implementation status (2026-12-30)

| No-key source | Workflow state | Remaining requirement |
|---|---|---|
| OpenStreetMap Overpass | HTTP adapter + normalizer; radius/centre query | Enable explicitly; respect public instance fair-use |
| Wikidata SPARQL | HTTP adapter + radius-aware query | Enable explicitly; supplementary coverage |
| SearXNG | HTTP adapter + normalizer | Existing SearXNG instance URL; JSON output enabled |
| Overture Maps | HTTP Request configured; fail-closed unless adapter URL set | Included local DuckDB/GeoParquet service at OVERTURE_ADAPTER_URL; installation and live query test pending |
| Foursquare OS Places | HTTP Request configured; fail-closed unless adapter URL/token set | Places Portal access token + local DuckDB Iceberg adapter at FSQ_OS_ADAPTER_URL (service code included; live catalog query test pending) |
| OpenCity Bengaluru | Public CKAN package-search API + normalizer | Review each returned dataset's relevance and licence; outputs are dataset candidates |
| Google Alerts RSS | RSS reader + normalizer | User-created Google Alerts RSS feed URL |
| CSV/XLSX | Token-protected CSV and XLSX webhook routes + Extract From File + normalizer | Set FILE_IMPORT_ENABLED and FILE_IMPORT_TOKEN in n8n process environment |
| Common Crawl | Latest-index catalogue resolver + index request + normalizer | Specific known URL/domain pattern |
| Internet Archive CDX | CDX request + normalizer | Specific known URL/domain pattern |

The source gates fail closed when required settings are missing. The two remaining dataset adapters are not represented as working connectors until their query services exist. The CSV/XLSX webhook routes require a secret header token; do not activate the workflow without setting that token in n8n and verifying the route in a test workspace.
