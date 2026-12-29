# 13 — n8n 15-Node Workflow

**Project:** AI Growth Website Development OS  
**Status:** Original 15-node design specification. A separate 17-node multi-API discovery workflow export now exists at `workflows/AI_GROWTH_OS_Module_2_Multi_API_Discovery.json`; it has structural and JavaScript syntax checks only, not an n8n import or execution test.  
**Date:** 2026-12-27

## Purpose

Documents the selected n8n workflow design: "AI Growth OS V4 — Complete Business Discovery & Lead Intelligence (15 Nodes)". This is the **selected workflow design**, not proof that it has been implemented. No n8n workflow JSON exists in the project directory.

The mock JavaScript simulator previously supplied tests three proposed paths but does **not** prove actual n8n compatibility. Where a node description says "mock implementation", it refers to that simulator's placeholder behaviour, not a live n8n node. The newer Module 2 workflow is a separate export and does not make every stage in this 15-node specification operational.

## 2. Execution order and node reference

| # | Exact node name | Intended responsibility | Mock implementation | Not implemented |
|---|-----------------|-------------------------|---------------------|-----------------|
| 01 | Start Business Discovery | Trigger the discovery run; initialise run ID and timestamp | Manual trigger only | Run state and timestamp logging |
| 02 | Configure & Validate Discovery | Validate inputs: state, city, categories, sources | Creates fixed mock configuration | Real configuration validation |
| 03 | Load Categories & Build Queries | Load taxonomy and construct per-source queries | Uses one placeholder category | Master taxonomy loading |
| 04 | Execute Multi-Source Business Discovery | Query proposed sources for businesses | Two synthetic records | Live discovery source calls |
| 05 | Merge & Normalize Business Data | Combine results; normalise phones, addresses, names | Basic field normalisation | Cross-source merge and deduplication |
| 06 | Deduplicate & Verify Business Records | Detect duplicates; verify contact methods | Deduplicates using strong identifiers only | Contact-method verification |
| 07 | Classify Business & Check Eligibility | Assign category; check target-customer eligibility | Mock status only | Real classification with Gemma |
| 08 | Assess Website & Digital Presence | Audit website, mobile, speed, SEO | Assessment not run | Website audit with Playwright/Chrome |
| 09 | Qualify & Score Leads | Apply qualification rule; score opportunities | Contact check, no score | Scoring model and prioritisation |
| 10 | Prepare Lead Records | Format records for database storage | Creates synthetic IDs | Schema-conformant record mapping |
| 11 | Check Existing Leads & Safe Upsert | Insert or update records without losing history | Dry run only; no database | SQLite upsert with history preservation |
| 12 | Human Review & Approval Gate | Human approves before outreach | IF condition only; no approval interface | Working interactive approval interface |
| 13 | Generate Reports & Dashboard Summary | Produce audit/SEO reports and summary | Mock summary | Report templates and dashboard |
| 14 | Return Results to AI Growth OS | Hand results back to the OS | Returns JSON output | Integration with AI Growth OS |
| 15 | Hold Pending / Rejected Records | Store records not yet approved | Returns hold status; no persistent storage | Persistent holding system |

## 3. Node documentation

### 01 — Start Business Discovery
- **Intended responsibility:** Entry point; initiates a discovery run.
- **Input:** Run trigger (manual or scheduled).
- **Processing:** Initialises run state, logs start timestamp.
- **Output:** Run ID, initial context.
- **Mock implementation:** Manual trigger only.
- **Not implemented:** Run state and timestamp logging.
- **Connections:** → 02.
- **Error handling:** Fail fast if trigger context missing.
- **Dependencies:** n8n workflow trigger node.
- **Future acceptance tests:** Verify run can be started and stopped; verify run ID and timestamp are created.

