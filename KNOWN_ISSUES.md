# Known issues

Revision 4.2 | Reviewed 2026-12-12T18:40:09-08:00 | HANDOFF-0E-001 | 3/58 | Last completed 0C

## Verification register

Discovered 2026-12-12. These checks track unknowns separately from defects. Unless updated below each has medium severity, cause unknown and no resolution evidence. Reproduce by running the mapped acceptance test at the first listed phase in its applicable environment. Record the observed result and compare it to the stated requirement, keep dependent output unavailable until verified, and review again at the last listed phase.

| ID | Expected evidence | Review phases | Requirement | Status | Observed and next test |
|---|---|---|---|---|---|
| VERIFY-001 | Independent complete Revision 3.0 document availability | 0A | REQ-CORE-001 | Verification Pending | Maintain traceability against retained requirements and available historical instructions. Flag any additional subsequently supplied legacy requirements |
| VERIFY-002 | Actual ordinary GRID Open Access coverage | 1B | REQ-DATA-027 | Verification Pending | Test ordinary authenticated endpoints and record available fields |
| VERIFY-003 | Historical player-state completeness | 0C, 4F | REQ-DATA-011 | Verification Pending | BM-0C-001 measured 440 ten-player post-event snapshots and 4,400 earlier health observations. Recheck field freshness across sources in 4F |
| VERIFY-004 | Ability supplement observation quality | 0C, 4C | REQ-DATA-011 | Verification Pending | BM-0C-001 matched 2,192 casts with 207 supplement-only records. Verify placement provenance in 4C |
| VERIFY-005 | Historical patch-specific equipment prices | 1B, 5A | REQ-DATA-027 | Verification Pending | Validate available version-matched prices and record gaps |
| VERIFY-006 | Actual provider account quotas | 1B | REQ-DATA-027 | Verification Pending | Read current provider limits and enforce applicable configuration |
| VERIFY-007 | Supplementary provider interfaces | 1B | REQ-DATA-027 | Verification Pending | Verify documented ordinary interfaces and supported formats |
| VERIFY-008 | Existing VOD timestamp availability | 3E | REQ-VOD-001 | Verification Pending | Validate existing published match and event indexes |
| VERIFY-009 | Hosted replay performance | 0D, 8C | REQ-TEST-003 | Verification Pending | ISSUE-001. Local BM-0E-001 covers GRID windows. Measure real preview execution with eligible data |
| VERIFY-010 | Monthly Active CPU capacity | 0E, 8C | REQ-RESOURCE-002 | Verification Pending | ISSUE-002. Seven complete local workloads passed the CPU baseline. Provider measurement pending |
| VERIFY-011 | Deployment package size | 0D, 8C | REQ-TEST-003 | Verification Pending | ISSUE-002. Input inventory measured in BM-0E-001. Measure the built runtime independently |
| VERIFY-012 | Metric-specific minimum player samples | 5D, 7A | REQ-PLAYER-004 | Verification Pending | Establish and version metric-specific minimums from cohort stability analysis |
| VERIFY-013 | Economic classification accuracy | 5B | REQ-ECON-003 | Verification Pending | Validate economic classifications against real observed rounds |
| VERIFY-014 | Available OpenAI models | 6A | REQ-AI-004 | Verification Pending | Discover supported models from the owner's project |
| VERIFY-015 | Owner-specified AI spending limits | 6B | REQ-AI-005 | Verification Pending | Owner supplies desired budgets |
| VERIFY-016 | Selected-model input-token limits | 6B | REQ-AI-005 | Verification Pending | Derive from supported context and authorized maximum cost |
| VERIFY-017 | Predictive model accuracy and calibration | 7B–7E | REQ-UTILITY-004 | Verification Pending | Evaluate on independent chronological holdouts |
| VERIFY-018 | Confirmed production source-handling conditions | 8E | REQ-DATA-032 | Verification Pending | Verify actual provider terms and technical operation |
| VERIFY-019 | Production project identifiers and URL | 9C | REQ-JOB-011 | Verification Pending | Configure approved deployment targets |
| VERIFY-020 | Genuine JetBrains development evidence | 0A–9B | REQ-CORE-001 | Verification Pending | See [actual tool use](docs/jetbrains.md). Continue recording genuine evidence |

