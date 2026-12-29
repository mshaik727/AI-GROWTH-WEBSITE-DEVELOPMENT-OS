# AI GROWTH WEBSITE DEVELOPMENT OS — Module 2 Multi-API Discovery

**Workflow:** `AI_GROWTH_OS_Module_2_Multi_API_Discovery.json`  
**Branch:** `fix/module-2-runtime-reliability`  
**Current node count:** 79  
**Workflow state:** Inactive (manual import and controlled test only)

## Purpose

Discover business prospects around the configured Indian city/coordinates, normalize source records, preserve provenance, deduplicate cautiously, and optionally qualify a small number of verified business records with one selected AI provider. The workflow is designed to keep running when optional sources fail or are disabled.

## What was repaired

- Rebuilt all **18 source normalizers** to use `$input.all()` in Run Once for All Items mode.
- Added provider-specific parsing for Overpass, Wikidata SPARQL, Google Places, TomTom, HERE, Mappls, Geoapify, Foursquare, LangSearch, SearXNG, data.gov.in, RSS, Common Crawl NDJSON and Internet Archive CDX.
- Prevented IDs and arbitrary page URLs from being misclassified as verified business websites.
- Treated web-search, RSS, Common Crawl and Internet Archive results as **unverified web candidates**, not verified businesses or AI-eligible leads.
- Fixed nested display-name parsing and TomTom POI name/address/coordinate extraction.
- Updated deduplication to retain records identified by a source ID or source URL, including businesses without a website or phone; duplicate source observations are retained.
- Added an AI eligibility check to the existing Switch routes. AI only receives named business records, and at most **5 records per run** are sent for qualification. Remaining records bypass AI and are still returned.
- Added six independent enable gates for Mappls, Geoapify, Foursquare, Google Places, TomTom and HERE. Together with the 12 optional-source gates, all 17 non-file sources now have separate enable controls; CSV/XLSX has its own upload-enabled flag and token check on each webhook route.
- Added bounded HTTP retries (3 attempts, 1 second wait), made the RSS node emit an item when the feed is empty, and changed Common Crawl to text response handling for its line-delimited JSON.
- Added an optional SQLite persistence branch after deduplication. It is disabled by default and writes only through the authenticated Fastify API; the AI qualification branch remains independent. The workflow remains inactive and outreach is not sent.

## Source inventory

| Source group | Sources | Integration state |
|---|---|---|
| Places/search APIs | Mappls, Geoapify, Foursquare, Google Places, TomTom, HERE | HTTP request + independent enable gate + source normalizer |
| Open/public search | OpenStreetMap Overpass, Wikidata SPARQL, LangSearch, SearXNG, data.gov.in | HTTP request + independent enable gate + source normalizer |
| Monitoring/research | Google Alerts RSS, Common Crawl, Internet Archive CDX | RSS/HTTP request + independent enable gate + source normalizer |
| Dataset adapters | Overture Maps, Foursquare OS Places | Local DuckDB adapter service included under `api/adapters`; install/start it and configure the Foursquare Portal token before enabling |
| Licensed file import | CSV, XLSX | Two token-protected raw-body webhook routes + native Extract From File nodes; ready for controlled upload tests |
| Civic dataset discovery | OpenCity Bengaluru | Public CKAN package-search API + source normalizer; returns dataset candidates, not business leads |

**Important:** OpenCity is now connected to its public CKAN metadata API and returns dataset discovery candidates; it does not claim those datasets are business leads. The local DuckDB service for Overture GeoParquet and Foursquare OS Places Iceberg is now included under `api/adapters`; it still needs to be installed, started and tested on the user's machine. CSV/XLSX now has separate token-protected raw-body webhook routes and native CSV/XLSX extraction nodes. These webhook executions bypass the manual-run merge and continue directly to deduplication/AI qualification; they do not depend on the manual configuration node.

## Configuration