### 02 — Configure & Validate Discovery
- **Intended responsibility:** Validate discovery inputs.
- **Input:** Target state, city, categories, sources.
- **Processing:** Confirm required fields present; reject invalid combinations.
- **Output:** Validated configuration object.
- **Mock implementation:** Creates fixed mock configuration.
- **Not implemented:** Real configuration validation.
- **Connections:** → 03.
- **Error handling:** Return validation error; halt run.
- **Dependencies:** None beyond n8n function/set node.
- **Future acceptance tests:** Test with valid and invalid configs.

### 03 — Load Categories & Build Queries
- **Intended responsibility:** Load the master taxonomy and construct per-source queries.
- **Input:** Validated config from 02.
- **Processing:** Read parent categories + subcategories; build source-specific queries.
- **Output:** Query set per source.
- **Mock implementation:** Uses one placeholder category.
- **Not implemented:** Master taxonomy loading.
- **Connections:** → 04.
- **Error handling:** If taxonomy missing, fail with clear message (do not fabricate categories).
- **Dependencies:** Master taxonomy (missing — see docs/04).
- **Future acceptance tests:** Verify query construction matches taxonomy shape.

### 04 — Execute Multi-Source Business Discovery
- **Intended responsibility:** Call discovery sources for businesses.
- **Input:** Query set from 03.
- **Processing:** Call each enabled source; collect results; tag each with source and status (found/not_found/unverified/unavailable_or_broken).
- **Output:** Raw business records per source.
- **Mock implementation:** Two synthetic records.
- **Not implemented:** Live discovery source calls.
- **Connections:** → 05.
- **Error handling:** Per-source failure does not stop the run; log and continue with remaining sources.
- **Dependencies:** Discovery source credentials (none configured; all proposed/unverified).
- **Future acceptance tests:** Test against mock source responses only — no live API calls in mock tests.

### 05 — Merge & Normalize Business Data
- **Intended responsibility:** Combine multi-source results; normalise phones, addresses, names.
- **Input:** Raw records from 04.
- **Processing:** De-duplicate across sources at record level; normalise formats.
- **Output:** Merged, normalised business records.
- **Mock implementation:** Basic field normalisation.
- **Not implemented:** Cross-source merge and record-level deduplication.
- **Connections:** → 06.
- **Error handling:** Skip unparseable records; log skipped count.
- **Dependencies:** Qwen (proposed) for entity matching — not verified.
- **Future acceptance tests:** Verify normalisation output format.

### 06 — Deduplicate & Verify Business Records
- **Intended responsibility:** Detect duplicate businesses; verify contact methods.
- **Input:** Normalised records from 05.
- **Processing:** Match by phone/email/website/name+address; mark duplicates; confirm at least one contact method exists.
- **Output:** Deduplicated records with verification flags.
- **Mock implementation:** Deduplicates using strong identifiers only.
- **Not implemented:** Contact-method verification.
- **Connections:** → 07.
- **Error handling:** Unverifiable contacts marked unverified, not discarded.
- **Dependencies:** Qwen (proposed).
- **Future acceptance tests:** Test duplicate matching on synthetic data.

### 07 — Classify Business & Check Eligibility
- **Intended responsibility:** Assign primary/secondary category; check against target-customer eligibility.
- **Input:** Verified records from 06.
- **Processing:** Map to taxonomy; exclude retail-shop-only; flag eligible/ineligible.
- **Output:** Classified records with eligibility flag.
- **Mock implementation:** Mock status only.
- **Not implemented:** Real classification with Gemma; eligibility checks against taxonomy.
- **Connections:** → 08.
- **Error handling:** Unclassifiable records held for human review, not guessed.
- **Dependencies:** Gemma (proposed) — not verified; master taxonomy (missing).
- **Future acceptance tests:** Test classification against sample categories.

### 08 — Assess Website & Digital Presence
- **Intended responsibility:** Audit website availability, mobile, speed, SEO, social presence.
- **Input:** Classified records from 07.
- **Processing:** For each website, run automated checks; flag human-review items; record status found/not_found/unverified/unavailable_or_broken.
- **Output:** Audit findings per business.
- **Mock implementation:** Assessment not run.
- **Not implemented:** Website audit with Playwright/Chrome.
- **Connections:** → 09.
- **Error handling:** Sites that cannot be checked marked unverified.
- **Dependencies:** Playwright/Chrome (proposed — not verified).
- **Future acceptance tests:** Test on sample sites with known outcomes.

