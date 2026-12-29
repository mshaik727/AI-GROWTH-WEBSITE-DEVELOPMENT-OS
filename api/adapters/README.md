# Local dataset adapters (DuckDB)

These are non-AI, local query services for the two dataset branches in Module 2. They add no paid API or subscription. DuckDB reads the public Overture GeoParquet data from AWS and queries Foursquare's authenticated Iceberg catalog.

## Install and start (Windows PowerShell)

From the repository root:

```powershell
Set-Location .\api\adapters
.\run-adapter.ps1
```

The script creates a local Python virtual environment and installs DuckDB. On first use DuckDB downloads its `httpfs` and `iceberg` extensions. This needs internet access and local disk space for the extension cache. It does not install or run an AI model.

The service binds to `127.0.0.1:3002` only. Keep it local; do not expose it to the public internet.

Run the offline adapter tests from this folder:

```powershell
.\.venv\Scripts\python.exe -m py_compile dataset_adapter.py test_dataset_adapter.py
.\.venv\Scripts\python.exe -m unittest -v test_dataset_adapter.py
```

GitHub Actions also runs these syntax and fixture tests when adapter files change. The tests mock DuckDB and do not make live requests to either dataset.

## n8n environment

Set these in the n8n process environment (not only in the Fastify API .env):

```text
OVERTURE_ENABLED=false
OVERTURE_ADAPTER_URL=http://127.0.0.1:3002/v1/overture/search
OVERTURE_RELEASE=2026-12-16.0

FSQ_OS_ENABLED=false
FSQ_OS_ADAPTER_URL=http://127.0.0.1:3002/v1/fsq-os/search
FSQ_OS_TOKEN=<your Foursquare Places Portal token>
```

Keep both source flags false until you have checked current dataset terms and tested a narrow query. The workflow's source gates also require the adapter URL and, for Foursquare, the token.

For Overture, the default release matches the current documented December 2026 release. Set `OVERTURE_RELEASE` to a newer published release when available. Overture publishes Places as GeoParquet on S3; DuckDB uses bounding-box filters to limit the scan.

For Foursquare OS Places, create an access token in the Places Portal. The workflow sends it as a Bearer token to the local adapter. The adapter creates an in-memory DuckDB Iceberg secret and queries `places.datasets.places_os`. The token is not written to disk or returned in responses/logs.

## Endpoints

- `GET http://127.0.0.1:3002/health`
- `POST http://127.0.0.1:3002/v1/overture/search`
- `POST http://127.0.0.1:3002/v1/fsq-os/search`

Both search routes accept the same JSON request fields used by the n8n workflow: `city`, `state`, `country`, `latitude`, `longitude`, `radius_meters`, `limit`, `category`, and `search_term`. They return a `results` array using the common source normalizer fields, including public website, phone and email where present.

Limits: radius is capped at 50 km and result count at 100 per request. The adapter is read-only and does not persist records. Large remote dataset scans can take time and consume local bandwidth/CPU/RAM. A free dataset does not mean zero electricity, bandwidth, or hardware cost.

## Licences and attribution

- Overture Places uses source-dependent licences, including CDLA Permissive 2.0 and Apache 2.0. Review the source/licensing information for the release used and retain required attribution.
- Foursquare OS Places is published under Apache 2.0. Retain the Foursquare attribution/NOTICE required by the dataset licence.

## Honest test status

The adapter source is provided, but its live DuckDB extension install, Overture S3 query, and Foursquare Iceberg query still need to be run on the user's machine with the required network access and (for Foursquare) a valid Places Portal token. A successful `/health` response proves only that the local service is running, not that either remote dataset query succeeded.


Offline adapter fixture tests are also run by the `Dataset adapter tests` GitHub Actions workflow on this repair branch. A passing CI run validates the mocked adapter contract only; it does not prove that Overture's public release or a Foursquare Places Portal token is available from the local network.