The workflow is default-deny for every source. For API-backed sources, a source flag alone is not enough: its API key (and, for data.gov.in, the resource ID) must also be present. Set a source flag to the exact string `true` only after checking current pricing, free quota, payment-card requirements, licensing, commercial-use terms and rate limits.

### Source enable flags

```text
MAPPLS_ENABLED=false
GEOAPIFY_ENABLED=false
FOURSQUARE_ENABLED=false
GOOGLE_PLACES_ENABLED=false
TOMTOM_ENABLED=false
HERE_ENABLED=false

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

### Credentials and source settings

```text
MAPPLS_API_KEY=
GEOAPIFY_API_KEY=
FOURSQUARE_API_KEY=
GOOGLE_MAPS_API_KEY=
TOMTOM_API_KEY=
HERE_API_KEY=

LANGSEARCH_API_KEY=
SEARXNG_BASE_URL=
OPENCITY_BASE_URL=https://data.opencity.in
OVERTURE_ADAPTER_URL=http://127.0.0.1:3002/v1/overture/search
OVERTURE_RELEASE=2026-12-16.0
FSQ_OS_ADAPTER_URL=http://127.0.0.1:3002/v1/fsq-os/search
FSQ_OS_TOKEN=
DATA_GOV_IN_RESOURCE_ID=
DATA_GOV_IN_API_KEY=
GOOGLE_ALERTS_RSS_URL=
COMMON_CRAWL_URL_PATTERN=
IA_URL_PATTERN=
```

### Local dataset adapter service

The two adapter services are implemented in `api/adapters/dataset_adapter.py`. Install and start them using the instructions in [`api/adapters/README.md`](../api/adapters/README.md). The Windows launcher creates a Python virtual environment and installs DuckDB; the service binds to `127.0.0.1:3002`. The first run downloads DuckDB's `httpfs` and `iceberg` extensions. No AI model, paid API or hosted database is used.

Set `OVERTURE_ADAPTER_URL=http://127.0.0.1:3002/v1/overture/search` and `FSQ_OS_ADAPTER_URL=http://127.0.0.1:3002/v1/fsq-os/search` in the n8n process environment. Set `OVERTURE_RELEASE` to the current published release and `FSQ_OS_TOKEN` to the token created in the Foursquare Places Portal. The workflow sends the Foursquare token to the loopback adapter as a Bearer header; the adapter uses an in-memory DuckDB Iceberg secret and does not persist it.

Both adapters accept the workflow's POST JSON fields: `city`, `state`, `country`, `latitude`, `longitude`, `radius_meters`, `limit`, `category`, and `search_term`. They return JSON in this shape:
```json
{
  "results": [
    {
      "id": "provider-record-id",
      "name": "Business name",
      "category": "business category",
      "address": "Public business address",
      "phone": null,
      "website": null,
      "latitude": 12.97,
      "longitude": 77.59
    }
  ]
}
```
The Foursquare OS request adds `Authorization: Bearer $FSQ_OS_TOKEN`; the adapter uses it only for the Places Portal Iceberg catalog and never echoes it in results or logs. Overture uses public GeoParquet data and does not need a token. The service code is included, but its remote queries have not yet been tested with the user's local network, release and Places Portal token.

### AI selection

Set exactly one optional provider name in `AI_PROVIDER`:

- `openrouter`
- `gemini`
- `nvidia`
- `groq`

If unset or unmatched, the Switch fallback returns leads without AI. Provider API keys are `OPENROUTER_API_KEY`, `GEMINI_API_KEY`, `NVIDIA_API_KEY`, and `GROQ_API_KEY`. No provider quota, model availability or card requirement is guaranteed; verify before enabling. The default per-run AI cap is 5 and is configured in the `02 | Configure India Search` node. Do not increase it until free quota and rate limits are confirmed.

### n8n environment access

HTTP node expressions currently read keys/flags through `$env`. Some n8n installations restrict environment-variable access in expressions. If your instance blocks it, configure the relevant HTTP Request credentials and replace the affected expressions securely; do not paste secrets into workflow JSON or commit them. The Fastify API's `.env` file is not automatically inherited by n8n.