### 09 — Qualify & Score Leads
- **Intended responsibility:** Apply qualification rule (phone OR email OR social); score and prioritise opportunities.
- **Input:** Audited records from 08.
- **Processing:** Filter to qualified leads; compute score; rank.
- **Output:** Qualified, scored, prioritised leads.
- **Mock implementation:** Contact check, no score.
- **Not implemented:** Scoring model; prioritisation.
- **Connections:** → 10.
- **Error handling:** Leads failing qualification held in Node 15 branch (via Node 12 FALSE), not discarded directly from Node 09.
- **Dependencies:** Scoring model (not defined).
- **Future acceptance tests:** Test qualification rule and scoring on sample records.

### 10 — Prepare Lead Records
- **Intended responsibility:** Format qualified leads for database storage.
- **Input:** Scored leads from 09.
- **Processing:** Map fields to database schema; add timestamps and source.
- **Output:** DB-ready lead records.
- **Mock implementation:** Creates synthetic IDs.
- **Not implemented:** Schema-conformant record mapping.
- **Connections:** → 11.
- **Error handling:** Reject records missing required fields.
- **Dependencies:** Database schema (proposed).
- **Future acceptance tests:** Verify schema conformance.

### 11 — Check Existing Leads & Safe Upsert
- **Intended responsibility:** Insert new leads or update existing ones without losing history.
- **Input:** DB-ready records from 10.
- **Processing:** Check for existing record by key (phone/email/website); upsert preserving IDs, timestamps, audit history.
- **Output:** Stored lead records.
- **Mock implementation:** Dry run only; no database operation performed.
- **Not implemented:** SQLite upsert with history preservation.
- **Connections:** → 12.
- **Error handling:** On conflict, preserve existing; log conflict.
- **Dependencies:** SQLite (proposed — preserved).
- **Future acceptance tests:** Test upsert preserves original created-at and IDs.
- **Approval policy note:** Database writes and outreach approvals are distinct controls. Node 11's database-write policy must be approved separately before any database operation is implemented. Node 11 currently performs no database write.

### 12 — Human Review & Approval Gate
- **Intended responsibility:** Human reviews qualified leads before any outreach.
- **Input:** Stored leads from 11.
- **Processing:** Pause for human action; approve or reject each lead.
- **Output:** Approved/rejected lead statuses.
- **Mock implementation:** IF condition only; no working interactive approval interface.
- **Not implemented:** Working interactive approval interface.
- **Connections:** Node 12 TRUE → Node 13 → Node 14. Node 12 FALSE → Node 15 → Node 14.
- **Error handling:** No auto-approve; timeout leaves lead pending.
- **Dependencies:** Human reviewer (manual step).
- **Future acceptance tests:** Test that no outreach triggers without approval.
- **Approval policy note:** Database review (Node 11) and outreach approval (Node 12) are distinct controls. Node 12 currently provides no working interactive approval interface; it must not be described as one.

### 13 — Generate Reports & Dashboard Summary
- **Intended responsibility:** Produce audit/SEO reports and a dashboard summary of the run.
- **Input:** Approved leads and audit findings.
- **Output:** Report documents; dashboard metrics.
- **Mock implementation:** Mock summary.
- **Not implemented:** Report templates; dashboard.
- **Connections:** → 14.
- **Error handling:** Report generation failure does not block stored leads.
- **Dependencies:** Reporting templates (not created).
- **Future acceptance tests:** Verify report contains automated vs human-review distinction.

### 14 — Return Results to AI Growth OS
- **Intended responsibility:** Hand run results back to the operating system.
- **Input:** Reports and stored leads from 13.
- **Output:** Summary payload to caller.
- **Mock implementation:** Returns JSON output.
- **Not implemented:** Integration with AI Growth OS.
- **Connections:** End of both branches (via 13 and via 15).
- **Error handling:** Return partial results with error notes.
- **Dependencies:** None.
- **Future acceptance tests:** Verify returned payload shape.

