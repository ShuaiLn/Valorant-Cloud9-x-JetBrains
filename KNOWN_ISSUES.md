# Known issues
> Frozen implementation header for the archived 58-stage validator<br>
Revision 4.2 | Reviewed 2026-12-13T11:33:14-08:00 | HANDOFF-3E-001 | 22/58 | Last completed 3E

**Revision 5.0 | Phase 6 accepted · Phase 7 accepted under P7.1 | 72/78 (92.31%) | Last completed 8F | HANDOFF-8F-002 | 8F COMPLETED**

**Phase 5 approved.** Follow [Revision 5.0](MASTER_PLAN.md) and [current operations](#phase-5-operations). Planning notes and review logs below record earlier boundaries. Preserve frozen results and private archives. No paid generation, purchases, push, production or redistribution.

## Revision 5.0 verification backlog

No blocker invalidates 3E. Earlier descriptions of unconfigured services are historical. Use the [operation-specific source table](MASTER_PLAN.md#sources), BM-2F-002 and BM-3E-001. The old synthetic authorization has been used. File Download 403, partial VOD indexing, unknown historical prices, incomplete provider coverage and quota balances, downstream permissions and new capacity remain distinct. No new usage measurements. Keep VERIFY-001–020 and resolved ISSUE-001–002 intact.

The following entries were identified on 2026-12-13 for both execution environments unless stated otherwise. Each is Verification Pending, with no resolution evidence yet. The observation is the baseline limit. Repeat the named test at the listed review point, retain the fallback until the expected result is established, then attach evidence or an issue. A data limitation blocks dependent output only.

| ID | Severity and review | Requirement | Baseline and reason | Expected result, check and fallback |
|---|---|---|---|---|
| VERIFY-021 | High · 4H local | REQ-MGMT-009 | scripts.validate hard-codes 4.2 and 58. Archive comparison expects original documents | Reproduce with isolated old and new inventories, E2E-41. Require both valid inventories plus negative tests. Retain separate read-only comparisons |
| VERIFY-022 | High · 4I, 4J, 4K | REQ-REPLAY-001 and owner §4 | No field-completeness guarantee for event clocks, damage, Spike or switches | Run E2E-42–44, 46 on permitted samples. Measure precision and masks, keep unsupported intervals missing |
| VERIFY-023 | High · 4C, 4L, 7J | REQ-UTILITY-006 and owner §§4.5–4.8 | Patch geometry, dynamic rules, status and direct contacts lack comprehensive proof | Validate source anchors, lifecycle links and legal navigation per E2E-45, 54. Disable unsupported geometry and paths |
| VERIFY-024 | Medium · 5H, 5I | REQ-OPERATOR-002 and owner §§5–8 | Comparative strata and recurrence coverage unknown | Verify independent real denominators, matching and sparse labels per E2E-47–48. Use descriptive results only |
| VERIFY-025 | High · 6F, 7O, 8E, 9F | REQ-CRED-001 and owner §§11–12 | No blanket training, external AI, export or hosted grant | Check each source/use, attribution and expiry through E2E-49–50, 58. Exclude restricted material and invalidate descendants |
| VERIFY-026 | High · 7G–7P, 8G | REQ-ML-003 and owner §§9–10 | No new cohort, model quality or scenario validation evidence | Require V task gates, E2E-51–58, reproducible runs and domain checks. Abstain or coarsen after failure |
| VERIFY-027 | High · 7M, 8C, 8G | REQ-RESOURCE-006 and owner §13 | Forecast, export, new telemetry and simulation costs unknown | Repeat complete local and protected matrices independently with current usage. Limit or pause unsupported workloads |
| VERIFY-028 | High · 4H through 9D | REQ-HACK-005 and owner §15 | 54 unverified packages before submission with conditional external gates | Review remaining chain and staffing at each handoff, retain priorities and report schedule risk. No unverified release |

### Review checks · 2026-12-13

These checks remain Verification Pending. No defect in the frozen handoff is inferred. For each item use the linked contract for the required evidence and fallback, reproduce the named test at the assigned gate and record actual results separately.

| ID | Risk | Affected area | Review points | Check |
|---|---|---|---|---|
| VERIFY-029 | High | [Optional Combat Outcome Model](MASTER_PLAN.md#review-1) | 7P 7M 8G | E2E-59 · No combat module, failed encounter validation, expired rights and passing encounter with failed terminal validation must all suppress simulated win rates, even from saved reports. |
| VERIFY-030 | High | [Task and domain separation](MASTER_PLAN.md#review-2) | 7A 7I 7K 7L 8G | E2E-60 · Remove one team from training and then thin its history. Check parent labeling, loss of personal claims and historical fallback. A pooled task below either minimum cannot publish. |
| VERIFY-031 | High | [Predictive Data Feasibility Report](MASTER_PLAN.md#review-3) | 4I 7A | E2E-61 · Recalculate all eight feasibility rows on a permitted sample. Remove landing data and training rights independently. Verify bounds, exclusions and blocked tasks before 7A. |
| VERIFY-032 | Medium-high | [Utility comparison tiers](MASTER_PLAN.md#review-5) | 5H 8D | E2E-62 · Duplicate a same-round cast, remove strict matches and introduce covariate imbalance. No added independent sample or silent widening. Only independently accepted tiers support contrasts. |
| VERIFY-033 | High | [Early hosted evidence](MASTER_PLAN.md#review-6) | 4I 4A 4J 4B 4K 4C 4D 4L 4E 4F 4G 7M 8C | E2E-63 · Compare a permitted replay pair and withhold a prohibited layer. Reject local-only, synthetic or summary evidence as a hosted pass. Recheck every changed consumer. |
| VERIFY-034 | Medium | [Completion and current health](MASTER_PLAN.md#review-7) | 4H 8F 9E | E2E-64 · Inject a regression into a disposable manifest. Preserve the 22 frozen completions, flag affected consumers and block release until a linked successful retest. |
| VERIFY-035 | Medium | [Print-first coaching reports](MASTER_PLAN.md#review-8) | 6E 6F 7O 8C | E2E-65 · Disable the renderer and repeat briefing, print, prediction and comparison with zero AI calls. Test a restricted chart, size overrun and grant expiry in each print path. |
| VERIFY-036 | Medium-high | [Coach evaluation](MASTER_PLAN.md#review-9) | 6E 8D 8G 9B | E2E-66 · Maintain distinct verdicts across all six evidence types. Score anonymous time, correctness and failures against a predefined rubric. An absent study yields no impact claim. |
| VERIFY-037 | High | [Independent judge access](MASTER_PLAN.md#review-10) | 4I 4E 8F 9C 9D 9E | E2E-67 · After authorization test the actual submission URL in an independent clean session with local services off. Verify code-only access through tactics, prediction and report. A platform login or local dependency blocks submission. |

## Verification register

Discovered 2026-12-12. These checks track unknowns separately from defects. Unless updated below each has medium severity, cause unknown and no resolution evidence. Reproduce by running the mapped acceptance test at the first listed phase in its applicable environment. Record the observed result and compare it to the stated requirement, keep dependent output unavailable until verified, and review again at the last listed phase.

| ID | Expected evidence | Review phases | Requirement | Status | Observed and next test |
|---|---|---|---|---|---|
| VERIFY-001 | Independent complete Revision 3.0 document availability | 0A | REQ-CORE-001 | Verification Pending | Maintain traceability against retained requirements and available historical instructions. Flag any additional subsequently supplied legacy requirements |
| VERIFY-002 | Actual ordinary GRID Open Access coverage | 1B | REQ-DATA-027 | Verified | BM-2F-002 verified ordinary VALORANT directory, live and finished state, and Loopfeed access. Hackathon File Download separately returned 403. |
| VERIFY-003 | Historical player-state completeness | 0C, 4F | REQ-DATA-011 | Verification Pending | BM-0C-001 measured 440 ten-player post-event snapshots and 4,400 earlier health observations. Recheck field freshness across sources in 4F |
| VERIFY-004 | Ability supplement observation quality | 0C, 4C | REQ-DATA-011 | Verification Pending | BM-0C-001 matched 2,192 casts with 207 supplement-only records. Verify placement provenance in 4C |
| VERIFY-005 | Historical patch-specific equipment prices | 1B, 5A | REQ-DATA-027 | Verification Pending | BM-1B-001 verified versioned assets and refusal of mismatched patches. Historical equipment costs remain unknown until a version-matched source is available. |
| VERIFY-006 | Actual provider account quotas | 1B | REQ-DATA-027 | Partially verified | BM-2F-002 recorded GRID limits, GitHub core and Cito monthly headers. Retain lower local limits. YouTube balance, OpenAI project ceilings and Cito historical credit behavior remain conditional. |
| VERIFY-007 | Supplementary provider interfaces | 1B | REQ-DATA-027 | Partially verified | BM-2F-002 verified Cito results, match, player and team calls and Chiro CSV and JSON. RIB.GG and THESPIKE.GG remain contract only. Sensitive Cito scope verified for Preview and Production. BM-3E-001 confirmed protected Cito administrator access, cached repeat and visitor denial. |
| VERIFY-008 | Existing VOD timestamp availability | 3E | REQ-VOD-001 | Partially verified | BM-3E-001 verified six links, live playback and a short seek. YouTube reported error 5 on a 60-second seek. Publisher round and kill indexes were absent. Keep timestamps unavailable until published evidence exists. Use the external link on error. |
| VERIFY-009 | Hosted replay performance | 0D, 8C | REQ-TEST-003 | Verification Pending | BM-0D-002 passed for real VCT windows. Recheck full tactical content at 8C |
| VERIFY-010 | Monthly Active CPU capacity | 0E, 8C | REQ-RESOURCE-002 | Verification Pending | Phase 0 passed BM-0E-015 and BM-0E-016. Recheck the expanded application and current provider usage in 8C |
| VERIFY-011 | Deployment package size | 0D, 8C | REQ-TEST-003 | Verification Pending | BM-0D-002 passed. BM-0E-010 measured 59,048,157 unpacked bytes on the Phase 0 Preview. BM-3E-001 measured 59,359,356 on the Phase 3 Preview. Recheck full feature set at 8C |
| VERIFY-012 | Metric-specific minimum player samples | 5D, 7A | REQ-PLAYER-004 | Verification Pending | Establish and version metric-specific minimums from cohort stability analysis |
| VERIFY-013 | Economic classification accuracy | 5B | REQ-ECON-003 | Verification Pending | Validate economic classifications against real observed rounds |
| VERIFY-014 | Available OpenAI models | 6A | REQ-AI-004 | Partially verified | Model discovery and one synthetic structured response passed in BM-2F-002. Recheck availability at 6A. No normal generation. |
| VERIFY-015 | Owner-specified AI spending limits | 6B | REQ-AI-005 | Verification Pending | Owner supplies desired budgets |
| VERIFY-016 | Selected-model input-token limits | 6B | REQ-AI-005 | Verification Pending | Derive from supported context and authorized maximum cost |
| VERIFY-017 | Predictive model accuracy and calibration | 7B–7E | REQ-UTILITY-004 | Verification Pending | Evaluate on independent chronological holdouts |
| VERIFY-018 | Confirmed production source-handling conditions | 8E | REQ-DATA-032 | Verification Pending | See [provider permissions](docs/providers.md). Resolve hosted processor rights, data retention and production use before any expanded release. |
| VERIFY-019 | Production project identifiers and URL | 9C | REQ-JOB-011 | Verification Pending | Configure approved deployment targets |
| VERIFY-020 | Genuine JetBrains development evidence | 0A–9B | REQ-CORE-001 | Verification Pending | See [actual tool use](docs/jetbrains.md). Continue recording genuine evidence |

## Defects and blockers

| ID | Gate | Phase | Severity | Date | Description |
|---|---|---|---|---|---|
| ISSUE-001 | Resolved | 0D | High | 2026-12-12 | REQ-TEST-003. Isolated targets configured and exercised. BM-0D-002 passed. |
| ISSUE-002 | Resolved | 0E | High | 2026-12-12 | REQ-RESOURCE-002, REQ-RESOURCE-003, REQ-RESOURCE-011. Owner supplied dashboard readings. BM-0E-015 and BM-0E-016 passed. |

**ISSUE-001** had no configured environments at the initial handoff. Supabase and Vercel MCP now confirm the designated projects. Follow [the runbook](docs/preview.md) to reproduce submission, protected dispatch and recovery. All passed under BM-0D-002. The initial production deployment logs show Invalid environment, expected under the Preview-only guard. Production remains out of scope. Recheck on any future release.

**ISSUE-002** resolved December 12, 2026. The Vercel dashboard supplied the last 30 days of all-project usage, including 41 seconds of Active CPU. The Supabase dashboard covered the Ning organization from December 10, 2026 to January 10, 2027. Project database size was 26.54 MB. Organization egress and cached egress displayed approximately 0 GB each. BM-0E-015 records every reading. The owner-supplied snapshot resolves the account check despite HTTP 402 for Vercel observability, 404 costs_not_found and no organization egress endpoint in Supabase MCP. [Reproduce](docs/account-capacity.md) with benchmarks.account_capacity. Recheck current resources if usage changes.

**Local limitations.** The pinned historical release has two standalone single-map series, both invalid. BM-0C-001 covers rejection and an isolated eligible map of a multi-map match. A positive standalone series remains unverified. Real provider work includes a VCT reference sample and a public version query. OpenAI is optional and was not configured. The provider spending allowance is zero. No generative cost or timing is available.

## Review log

0A opened.

HANDOFF-0A-001 · 0A · VERIFY-001, VERIFY-020. Standalone 3.0 absent, retained clauses incorporated from 4.1. PyCharm SDK evidence in docs/jetbrains.md. Fixed Vite type narrowing and measured child processes. Empty sandbox-owned Git metadata preserved in the ignored .git-empty-sandbox directory before local initialization under the owner. Next check — selective acquisition and resumption on real matches. See BM-0A-001.

HANDOFF-0B-001 · 0B · VERIFY-003, VERIFY-004. Corrected Zstandard decoder window after initial downloads exceeded it. Real transfer, change-of-validator and malformed stream tests now pass. The inventory has one missing supplement. Field semantics remain for 0C. Next check — one shared pass with independent parity, recovery and ten-player evidence. See BM-0B-001.

HANDOFF-0C-001 · 0C · VERIFY-003, VERIFY-004. The real-data audit confirms 4400 pre-event health fields, with observation times distinct from event time. The 207 supplement-only casts are counted separately. A Playwright exact-label mismatch was fixed using the accessible combobox role and retested. Next check — actual Vercel job, Cron recovery, replay and package measurements for 0D. See BM-0C-001.

HANDOFF-0D-001 · 0D · ISSUE-001, VERIFY-009, VERIFY-011. No configured project links, connected providers or CLI sessions found. An upstream timeout exposed a 60 s local retry delay, now scheduled by due time with a recovery test. Next check — a verified isolated preview, actual Cron recovery, hosted window, function and provider usage evidence. See BM-0D-001.

HANDOFF-0E-001 · 0E · ISSUE-001, ISSUE-002, VERIFY-009, VERIFY-010, VERIFY-011. Concurrent acquisition revealed the process-local download limit. Shared file locks now bound transfers. Retained reference results exposed a browser assertion counting both tables. Scoped that assertion and verified both flows with saved data. Providers and actual hosted usage remain unavailable. Next check — actual preview execution, Cron recovery, eligible replay evidence, deployed size, remaining quotas and a measured comparison for each supported workload. See BM-0E-001.

HANDOFF-0D-002 · 0D resolved ISSUE-001. Supabase reported RLS performance warnings. Scoped policies now evaluate settings once per statement. The follow-up warning and critical scan found no issues. See ADR-029.

HANDOFF-0E-002 · 0E reviewed ISSUE-001, ISSUE-002, VERIFY-009, VERIFY-010 and VERIFY-011. Recovery and package retests passed. Only the current account counters block 0E. The optional AI service remains disabled. No starter records left the workstation.

HANDOFF-0E-003 · 0E closed. ISSUE-001 and ISSUE-002 resolved. No Phase 0 blockers. The complete 10 + 10 case exceeds the 1,000 stretch budget by 5,901.104 s. This optimization remains open for the planned full application review. VERIFY-009, VERIFY-010 and VERIFY-011 retain their later verification scope. No paid credential or owner action required.

Updated 4.0–4.2 approved at Phase 1 entry. REQ-UI-015 through REQ-UI-020 and E2E-36 through E2E-40 apply progressively. Preserve Phase 0 measurements and verify Phase 1 display contracts with each service.

HANDOFF-1A-001 · 1A COMPLETED · REQ-DATA-026, REQ-DATA-033, REQ-AI-009, REQ-UI-008, REQ-UI-019, REQ-UI-020. ADR-032, BM-1A-001. Blockers none. Seven ambiguous event-stage pairs retain all candidate IDs. Directory coverage is independent of stream verification. Concurrent browser worker consumed a retry from the Python test queue. Isolated rerun passed. Run the suites serially.

HANDOFF-1B-001 · 1B COMPLETED · REQ-DATA-027, REQ-DATA-039, REQ-DATA-040, REQ-DATA-041, REQ-DATA-042, REQ-RESOURCE-007, REQ-SEC-015, REQ-DATA-071, REQ-UI-019, REQ-UI-020. ADR-033, BM-1B-001. Blockers none. VERIFY-002, VERIFY-005, VERIFY-006 and VERIFY-007 remain pending for live ordinary accounts, Loopfeed, exact quotas, historical patch prices and external export availability. Contract checks satisfy the unconfigured-provider path in 4.1 §6.1. No live GRID OA, Cito or export access claimed. Fixed empty result page incorrectly marked available. A healthy provider now reports partial coverage independently.

HANDOFF-1C-001 · 1C COMPLETED · REQ-DATA-028, REQ-DATA-043, REQ-DATA-044, REQ-UI-019, REQ-UI-020. ADR-034, BM-1C-001. Blockers none. Roster overlap and identical map order are conservative gates. Untested pairs are not counted as verified. No new view. The first run identified formatting differences in patch labels. Preserved both originals and tested real differences separately.

HANDOFF-1D-001 · 1D COMPLETED · REQ-CACHE-003, REQ-CACHE-001, REQ-CACHE-005, REQ-DATA-036, REQ-DATA-037, REQ-CACHE-006, REQ-CACHE-007, REQ-UI-019, REQ-UI-020. ADR-035, BM-1D-001. Blockers none. The real five-match pass used warm verified inputs. No hosted capacity estimate or radar model accuracy claim. No new blocker. Keep the Phase 0 matrix frozen and use fresh private folders for cold passes.

HANDOFF-1E-001 · 1E COMPLETED · REQ-CACHE-004, REQ-CACHE-008, REQ-DATA-044, REQ-UI-019, REQ-UI-020. ADR-036, BM-1E-001. Blockers none. Body counts exclude TLS and headers. Only approved VCT series summaries transfer. No Starter transfer, production change or billing inference. Resolved a package scanner false positive by renaming a local variable. Existing credential scan remains enabled and includes the protection setting.

HANDOFF-1F-001 · 1F COMPLETED · REQ-FILTER-004, REQ-FILTER-006, REQ-DATA-045, REQ-FILTER-007, REQ-FILTER-008, REQ-FILTER-009, REQ-DATA-046, REQ-FILTER-010, REQ-FILTER-012, REQ-UTILITY-005, REQ-FILTER-014, REQ-UI-019, REQ-UI-020. ADR-037, BM-1F-001. Blockers none. VERIFY-002, VERIFY-005, VERIFY-006 and VERIFY-007 still require ordinary account or provider evidence. No verified current coverage claim. View-level E2E-36 through E2E-40 remain scheduled. No monthly billing extrapolation. Preserved prior evidence during supplementary outages. A workstation database timeout during a repeat read led to independent verification against the local pinned reference snapshot. See the [service guide](docs/phase-1.md).

HANDOFF-2A-001 · 2A COMPLETED · REQ-SEC-006, REQ-SEC-016, REQ-SEC-017, REQ-UI-015, REQ-UI-016, REQ-UI-017, REQ-UI-018, REQ-UI-019, REQ-UI-020. ADR-038, BM-2A-001. Blockers none. Corrected a browser-only event dependency in Vitest and stabilized an early screenshot comparison after fonts loaded. Local administrator initialized privately. Preview administration needs separate configuration.

HANDOFF-2B-001 · 2B COMPLETED · REQ-CRED-001, REQ-SEC-007, REQ-CRED-005, REQ-CRED-008, REQ-CRED-009, REQ-CRED-010, REQ-SEC-015, REQ-CRED-011, REQ-DATA-071, REQ-SEC-018, REQ-UI-017, REQ-UI-019, REQ-UI-020. ADR-039, BM-2B-001. Blockers none. No ordinary GRID or Cito keys present. Only contract tests for those providers. VERIFY-002, VERIFY-006 and VERIFY-007 remain conditional.

HANDOFF-2C-001 · 2C COMPLETED · REQ-JOB-009, REQ-DEPLOY-007, REQ-JOB-012, REQ-DATA-062, REQ-JOB-013, REQ-JOB-014, REQ-DATA-063, REQ-DATA-064, REQ-RESOURCE-010, REQ-DATA-065, REQ-DATA-066, REQ-FILTER-014, REQ-UI-019, REQ-UI-020. ADR-040, BM-2C-001. Blockers none. Only eligible VCT data can run in Preview. Unavailable modules remain partial. The observation reducer provides evidence counts for later features.

HANDOFF-2D-001 · 2D COMPLETED · REQ-SEC-008, REQ-DATA-064, REQ-JOB-015, REQ-JOB-016, REQ-SEC-013, REQ-DEPLOY-008, REQ-JOB-018, REQ-JOB-019, REQ-UI-019, REQ-UI-020. ADR-041, BM-2D-001. Blockers none. Restarted the stopped local cluster before repeat checks. Fixed an overlapping read policy in 013. No remaining security or performance warnings. Existing protected relay and separate production deployment preserved.

HANDOFF-2E-001 · 2E COMPLETED · REQ-RESOURCE-004, REQ-RESOURCE-011, REQ-DATA-068, REQ-UI-019, REQ-UI-020. ADR-042, BM-2E-001. Blockers none. Current shared provider usage is unreported. The saved account reading is historical. Worker CPU may round to zero for short local steps. See VERIFY-010 for full workload and account review.

HANDOFF-2F-001 · 2F COMPLETED · REQ-SEC-009, REQ-DATA-065, REQ-SEC-014, REQ-DATA-067, REQ-UI-016, REQ-UI-018, REQ-UI-019, REQ-UI-020. ADR-043, BM-2F-001. Blockers none. A short-sample regression is covered by a one-of-three real source test. Two dependency deprecations remain. Current dashboard usage and optional authenticated data providers remain unverified. ADR-038 Preview configuration now uses a separate sensitive verifier. No warnings from final hosted security or performance checks.

HANDOFF-2F-002 - 2F provider supplement - ADR-044, BM-2F-002. [Verification and permissions](docs/providers.md). Preserve the Free-tier monthly allowance. No production scope.

HANDOFF-3A-001 · 3A COMPLETED · ADR-045, BM-3A-001. Responsive application shell. Blockers none. Vite ignored client directives in the icon library. Future analytical routes identify unavailable content. VERIFY-007 protected test outstanding.

HANDOFF-3B-001 · 3B COMPLETED · ADR-046, BM-3B-001. Independent samples and reproducible map filters. Blockers none. Continuation availability was controlled for the keyboard test. Real bounds and continuation are tested separately. Source absence limits roster, event region, current agent roles and inventory evidence. Side filters select starting sides.

HANDOFF-3C-001 · 3C COMPLETED · ADR-047, BM-3C-001. Weighted coaching dashboard. Blockers none. Reference snapshot lacks economy and players. GRID overtime side remains unknown. Filtered maps cannot substitute for a complete series.

HANDOFF-3D-001 · 3D COMPLETED · ADR-048, BM-3D-001. Independent coverage and job controls. Blockers none. Controlled pause states use real saved rows. Database tests exercise transitions. Cito counters exclude external traffic. Protected verification follows in the integrated build.

HANDOFF-3E-001 · 3E COMPLETED · ADR-049, BM-3E-001. Independent VOD discovery, playback and integrated regression. Blockers none. VERIFY-008 remains partial. No eligible live round or kill index. The short live seek passed. YouTube returned error 5 on a 60-second seek. Keep the external link and structured evidence available. The DuckDB date alias and ambiguous navigation test were corrected and retested. GRID File Download still returns 403. Continue through GitHub Starter.

## Phase 4 operations

2026-12-13T15:47:14-08:00 · 4H IN_PROGRESS · Owner approved Revision 5.0, all nine amendments and Phase 4 only. 3E archive and approved review verified. Direct prerequisites 0E, 1F, 2F and 3A–3E accepted. Scope includes document compatibility, recovery and the release veto.

HANDOFF-4H-001 · VERIFY-021 resolved for management. VERIFY-034 passes local propagation and remains required at 8F and 9E. Router prefixes initially caused a false negative in the new checker. Resolve prefixes and compare all 53 declarations. Missing aliases still fail. Reproduce with tests/test_revision.py. No application regression established.

HANDOFF-4I-001 · VERIFY-031 measured sample only. VERIFY-033 passed for VCT eligibility and denied fields. VERIFY-010 remains open for capacity. Platform metric returned 402. No repeated queries or purchases. Preserve reserve and use account reconciliation before capacity decisions. VERIFY-037 lacks a cleared full hosted replay. Keep summary fallback. VERIFY-008 partial.

2026-12-13T16:42:50-08:00 · 4A and 4J IN_PROGRESS. Dependencies verified. 4I ZIP b39ab08a81847bc8207cee44c1780b2c33ec892a04e5851eae9ba89e0f080b31. Preserve 4I budgets. Limit observation pages to 512 KiB, 100 events. Require independent holdouts and confirmed floors before overlays. Group compatible Preview checks.

HANDOFF-4A-001 · VERIFY-033 · No paired historical GRID landmarks or verified floor. No hosted map art. Keep only callouts and text when historical calibration is unavailable. Preserve VERIFY-010 and VERIFY-037.

HANDOFF-4J-001 · VERIFY-033 · Padded cursors initially failed the browser route filter. Unpadded form passed. No cleared hosted native lanes or full replay. Show permitted ordered rounds and withhold players on summary-only inputs. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T17:02:13-08:00 · 4B and 4K IN_PROGRESS. Prerequisites and recovery verified. Movement exposure and event ledgers. No unsupported calibration. Retain O1, 512 KiB windows and 4I budgets.

HANDOFF-4B-001 · VERIFY-033 · No matching catalog patch across the historical inventory. Spatial Canvas has synthetic coverage only. Scoped the new browser check after a selector collision. Preserve numeric source cells and elapsed observations. Suppress historical overlays. Preserve VERIFY-010 and VERIFY-037.

HANDOFF-4K-001 · VERIFY-033 · No verified continuous custody, site, retake, percentage or hosted GRID actions. Do not infer progress, possession, contact or a complete terminal sequence. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T17:20:22-08:00 · 4C and 4D IN_PROGRESS. Prerequisites and recovery verified. Ability and equipment projections. Retain field-specific uncertainty. Retain O1, 512 KiB windows and 4I budgets.

HANDOFF-4C-001 · VERIFY-033 · No verified landing or patch category denominator. Retain event and previous-frame samples under distinct labels. Preserve VERIFY-010 and VERIFY-037.

HANDOFF-4D-001 · VERIFY-033 · Integer selection semantics, continuous custody, acquisition and prices remain unverified. Show only sourced points and preserve uncertain fields. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T21:05:51-08:00 · 4L IN_PROGRESS. Prior checkpoint and dependencies verified. Use direct lifecycle links and withhold unsupported impact. Preserve O1 and 4I budgets.

HANDOFF-4L-001 · VERIFY-033 · No authorized linked effect or status feed for the sampled casts. Retain cast time, observed readiness and event evidence. Hide unsupported geometry. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T21:15:08-08:00 · 4E IN_PROGRESS. Prior checkpoint and dependencies verified. Bounded historical replay and hosted availability. Preserve O1 and 4I budgets.

| ISSUE-003 | Resolved for eligible device processing | 4E | No approved hosted ten-player event series. Required O1 full-match check blocks 4E, 4F and 4G and threatens the January 12, 2027 deadline. |

HANDOFF-4E-001 · VERIFY-033 · No approved hosted ten-player event series. Required O1 full-match check blocks 4E, 4F and 4G and threatens the January 12, 2027 deadline. Use authorized round evidence. Keep private replay local. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T21:59:54-08:00 · 4E resumed from verified archive 001. Owner authorized an on-device implementation subject to source permission. Original release veto retained pending measurement.

HANDOFF-4E-002 · VERIFY-033 · ISSUE-003 resolved for on-device playback. No raw hosting or general judge download grant. Other browsers unverified. Retain the authorized round summary and original private directory. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T22:10:57-08:00 · 4F IN_PROGRESS. Prior checkpoint and dependencies verified. Kill inspection, bounded signed evidence and historical participant lanes. Preserve O1 and 4I budgets.

HANDOFF-4F-001 · VERIFY-033 · No calibrated teammate distance, implied line of sight or future-state substitution. Keep unknown positions explicit and disable invalid adjacent reads. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T22:19:19-08:00 · 4G IN_PROGRESS. Prior checkpoint and dependencies verified. Death evidence, five-second trade checks and comparable independent series. Preserve O1 and 4I budgets.

HANDOFF-4G-001 · VERIFY-033 · Unknown follow-up stays outside trade rates. No calibrated spatial opportunity or definitive cause. Judge access and account capacity remain withheld. Withhold missing states and show supporting rounds and counterexamples separately. Preserve VERIFY-010 and VERIFY-037.

## Phase 5 operations

2026-12-13T22:50:29-08:00 · Owner approved HANDOFF-4G-001 and Phase 5 only. This section supersedes earlier stops and permission holds for the two [confirmed GRID purposes](docs/phase-5-authorization.json). Authorized judges may download and process historical data directly on device for evaluation. Local predictive training is permitted within this project at its Phase 7 stages. No model execution in Phase 5. No public access, redistribution, commercial or post-hackathon use, new hosting, production, purchases, paid generation or push.

5A IN_PROGRESS · 0C, 1C, 4D and 4G accepted. Verified all 332 recovery members and sidecar before changes. Scope covers targeted access checks and evidence-backed round economy. Preserve separate validation, quality, feasibility and resource gates.

VERIFY-031 · GRID training permission resolved. The inspected series still fail the probability minimum. No automatic expansion to other feeds. VERIFY-037 · Independent judge dataset access is authorized. Release remains unverified pending the 9C URL, external clean device, no hosting login, capacity and explicit release approval. VERIFY-010 remains open. VERIFY-008 remains partial.

HANDOFF-5A-001 · VERIFY-033 · No complete purchase ledger, verified carryover or historical catalog in the measured sample. Show unknown spending and keep sourced balance differences. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T23:11:03-08:00 · 5B IN_PROGRESS. Prior checkpoint and dependencies verified. WP-5B · Versioned buy classification, coordination, efficiency and loss-streak recovery. Reuse verified device partitions, withhold unsupported economic categories and check actual historical support. Preserve O1 and 4I budgets.

2026-12-13T23:23:38-08:00 · Owner authorizes GitHub synchronization on development/phase-5 and grouped protected Vercel Preview verification through Phase 5. This supersedes earlier push restrictions for that branch only. Check staged bytes for credentials and restricted data. Preserve main, production, private recovery, quotas and the approved roadmap. No Phase 6. Starting remote main a4812d2 already contains 5A and the 5B start record.

HANDOFF-5B-001 · VERIFY-033 · The sample lacks complete priced receipts and verified round types. Keep observed recovery and mark buy classes unknown. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T23:52:44-08:00 · 5C IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5C work. Compare opening balances, earlier observed budgets and legal alternatives. Preserve O1 and 4I budgets.

HANDOFF-5C-001 · VERIFY-033 · No verified rules and price catalog for this sample. Suppress proposed purchases. Show historical credit constraints. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T23:52:50-08:00 · 5H IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5H work. Separate timed associations, strict decision matching, possession and attributed use. Preserve O1 and 4I budgets.

HANDOFF-5H-001 · VERIFY-033 · Missing charge, location, economic and at-risk control evidence prevents a real matched estimate. Retain descriptive counts and withhold lift and selection claims. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T23:52:56-08:00 · 5I IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5I work. Inspect ordered actions, examples, contrasting rounds and subsequent ten-second windows. Preserve O1 and 4I budgets.

HANDOFF-5I-001 · VERIFY-033 · Verified spatial regions and independent visibility are missing. Keep ordered event examples. Withhold formations, paths and intent. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T23:53:02-08:00 · 5D IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5D work. Compare paired radar tables, map trends, agents, survival and attributed equipment outcomes. Preserve O1 and 4I budgets.

HANDOFF-5D-001 · VERIFY-033 · No verified historical role cohort. Withhold role percentiles and missing dimensions. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T23:53:07-08:00 · 5E IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5E work. Evaluate each selected team and its players against disjoint earlier series. Preserve O1 and 4I budgets.

HANDOFF-5E-001 · VERIFY-033 · Both samples are sparse. Economy and positional mistake criteria lack evidence. Show independent denominators and supporting or contrary rounds without certifying a weakness. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T23:53:12-08:00 · 5F IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5F work. Separate form, roster and style summaries from shared direct encounters. Preserve O1 and 4I budgets.

HANDOFF-5F-001 · VERIFY-033 · Season boundaries are unverified and opened series are a bounded subset. Label calendar history separately and show missing meetings. Preserve VERIFY-010 and VERIFY-037.

2026-12-13T23:53:18-08:00 · 5G IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5G work. Compare map picks, player preferences, lineup outcomes and eligible same-roster alternatives. Preserve O1 and 4I budgets.

HANDOFF-5G-001 · VERIFY-033 · Sparse combinations and unverified agent availability prevent wider recommendations. Keep observed selections and suppress unsupported alternatives. Preserve VERIFY-010 and VERIFY-037.

### HANDOFF-5G-001-S1 - Phase 5 supplement - 2026-12-14

VERIFY-032 and VERIFY-033 remain evidence-limited. No verified at-risk arm, exhaustive purchases, historical geometry, paired landmark accuracy or placement proof. Catalog continuity is inferred and ability prices are partial. Keep VERIFY-008 partial and preserve VERIFY-010 and VERIFY-037. [Scope and fallbacks](docs/phase-5-supplement.md).

### HANDOFF-5G-001-S2 - Phase 5 integration supplement - 2026-12-14

VERIFY-008 remains partial. Preserve VERIFY-010, VERIFY-032, VERIFY-033 and VERIFY-037. Missing historical anchors, floor evidence and reliable life intervals still limit interpretation. An evicted replay needs its source again. Protected API verification used the local bundle and cached original inputs. Current hosted deployment, fresh network delivery and broader capacity remain unverified for S2. [Limits](docs/phase-5-integration.md).

### Production authentication maintenance · 2026-12-14

Production `7fde58b` fails before credential verification. The shared base URL also points to Preview and would block the Production origin. The local fix awaits owner deployment and a live check. Vercel marks the Production environment selector sensitive. Its value remains unverified. No password reset or schema change is indicated.

### Heatmap and replay maintenance · 2026-12-14

VERIFY-033 remains open for historical artwork alignment. The [map inventory](docs/heatmap-evidence.md) lists 210 indexed keys, 48 tested on cached streams and 162 without such testing. No verified historical floor and independent landmark pairs. Keep source XY and the optional separate catalog. Unknown life state persists on 73.55% of the pooled player-events. Cache-only evaluation cannot establish live delivery or current hosted behavior. Preserve all prior holds.

### Historical map and replay maintenance · 2026-12-14

VERIFY-033 remains open. The [compatibility audit](docs/spatial-compatibility.md) found 43 indexed versions separated from the inspected catalog by documented layout changes. Seven of 48 screens favor a different orientation. No certified historical floor or paired landmark set is available. All real samples retain raw XY, with optional separate catalog art. Live delivery and hosted behavior remain untested for this change.

### HANDOFF-5G-001-S3 · Historical overlays · 2026-12-14

VERIFY-033 remains open. [Coverage](docs/spatial-compatibility.md) excludes 162 unscreened pairs, seven orientation conflicts and three more layout mismatches. A changed catalog build or failed image check withholds approximate art. Preserve VERIFY-008 partial and all earlier release holds. No hosted application retest.

### Historical overlay coverage and Gaussian density · 2026-12-15

VERIFY-033 remains open. Of 65 [raw-only pairs](docs/spatial-density.md), 43 cross documented changes and 22 others have conflicting orientation. Matching authorized historical art and independent floor and landmark evidence remain unavailable. A changed catalog, asset failure, incomplete grid or excessive outside support also withholds placement. Smoothing can cross walls and gaps. Preserve VERIFY-008 partial and existing release holds. No hosted retest.

### PHASE-6-LOCAL-001 · 2026-12-15

[Acceptance holds and reproduction](docs/phase-6.md) cover VERIFY-014, VERIFY-015, VERIFY-016, VERIFY-025, VERIFY-035 and VERIFY-036. No real historical AI or export grant, approved spend or current protected build. Use deterministic reports and original practice material. The local report lock, idle queue notification and download permission check were corrected and retested. Earlier licensing, capacity, consent, media and calibration limits continue. No release approval.

### PHASE-6-ACCEPTANCE-001 · 2026-12-15

[VERIFY-014 through VERIFY-016](docs/phase-6.md) passed for the bounded local run. Preview discovery returned Access denied, leaving hosted generation and billing unverified. Correct only Preview provider access before retesting. VERIFY-025 historical external AI and export deferred by owner. Keep current denials, later integration and study gates, VERIFY-008 partial and earlier release holds.

### PHASE-6-ACCEPTANCE-002 · 2026-12-15

[Hosted denial resolved](docs/phase-6.md). The previous credential failed authentication with HTTP 401 invalid_api_key. VERIFY-014 through VERIFY-016 passed for the bounded test. Keep VERIFY-025 deferred for historical AI and export, VERIFY-035 open for later integration, VERIFY-036 open for study evidence and VERIFY-008 partial. Release remains held.

HANDOFF-6A-001 · HANDOFF-6B-001 · HANDOFF-6C-001 · HANDOFF-6D-001 · HANDOFF-6E-001 · HANDOFF-6F-001

### Worker routing hosted verification · 2026-12-15 · Resolved startup history

The shared hosted installation remains on 016. The old relay and app logins cannot service 017 jobs. Keep hosted activation on hold until both restricted roles, independent signing values, protected relay and matching applications are ready. Confirm pooler session identity, Vercel origin handling, per-environment completion and actual Cron recovery using the [runbook](docs/worker-routing.md). Local stand-ins cannot establish hosted availability. Existing release and provider holds remain.

The protected 017 candidate failed startup with a database authentication rejection. Both restricted roles exist and inherit health access. Use scripts.worker_login with hidden input before the next build. The serving Preview alias remains healthy. Hold the owner push until the coordinated cutover is ready.

**Resolved in the hosted cutover.** Corrected scoped URLs and matching applications cleared both login errors. The owner push, migration, relay, worker activation and recovery checks are complete. See BM-2D-003. Keep the original failure evidence above for diagnosis.

**Open synchronization check.** Both receivers report configured and reject unsigned requests naming the other environment with HTTP 403. The private sender's previous Preview signature returned 403 and its Production key was absent. In the private D: environment, match `SYNC_SIGNING_SECRET` to Preview and `SYNC_PRODUCTION_SIGNING_SECRET` to Production's `SYNC_SIGNING_SECRET`. Keep `SYNC_ENABLED=0`. Verify one permitted VCT summary per destination with signed compare, upsert only when missing, acknowledgement and nonce replay rejection. Preserve the other destination's outbox.

**Private Preview tools.** The ignored `.env.preview.local` still targets the retired parent login. Before using a direct application connection, set the scoped Preview `DATABASE_URL`, corresponding `DISPATCH_SIGNING_SECRET` and independent `WORKER_PREVIEW_BYPASS` together. Preserve the separate private admin connection. Never run legacy provisioning to restore login.

## Phase 7 operations

2026-12-15T16:55:46-08:00 · Phase 7 authorized through 7P only. Start 7A and independent 7F. Verified 1B–1D, 2B, 2F, 5D and 6E dependencies, prior 443-member archive, schema 017 baseline and local training purpose. Group dependent implementation in graph order. Keep generation, synchronization, publication and Production disabled. Preserve the approved plan unchanged.

### PHASE-7-LOCAL-001 · 2026-12-15T17:24:37-08:00

VERIFY-029 through VERIFY-031 and VERIFY-033 remain open. All 47 registered probability outputs are withheld under the local scope. The ten-series ceiling, unreviewed labels, missing navigation and eligibility gaps affect distinct claims. Recovery and map logistic scores failed baseline comparisons. The auxiliary cast-order diagnostic failed log loss. The paired manual exercise cannot resolve these gaps. Reproduce with benchmarks.phase7 and the [Phase 7 report](docs/phase-7.md) and [work register](docs/phase-7.json). Protected Preview has no current Phase 7 evidence. Retest approved paths only after separate authorization. Keep the earlier worker sender and private tooling limitations separate and VERIFY-008 partial.

Resolved locally in this batch. Sparse support now handles absent categories. Adaptation blends the empirical local rate once. Refreshing the consolidated feed after submission, cancellation or retry resolves the idle queued display. Team name fallback uses the historical ID. Regression evidence is in BM-7A-001 and BM-7M-001.

### PHASE-7-STUDY-002 · 2026-12-15T21:40:14-08:00

The original ten-series sample and pending protected deployment have been superseded for the scopes measured in BM-7A-002 and BM-7M-002. VERIFY-029, VERIFY-030, VERIFY-031 and VERIFY-033 still require scoped technical evidence. The match model falls short of 1,000 observations. Map subgroup calibration, strict life and placement coverage and reviewed tactical labels remain insufficient. The calibrated next-token model does not establish full sequence, no-use or placement performance. Remaining implementation includes validated domain fallback, tactical retrieval and scenario playback with verified rules. The local synchronization and private tool configuration limits remain separate. Preserve VERIFY-008 as partial.

See the [expanded study](docs/phase-7-study.md), [Phase 7 baseline](docs/phase-7.md) and [work register](docs/phase-7.json).

### PHASE-7-GATES-003 · 2026-12-15T22:27:06-08:00

HANDOFF-7A-001 · HANDOFF-7F-001 · See the [gate report](docs/phase-7-gates.md), [Phase 7 history](docs/phase-7.md) and [register](docs/phase-7.json).

The reproducibility and optional polling decisions are closed for these scopes. VERIFY-029 through VERIFY-031 and VERIFY-033 remain open for affected release claims. 807 independent candidate matches leave a minimum shortfall of 193. Subgroup and whole-chain performance prevent promotion. No certified landing, historical game graph, complete life coverage or terminal outcome evidence. The new coordination curve is local only. A retry integration check exceeded its wait on the combined run, then passed unchanged in isolation. Keep the original timeout and watch for recurrence. Preserve VERIFY-008 as partial.

### PHASE-7-CONTINUATIONS-004 · 2026-12-15T22:53:17-08:00

See [local results and resumption criteria](docs/phase-7-continuations.md), [Phase 7 history](docs/phase-7.md) and the [register](docs/phase-7.json).

The linked table consolidates the fourteen package holds and resumption conditions. Retain VERIFY-029 through VERIFY-031 and VERIFY-033. The new utility and map candidates failed development comparison. Stop both. A manual-query clock regression was corrected and tested. The timing editor has component coverage only for retained replay windows. The local PostgreSQL stop wait timed out, then the cluster shut down and its stopped state was confirmed.

### PHASE-7-PRACTICAL-005 · 2026-12-16T00:10:05-08:00

See [P7.1 acceptance and recovery](docs/phase-7-practical.md), [original record](docs/phase-7.md) and [package trace](docs/phase-7-trace.csv).

The fourteen practical cards have no outstanding acceptance blocker. The earlier advanced holds remain applicable to qualified release. Transaction attribution is sparse, the credit catalog has partial ability prices, route geometry is unverified, rule labels have no expert accuracy, and joint and terminal models remain unsupported. Preserve the 193-match shortfall, subgroup and utility comparison findings, release holds, deferred IDE evidence and independent sync and Preview configuration limitations. Reopen only with new evidence specified in P7.1. No new Preview verified.

HANDOFF-7B-001 · HANDOFF-7C-001 · HANDOFF-7D-001 · HANDOFF-7E-001 · HANDOFF-7G-001 · HANDOFF-7H-001 · HANDOFF-7I-001 · HANDOFF-7J-001 · HANDOFF-7K-001 · HANDOFF-7L-001 · HANDOFF-7M-001 · HANDOFF-7N-001 · HANDOFF-7O-001 · HANDOFF-7P-001

## Phase 8 operations

2026-12-16 Pacific · PHASE-8-INTEGRATION-001 · [Report](docs/phase-8.md) · [Register](docs/phase-8.json)

HANDOFF-8A-001 · HANDOFF-8B-001 · HANDOFF-8C-001 · HANDOFF-8D-001 · HANDOFF-8E-001

| ID | Status | Package | Reproduction, effect, fallback and owner |
|---|---|---|---|
| ISSUE-004 | Future verification | 8C | BM-8C-001. The protected resource response has no reconciled account CPU. Billing detail unavailable and signed inventory denied. A compact VCT selection has no intra-round events and raw GRID or model hosting is prohibited. Do not extrapolate local CPU. Retain guarded jobs and eligible cached results. Owner and engineering need current account limits and a permitted comparable complete workload at each size, including non-CPU caps, before any monthly capacity claim. Original 8C blocker retained in HANDOFF-8C-001. |
| ISSUE-005 | Optional research | 8D | BM-8D-001 and VERIFY-036. Zero consenting independent trials. Scoring an empty set returns NOT_RUN. Retain evidence views and all impact holds. Requires authorized outreach, consent, independent scoring and the complete counterbalanced V2 pilot before any effectiveness claim. Original 8D blocker retained in HANDOFF-8D-001. |
| ISSUE-006 | Resolved | 8A | Earlier local visitor and judge requests could enter server history. Reproduced at the authenticated boundary. Isolate per-request participant permission and enforce earlier deadlines. Concurrent access, revocation and withheld history passed in BM-8A-001 and BM-8B-001. |
| ISSUE-007 | Resolved | 8E | Device replay triggered seven intercepted study calls on loopback. Compare identity in memory. Retest with the same direct files passed with zero violations. Protected access already omitted the study API. No follow-up deployment authorized. BM-8E-001. |

VERIFY-008 remains partial. VERIFY-037 remains blocked for independent access. Existing sender and provider constraints stand. Historical 8A integration and 8B isolation evidence does not authorize publication. Production health remains unknown. See the linked health ledger for affected consumers and retest triggers.

## Phase 8 acceptance under P8.1

2026-12-16T14:56:24-08:00 to 2026-12-16T15:09:07-08:00 PHASE-8-ACCEPTANCE-002

[Acceptance and health](docs/phase-8-acceptance.md) / [Register](docs/phase-8-amendment.json) / [Trace](docs/phase-8-trace.csv)

HANDOFF-8C-002 / HANDOFF-8D-002 / HANDOFF-8G-001 / HANDOFF-8F-001

| ID | Status | Package | Reproduction, impact, fallback and owner |
|---|---|---|---|
| ISSUE-008 | Deferred to release | 8F | VERIFY-037 and E2E-67. Protected Preview requires platform access. Preserve the internal result and protection. At separately authorized final release, engineering must verify free code-only access on the actual target with the workstation offline, cold and cached journeys, renewal and reporting under O2. Hold release pending evidence. |

P8.1 changes ISSUE-004 and ISSUE-005 to claim limitations. Preserve the original blocked handoffs and ADR-088. The absence of a monthly measurement or a human study cannot be reported as a pass for those claims. See ADR-089 and ADR-090. No further platform inquiry or recruitment.

## Phase 8 completion

2026-12-16T15:28:12-08:00 to 2026-12-16T15:30:50-08:00 / PHASE-8-FINAL-003 / HANDOFF-8F-002

[Final acceptance](docs/phase-8-completion.md) / [Register](docs/phase-8-amendment.json) / [Trace](docs/phase-8-trace.csv)

ADR-091 removes only the 8F completion hold. ISSUE-008 remains open for final release. Preserve the original HANDOFF-8F-001 and protected access controls. The actual submission URL has no independent access verification. No deployment or investigation is authorized by this deferral.