## Data flow

1. Manual Trigger.
2. Configure target city, coordinates, radius, category, record limit and AI cap.
3. Fan out into 17 independent manual-discovery source gates/branches. CSV/XLSX uses two independent webhook entry paths.
4. Each source has its own request/adapter and parser.
5. Append-merge manual-discovery results (9-input and 8-input merges, then one 2-input merge).
6. Deduplicate cautiously and preserve source observations.
7. Route only up to five named business records to the one explicitly selected AI provider, and only when that provider's API key is present; all other leads bypass AI.
8. Return discovered leads. Outreach is never sent.

## Verification performed

Validation now includes GitHub Actions on the repair branch: the 79-node workflow fixture suite passed, and the API pipeline passed `npm ci`, TypeScript type-check, production build, default-deny API safety tests, and the authenticated SQLite integration test on Node.js 22.13. The SQLite integration test uses a temporary database and verifies authentication, deduplication, source-ID-only retention, no-website lead retention, and email enrichment. This is repository CI evidence; it does not replace import/execution in your own n8n instance or a live provider smoke test.

The repository fixture harness checks:
- 79 nodes, unique IDs, inactive workflow, three reachable triggers (manual discovery plus CSV/XLSX uploads), valid connections, and independent AI/persistence fan-out.
- 17 manual-discovery source gates, two token-protected upload gates, and all 18 source normalizers.
- All Code node scripts compile; all 18 normalizers use `$input.all()`.
- Source-specific fixtures for all 18 normalizers, including disabled gates and adapter status; all 18 preserve public email values when present.
- Four AI response parsers using OpenAI-compatible and Gemini response shapes.
- Deduplication, provenance retention, source-ID-only records, no-website records, unkeyed business retention and AI cap.\n- Optional SQLite persistence gate, API URL/token requirements, and batch-write HTTP node.
- One AI Switch with four provider routes that each require their matching API key, plus a no-AI fallback route.
- Bounded HTTP retries and RSS empty-output behavior.

Run the workflow fixture harness from the repository root:

```bash
node workflows/tests/module2-static-validation.js
```

Run the local dataset adapter checks from `api/adapters` after installing its requirements:

```powershell
python -m py_compile dataset_adapter.py test_dataset_adapter.py
python -m unittest -v test_dataset_adapter.py
```

The adapter tests mock DuckDB; they do not replace the required live Overture/Foursquare smoke tests.

## Known limitations — not yet production-ready

- This workflow has **not** been imported into or executed by your running n8n instance. The fixture harness is not a substitute for n8n's own execution engine.
- No live API requests or provider credentials have been tested. API access, pricing, free quotas, terms and response variations must be checked individually.
- The local DuckDB adapter service is now included with offline fixture tests and CI checks, but it has not yet been installed, started or live-tested on the user's machine. The Overture S3 query and Foursquare Iceberg query still need controlled live tests; the latter requires a valid Places Portal token.
- SQLite persistence API and workflow branch are now implemented, but the first live n8n-to-Fastify-to-SQLite execution has not yet been run on your machine. It remains disabled by default.
- It does not crawl business websites, run Lighthouse/PageSpeed, inspect mobile layouts, audit SEO or verify live contact details.
- AI scores are evidence-limited qualification suggestions, not website audits. Outreach drafts remain human-review-only.
- Switch node version 3.2 requires a compatible n8n release (n8n 1.59.0 or later). Check your installed version before import.

## First controlled end-to-end test (one free source + temporary SQLite)

This test uses OpenStreetMap Overpass as the only live discovery source and a separate disposable SQLite file. It does not enable paid providers, AI, schedules, outreach, or production database writes.

**Terminal 1 — start the API with an isolated test database**

