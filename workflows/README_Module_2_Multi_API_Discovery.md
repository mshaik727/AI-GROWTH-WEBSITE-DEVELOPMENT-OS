# Module 2 Multi-API Discovery Workflow

Import `AI_GROWTH_OS_Module_2_Multi_API_Discovery.json` into n8n. The workflow is intentionally inactive.

## Implemented source branches
- SRC-16 Mappls Nearby API
- SRC-18 Geoapify Places API
- SRC-19 Foursquare Places Search API
- SRC-20 Google Places API (New) Text Search
- SRC-21 TomTom POI Search
- SRC-22 HERE Discover Search

Each branch has an HTTP Request node with a source-specific request and a Code node to normalize results. HTTP errors are configured to continue to the source normalizer; successful records flow into a six-input append Merge, then a shared deduplication/provenance node.

## Credentials / environment
The HTTP nodes reference n8n process environment variables: `MAPPLS_API_KEY`, `GEOAPIFY_API_KEY`, `FOURSQUARE_API_KEY`, `GOOGLE_MAPS_API_KEY`, `TOMTOM_API_KEY`, `HERE_API_KEY`. Do not commit keys. The repository's `api/.env.example` is a template, not the user's actual local `.env`; Fastify's dotenv file is not automatically inherited by the n8n process. Prefer configuring n8n credentials or securely injecting only these variables into the n8n service. If n8n blocks environment access in expressions, replace those expressions with n8n credentials rather than weakening global environment protections.

## Initial inputs
The Set node is seeded with Bengaluru, Karnataka, India and coordinates for a safe test configuration. Change city, state, category, coordinates, radius and result limit before a run. This workflow performs external API requests when manually executed and valid keys are present. Keep it inactive until account quotas, terms, and zero-cost eligibility are checked.

## Important implementation limits
- The current export is a first-page discovery implementation. Provider-specific pagination, category taxonomy mapping, per-provider hard quota counters/circuit breakers, source-specific fixture tests, and full retry/backoff policies are not yet implemented.
- Mappls, Google, Foursquare, TomTom and HERE account access and pricing/terms must be confirmed by the user. Geoapify advertises a free credit allowance, but consumption/overage must still be controlled.
- No live API calls or n8n import/execution tests were performed in this repository session. JSON structure and Code-node JavaScript syntax were checked locally only.
- This workflow does not write to SQLite, send outreach, or activate itself.

## Current node count
17 nodes: manual trigger, input configuration, six HTTP Request source nodes, six normalizers, one append Merge, one shared deduplication/provenance Code node, and one output node.