### 15 — Hold Pending / Rejected Records
- **Intended responsibility:** Store records that are pending review, rejected, or not yet approved.
- **Input:** Node 12 FALSE branch (rejected or not-approved leads).
- **Processing:** Queue for later review or retry.
- **Output:** Held records.
- **Mock implementation:** Returns hold status; no persistent storage.
- **Not implemented:** Persistent holding system.
- **Connections:** → Node 14.
- **Error handling:** Records remain accessible; never auto-deleted.
- **Dependencies:** SQLite (proposed).
- **Future acceptance tests:** Verify held records can be reviewed later.
- **Important:** Node 15 is a hold/rejection branch, not a global error handler for every workflow node. Node 15 does not currently persist records. Node 09 does not connect directly to Node 15; rejected/unqualified leads reach Node 15 only through the Node 12 FALSE branch.

## 4. Node connections (corrected)

```
01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10 → 11 → 12
                                            │
                      ┌─────────────────────┴─────────────────────┐
                      │                                           │
                    TRUE                                        FALSE
                      │                                           │
                      ▼                                           ▼
                    13                                          15
                      │                                           │
                      ▼                                           ▼
                    14 ◄─────────────────────────────────────────┘
```

- Node 12 TRUE → Node 13 → Node 14.
- Node 12 FALSE → Node 15 → Node 14.
- Node 15 is a hold/rejection branch, not a global error handler.
- Node 15 does not currently persist records.
- Node 09 does not currently connect directly to Node 15.

## 5. Error handling principles

- No node silently drops records.
- Per-source failures in node 04 do not stop the run.
- Unverifiable data is marked unverified, not discarded.
- No auto-approval at node 12.
- No destructive database operations at node 11.
- Node 15 is not a global error handler; it is only the hold/rejection branch.

## 6. Testing requirements

- All nodes tested with synthetic/mock data only.
- No live API calls during mock tests (zero-cost rule).
- No workflow activation without approval.
- Duplicate detection tested on synthetic data.
- Upsert tested for history preservation.
- Branch testing: both TRUE and FALSE paths from Node 12.
- Structural checks: node order and connections match the specification.
- Invalid-input validation at Node 02.
- Error handling: per-source failure in Node 04 does not stop the run.
- Data-preservation: Node 11 upsert preserves original created-at and IDs.
- The separate JavaScript simulator tests the three proposed paths but does not prove actual n8n compatibility.

## 7. Dependencies

- n8n (installed/configured — unknown, not verified).
- Master taxonomy (missing — not in repository).
- Discovery source credentials (none — all proposed/unverified).
- Qwen/Gemma models (not verified available).
- Playwright/Chrome (not verified).
- SQLite database (not created).
- Working interactive approval interface (not built).

## 8. Detailed Input/Output JSON Contracts (All 15 Nodes)

Every node contract below shows the exact input JSON, output JSON, and a concrete example. All examples use mock/synthetic data only — no real business data, no live API responses, no actual customer information.

### 01 — Start Business Discovery

**Input JSON**
```json
{
  "triggerType": "manual",
  "timestamp": "2026-12-27T10:00:00Z",
  "initiatedBy": "user"
}
```

**Output JSON**
```json
{
  "runId": "run-20261227-001",
  "startedAt": "2026-12-27T10:00:00Z",
  "status": "running",
  "context": {}
}
```

**Mock behaviour:** Returns a generated run ID and start timestamp. Run state and timestamp persistence not implemented.

**Example**
```json
// Input: manual trigger
{ "triggerType": "manual", "timestamp": "2026-12-27T10:00:00Z", "initiatedBy": "user" }
// Output:
{ "runId": "run-20261227-001", "startedAt": "2026-12-27T10:00:00Z", "status": "running", "context": {} }
```