```powershell
cd "D:\AI GROWTH WEBSITE DEVELOPMENT OS\api"
$token = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
Set-Content -NoNewline -Path ".first-test-token" -Value $token
$env:APP_HOST = "127.0.0.1"
$env:APP_PORT = "3001"
$env:APP_MODE = "mock"
$env:MOCK_ONLY = "true"
$env:ALLOW_LIVE_PROVIDERS = "false"
$env:ALLOW_EXTERNAL_API_CALLS = "false"
$env:ALLOW_AI = "false"
$env:ALLOW_OUTREACH = "false"
$env:ALLOW_DATABASE_WRITES = "true"
$env:DATABASE_ENABLED = "true"
$env:DATABASE_WRITE_ENABLED = "true"
$env:DATABASE_PATH = (Join-Path $PWD "data\module2-first-test.sqlite")
$env:LEAD_API_TOKEN = $token
$env:HUMAN_REVIEW_REQUIRED = "true"
$env:OUTREACH_APPROVAL_REQUIRED = "true"
$env:LOG_REDACT_SECRETS = "true"
npm ci
npm run build
npm run dev
```

Leave this terminal running. The token file and test database are git-ignored.

**Terminal 2 — restart your local n8n process with only Overpass and test persistence enabled**

```powershell
$token = Get-Content "D:\AI GROWTH WEBSITE DEVELOPMENT OS\api\.first-test-token" -Raw
$env:OVERPASS_ENABLED = "true"
$env:MAPPLS_ENABLED = "false"
$env:GEOAPIFY_ENABLED = "false"
$env:FOURSQUARE_ENABLED = "false"
$env:GOOGLE_PLACES_ENABLED = "false"
$env:TOMTOM_ENABLED = "false"
$env:HERE_ENABLED = "false"
$env:WIKIDATA_ENABLED = "false"
$env:LANGSEARCH_ENABLED = "false"
$env:SEARXNG_ENABLED = "false"
$env:OVERTURE_ENABLED = "false"
$env:FSQ_OS_ENABLED = "false"
$env:DATA_GOV_IN_ENABLED = "false"
$env:OPENCITY_ENABLED = "false"
$env:GOOGLE_ALERTS_ENABLED = "false"
$env:FILE_IMPORT_ENABLED = "false"
$env:COMMON_CRAWL_ENABLED = "false"
$env:INTERNET_ARCHIVE_ENABLED = "false"
$env:AI_PROVIDER = ""
$env:LEAD_PERSISTENCE_ENABLED = "true"
$env:LEAD_API_URL = "http://127.0.0.1:3001/api/leads/bulk"
$env:LEAD_API_TOKEN = $token
```

Start n8n using the same local launch command you normally use, from this PowerShell session, so it inherits these variables. If n8n is already running, stop and restart it after setting them. Keep the API and n8n on the same Windows machine for the loopback URL.

Import `AI_GROWTH_OS_Module_2_Multi_API_Discovery.json` if it is not already imported. Keep it inactive except for the manual execution; do not enable a schedule. Run the manual trigger once with the default Bengaluru search configuration. The workflow should query Overpass, normalize and deduplicate its response, send the lead batch to the local Fastify API, and return the leads. SQLite persistence is a separate branch, so an API write failure does not block the discovery/AI output path.

**Verify saved leads — Terminal 2**

```powershell
$token = Get-Content "D:\AI GROWTH WEBSITE DEVELOPMENT OS\api\.first-test-token" -Raw
$result = Invoke-RestMethod -Headers @{ "x-lead-api-token" = $token } -Uri "http://127.0.0.1:3001/api/leads?limit=50"
$result.leads | Select-Object businessName, city, website, phone, discoverySource
```

A successful run returns saved lead rows. If Overpass returns no records or a temporary rate-limit error, the API/SQLite integration is still separately covered by CI; do not turn on more sources until the Overpass response is inspected. After testing, stop both processes and remove the disposable database and token file if you no longer need them.

## Safe first test

