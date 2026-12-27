# 07 — Website and SEO Audit System

**Project:** AI Growth Website Development OS  
**Status:** Proposed — nothing verified in the repository.  
**Date:** 2026-12-27

## Purpose

Describes how the system is intended to assess a business's website and digital presence, produce audit and SEO reports, and generate actionable recommendations. All of this is proposed; no audits have been run.

## 1. Assessment areas

| Area | What is assessed | Evidence type |
|------|------------------|---------------|
| Website availability | Is the site reachable? | HTTP status / page load |
| Website design and age indicators | Does it look outdated? | Visual review / heuristics |
| Mobile responsiveness | Does it work on phones? | Mobile render check |
| Page speed and performance | How fast does it load? | Timing metrics |
| Navigation and user experience | Is it easy to use? | Human or automated review |
| Missing pages and business info | Are key pages/details absent? | Content inventory |
| Technical SEO | Crawlability, indexation, structure | Technical checks |
| Page titles and meta descriptions | Present and optimised? | HTML inspection |
| Heading structure | H1–H6 used correctly? | HTML inspection |
| Local SEO | Map/local presence optimised? | Local listings check |
| Search visibility | Does it appear in search? | Search evidence (where available) |
| Social media presence | Profiles exist and are active? | Profile checks |
| Content quality and opportunities | Is content useful and current? | Content review |

## 2. Automated vs. human-reviewed findings

| Finding type | Example | Who assesses |
|--------------|---------|--------------|
| Automated | HTTP 200/404, missing meta description, slow load time | System |
| Human review | Design outdated, content quality, UX problems | Human auditor |

Every report must clearly distinguish automated findings from findings requiring human review. A finding must never be presented as verified when it is only a heuristic.

## 3. Audit report (proposed contents)

- Business name, website, location, category
- Website status (found / not_found / unverified / unavailable_or_broken)
- Automated findings (with evidence)
- Human-review findings (flagged for review)
- SEO issues and opportunities
- Local SEO issues and opportunities
- Social media presence summary
- Recommended services (website, SEO, local SEO, content, social)
- Priority ranking of recommendations

## 4. SEO report (proposed contents)

- Current search visibility (where evidence exists)
- Page titles and meta descriptions status
- Heading structure status
- Technical SEO issues
- Local SEO gaps
- Recommended keywords and content opportunities

## 5. Actionable recommendations

Each recommendation should include:
- What to fix or do
- Why (based on which finding)
- Priority (high / medium / low)
- Whether it requires human review

## 6. Status distinction (mandatory)

Reports must label each item as one of:

- **Automated finding** — system-verified with evidence.
- **Requires human review** — system flagged it; a person must confirm.
- **Not checked** — the system could not assess this area.

No item may be presented as a confirmed defect unless evidence supports it.

## 7. What is not verified

- No audit tool (Playwright, Lighthouse, or other) has been installed or configured.
- No audits have been run against any website.
- No report templates exist.
- No scoring or priority logic has been implemented.

## 8. Open questions

- Which audit tools should be used (if any)?
- How deep should automated checks go before flagging for human review?
- Who performs human reviews and signs off on reports?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).
