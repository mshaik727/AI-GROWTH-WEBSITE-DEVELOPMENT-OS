# 12 — Software and Technology Inventory

**Project:** AI Growth Website Development OS  
**Status:** Proposed — nothing verified in the repository (project directory was empty).  
**Date:** 2026-12-27

## Purpose

Lists every proposed software and technology, its purpose, role, where it would be used, and its status. **Nothing in this inventory is verified as installed or configured.** The project directory contained no files, so no installation evidence exists.

## Inventory table

| # | Item | Purpose | Role in system | Where used | Installed? | Configured? | Tested? | Free under intended use? | Dependencies / limitations |
|---|------|---------|----------------|------------|------------|-------------|---------|--------------------------|----------------------------|
| 1 | Windows 11 | Operating system | Host environment | Local machine | Unknown | — | — | Yes (if licensed) | Requires valid licence |
| 2 | Node.js | JavaScript runtime | Run n8n, Fastify, tooling | Local machine | Unknown | — | — | Yes | Version compatibility |
| 3 | n8n | Workflow automation | Orchestrate 15-node discovery workflow | Local machine | Unknown | — | — | Yes (self-hosted fair-code) | Self-hosting effort; node credentials |
| 4 | TypeScript | Typed JavaScript | Write application code | Local machine | Unknown | — | — | Yes | Build step needed |
| 5 | Fastify | Web framework | Build APIs / web server | Local machine | Unknown | — | — | Yes | Node.js |
| 6 | SQLite | Database | Store business & lead records | Local machine | Unknown | — | — | Yes | Single-file; concurrency limits |
| 7 | Playwright | Browser automation | Website audits, screenshots | Local machine | Unknown | — | — | Yes | Chrome/Chromium |
| 8 | Google Chrome | Browser | Playwright backend; manual use | Local machine | Unknown | — | — | Yes | Playwright integration |
| 9 | Claude Code | AI coding assistant | Development assistance | Local machine | Unknown | — | — | No (paid) | API/subscription |
| 10 | FreeLLMAPI | Free LLM access | Proposed AI model access | Local machine | Unknown | — | — | Claimed free | Availability not verified |
| 11 | OpenRouter | LLM router | Proposed model access | Cloud | Unknown | — | — | Varies | May involve paid models |
| 12 | Qwen models | LLM | Duplicate/entity matching (proposed) | Cloud/local | Unknown | — | — | Unknown | Availability/free tier not verified |
| 13 | Gemma models | LLM | Classification & SEO analysis (proposed) | Cloud/local | Unknown | — | — | Unknown | Availability/free tier not verified |
| 14 | Git | Version control | Track code changes | Local machine | Unknown | — | — | Yes | Remote host needed |
| 15 | GitHub | Code hosting | Remote repository (proposed) | Cloud | Unknown | — | — | Yes (free tiers) | Account needed |

## Status key

- **Installed?** — Whether evidence of installation was found. Answer: Unknown / No for all items (repo empty).
- **Configured?** — Whether the item is set up for this project. Answer: No for all items.
- **Tested?** — Whether it has been verified working. Answer: No for all items.
- **Free under intended use?** — Whether the item can be used at ₹0 cost as intended. Answer not verified for any item.

## Mandatory constraints applied

- No paid services.
- No paid fallback models.
- No card-dependent services.
- Unknown pricing = disabled.
- No Docker, no Ollama, no Redis, no PostgreSQL.
- SQLite is preserved; no unauthorised destructive database changes.

## What is not verified

- Whether Node.js, n8n, Git, Chrome, or any other item is installed on the machine.
- Whether n8n or Fastify is running.
- Whether Qwen or Gemma models are available or free.
- Whether any discovery source API is accessible.

## Open questions

- Which of these items does the stakeholder confirm are installed?
- Which providers (FreeLLMAPI, OpenRouter, Qwen, Gemma) are to be evaluated, if any?
- Is GitHub to be used for version control?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).

---

## 4. Multi-source search and enrichment inventory (2026-12-29)
See [docs/20-multi-source-search-registry.md](20-multi-source-search-registry.md) for the complete provider register and adapter contracts.

| Technology | Intended role | Integration form | Cost classification |
|---|---|---|---|
| OpenStreetMap Overpass | Business/POI discovery | HTTP Request | Open data; public service limits |
| LangSearch | Web search and page context | HTTP Request / official MCP | Free allowance subject to current quota and payment gate |
| SearXNG | Metasearch | Local self-hosted HTTP endpoint | Open-source software; local operating costs and upstream limits |
| Wikidata SPARQL | Structured organisation/place discovery | HTTP Request | Public query service; rate limits |
| Foursquare OS Places | Open places dataset | Dataset download/import | Licence/version dependent |
| Overture Maps | Open geospatial/place dataset | Dataset download/import | Licence/version dependent |
| data.gov.in | Indian public datasets | HTTP Request / import | Dataset/API conditions |
| OpenCity Bengaluru | Bengaluru public datasets | Dataset import | Dataset licence/attribution |
| Google Alerts RSS | Public mention monitoring | RSS Feed Read | Free where feed is available |
| GitHub Search API | Open-source tool discovery | HTTP Request | Public API rate limits |
| Common Crawl / Internet Archive | Historical/public web research | Index/API adapters | Free access; processing and policy limits |
| CSV/XLSX | Approved dataset intake | File import | No provider fee; provenance/licence required |

Google Search and Maps are manual research channels in this plan. Paid/card-dependent APIs, paid directory APIs and unverified free tiers remain disabled. No provider is claimed installed, configured, tested or activated.
