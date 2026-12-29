# Local API — AI GROWTH WEBSITE DEVELOPMENT OS

## Requirements

- Node.js **22.13.0 or later** (the lead store uses Node's built-in `node:sqlite`).
- Windows PowerShell, macOS Terminal or Linux shell.

## Install and check

```powershell
cd "D:\AI GROWTH WEBSITE DEVELOPMENT OS\api"
npm ci
npm run typecheck
npm run build
npm test
```

The tests start an isolated API process, verify default-deny safety settings, and exercise SQLite persistence using a temporary database that is deleted at the end. They do not call external providers.

## Start the Module 2 first-test API

For the controlled discovery-to-test-SQLite run, stop any API already using port 3001, then run:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\start-module2-first-test.ps1
```

The script installs locked dependencies, builds and tests the API, generates a random local token, and starts Fastify with writes limited to `api/data/module2-first-test.sqlite`. It writes the token to the git-ignored `.first-test-token` file so the separate n8n process can read the same token. It does not enable AI, live API providers, or outreach.

## Start in safe mode

Copy `.env.example` to `.env`. Keep all safety defaults unchanged:

- `APP_MODE=mock`
- `MOCK_ONLY=true`
- `ALLOW_LIVE_PROVIDERS=false`
- `ALLOW_EXTERNAL_API_CALLS=false`
- `ALLOW_AI=false`
- `ALLOW_DATABASE_WRITES=false`
- `DATABASE_ENABLED=false`
- `DATABASE_WRITE_ENABLED=false`
- `ALLOW_OUTREACH=false`

Start the API:

```powershell
npm run dev
```

Check `http://127.0.0.1:3001/health`. The API binds to loopback only.

## SQLite lead API

The endpoints are implemented but **disabled by default**:

- `POST /api/leads/bulk` — accepts `{ "leads": [ ... ] }`, maximum 500 records per request.
- `GET /api/leads?limit=50&offset=0` — reads paginated records.

Both endpoints require `x-lead-api-token`. Writes are accepted only when all three flags are explicitly true:

```dotenv
DATABASE_ENABLED=true
DATABASE_WRITE_ENABLED=true
ALLOW_DATABASE_WRITES=true
LEAD_API_TOKEN=replace-with-a-long-random-secret
DATABASE_PATH=./data/ai-growth-os.sqlite
```

Generate a local secret in PowerShell with:

```powershell
[Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
```

Do not commit `.env`, share the token, or paste it into chat. Keep this database path pointed at a **test database** for the first persistence test.

In n8n, configure these process environment variables separately (the API's `.env` is not inherited):

```dotenv
LEAD_PERSISTENCE_ENABLED=false
LEAD_API_URL=http://127.0.0.1:3001/api/leads/bulk
LEAD_API_TOKEN=the-same-local-secret
```

Only set `LEAD_PERSISTENCE_ENABLED=true` after you intentionally enable the API's SQLite write gates and are ready to write to the selected test database. If n8n runs on another machine or in a container, `127.0.0.1` will not reach the Windows host; do not expose the loopback-only API publicly just to make it work.

## Safety

- API host is restricted to `127.0.0.1` or `::1`.
- SQLite writes are disabled unless all explicit gates and the secret are present.
- Bulk writes validate the record shape and are wrapped in a SQLite transaction.
- Records are deduplicated by stable business identity where available; source-ID-only and no-website leads are retained.
- Outreach, live discovery, and AI remain separately disabled by default.