1. Start the local adapter service from `api/adapters/README.md` and confirm `http://127.0.0.1:3002/health` responds.
2. Import the JSON into a non-production n8n workspace.
3. Keep all 18 source flags false and leave `AI_PROVIDER` unset.
4. Execute the manual trigger. Confirm disabled-source status items reach the final output without external requests.
5. Enable **one** source only after its free-plan, licence and quota checks; test a narrow Bengaluru query. Test Overture and Foursquare only after their adapter-specific setup.
6. Inspect raw source output, normalized records, public email/phone/website fields, provenance and duplicate behavior.
7. Test AI separately with one provider and a small quota; verify the fallback still returns all leads.
8. Do not activate schedules, enable database writes or enable outreach during these tests.

**No paid fallback, no automatic outreach, no production activation and no database write are enabled by this workflow.**


## Additional configuration notes for the ten non-key sources

- **OpenStreetMap Overpass:** public POST endpoint; keep request volume modest and retain OSM attribution.
- **Wikidata:** SPARQL query now uses the configured centre and radius rather than searching all of India; supplementary coverage only.
- **SearXNG:** requires an existing instance with JSON output enabled. The workflow does not install or host it.
- **Overture Maps:** requires a local DuckDB/GeoParquet adapter exposed through `OVERTURE_ADAPTER_URL`.
- **Foursquare OS Places:** requires a Places Portal access token and Iceberg-compatible adapter endpoint; this is distinct from the regular Places Search API key.
- **OpenCity Bengaluru:** calls the public CKAN `package_search` endpoint. Results are labelled `dataset_discovery_candidate`, not business leads; dataset licences must be reviewed before ingestion.
- **Google Alerts RSS:** requires a user-created RSS feed URL; the gate refuses to call RSS Read when blank.
- **CSV/XLSX:** uses token-protected raw-body webhooks and native Extract From File nodes; only user-supplied or licensed files should be imported.
- **Common Crawl:** automatically fetches the latest index catalogue; it still requires a specific URL/domain pattern to avoid an uncontrolled broad crawl. This is web research, not a current business directory.
- **Internet Archive CDX:** requires a specific known website/domain pattern, normally discovered from another source; this is historical enrichment.

The n8n HTTP Request node supports JSON/text/file response modes, pagination, and bounded retries. Binary files should be handled as binary and extracted with Extract From File rather than parsed as ordinary JSON. See the [HTTP Request node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/), [pagination](https://docs.n8n.io/build/code-in-n8n/cookbook/http-request-node/pagination), and [Extract From File](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.extractfromfile/) documentation.


### Secure CSV/XLSX file upload

The workflow includes two raw-body webhook routes (one CSV, one XLSX). Both routes check the shared header token and require:
```text
FILE_IMPORT_ENABLED=true
FILE_IMPORT_TOKEN=<long-random-secret>
```
Set `FILE_IMPORT_ENABLED=true` and `FILE_IMPORT_TOKEN` in the **n8n process environment**, not only in the Fastify API `.env`. Keep the workflow inactive until the token is set. The upload routes expect the file as the raw request body (not multipart form-data), with the file binary field named `data`. Each upload runs independently of the manual discovery trigger and enters the shared dedupe/AI/output path directly. The webhook currently responds immediately; the token gate prevents unauthorized file processing, but the caller does not receive a workflow-generated 401 response.

Use the test webhook URL shown by n8n while manually listening, or the production webhook URL only after deliberate activation. Example CSV upload:
```powershell
curl.exe -X POST -H "x-import-token: YOUR_SECRET" -H "Content-Type: text/csv" --data-binary "@leads.csv" "http://127.0.0.1:5678/webhook-test/module2/import-leads/csv"
```
Example XLSX upload:
```powershell
curl.exe -X POST -H "x-import-token: YOUR_SECRET" -H "Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" --data-binary "@leads.xlsx" "http://127.0.0.1:5678/webhook-test/module2/import-leads/xlsx"
```
Expected columns include `businessName` (or `name`), `address`, `phone`, `website`, `category`, `email`, and optional `id` / `source_url`. Use only files you own or are licensed to process. Do not upload personal contact lists without a lawful basis.