---

### 02 — Configure & Validate Discovery

**Input JSON**
```json
{
  "runId": "run-20261227-001",
  "state": "Maharashtra",
  "city": "Mumbai",
  "categories": ["Professional services", "Trades"],
  "sources": ["Google Places", "OpenStreetMap"]
}
```

**Output JSON**
```json
{
  "runId": "run-20261227-001",
  "validated": true,
  "config": {
    "state": "Maharashtra",
    "city": "Mumbai",
    "categories": ["Professional services", "Trades"],
    "sources": ["Google Places", "OpenStreetMap"]
  },
  "validatedAt": "2026-12-27T10:00:01Z"
}
```

**Mock behaviour:** Returns a fixed mock configuration; real configuration validation not implemented.

---

### 03 — Load Categories & Build Queries

**Input JSON**
```json
{
  "runId": "run-20261227-001",
  "config": {
    "state": "Maharashtra",
    "city": "Mumbai",
    "categories": ["Professional services"],
    "sources": ["Google Places"]
  }
}
```

**Output JSON**
```json
{
  "runId": "run-20261227-001",
  "queries": [
    {
      "source": "Google Places",
      "category": "Professional services",
      "subcategory": null,
      "location": "Mumbai, Maharashtra, India",
      "queryType": "textSearch"
    }
  ],
  "note": "Uses one placeholder category; master taxonomy not loaded."
}
```

**Mock behaviour:** Uses one placeholder category. Master taxonomy loading not implemented.

---

### 04 — Execute Multi-Source Business Discovery

**Input JSON**
```json
{
  "runId": "run-20261227-001",
  "queries": [
    {
      "source": "Google Places",
      "category": "Professional services",
      "location": "Mumbai, Maharashtra, India"
    }
  ]
}
```

**Output JSON**
```json
[
  {
    "businessName": "Mock Business A",
    "city": "Mumbai",
    "state": "Maharashtra",
    "country": "India",
    "category": "Professional services",
    "subcategory": null,
    "website": null,
    "websiteStatus": "unverified",
    "phone": null,
    "email": null,
    "address": null,
    "socialProfiles": [],
    "discoverySource": "Google Places",
    "discoveredAt": "2026-12-27T10:00:03Z",
    "note": "Synthetic record only."
  },
  {
    "businessName": "Mock Business B",
    "city": "Mumbai",
    "state": "Maharashtra",
    "country": "India",
    "category": "Professional services",
    "subcategory": null,
    "website": "https://mock.example.in",
    "websiteStatus": "found",
    "phone": "+912200000000",
    "email": "info@mock.example.in",
    "address": "Mock Street, Mumbai",
    "socialProfiles": [],
    "discoverySource": "Google Places",
    "discoveredAt": "2026-12-27T10:00:03Z",
    "note": "Synthetic record only."
  }
]
```

**Mock behaviour:** Returns two synthetic records. No live discovery source calls.

---

### 05 — Merge & Normalize Business Data

**Input JSON** (array of raw records from Node 04)
```json
[
  {
    "businessName": "Mock Business A",
    "city": "Mumbai",
    "state": "Maharashtra",
    "country": "India",
    "category": "Professional services",
    "phone": null,
    "email": null,
    "address": null,
    "website": null,
    "websiteStatus": "unverified",
    "socialProfiles": [],
    "discoverySource": "Google Places",
    "discoveredAt": "2026-12-27T10:00:03Z"
  }
]
```

**Output JSON**
```json
[
  {
    "businessName": "Mock Business A",
    "city": "Mumbai",
    "state": "Maharashtra",
    "country": "India",
    "category": "Professional services",
    "subcategory": null,
    "phone": null,
    "email": null,
    "address": null,
    "website": null,
    "websiteStatus": "unverified",
    "socialProfiles": [],
    "discoverySource": "Google Places",
    "discoveredAt": "2026-12-27T10:00:03Z",
    "normalized": true,
    "normalizedAt": "2026-12-27T10:00:04Z",
    "note": "Basic field normalisation only."
  }
]
```