## Defects and blockers

| ID | Gate | Phase | Severity | Date | Description |
|---|---|---|---|---|---|
| ISSUE-001 | Blocking | 0D | High | 2026-12-12 | Blocked by External Dependency. REQ-TEST-003. No isolated Vercel and Supabase configuration. Run docs/preview.md when available. Local benchmarks are interim evidence only. |
| ISSUE-002 | Blocking | 0E | High | 2026-12-12 | Blocked by External Dependency. REQ-RESOURCE-002, REQ-RESOURCE-003, REQ-DEPLOY-005. Actual function charges, build size and Supabase usage depend on ISSUE-001. |

**ISSUE-001** affects the non-production database, serverless function, signed dispatch, scheduled recovery and replay. Reproduce by checking project links and server settings against [the preview runbook](docs/preview.md). No preview origin, assigned free project or authorized provider session was available. The expected result is a real two-step job, recovery after interruption and an eligible time window. Local PostgreSQL, the SQL contract test and Edge tests provide interim evidence in BM-0D-001. They cannot verify the hosted service. Review upon secure provisioning. Record deployed results before resolving.

**ISSUE-002** affects the preview package and monthly capacity comparison. Reproduce by comparing the provider usage required in the runbook with BM-0E-001 through BM-0E-009. No billed CPU, invocations, provisioned memory, deployed bundle, remaining free allocation or database traffic readings were available. Local projections are a planning aid. Resolve by collecting the missing readings for eligible hosted workloads and repeating each N independently. Review after ISSUE-001. Recheck with the complete application in 8C.

**Local limitations.** The pinned historical release has two standalone single-map series, both invalid. BM-0C-001 covers rejection and an isolated eligible map of a multi-map match. A positive standalone series remains unverified. Real provider work includes a VCT reference sample and a public version query. OpenAI is optional and was not configured. The provider spending allowance is zero. No generative cost or timing is available.

## Review log

0A opened.

HANDOFF-0A-001 · 0A · VERIFY-001, VERIFY-020. Standalone 3.0 absent, retained clauses incorporated from 4.1. PyCharm SDK evidence in docs/jetbrains.md. Fixed Vite type narrowing and measured child processes. Empty sandbox-owned Git metadata preserved in the ignored .git-empty-sandbox directory before local initialization under the owner. Next check — selective acquisition and resumption on real matches. See BM-0A-001.

HANDOFF-0B-001 · 0B · VERIFY-003, VERIFY-004. Corrected Zstandard decoder window after initial downloads exceeded it. Real transfer, change-of-validator and malformed stream tests now pass. The inventory has one missing supplement. Field semantics remain for 0C. Next check — one shared pass with independent parity, recovery and ten-player evidence. See BM-0B-001.

HANDOFF-0C-001 · 0C · VERIFY-003, VERIFY-004. The real-data audit confirms 4400 pre-event health fields, with observation times distinct from event time. The 207 supplement-only casts are counted separately. A Playwright exact-label mismatch was fixed using the accessible combobox role and retested. Next check — actual Vercel job, Cron recovery, replay and package measurements for 0D. See BM-0C-001.

HANDOFF-0D-001 · 0D · ISSUE-001, VERIFY-009, VERIFY-011. No configured project links, connected providers or CLI sessions found. An upstream timeout exposed a 60 s local retry delay, now scheduled by due time with a recovery test. Next check — a verified isolated preview, actual Cron recovery, hosted window, function and provider usage evidence. See BM-0D-001.

HANDOFF-0E-001 · 0E · ISSUE-001, ISSUE-002, VERIFY-009, VERIFY-010, VERIFY-011. Concurrent acquisition revealed the process-local download limit. Shared file locks now bound transfers. Retained reference results exposed a browser assertion counting both tables. Scoped that assertion and verified both flows with saved data. Providers and actual hosted usage remain unavailable. Next check — actual preview execution, Cron recovery, eligible replay evidence, deployed size, remaining quotas and a measured comparison for each supported workload. See BM-0E-001.
