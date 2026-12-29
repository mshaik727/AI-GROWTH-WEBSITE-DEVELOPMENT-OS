# Module 2 Multi-Source Discovery Workflow

**Workflow:** `AI_GROWTH_OS_Module_2_Multi_API_Discovery.json`  
**Project:** AI GROWTH WEBSITE DEVELOPMENT OS  
**Branch:** `feat/module-2-business-search-api-sources`  
**Status:** 18 source branches are represented and connected to the search configuration. The workflow remains inactive. Optional branches are disabled by default; four dataset/file sources still require dedicated ingestion adapters. Current export: **64 nodes** (55 discovery/orchestration nodes plus 9 AI-provider nodes).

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

Each additional source has its own enable gate and normalizer. When a gate is false, the original search configuration item is routed directly to that source's normalizer, which emits an explicit `disabled` result; no placeholder node is needed. The 18 source outputs are grouped into two 9-input Append Merge nodes and then a final 2-input Append Merge. This respects n8n's documented 10-input maximum for Merge v3. Dataset adapter contracts intentionally report `not_configured`; they are not falsely represented as working data readers.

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


## AI qualification providers

The workflow uses one n8n Switch node to route each lead to exactly one of four provider-specific AI paths. Set `AI_PROVIDER` in the n8n runtime. The Switch has four named provider outputs and an explicit fallback output; if the value is unset or invalid, the lead bypasses AI and continues to the final output.

- `openrouter` — OpenRouter free-model router (`openrouter/free`), key: `OPENROUTER_API_KEY`.
- `gemini` — Gemini API (default model `gemini-3.5-flash-lite`, override with `GEMINI_MODEL`), key: `GEMINI_API_KEY`.
- `nvidia` — NVIDIA NIM (default model `nvidia/nemotron-3.5-super-vl-120b-a12b`), key: `NVIDIA_API_KEY`.
- `groq` — Groq (default model `openai/gpt-oss-20b`), key: `GROQ_API_KEY`.

If `AI_PROVIDER` is unset or does not match one of those values, no AI request is made and discovered leads continue to the output. Exactly one selected provider is called per lead; the workflow does not fan out to all four providers. There is no automatic paid fallback. If the selected provider fails or returns invalid JSON, the lead is still returned with `aiStatus=provider_error` so discovery data is not lost. The model produces an evidence-limited website-opportunity score, missing-data notes, recommended next step and an outreach draft only; it does not send outreach.

Free access is not guaranteed or unlimited. OpenRouter currently documents 20 requests/minute and 50 requests/day for free-model users who have not purchased credits; keep the zero-purchase rule. Groq free limits are account/model-specific. NVIDIA's free serverless endpoints are model-specific and may change. Gemini free-tier eligibility is project/account dependent and may be unavailable for some projects. Keep the provider disabled if it asks for billing, payment details, credits or paid access. Check current provider dashboards before live use. Do not enable multiple providers by attempting paid fallbacks.

The nodes currently reference n8n environment variables. If your n8n security configuration blocks expression access to environment variables, configure equivalent n8n credentials and update the relevant HTTP Request nodes; do not weaken n8n's security controls. Fastify's `api/.env` is not automatically inherited by n8n.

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
- No SQLite writes or automatic activation are performed by this workflow. AI qualification is performed only when one provider is explicitly selected; scoring is evidence-limited and outreach remains draft-only.

## Validation performed in repository update

- JSON parsed successfully.
- 64 nodes present: 55 discovery/orchestration nodes plus 9 AI provider nodes. The four AI provider IF gates were consolidated into one Switch node, saving three nodes while retaining four separate provider requests and parsers. Twelve redundant disabled-result placeholder nodes and their stale connection records were removed.
- All 18 discovery source outputs remain connected.
- All 12 additional source enable gates are connected to the shared search configuration.
- Append Merge inputs are 9 + 9 + 2 (no Merge node exceeds 10 inputs).
- Disabled source gates are represented explicitly by their source normalizers.
- One AI provider Switch with four named routes and one explicit fallback, four HTTP Request nodes and four response parsers are present; only the selected provider path executes.
- Google Alerts RSS item parsing and Internet Archive CDX row parsing have source-specific handling.
- Deduplication retains incomplete leads and source provenance while avoiding name-only/domain-only merges.
- All connection source keys and targets resolve; no deleted-node connection records remain; all nodes are reachable from the manual trigger.
- All Code-node JavaScript scripts pass syntax compilation.
- The repository static validation script has been strengthened for Switch routing and stale connection keys. No live API or AI requests, n8n import/execution test, SQLite persistence or end-to-end test has been performed.