**Mock behaviour:** Basic field normalisation only. Cross-source merge not implemented.

---

### 06 — Deduplicate & Verify Business Records

**Input JSON**
```json
[
  {
    "businessName": "Mock Business A",
    "city": "Mumbai",
    "state": "Maharashtra",
    "phone": "+912200000000",
    "email": null,
    "website": null,
    "normalized": true
  }
]
```

**Output JSON**
```json
[
  {
    "businessName": "Mock Business A",
    "city": "Mumbai",
    "state": "Maharashtra",
    "phone": "+912200000000",
    "email": null,
    "website": null,
    "normalized": true,
    "duplicate": false,
    "duplicateOf": null,
    "contactsVerified": false,
    "verificationFlags": {
      "phoneVerified": false,
      "emailVerified": false,
      "socialVerified": false
    },
    "note": "Deduplicates using strong identifiers only; contact-method verification not implemented."
  }
]
```

**Mock behaviour:** Deduplicates using strong identifiers only. Contact-method verification not implemented.

---

### 07 — Classify Business & Check Eligibility

**Input JSON**
```json
{
  "businessName": "Mock Business A",
  "city": "Mumbai",
  "state": "Maharashtra",
  "category": "Professional services",
  "websiteStatus": "unverified"
}
```

**Output JSON**
```json
{
  "businessName": "Mock Business A",
  "city": "Mumbai",
  "state": "Maharashtra",
  "category": "Professional services",
  "parentCategory": "Professional services",
  "subCategory": null,
  "primaryClassification": "Professional services",
  "secondaryClassification": null,
  "eligibility": "mock-status",
  "eligible": null,
  "exclusionReason": null,
  "note": "Mock status only; real classification not implemented."
}
```

**Mock behaviour:** Returns mock status. Real classification with Gemma not implemented.

---

### 08 — Assess Website & Digital Presence

**Input JSON**
```json
{
  "businessName": "Mock Business B",
  "website": "https://mock.example.in",
  "websiteStatus": "found",
  "category": "Professional services"
}
```

**Output JSON**
```json
{
  "businessName": "Mock Business B",
  "website": "https://mock.example.in",
  "websiteStatus": "found",
  "category": "Professional services",
  "websiteAssessed": false,
  "auditStatus": "unverified",
  "auditFindings": [],
  "mobileResponsive": null,
  "pageSpeedScore": null,
  "seoIssues": [],
  "socialPresence": [],
  "note": "Website audit not run; Playwright/Chrome not integrated."
}
```

**Mock behaviour:** Assessment not run. Returns unverified status.

---

### 09 — Qualify & Score Leads

**Input JSON**
```json
{
  "businessName": "Mock Business B",
  "phone": "+912200000000",
  "email": "info@mock.example.in",
  "socialProfiles": [],
  "websiteStatus": "found",
  "opportunityType": "03",
  "opportunityTypeLabel": "SEO services"
}
```

**Output JSON**
```json
{
  "businessName": "Mock Business B",
  "phone": "+912200000000",
  "email": "info@mock.example.in",
  "socialProfiles": [],
  "websiteStatus": "found",
  "opportunityType": "03",
  "opportunityTypeLabel": "SEO services",
  "qualified": true,
  "qualificationReason": "Has phone contact method",
  "score": null,
  "priority": null,
  "note": "Contact check only; scoring model not defined."
}
```

**Mock behaviour:** Contact check only, no score. Scoring model not defined.

---

### 10 — Prepare Lead Records

**Input JSON**
```json
{
  "businessName": "Mock Business B",
  "phone": "+912200000000",
  "email": "info@mock.example.in",
  "qualified": true,
  "score": null,
  "priority": null,
  "discoverySource": "Google Places",
  "category": "Professional services"
}
```

