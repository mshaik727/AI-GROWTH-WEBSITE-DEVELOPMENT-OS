# Module 2 Multi-Source Discovery Workflow

**Workflow:** `AI_GROWTH_OS_Module_2_Multi_API_Discovery.json`  
**Project:** AI GROWTH WEBSITE DEVELOPMENT OS  
**Branch:** `feat/module-2-business-search-api-sources`  
**Status:** 18 source branches are represented in the workflow. The workflow remains inactive. Optional branches are disabled by default and several dataset sources still require their dedicated ingestion adapters.

## Source branches in this export

### Existing six API branches
- SRC-16 Mappls Nearby
- SRC-18 Geoapify Places
- SRC-19 Foursquare Places Search
- SRC-20 Google Places API (New) Text Search
- SRC-21 TomTom POI Search
- SRC-22 HERE Discover

### Twelve additional branches added
- SRC-01 OpenStreetMap Overpass — live Overpass QL HTTP adapter
- SRC-04 Wikidata SPARQL — live SPARQL HTTP adapter
- SRC-02 LangSearch — live web-search HTTP adapter
- SRC-03 SearXNG — HTTP adapter to the user's own SearXNG instance
- SRC-06 Overture Maps — dataset adapter contract; requires a DuckDB/Parquet query service
- SRC-05 Foursquare OS Places — dataset adapter contract; requires authenticated Iceberg-compatible access/query service
- SRC-07 data.gov.in — resource API HTTP adapter; requires a selected resource ID and API key
- SRC-08 OpenCity Bengaluru — dataset adapter contract; requires a selected dataset and parser/adapter
- SRC-09 Google Alerts RSS — RSS reader; requires a user-created Alerts RSS feed URL
- SRC-15 CSV/XLSX imports — file-import adapter contract; requires a controlled file upload/import route
- SRC-11 Common Crawl — CDX index HTTP adapter; requires a selected crawl index URL and URL pattern
- SRC-12 Internet Archive — CDX HTTP adapter; requires a URL pattern

Each added source has an enable gate, a disabled-result path, and a normalizer connected to the shared 18-input append Merge. This prevents an unconfigured optional source from being called simply because its branch exists. Dataset adapter contracts intentionally report `not_configured`; they are not falsely represented as working data readers.

## Enable flags and configuration

Set source flags in the n8n runtime/credentials only after checking the provider's terms, quotas, commercial use, card requirement, and overage behavior. All new flags must remain false until verified:

```dotenv
OVERPASS_ENABLED=false
WIKIDATA_ENABLED=false
LANGSEARCH_ENABLED=false
SEARXNG_ENABLED=false
OVERTURE_ENABLED=false
FSQ_OS_ENABLED=false
DATA_GOV_IN_ENABLED=false
OPENCITY_ENABLED=false
GOOGLE_ALERTS_ENABLED=false
FILE_IMPORT_ENABLED=false
COMMON_CRAWL_ENABLED=false
INTERNET_ARCHIVE_ENABLED=false
```

Required optional settings (only for the corresponding source):
- `LANGSEARCH_API_KEY`
- `SEARXNG_BASE_URL` (the user's own instance; JSON output must be enabled in its settings)
- `DATA_GOV_IN_RESOURCE_ID`, `DATA_GOV_IN_API_KEY`
- `GOOGLE_ALERTS_RSS_URL` (create an alert and choose RSS delivery)
- `COMMON_CRAWL_INDEX_URL`, `COMMON_CRAWL_URL_PATTERN`
- `IA_URL_PATTERN`
- `OVERTURE_ADAPTER_URL`, `FSQ_OS_ADAPTER_URL`, `OPENCITY_DATASET_ADAPTER_URL`, `LEAD_FILE_IMPORT_ADAPTER_URL` are reserved adapter-contract settings; no such services are included in this workflow yet.

Existing API variables remain:
`MAPPLS_API_KEY`, `GEOAPIFY_API_KEY`, `FOURSQUARE_API_KEY`, `GOOGLE_MAPS_API_KEY`, `TOMTOM_API_KEY`, `HERE_API_KEY`.

Do not commit real keys or the actual `api/.env`. Fastify's dotenv file is not automatically inherited by n8n. Prefer n8n credentials or secure environment injection. If n8n blocks environment access in expressions, use credentials rather than weakening n8n security.

## Initial input

The Set node defaults to Bengaluru, Karnataka, India (12.9716, 77.5946), 5 km radius and 20 results. Change the location, category, radius and limit before running.

## Important limits — read before enabling

- Workflow is inactive and has not been imported or executed in the user's n8n instance.
- No live provider requests were made during this GitHub update.
- The six existing API branches are first-page implementations; provider-specific pagination, robust quota counters/circuit breakers, and comprehensive retry/backoff remain incomplete.
- The new Overpass, Wikidata, LangSearch, SearXNG, data.gov.in, Common Crawl and Internet Archive branches have HTTP/RSS request nodes but still require controlled provider tests, error fixtures and quota/rate safeguards.
- Overture and Foursquare OS Places are large dataset products, not simple HTTP search APIs. Their branches are adapter contracts pending a local/approved DuckDB or Iceberg query service.
- OpenCity and CSV/XLSX branches are adapter contracts pending a selected dataset/file and ingestion parser.
- Google Alerts RSS requires the user to create an alert and supply its RSS feed URL.
- Common Crawl and Internet Archive require a suitable URL pattern; they are enrichment/index sources, not comprehensive business directories.
- Public Overpass endpoints are shared community infrastructure. Use narrow queries, low frequency, caching and respectful rate limits; do not run high-volume parallel city-wide harvesting.
- Wikidata is sparse and not a comprehensive business directory. Avoid broad, expensive SPARQL queries.
- LangSearch is a web-search source, not a structured business directory; verify its current free allowance and payment requirements before enabling.
- SearXNG is self-hosted software; local hosting and upstream search-engine terms still matter.
- data.gov.in resources vary. A resource ID must be selected and its dataset's licence/relevance verified.
- No SQLite writes, AI qualification, website scoring, outreach, or automatic activation is performed by this workflow.

## Validation performed in repository update

- JSON parsed successfully.
- 65 nodes present.
- 18 inputs configured on the append Merge.
- 12 source enable gates present.
- All connection targets resolve.
- Code-node JavaScript syntax checked after the deduplication fix.
- No live API or n8n import/execution test has been performed.
