# 08 — Lead Intelligence and Qualification

**Project:** AI Growth Website Development OS  
**Status:** Proposed — nothing verified in the repository.  
**Date:** 2026-12-27

## Purpose

Describes how discovered businesses are turned into qualified leads: verification, normalisation, duplicate detection, contact verification, classification, opportunity detection, scoring, prioritisation, and human review. All of this is proposed; no leads have been processed.

## 1. Lead qualification rule (mandatory)

> A business can qualify as a lead when it has **at least one usable contact method: phone OR email OR social profile.**

A business with no usable contact method cannot be contacted and therefore does not qualify for outreach, regardless of how large its website opportunity is.

## 2. Lead intelligence steps

| Step | Description |
|------|-------------|
| Business verification | Confirm the business is real and contactable |
| Data normalisation | Standardise names, addresses, phones, categories |
| Duplicate detection | Identify and merge records for the same business |
| Contact verification | Confirm phone/email/social reachability |
| Business classification | Assign parent category + subcategory |
| Website opportunity detection | Identify website/redesign needs |
| SEO opportunity detection | Identify SEO/local SEO/technical needs |
| Lead qualification | Apply the contact-method rule |
| Opportunity scoring | Score the value of the opportunity |
| Lead prioritisation | Rank leads for outreach |
| Human review | Human approves before any outreach |

## 3. Data normalisation (proposed)

- Phone numbers normalised to a consistent format (e.g., E.164 for India: +91…).
- Addresses split into street, city, state, country.
- Business names trimmed and case-normalised.
- Categories mapped to the master taxonomy.

## 4. Duplicate detection (proposed)

Two records may represent the same business if they share:
- Same phone number, OR
- Same email, OR
- Same website URL, OR
- Same name + same address (close match).

Duplicate detection is proposed to use Qwen for entity matching — not yet implemented. Duplicates are merged, not deleted, to preserve audit history.

## 5. Agency opportunity classification

Every lead is assigned one of four agency opportunity types. A business without a website and a business with a poor website remain separate opportunity types; they are not mixed into one generic lead category.

| # | Opportunity type | Definition | Evidence required |
|---|------------------|------------|-------------------|
| 01 | Website development | No website found; website unavailable or broken; no important business functionality; business needs a new website. | Website status not_found / unverified / unavailable_or_broken; discovery source record. |
| 02 | Website redesign | Outdated design; poor mobile usability; slow website; poor navigation or user experience. | Website audit findings (design/mobile/speed/UX). |
| 03 | SEO services | Missing metadata; weak local SEO; technical SEO problems; poor search visibility supported by evidence. | SEO audit findings with evidence (titles, meta, headings, technical, local). |
| 04 | Digital marketing | Limited online presence; weak social media activity; limited content marketing; advertising and lead-generation opportunities. | Social profile audit; content audit; presence audit. |

Each detected opportunity is recorded with the evidence that supports it. These are proposed classifications, not verified data.

## 6. Opportunity detection (legacy — superseded by section 5)

| Opportunity | Trigger |
|-------------|---------|
| Website development | No website (confirmed not_found/unverified) |
| Website redesign | Website found but outdated/poor/slow |
| SEO | Website found but weak search visibility |
| Local SEO | Weak map/local presence |
| Social media marketing | Inactive or absent social profiles |
| Content marketing | Thin or outdated content |
| Lead generation | No capture forms or weak CTAs |

Each detected opportunity is recorded with the evidence that supports it. These are proposed associations, not verified data.

## 7. Opportunity scoring (proposed)

Leads are scored to prioritise outreach. Factors may include:

- Number and type of service opportunities
- Contact method quality (phone vs email vs social)
- Business size indicators (where available)
- Location (target city/state)
- Competition in the category

Scoring weights and thresholds are **not defined**. No scoring has been implemented.

## 8. Lead prioritisation (proposed)

Leads are ranked by score for outreach. Higher-priority leads are contacted first, subject to human review approval.

## 9. Human review (mandatory)

Before any outreach:
- A human reviews the lead record.
- The human confirms the qualification rule is met.
- The human confirms the detected opportunities are supported by evidence.
- The human approves the lead for outreach.

No message, email, call, or WhatsApp is sent without human approval.

## 10. Evidence and sourcing

Every lead record must document:
- The discovery source.
- When it was discovered and qualified.
- Which contact method qualifies it (phone/email/social).
- Which service opportunities were detected and the evidence for each.
- The score and priority.
- The human reviewer and approval timestamp.

## 11. What is not verified

- No duplicate-detection or entity-matching logic exists.
- No scoring model exists.
- No lead records have been created.
- Qwen and Gemma have not been verified as available.

## 12. Open questions

- What score weights and thresholds should be used?
- How many leads should be prioritised per week?
- Who performs human review of leads?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).