**Output JSON**
```json
{
  "businessName": "Mock Business B",
  "phone": "+912200000000",
  "email": "info@mock.example.in",
  "qualified": true,
  "score": null,
  "priority": null,
  "discoverySource": "Google Places",
  "category": "Professional services",
  "leadId": "mock-lead-1",
  "preparedAt": "2026-12-27T10:00:07Z",
  "dbReady": false,
  "note": "Creates synthetic IDs; schema-conformant mapping not implemented."
}
```

**Mock behaviour:** Creates synthetic IDs. Schema-conformant mapping not implemented.

---

### 11 — Check Existing Leads & Safe Upsert

**Input JSON**
```json
{
  "leadId": "mock-lead-1",
  "phone": "+912200000000",
  "email": "info@mock.example.in",
  "businessName": "Mock Business B",
  "qualified": true,
  "opportunityType": "03",
  "score": null,
  "priority": null,
  "source": "Google Places",
  "createdAt": "2026-12-27T10:00:07Z"
}
```

**Output JSON**
```json
{
  "leadId": "mock-lead-1",
  "phone": "+912200000000",
  "email": "info@mock.example.in",
  "businessName": "Mock Business B",
  "qualified": true,
  "opportunityType": "03",
  "score": null,
  "priority": null,
  "source": "Google Places",
  "createdAt": "2026-12-27T10:00:07Z",
  "updatedAt": "2026-12-27T10:00:08Z",
  "upserted": false,
  "dryRun": true,
  "databaseWrite": false,
  "existingRecordFound": false,
  "note": "Dry run only; no database operation performed."
}
```

**Mock behaviour:** Dry run only; no database write. SQLite upsert with history preservation not implemented.

---

### 12 — Human Review & Approval Gate

**Input JSON**
```json
{
  "leadId": "mock-lead-1",
  "businessName": "Mock Business B",
  "phone": "+912200000000",
  "qualified": true,
  "opportunityType": "03",
  "score": null,
  "priority": null,
  "reviewRequired": true
}
```

**Output JSON (TRUE branch — approved)**
```json
{
  "leadId": "mock-lead-1",
  "businessName": "Mock Business B",
  "approved": true,
  "reviewedBy": "human-reviewer",
  "reviewedAt": "2026-12-27T10:00:09Z",
  "approvalNotes": "Approved for outreach",
  "route": "true"
}
```

**Output JSON (FALSE branch — rejected/not approved)**
```json
{
  "leadId": "mock-lead-1",
  "businessName": "Mock Business B",
  "approved": false,
  "reviewedBy": "human-reviewer",
  "reviewedAt": "2026-12-27T10:00:09Z",
  "approvalNotes": "Needs more evidence",
  "route": "false"
}
```

**Mock behaviour:** IF condition only; no working interactive approval interface. Human review must be implemented separately.

---

### 13 — Generate Reports & Dashboard Summary

**Input JSON**
```json
{
  "runId": "run-20261227-001",
  "approvedLeads": [
    {
      "leadId": "mock-lead-1",
      "businessName": "Mock Business B",
      "opportunityType": "03"
    }
  ],
  "auditFindings": [],
  "runSummary": { "totalDiscovered": 2, "totalQualified": 1, "totalApproved": 1 }
}
```

**Output JSON**
```json
{
  "runId": "run-20261227-001",
  "report": "mock-summary",
  "generatedAt": "2026-12-27T10:00:10Z",
  "dashboardMetrics": {
    "leadsDiscovered": 2,
    "leadsQualified": 1,
    "leadsApproved": 1,
    "leadsRejected": 0,
    "leadsHeld": 0
  },
  "reportSections": [],
  "note": "Mock summary; report templates not created."
}
```

**Mock behaviour:** Returns mock summary. Report templates and dashboard not implemented.

---

### 14 — Return Results to AI Growth OS

**Input JSON** (from Node 13 TRUE branch, or Node 15 FALSE branch)
```json
{
  "runId": "run-20261227-001",
  "report": "mock-summary",
  "dashboardMetrics": {
    "leadsDiscovered": 2,
    "leadsQualified": 1,
    "leadsApproved": 1,
    "leadsRejected": 0,
    "leadsHeld": 0
  },
  "approvedLeads": [
    {
      "leadId": "mock-lead-1",
      "businessName": "Mock Business B",
      "opportunityType": "03"
    }
  ]
}
```

