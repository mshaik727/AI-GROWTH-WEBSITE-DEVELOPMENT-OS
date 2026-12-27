# 15 — AI Models and Responsibilities

**Project:** AI Growth Website Development OS  
**Status:** Proposed — nothing verified in the repository.  
**Date:** 2026-12-27

## Purpose

Describes proposed AI responsibilities by model. No model has been verified as available, configured, or tested.

## 1. Proposed model assignments

| Model | Proposed responsibilities |
|-------|---------------------------|
| Qwen | Duplicate and entity matching; business data comparison |
| Gemma | Business classification; website and SEO analysis; opportunity assessment |
| Third independent validation model | May be considered later — **not selected, not integrated** without research and approval |

## 2. What must be verified before any activation

- Current model availability.
- Free usage conditions and limits.
- Whether the model works under intended usage at ₹0 cost.
- No paid fallback is permitted.
- Unknown pricing = disabled.
- Default-deny provider permission gate.

## 3. Constraints (mandatory)

- ₹0 budget. No paid services.
- No paid fallback models.
- No card-dependent services.
- No unexpected charges.
- Unknown pricing means disabled.
- No external API calls during mock tests.
- No workflow activation without approval.
- No secrets in documentation or Git.
- No Ollama.
- No Docker.

## 4. What is not verified

- Whether Qwen is available or free.
- Whether Gemma is available or free.
- Whether FreeLLMAPI or OpenRouter provide access to these models at no cost.
- Whether any model has been tested for the proposed tasks.

## 5. Open questions

- Which provider (if any) will host Qwen and Gemma?
- Are the free-tier limits sufficient for expected volumes?
- Who approves model activation?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).