**Output JSON**
```json
{
  "runId": "run-20261227-001",
  "returnedToAiGrowthOs": true,
  "returnedAt": "2026-12-27T10:00:11Z",
  "payload": {
    "runSummary": { "totalDiscovered": 2, "totalQualified": 1, "totalApproved": 1 },
    "approvedLeadsCount": 1,
    "status": "complete"
  },
  "note": "JSON output only; integration with AI Growth OS not implemented."
}
```

**Mock behaviour:** Returns JSON output. Integration with AI Growth OS not implemented.

---

### 15 — Hold Pending / Rejected Records

**Input JSON** (from Node 12 FALSE branch)
```json
{
  "leadId": "mock-lead-2",
  "businessName": "Mock Business C",
  "approved": false,
  "reviewedBy": "human-reviewer",
  "reviewedAt": "2026-12-27T10:00:09Z",
  "approvalNotes": "Needs more evidence",
  "route": "false"
}
```

**Output JSON**
```json
{
  "leadId": "mock-lead-2",
  "businessName": "Mock Business C",
  "approved": false,
  "held": true,
  "persistent": false,
  "heldAt": "2026-12-27T10:00:10Z",
  "holdReason": "Rejected at Node 12",
  "retryEligible": true,
  "note": "Hold status only; persistent holding system not implemented."
}
```

**Mock behaviour:** Returns hold status; no persistent storage. Not a global error handler.

---

## 9. Open questions

- Who builds and imports the n8n workflow JSON?
- When is the workflow activated (requires approval)?
- Which discovery sources are enabled first?
- Who owns database-write approval (Node 11 policy) and outreach approval (Node 12)?

See [docs/19-assumptions-and-open-questions.md](docs/19-assumptions-and-open-questions.md).

---

## 10. Multi-source search adapter design (2026-12-29)
Node 04 remains the single logical discovery stage, but its implementation is a fan-out/fan-in pattern of independent source adapters. The complete provider list, normalized schema and test plan are in [docs/20-multi-source-search-registry.md](20-multi-source-search-registry.md).

**Initial practical adapter candidates (all proposed and disabled pending provider gates):**
- OpenStreetMap Overpass — HTTP Request.
- LangSearch — HTTP Request; use only after current free quota, card requirement and terms are verified.
- SearXNG — HTTP Request to a locally hosted instance; upstream search engines remain subject to their terms and limits.
- Wikidata SPARQL — HTTP Request.
- Google Alerts RSS — RSS Feed Read, where a feed is available.
- CSV/XLSX — approved file import.

**Dataset adapters for a later phase:** Foursquare OS Places, Overture Maps, data.gov.in and OpenCity Bengaluru. Common Crawl and Internet Archive are optional research sources, not first-line live business directories. GitHub Search is for discovering software/tools, not prospect businesses. Google Search and Maps are human-assisted research only unless a separately approved, permitted interface is established.

**Node 04 fan-out contract:** emit one item per source request containing `source_id`, `query`, `city`, `category`, `run_id`, `enabled` and provider-specific parameters. Route each enabled source to its own adapter. A provider error is captured as a source-level error and must not stop sibling adapters. Merge successful outputs and source-level errors before Node 05.

**Contact enrichment:** after a business website is identified, a separate website-contact extraction step may collect business phone/email only when explicitly published on an official website or other permitted public source. Store source URL, retrieval timestamp and verification status. Do not infer addresses, scrape restricted directories, harvest personal emails, or auto-send outreach.

**Important status:** the six API branches are now represented in the separate Module 2 workflow JSON export. No API key, provider account connection, live request, n8n import/execution test, or provider activation is asserted. Pagination, quota counters/circuit breakers, and source fixture tests remain outstanding.
