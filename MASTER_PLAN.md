# Revision 5.0 — Unified Master Implementation Plan for the Multi-Source AI Esports Intelligence Platform
> Frozen implementation header for the archived 58-stage validator<br>
Revision 4.2 | Reviewed 2026-12-13T11:33:14-08:00 | HANDOFF-3E-001 | 22/58 | Last completed 3E

**Revision 5.0 · [P7.1 practical amendment](#p71-practical-amendment) | W7 scope approved | Prior header · Revision 5.0 | APPROVED Phase 5 | 43/78 (55.13%) | Last completed 5G | HANDOFF-5G-001 | 5G COMPLETED**

> **Product review 01 · Updated 2026-12-15 (Pacific) · Draft for team review**  
> [Product focus, users and usability targets](#product-review-01) · Based on `celeste-eureka` commit `bfd1268b`.  
> Revision 5.0 was approved on 2026-12-13. The original milestones below are historical. See [PROGRESS.md](PROGRESS.md) for implementation status. This proposal changes no approvals or completed packages.

## Document control and review boundary

**Approved 13 December 2026 Pacific.** Revision 5.0 and all nine amendments govern Phase 5. [Current operations](#phase-5-operations) and the [tracker](PROGRESS.md) supersede planning status labels. Preserve the audited review and all prior handoffs. Stop before Phase 6.

**Cloud9 × JetBrains Sky's The Limit Hackathon 2026 · Category 1 · VALORANT Tactical Scouting, Utility Placement & Operator Profiler.** Help professional coaches, analysts and players scout opponents and their own teams from dated evidence. Give judges a reproducible access-code journey. Deliver the submission before **January 12, 2027 at 11 AM Pacific**. Preserve judging January 27 at 3 PM through February 3 at 3 PM Pacific. All interfaces, code, comments, evidence descriptions, manuals, presentations and reports use English. Prediction is for offline professional research and pre-match preparation. No live competitive assistant, game client connection, screen capture, automated video extraction, OCR, computer vision or live action advice.

| Find a contract | What it governs |
|---|---|
| [Authority and decisions](#authority) | Conflicts, frozen baseline, approvals and historical results |
| [Release sequence](#sequence) | Priority, package graph, dates and completion rules |
| [Sources](#sources) · [Reconstruction](#observations) | Data rights, identities, clocks, field eligibility and evidence |
| [Analytics](#analytics) · [Scenarios](#simulation) · [Validation](#validation) | Statistical definitions, training and publication tests |
| [Delivery](#delivery) · [Interfaces](#interfaces) · [Operations](#operations) | UI, reports, PDF, records, schemas, routes, cost and recovery |
| [Acceptance](#acceptance) · [Work packages](#work) | Individual assignment, implementation, dependencies, tests and handoff |
| [Requirements](#register) · [Detailed contracts](#contracts) | Stable IDs, complete inherited architecture, management, methodology and release clauses |
| [Provenance](#history) | Superseded schedule, template and status evidence |
| [Owner review](#review) | Nine amendments, verification cases, assignment and release boundaries |

Use the [traceability matrix](docs/revision-5-trace.csv), [revision change report](docs/revision-5-changes.md) and [completeness audit](docs/revision-5-audit.md) to locate and check clauses. [Progress](PROGRESS.md) records actual work. [Instructions](AGENTS.md), [decisions](DECISIONS.md), [issues](KNOWN_ISSUES.md) and [measurements](BENCHMARKS.md) preserve operational history. The matrix indexes this plan. No external planning text supplies a missing implementation rule.

<a id="authority"></a>
## A · Locked requirements and interpretation

The latest owner instruction governs subject to applicable system, security and permission boundaries. Apply the approved order within inherited text. Architecture and resource constraints have priority over retained 3.0 analytical and product specifications, then still-applicable earlier expansions, then roadmap implementation recommendations. Continuous management governs sequencing and handoffs. More detailed compatible obligations accumulate. Measurements establish what happened in a specified environment. They confer no permission and cannot relax a requirement.

One integrated specification follows. Local clause numbers use namespaces R40 for architecture, R41 for detailed implementation, R42 for management. Unqualified section numbers inside those clauses stay in their namespace. Related clauses are grouped by topic and by phase. The common UI contract R42 §14.4 also defines R40 §1.2 and R41 §4.4. Checkmarks indicate assignment only. A task is the union of the work card, scoped contract, inherited detailed phase section, management table, UI acceptance, applicable global conditions and evidence gates. Read present and future tense in inherited clauses as a specification. The following resolutions apply throughout, including in examples, templates and historic records.

| Decision | Reconciliation and reason |
|---|---|
| C01 | Planning-only, pending, 0/58, 5/58, earlier stop and restart instructions are dated records. Later authorized handoffs through 3E determine implementation state. No prior authorization carries forward. Await express approval for 4H. Never push main. No deployment, publication, purchase, migration, provider probe or AI call follows from accepting a planning document. |
| C02 | Original 58-package order, 4.2 tracker examples, target dates, divisor 58 and validator inventory remain reproducible for their era. Use 78 including all 58 for current checks, final reconciliation, UI, evidence and six-file obligations. Preserve minute-level deadline and original gates. Numeric example IDs confer no handoff. |
| C03 | The regression and new-requirement workflow remains mandatory. For frozen 0–3, document any future failure and block affected release, preserve original results and isolate correction in 4+ with compatibility tests. Never mark a frozen gate reopened under this instruction. Exercise E2E-35 on a mutable later package. |
| C04 | Retain all REQ identifiers even where prefixes differ from subject or an example duplicates an assignment. A title or test repeated in a checklist inherits its specific acceptance conditions. Keep extra dependencies from both detailed and tabular versions. The optional 7F evaluation counts once, transport activation remains conditional. Its security dependency means apply the controls early and audit again at 8B, avoiding a cycle. |
| C05 | Preserve actual code routes, migrations, signatures, status enums, wire units and display behavior. Logical domains and planned aliases below describe deliverables. Add missing interfaces through later adapters. Local historical routes and a reference window cannot prove a complete hosted tactical replay. |
| C06 | Shared features require identical controls and calculation on the same eligible inputs. Source rules can limit a field, audience, retention or execution location. The current compact VCT transfer allowlist controls over broad cloud caching examples. No implied expansion for tactical outputs, derived features, models, prompts or PDFs. |
| C07 | Authenticated Open Access directory and state samples coexist with unavailable File Download and incomplete history. Loopfeed is a test. Verified metadata transport and a historical roster match confer no event stream or alternate grant. Public supplementary interfaces require documented ordinary access. No scraping or special GRID application. |
| C08 | Freeze the 2F provider report as of its date. Later protected Cito success and local YouTube playback update verification only. Scheduled refresh skips Cito. Quota guards override general refresh targets. Published event offsets alone enable video navigation. No inference from the controlled 104 s fixture or seek success. |
| C09 | Server environment is the sole provider credential source. Vault protects internal dispatch only. Retain ADR-029's protected fixed-destination relay and ADR-041's post-commit eligibility test even where diagrams simplify the path. No reusable protection value in the database queue. Separate development and administrative connections persist. |
| C10 | REQ-AI-003 was conditional at 0E. One authorized synthetic call later exhausted its separate allowance. No new generation authority exists. Optional administrator automation stays off by default, separately scoped and bounded under 6B. What-If interpretation always needs an explicit generation action. Ordinary clicks, export, theme changes and playback never bill. |
| C11 | Earlier size estimates, partial results, platform counters and CPU-only projections retain distinct meanings. Apply ADR-030/031 and ADR-042. Preserve the full 30% reserve and measure all sizes again at 8C. Neither the short sample nor early benchmarks certify expanded capacity. Provider numbers are historical constraints to recheck before use. |
| C12 | Time precision follows the recorded clock. Keep all available samples without interpolation. Event ordering, visibility, selection, placement and affected-player status need independent evidence. A derived boundary, a potential interaction, an associated outcome and a causal claim carry different support. |
| C13 | Retain model gates for every published probability, including region and simulation distributions. Deterministic counts can survive missing model support. Software acceptance records a failed or ineligible model honestly. Statistical validation, enablement and release are independent decisions. |
| C14 | The submission requires public code and a working judge application. Publishing neither extends a grant nor authorizes exposure. Restricted assets and third-party content stay excluded. Enforce expiration at the actual cutoff even if judging or the migration package runs late. Earlier termination immediately disables affected use. |
| C15 | Exact 4.2 UI token names, palettes and tests control every view. Shared R40/R41 text is incorporated once where identical. New screens inherit all acceptance checks including English display data, render parity, contrast, keyboard and zero extra work. |
| C16 | Existing generic status and schema descriptions are logical. A returned field or successful connection proves only that sample. Keep unknown values, failed checks, permission blocks, controlled fixtures and pending verification distinct from absence and from verified zero. Existing source reports that say no key, no live probe or no Preview apply at their original checkpoint. |
| C17 | The three pinned text files are the approved sources. An older Markdown companion is already absent in the working tree. Preserve Git history and the pre-existing deletion without restoring a competing plan. VERIFY-001 concerns a separate 3.0 document, outside these three inputs. No independent 3.0 completeness claim. |
| C18 | REQ-REVIEW-001 · Evaluate an optional encounter model separately. Preserve censoring of unsupported paths and isolate the historical 7B estimate. See [§P5](#review-1). |
| C19 | REQ-REVIEW-002 · Retain the probability standards. Qualify broader professional models independently of conditional domains and adaptations. See [§V1](#review-2). |
| C20 | REQ-REVIEW-003 · Inventory rights and label availability before model construction. Preserve unknown counts and restrict data acquisition. See [§T5](#review-3). |
| C21 | REQ-REVIEW-005 · Keep strict matching, separate descriptions and require independent evaluation for any wider comparison. Treat series as clusters. See [§U3a](#review-5). |
| C22 | REQ-REVIEW-006 · Separate the frozen Preview from feature-level local and authorized hosted evidence beginning at each Phase 4 delivery. See [§O1](#review-6). |
| C23 | REQ-REVIEW-007 · Preserve historical completion. Track current health by build, environment and affected dependency with a separate release veto. See [§A3](#review-7). |
| C24 | REQ-REVIEW-008 · Deliver print HTML before lightweight PDF. Remove PDF dependencies from prediction, core coaching and ordinary display while retaining the full export requirement. See [§D2a](#review-8). |
| C25 | REQ-REVIEW-009 · Separate technical, analytical and user evidence. Use a small timed task study with experienced participants and report limitations. See [§V2](#review-9). |
| C26 | REQ-REVIEW-010 · Rehearse judge access early. Separate development protection from the final free hosted journey through judging. See [§O2](#review-10). |

### A1 · Verified implementation boundary

The source recovery object is `D:/ValorantIntelligenceData/checkpoints/HANDOFF-3E-001.zip`, SHA-256 `3ad03bee6b23322b545ab47ac8f13ba8c22cba6811ca7ef4ac4a089c973d6313`, 210 entries. Retain its sidecar and all earlier archives. Final protected Preview `dpl_GPzS5yEfdC866baaQR3esPRJkBQ3` in sfo1 used 46 inputs, digest `650654a33c827974697e9cd677823d1d203c32a5bd137082a22c4e58b3cf23d7`. Production remained separate. Git HEAD 432779b is an earlier initial implementation with substantial subsequent workspace work. Never reconstruct this checkpoint from HEAD alone.

| Evidence class | What exists | Remaining boundary |
|---|---|---|
| Verified 0A–0E | Isolated Python 3.12.8, PostgreSQL 17, React/Vite, six-file workflow, automatic GRID indexing, streamed shared extraction with independent decoder parity, real local observations and protected VCT job/window, recovery and account assessment | 857 series and 856 supplement files in the pinned manifest. The two standalone single-map candidates were invalid. A tested map from a longer series does not close that data gap. |
| Verified 1A–1F | Atomic directory revision, source adapters, conservative fusion, cached components, signed incremental VCT summaries, separate module samples and child scopes. Historical coverage correctly stops at 9/10 Cloud9 GC | No unrestricted Starter sync. Unsupported historical prices, incomplete provider fields, aliases and missing regional labels stay explicit. |
| Verified 2A–2F | Separate secure sessions, RLS, server-only credentials, immutable jobs with fenced commits, protected dispatcher, resource holds, consolidated changes and notifications. Database migrations 001–015. Supplement HANDOFF-2F-002 verified selected account operations | Job reducer counts and small projections do not implement full later modules. No standing paid authority, no newly assumed account headroom. |
| Verified 3A–3E | Shell, Explorer, weighted dashboard, Data Center, Analysis Manager, VOD search and independent playback. Recorded 117 Python tests, Ruff, three Vitest, build, 20 local Edge scenarios and 20 protected appearance checks. Local comparison 0.915 s. Preview response 7,399 bytes in 0.420 s, function 59,359,356 bytes. 736 rounds and four advanced steps survived page closure | Single-run values. VOD live long seek error 5, missing published event index. Earlier probes and controlled chapters have separate evidentiary scope. |
| Implemented with limited verification | Video chapter control, fallback and quota handling, selected provider adapters, contract-only providers and cross-source candidates | VERIFY-002 through VERIFY-008 and VERIFY-014 retain per-operation scope. No blanket live validation. |
| Partial capability | Bounded replay observations, initial state snapshots, loadout and dashboard summaries, available jobs, evidence links, appearance. Shared release gates remain open | Initial shell destinations do not imply calibrated Canvas, complete tactical pages, trained models or reports. Refer to the 44 partial register entries. |
| Planned or unavailable | All 4–9 deliverables, expanded telemetry, future performance evidence and release checks. File Download unavailable, historical fields and downstream rights conditional | Keep implementation, evidence, model and permission states independent. No later-stage acceptance is inferred. |

**Recovery.** Check the paired SHA-256, ZIP CRCs and member uniqueness before extracting into an empty directory. Compare all archived bytes against the frozen tree, verify the five prior ZIP hashes and three capture hashes in `docs/phase-3.json` and the sorted Preview input digest. Keep databases, backups, ignored settings, local caches, quota counters and the one-use generation reservation separate. Use only the checked PyCharm SDK. Run the whole legacy checkpoint comparison only on its exact restored tree under authorization appropriate to its private-setting checks. The working six documents now intentionally differ. Use read-only archive and source comparisons for this review. No new build, database validation or credential access is implied.

### A2 · Persistent acceptance policy

At each authorized start apply R42 §§1–10 and §§16–18 in full. Record the phase, sub-phase, start, dependency evidence and scope before work. At a safe stop persist versioned inputs, committed boundary, outstanding operations, reproduction commands, changes, evidence locations, results, blockers and next action. Every work card inherits the same mandatory documentation transaction, including a no-change review where appropriate. Update plan status, assignments, changes and links, instructions and conventions, decisions with alternatives, issues with reproduction and resolution, and measured benchmarks with context. Update progress last with transitions, times, files, schema/API/environment changes, automated and real tests, metrics, limitations, owner actions and next operation. Check all six together for IDs, drift, transitions, evidence, counts, references, blockers, security and matching handoff before promoting completion. Revalidate after promotion. Preserve sanitized records and private recovery checksums. Log corrections alongside old results. A pending or failed gate earns no completion credit.

Use the same rules for fixes, optimizations and migration. Never infer completion from a green component test, a planned checklist or a source count. Under this review there is no new implementation handoff. 4H is a planned compatibility step because the present validator enumerates 58 stages and the checkpoint utility expects all six legacy bytes. Retain the historic projection until the revised checker can independently replay both schemas.

<a id="review-7"></a>
### A3 · Completion and current health

**REQ-REVIEW-007** · 4H 8F 9E · E2E-64 · VERIFY-034

Use two independent fields in progress, recovery summaries and release decisions. Historical Completion records the original decision, date, approved requirements, build, evidence and handoff. Completion counts never assert present availability. Preserve the 22 frozen results. A new defect belongs to an authorized corrective package at 4 or later. Retain the original reopening procedure for mutable work.

Current Health is a dated observation per component × required capability × environment × build, including source grant, schema, configuration and dependency versions. Use HEALTHY only after the applicable current acceptance checks pass. DEGRADED means known partial loss with an evidenced limited path. FAILED means an observed required behavior failed. UNKNOWN means absent, stale or mismatched evidence. BLOCKED means the required check cannot run, with reason. NOT_APPLICABLE requires a documented exclusion. Never infer a green status from the absence of an issue. Record expected and observed behavior, test type, timestamp, retest trigger or expiry, evidence reference, issue, impact, affected consumers, workaround and next owner. Keep model eligibility and access rights as separate decisions.

4H defines the ledger in PROGRESS with links to KNOWN_ISSUES and BENCHMARKS. Update it at authorized handoffs and on defects, dependency changes, revocation, rollback or monitoring alerts. Propagate affected status through the dependency graph. Expiry or a new build makes an old pass unknown until scoped verification. Any required capability without current positive evidence prevents release for that scope. An optional failure can be isolated only after checking the fallback and affected consumers. Always display the worst required finding and list individual unknowns. Restore a pass only after an authorized retest on the actual target and regression checks for consumers. Preserve failed records and historical completion. Test transitions in a disposable copy without exercising frozen services or changing archive data.

<a id="sequence"></a>
## B · Delivery graph, scheduling and accounting

Use ten phases, 78 packages. Count COMPLETED only. Progress = 100 × completed packages / current approved inventory, rounded to two decimals. The frozen 22/58 (37.93%) remains a historical comparison. 22/78 = 28.21%, 4/10 phases, zero credit for the revision, conditional activation or planned work. This measures completed packages. It does not estimate hours. Track each package once, including an evaluation whose enabling decision is conditional. No retired or blocked task disappears. Preserve both full phase gates and initial submission versus operating gates.

| Phase | Priority and objective | Inventory | Verified | Planning target in Pacific time | Phase gate in addition to inherited tests |
|---|---|---|---:|---|---|
| 0 | P0 feasibility | 0A–0E | 5/5 | Completed Dec 12 | Frozen real acquisition, processing, recovery, Preview and capacity |
| 1 | P0 with P1/P2 adapters | 1A–1F | 6/6 | Completed Dec 12 | Frozen automatic data services, verified scopes and separate provider limits |
| 2 | P0 secure execution | 2A–2F | 6/6 | Completed Dec 13 | Frozen credentials, jobs, notifications and budget, separate supplement |
| 3 | P0 scouting dashboard | 3A–3E | 5/5 | Completed Dec 13 | Frozen comparison, control and independent playback |
| 4 | P0 tactical reconstruction | 4A–4L | 0/12 | Dec 14–21 | Show ten participants, raw observations, qualifying reconstructions, effects and omissions consistently across permitted replay views |
| 5 | P0 economy and discovery, P1 composition and cohorts | 5A–5I | 0/9 | Dec 21–25 | Reproduce stratified findings, utility and equipment opportunities and competing evidence |
| 6 | P0 coaching and HTML, P1 PDF | 6A–6F | 0/6 | Dec 25–28, PDF by Jan 4 | Explicit authorized reporting, deterministic briefing and policy-filtered print projection |
| 7 | P1 predictive research, P2 model comparisons and original P2 scope | 7A–7P | 0/16 | Dec 28–Jan 4 | Each eligible baseline evaluated, constrained alternatives reproducible, gated projections and explicit interpretation isolated |
| 8 | P0 integration | 8A–8G | 0/7 | Jan 5–8 | Full regressions plus task-specific release matrix and recovery rehearsal |
| 9 | P0 submission and continuity | 9A–9F | 0/6 | Jan 9–11 then judging and expiry | Authorized submission, continued access and dependency-safe transition |

**Planning assumptions.** December is 2026 and January–February are 2027. Windows assume approval before Dec 14, parallel independent work where authorized, timely owner configuration and eligible evidence. They are targets without measured effort estimates. Shared boundary dates require the preceding phase gate first except for the decoupled PDF path in C24. After 6E, Phase 7 may proceed while 6F runs separately. Full Phase 6 and 8A acceptance retain the PDF obligation. Parallel preparation is limited to dependency-ready components, adapters, tests and documentation under R41 §27. Package authorization remains separate. If approval slips, reforecast honestly. No date waives a gate. Record any at-risk item immediately. P0 gates and original priority table govern first. Lower priorities stay scheduled even if blocked. Keep demonstrable verified flows available independently. Claim only actual scope and escalate schedule risk without assuming the owner has reduced requirements.

| Target | Dependency-ready sequence within the window |
|---|---|
| Dec 14–15 | 4H first, then 4I. Start 4A and 4J after their gates. |
| Dec 16–18 | 4B and 4K, then 4C and 4D, then 4L. |
| Dec 19–21 | 4E → 4F → 4G. Begin 5A only after its prerequisites. |
| Dec 21–25 | 5A → 5B, then 5C and 5H. After 5H deliver 5I and 5D, join at 5E → 5F → 5G. |
| Dec 25–28 | 6A → 6B → 6C → 6D → 6E with print-ready HTML. Start the separate 6F renderer after 6E. Preserve explicit model and spending decisions. |
| Dec 28–30 | After 6E, 7A then 7B/7C/7D, then 7E. Independently evaluate 7F. Run 7G → 7H → 7I and parallel 7J when inputs qualify. |
| Dec 31–Jan 4 | 7K and 7L → 7M → 7N → 7O. Evaluate 7P after baselines and record the optional 7P.C1 decision. Complete the separate 6F checks for 8A. Record sparse and failed tasks. |
| Jan 5–8 | 8A then 8B → 8C with 8D including coach evaluation and 8E in parallel when ready, join at 8G → 8F. |
| Jan 9–11 | 9A and 9B → 9C with publication and release approval and a clean-device judge test → 9D with express submission authorization. Jan 12 is contingency for final checks before 11 AM PT. |
| Jan 27–Feb 3 | 9E, then 9F at applicable license end. Prepare expiry controls before release. Block affected data immediately on earlier termination. |

The release-critical chain through the graph under equal-duration planning is 4H → 4I → 4A → 4B → 4C → 4L → 4E → 4F → 4G → 5A → 5B → 5H → 5D → 5E → 5F → 5G → 6A → 6B → 6C → 6D → 6E → 7A → 7G → 7H → 7I → 7K → 7M → 7N → 7O → 8A → 8B → 8C → 8G → 8F → 9A → 9C → 9D. Tied branches and every predecessor in the work table are also gates. Real durations, eligible data, owner budget consent, protected capacity, 8E rights, approval for publication, production and submission can move the critical path. There are 54 remaining packages through submission and two operational packages afterward. Inventory size makes schedule risk high. Keep P0 integration, artifact safety, protected verification and a genuine short demo on the critical path. Report schedule failure if necessary. Never fabricate provider access or model success.

<a id="acceptance"></a>
## E · Additional acceptance and regression scenarios

Preserve E2E-01–40 in full, including E2E-31–35 management and E2E-36–40 appearance. Execute E2E-41–58 with each owning delivery and repeat in Phase 8 locally and on authorized Preview for identical permitted inputs. Exercise fixtures for exceptional paths separately from actual licensed samples. Record route, theme, viewport, source digest, status, expected/observed result, field exclusions, CPU, elapsed time, payloads and sanitized evidence. Where live evidence is unavailable mark the relevant proof pending, keep unsupported outputs unavailable and test fallback. Never substitute fixtures for real measurements.

| ID | Owner | Exercise and pass condition |
|---|---|---|
| E2E-41 | 4H | Validate restored and current inventories. A missing stage, altered acceptance record or forged completion fails. Old client routes still match. |
| E2E-42 | 4I | Inspect a sparse provider and conflicting versions. Actual per-field coverage and missing denominators survive drill-down and scope change. |
| E2E-43 | 4J | Replay a feed reset and a death, offsets 0/±1/±3/over 3 s and denser samples. No phantom intermediate positions or future leakage. |
| E2E-44 | 4K | Inspect cancelled and repeated objective actions, missing custody, simultaneous damage and trade boundary. No unsupported fill or cause. |
| E2E-45 | 4L | Show cast without landing, moving area with expiry, nearby unaffected player and direct linked status. Four geometry classes and three interaction classes stay distinct. |
| E2E-46 | 4D | Observe a transfer, held-only interval and confirmed use. Item history, carrier and unique possession rates agree. |
| E2E-47 | 5H | Count multi-cast outcomes, matched and censored controls manually. Rates, strata and intervals reproduce, no causal narrative. |
| E2E-48 | 5I | Compare three repetitions from one versus two series with shifted roster. Only the latter qualifies across series. |
| E2E-49 | 6E | Open brief and return to full citation in each theme. Preserve scope, rank and limitations. No implicit model request. |
| E2E-50 | 6F | Export saved findings, revoke grant before download and retry. Eligible copy is legible and attributed, revoked request denied, no regeneration. |
| E2E-51 | 7G | Change historical cutoff, mask score and remove team candidates. No later examples or silent professional substitution. |
| E2E-52 | 7H | Overlap split and rush, remove entry evidence. Retain multilabel result or explicit ambiguity without intent. |
| E2E-53 | 7I | Check threshold edges including 199 series, 999 observations and calibration just over 0.05. Failed targets have no published probability. |
| E2E-54 | 7J | Try illegal edges, clocks, budgets and unavailable items/abilities. Every designated impossible action is rejected. |
| E2E-55 | 7K 7L | Remove endpoint and landing observations. Compute errors on eligible targets only and fall back at validated precision. |
| E2E-56 | 7M | Terminate, retry and cancel a seeded run. Identical digest on successful recovery, no duplicates or cross-owner access. |
| E2E-57 | 7N 7O | Compare changed baseline with keyboard and reduced motion. Historical replay remains uncontaminated. Only explicit authorized interpretation may bill. |
| E2E-58 | 8G 9F | Invalidate permission on a model dependency and restore an older artifact. Deny affected predictions, exports, links and cached explanations while eligible unrelated evidence works. |
| E2E-59 | 7P 7M 8G | No combat module, failed encounter validation, expired rights and passing encounter with failed terminal validation must all suppress simulated win rates, even from saved reports. |
| E2E-60 | 7A 7I 7K 7L 8G | Remove one team from training and then thin its history. Check parent labeling, loss of personal claims and historical fallback. A pooled task below either minimum cannot publish. |
| E2E-61 | 4I 7A | Recalculate all eight feasibility rows on a permitted sample. Remove landing data and training rights independently. Verify bounds, exclusions and blocked tasks before 7A. |
| E2E-62 | 5H 8D | Duplicate a same-round cast, remove strict matches and introduce covariate imbalance. No added independent sample or silent widening. Only independently accepted tiers support contrasts. |
| E2E-63 | 4I 4A 4J 4B 4K 4C 4D 4L 4E 4F 4G 7M 8C | Compare a permitted replay pair and withhold a prohibited layer. Reject local-only, synthetic or summary evidence as a hosted pass. Recheck every changed consumer. |
| E2E-64 | 4H 8F 9E | Inject a regression into a disposable manifest. Preserve the 22 frozen completions, flag affected consumers and block release until a linked successful retest. |
| E2E-65 | 6E 6F 7O 8C | Disable the renderer and repeat briefing, print, prediction and comparison with zero AI calls. Test a restricted chart, size overrun and grant expiry in each print path. |
| E2E-66 | 6E 8D 8G 9B | Maintain distinct verdicts across all six evidence types. Score anonymous time, correctness and failures against a predefined rubric. An absent study yields no impact claim. |
| E2E-67 | 4I 4E 8F 9C 9D 9E | After authorization test the actual submission URL in an independent clean session with local services off. Verify code-only access through tactics, prediction and report. A platform login or local dependency blocks submission. |

E2E-59–67 are planned gates. Run each applicable part at the first possible delivery, repeat available paths in Phase 8 and run release-only checks on the actual approved target in Phase 9. Where permissions prevent a real test, verify denial and report the real path as pending. A software test of record handling cannot supply a missing study or deployment.

<a id="sources"></a>
## S · Field eligibility and provider policy

These are project handling decisions based on the recorded account checks and ADR-033–037, ADR-044 and ADR-049. Check the effective grant and version again at 8E and on any change. No assertion about current external service terms beyond the frozen evidence is required to implement the conservative gates. For every record maintain a capability tuple keyed by provider, dataset, interface version, field, time span, map/patch, environment and audience. Record verification mode and date, precision, reliability, conflicts, quotas, credential dependency, approved purposes, expiry and original record digest. An unknown permission disables that operation. Effective permissions intersect all contributing records, including trained weights, indexes, thumbnails, derived tables, report sections and downloadable figures.

| Provider and evidence | What can supply a feature | Processing and cache | Training, external interpretation, display and distribution |
|---|---|---|---|
| G · GRID Starter via GitHub | Pinned af2355877299e99b27e247951415e6fb5a40fc82, six metadata files, event envelopes, selected ten-player states, positions, kills, economy and casts. Event sampling varies. Optional backend GitHub token, core 4,993/5,000 remaining at conditional test. No real changed head observed | Automatic selective private D: retrieval and processing during grant. Preserve notices. No whole acquisition, permanent decompression, hosted files, raw events, reconstructable derivatives or backups. GitHub is transport only | Organizer confirmation covers project-only local predictive training and validation at their designated stages. Authorized judges may download directly from the pinned source and process full replay and tactical evidence in their own browsers with encrypted local caching for evaluation. No restricted telemetry to OpenAI. Retain existing limits on organizer-facing exports and team use. No raw redistribution, public dataset, personal profiling or assumed processor rights. Stop at earlier termination or Feb 3 2027 15:00 PT. |
| A · GRID ability supplements | Same transport and term. In one sample 2,192 matched casts and 207 supplement-only observations. Match series, game, event and player plus time, quality, patch and agent identity. Frame-before coordinates retain their own timestamp | Inherit G at every step. Exclude ambiguous joins and separate unmatched records | Same as G. No inferred deployment, projectile, effect or landing from a caster frame |
| O · GRID Open Access | Backend GRID_API_KEY. Title 6, Central Data, Series State, page of 25, one 2024 case, time-bounded started and finished samples including four completed December series, scores, maps and player counts. Observed headers 20 and 6, latter per series. Delayed state. Loopfeed ID 6 responded twice, progression unverified, excluded | Private operational cache and permitted development analysis. No assumption of commercial live telemetry, historic density or cloud entitlement | Keep training, external AI, hosted replay, broader display or redistribution gated pending confirmation. Use discovery and available official state only |
| F · GRID File Download | Ordinary list returned HTTP 403 for both cases. Separate entitlement, no downloaded files | Retain disabled capability, only documented ordinary access if legitimately available. Fall back to G independently | No assumed use, cache, training, AI, display or distribution rights |
| R · Valorant-API | Public catalog, verified version 13.11.00.6022148, 27 maps, 31 agents, 21 weapons. Assets, names, versions and icons where available. No inferred old prices, geometry or rule validity | Versioned daily/patch cache, exact patch compatibility and attribution checks for permitted display | Gate redistribution of assets, hosted reuse, training and AI on actual grants. Use numeric tables if art or transform unavailable |
| V · VCT Reference | Public historical DuckDB fa192307. Local history and confirmed 12-series compact projection in Preview. Round order, scores and eligible loadouts vary by projection. No intra-round clocks or trajectories in hosted sample | Read-only snapshot, approved summary schema, up to 12 series and 16 KiB per sync batch, re-derived at receiver, seven-day cache and early invalidation | Eligible comparison statistics in approved audience. Review new fields, model use, AI, export and wider redistribution separately. Shared VLR lineage with Chiro |
| H · Chiro | Public export controls, May 2020 Player maps 440 rows each CSV/JSON. August 2024 exports exceeded 4 MiB import bound. Visible Maps, Rounds, Kills and Buys do not prove imports | Bounded documented structured exports only, local attributed analysis. No scraping. Conditional backend key only for a documented authenticated path | No assumed rehosting, public replay, new training, external AI or redistribution. No automatic promotion of the manual validation sample |
| C · Cito | Backend CITO_API_KEY. Results, player, team, match and a 2024 summary, one 18-round map with economy and ten players. Deep history unverified. Protected administrator check cached. Five requests/minute, UTC caps 350 local and 31 Preview against observed 500 monthly. 24 h guard, skip scheduled refresh. One historical summary consumed five credits | On-demand fallback. Permitted server processing, short private cache, scoped attributed noncommercial statistics. No bulk archive or additional hosted table by default | No assumed model, AI, feed redistribution or media rights. Check remaining weighted credits independently of attempt counts. No repeated history probe |
| X · RIB.GG, THESPIKE.GG, vods.space and later ordinary supplements | RIB.GG and THESPIKE.GG contract only for verification or identity. vods.space index conditional. No established general telemetry | Documented interfaces only, backend credentials if required, default off for unverified operations | No assumed persistence, training, AI, display or exports. A verified published index can support navigation under its own rules |
| Y · YouTube Data and IFrame | Backend YOUTUBE_API_KEY for discovery. Public verified links and official embeds separately. Six verified Seoul final links, local playback, one-second seek. Console balance unknown. No verified round/kill offsets in sample | No media cache or video downloads. Refresh metadata at 24 h subject to quota, remove or refresh limited public metadata within 30 days. Separate link, embedding, chapter and timestamp statuses | Attribution and authorized navigation only. Manual validation can confirm association. No media export, extraction, training or transfer for AI. Link fallback on playback error |
| I · OpenAI | Server OPENAI_API_KEY. Discovery plus one synthetic strict response on gpt-5.4-nano, 34 input and 12 output tokens. One-use US$0.01 authorization consumed. Other model visibility proves no response capability | Interpret approved compact packages only with positive budgets and explicit authorization. Retention controls and account settings need verification. Disabling response storage alone proves no zero-retention guarantee | No telemetry source, model training or fresh numerical evidence. Validate and cache only authorized interpretations. Recheck audience, transfer, attribution and export for every input |

### S1 · Data contracts by operation

All rows require scope, competition, source-qualified series/match, map instance and version, valid session, roster at date, provider record/version, field lineage, units and permission epoch where applicable. Use R41 §§6–7 priority and reliability tables. Use current O then C for discovery, verified final state for outcomes, G then specifically validated alternative structured events for historic observations. R supplies reference facts only. H and V cannot validate one another as independent observers. X, F or another adapter can augment a field only after the same contract, grant and quality checks. In each row the S table controls credentials, actual evidence, caching, processing, training, external AI and release. No provider guarantees full coverage.

| Feature family and owner | Required in addition to common keys | Optional enrichment in priority order | Refusal or fallback |
|---|---|---|---|
| 4A–4B, 4I–4J positions, replay | G event order, actor/life, source time and coordinate units, matched R transform for overlay | source orientation, floor, health, inventory, explicit speed, denser samples | Preserve raw textual observations, hide uncalibrated or stale overlays |
| 4K, 4E–4G combat, Spike, deaths | G event kind, ordered clock and relevant participants or object. Amount and direct source for damage, carrier action for custody | verified assists, item, state deltas, site, progress, timer, nearby positions | Show only evidenced transitions. Unknown cause, carrier, attempt or progress stays unknown |
| 4C, 4L, 5H utility | G cast key, participant, ability, eligible agent rounds. Effect needs linked event, timing and actor. Spatial distance needs both calibrated points | A frame, R patch mechanics, status ID, hit geometry, outcomes and contextual strata | Use cast timing, counts or category aggregates independently. Never substitute estimated geometry for hits |
| 4D, 5A–5C in-game equipment | G item observations, distinct carrier/transaction keys, active selection or usage evidence per metric. Economy classification needs verified prices, credits, loadout and side | R exact historical catalog, C permitted round statistics, G damage/results, separately verified H buys | Suppress unsupported active intervals, price, attribution or recommendation, keep verified possession |
| 5D–5I, 7A–7E profiles and patterns | G verified sequence or eligible V/H/C/O statistic with equivalent unit, independent identities, exposure and outcome | region, patch, role, roster, opposing composition, Y verified offset | Raw comparable statistics, explicit incomparable cohorts or missing features |
| 7G–7I retrieval, classification, probability | Eligible past G or equivalent authorized labeled prefixes, decision clock, verified state masks, target and matching map version. O/V/H/C only for independently eligible context/benchmarks | R verified mechanics, score, economic and opponent context | Rank references separately. No learned probabilities without task validation |
| 7J–7M movement, utility and simulation | R plus separately verified graph and rule version, G ordered positions or casts for learned transitions, valid hypothetical roster, state, time and action masks | A unambiguous locations, interaction and geometry, joint teammate traces | Coarsen to supported regions, categories or descriptive history. Abstain on unsafe edges or unsupported state |
| 6A–6F, 7N–7P findings, briefing, PDF and What-If | Authorized immutable findings with evidence IDs. Predictions need validated artifact and domain, simulation needs run and seed, export needs distribution grant | I explicit interpretation, Y verified links, approved charts, attributed references | Deterministic brief without AI, redact unauthorized blocks, deny empty export. Never treat output as input evidence |
| 7P.C1 optional combat | Authorized G or independently verified equivalent structured episode, clock, pre-cut participants and complete outcome follow-up. Terminal target additionally needs objective state and verified round outcome | Confirmed prior state, compatible context, other permitted historical features | Censor incomplete episodes. Withhold both probabilities until separately qualified. Never use a video or an inferred event as truth |

For fusion require stable source IDs where available, exact actual UTC starts, ordered maps, unambiguous team labels and at least four participating names per side per ADR-034. Preserve aliases as of competition time, substitution periods and provider namespaces. Scheduled time alone cannot join. The three candidate Cito/GRID scheduled matches with different actual starts yielded zero canonical links. Never join bare Chiro and VCT IDs. De-duplicate shared upstream observations before counting. Preserve both conflicting values, provenance and the exclusion reason. Apply field-specific precedence only on sufficient evidence. Do not average disagreement. Thresholds apply to unique eligible units after resolution.

<a id="observations"></a>
## T · Telemetry Coverage and Data Quality

### T1 · Event model and state reconstruction

Extend the existing typed stream through new versioned components. Keep original decoded projections, offsets, legacy signatures and independent parity fixtures. Read selected compressed inputs once per compatible batch. Capture source, revision, session, source event ID, original timestamp and unit, clock domain/precision, sequence, ordinal, UTC where available, round elapsed and remaining only with valid anchors, pause boundaries and alignment error. Preserve finer precision than the existing millisecond projection when supplied. Order pages by feed session, timestamp, envelope sequence and event ordinal with source/event identity as final tie-break. Apply state transitions in validated provider sequence, flag timestamp reversals and separate presentation order from causal order. Ties without precedence are concurrent or ambiguous. Never impose a causal order from provider name. Reject invalid maps, rollbacks and abandoned sessions. Duplicate, conflicting, malformed, missing-sequence, reset and deletion cases have explicit counters. Recompute dependents from the last valid checkpoint if a correction invalidates later rows.

Index all ten participants, team, agent, role, substitutions and distinct lives. Never invent an identity to fill a slot. Full snapshots replace, partial fields update individually, omitted keys keep their own old observation time, null means unknown and explicit deletion or zero quantity removes that item. Carry only fields whose semantics support persistence. Close validity on gaps, invalidation, session/map/round/life boundary or contradictory change. Keep evidence per field, signed sample offset, uncertainty interval, provenance and state immediately before, at and after major events. Record current health, armor, alive/eliminated, observable facing/orientation, equipment, inventory, charges, cooldown, status and changes at native resolution. A later sample cannot establish earlier state.

Patch calibration stores source basis, axes, orientation, scale, floor, control points, residual and transform version. Fit an affine transform with at least three non-collinear confirmed anchors, check independent landmarks and inverse mapping. Before testing fix a per-map tolerance based on recorded resolution and anchor error. Reject reflection errors, out-of-bounds, unverified floors or excessive residual. Region polygons, site membership and direction carry boundary uncertainty. Signed difference is observation minus cursor. Use exact if coincident, nearby through 1 s, faded with warning above 1 through 3 s, unknown above 3 s. If quantization makes simultaneity uncertain show that bound. Permit earlier and later inspection separately. For a prefix use earlier only.

Opening means first eligible sample within 1 s of the verified active round start, with offset. Display later first-seen separately. Use source phase labels first, otherwise pre-plant thirds of documented regulation active duration from freeze end, clipped at plant or round end, with separate freeze, post-plant and overtime labels. No unknown clock segmentation. Show attack routes, defensive starts, changes and ordered region visits. A rotation needs distinct confirmed site zones in sequence in one life. Repositioning means a verified region change. Break lines at gaps over 3 s, missing sequence, death, reset, incompatible versions, unmapped jump or physically invalid transition under known rules. Explicit special movement is a separate transition. Draw dashed sample associations only, never generate intermediate historical positions. Retain high-frequency data. For density use one nearest verified sample per player per one-second exposure bin within that bin, break ties earlier then by ordinal. Weight by observed eligible bin duration capped at one second. Sum weights by cell divided by total covered exposure, show empty bins and covered/requested time, compare equal scales and recheck with finer bins. This estimates sample density, without asserting occupancy between observations.

### T2 · Combat, objective and equipment timelines

Index every recorded elimination, death, assist and damage event by participant roles, source, time, amount, health and armor before/after, and item/ability only with explicit attribution. Separate aggregate deltas, recovery and multiple possible sources. First ordered opposing elimination defines the opening duel, earlier observed damage defines first contact separately. Exclude ambiguous ties from unique opener rates. Multi-kill sequences group two or more ordered opposing eliminations for one player in a round, retain gaps and victim identities. Mark clutch entry on verified transition to one alive versus one or more, record initial count, revivals, censoring and terminal outcome. Require original killer eliminated by a teammate in the same valid sequence and round within five seconds for an actual trade. An observed unsuccessful attempt requires directed engagement evidence against that killer within that window without conversion and complete follow-up. Proximity alone is potential only. Isolation requires all living teammate positions sufficiently simultaneous and calibrated with lower distance bounds beyond 15 in-game meters. Leave indeterminate cases out. Compare health, equipment, utility, numerical balance, prior movement, nearby events and observed exposure. Present hypotheses separately. No inferred visibility, aim, responsibility, intent or definitive death cause.

Represent Spike state as independent observed facts for ground position, carrier, possession, timestamped pickup, drop, linked transfer, plant start, cancellation, completion and site, defuse start, measured progress, cancellation, completion and detonation. Preserve unobserved start even if completion is known. A later carrier change alone is an observation, without an invented exchange. Store repeated attempts separately. Reject incompatible concurrent carriers or terminal outcomes, leave unresolved intervals unknown. Measure post-plant time from confirmed completion only. Retake attempt means evidenced defender return to a planted site or explicit defuse engagement after loss of site control. Separate attempt, contest, defuse and win. Align objective markers, surrounding participants, approach, carrier movements and retake observations to the same replay window. No generated progress, location through possession alone or inferred completion from a win.

Game equipment has separate item instance, original acquisition/owner, holder, observed active selection and engagement use. Record purchases, sales, pickups, drops, transfers, retention, changes and switches with source time, actors, inventory deltas and round boundary. A matching item class after an unobserved interval cannot prove instance retention. Close active intervals at confirmed switch, drop, loss, death, discontinuity or round end. Persist a continuous interval only when the feed semantics and transition coverage warrant it. Otherwise show point observations and censored durations. A reported engagement identifies use at that instant only. The existing equipped field must first have verified provider semantics. Attach damage, kills, locations and movement only to supported states. Never infer an active choice from mere possession.

### T3 · Utility life, space and status

Track each supported agent/ability/patch and cast instance across acquisition or recharge, availability, cast, target, ordered projectile observations, placement, landing, activation, dynamic stages, deactivation, destruction, cancellation and expiration. Record caster, cast direction, origin, target, deployment and final landing as separate optional timed observations. Delay is activation minus cast. Effective duration is the union of verified active intervals, censor incomplete endpoints. Keep observed charges and cooldown changes distinct from patch-derived expectations. Never substitute one coordinate role for another. Preserve ordering priority in 4C. Cover placeables, recon, smoke, reactive stall, flashes, traps, barriers and defensive effects, movement, damage, ultimates and all independently supported classes.

Each effect instance has time slices, shape (point, circle, sector, polygon, oriented segment or changing volume), coordinate frame, patch, range, direction, occlusion assumptions and uncertainty. Draw smoke boundaries, recon/detection ranges, damage, slow, suppression, stun/concussion zones, flash effects, trap ranges, walls, barriers and persistent regions only at supported precision. Use separate text labels and line patterns for observed boundary, verified mechanics projection, estimated envelope and unavailable. A deterministic projection needs the relevant anchor, direction, timing, geometry and environmental rule. Mark approximations and hide the footprint if inputs cannot bound it. Never infer exact coverage, visibility or exposure from overlap.

Record affected subject, source, start/end, locations, intensity if supplied, duration, stacking and release for blind, nearsight, concuss/stun, slow, suppression, reveal/detection, vulnerability, decay, detainment, healing, damage over time and supported patch effects. Link activation, actual target observations and surrounding teammate/opponent states at interaction time. Compute Euclidean distance in calibrated common units at the same time and floor, report coordinate error bounds and offsets or withhold exact distance. Timestamp mismatch needs a justified uncertainty envelope. Keep player-to-effect, effect-to-effect, destruction, cancellation, damage, assist and status edges separate. Actual means an explicit interaction or unambiguous structured link. Geometrically possible means bounded overlap only. Statistically inferred means a labeled estimate with validation and uncertainty. Never create a status from proximity.

### T4 · Completeness and fallback

Report each required and optional field and category per source/version, match, map, round, player and ability. Store expected units, observable, valid, duplicate, conflict, excluded, missing, unknown and inapplicable counts with reasons. Field completeness equals valid nonconflicting observations divided by applicable inspected units. Distinguish recorded zero from absent observation. When a total event count cannot be established, report observed count, eligible round coverage and **unknown event recall**. No claim of all events from internal row completeness. For positions use eligible alive player-time bins and show denominator availability, unique timestamps, median and p95 positive interarrival, max gap, sample rate (distinct intervals divided by elapsed covered seconds), clock quantization, source resolution, transform error and unknown floors. For irregular event samples report event-bound frequency separately from continuous feed cadence.

Maintain independent coverage for casts, placement, damage, economy, Spike, switch, statuses, interactions, classifications and result windows. Mark order confidence verified for monotone ordered evidence, bounded for overlapping clock precision, conflicting for contradictory sequences and unknown when unanchored. Only verified order supports directional claims. List conflicts, gap intervals and denominator changes. Unknown denominator or missing required feature yields Insufficient Data only for that metric. Optional fields omit the affected layer with an explanation. A partial window is censored. Use explicit Latest Complete only on request. Preserve Latest Actual, exact identifiers and independent team/module shortfalls. No additional acquisition outside the existing budgets.

<a id="review-3"></a>
### T5 · Predictive Data Feasibility Report

**REQ-REVIEW-003** · 4I 7A · E2E-61 · VERIFY-031

Deliver a dated, versioned Predictive Data Feasibility Report in 4I **before committing to downstream prediction scope**. Use authorized manifests, existing cache and bounded automatically selected samples with recorded strata, selection rule, dates, seed and stopping budget. Use a read-only streaming count pass where allowed. Avoid whole-corpus initialization, model fitting, new provider calls under this review or speculative bulk acquisition. Separate enumerated candidates, inspected observations and measured eligible examples. When a decoder or rule is pending, name the gap and refresh that row at 4J, 4K, 4L, 5H or 5I before 7A training. Do not assume that uninspected records are complete.

| Feasibility field | Required count, distribution or verdict |
|---|---|
| Position coverage | Count distinct inspected series, maps, rounds and participant lives with valid calibrated positions and usable start/target pairs by task horizon. Show any-position versus qualifying fractions and missing denominators. |
| Sampling | Per source, map and player life, compute adjacent positive clock differences in milliseconds without bridging known breaks. Report count, median, p90, p95, maximum, duplicate ticks, discontinuities, long-gap fraction and event-bound versus periodic sampling. |
| Five-player synchrony | For each side, use one-second active-round anchors where the identities and all five living states are established. Numerator requires five valid positions from that side in the same recorded instant. Report a separate bounded variant using latest preceding observations within 250 ms, no gap or intervening reset. Report observed offsets, exclusions, unknown clocks and which horizons retain aligned future labels. No interpolation. |
| Identifiable ability use | Distinct confirmed casts with caster, agent, ability and time divided by inspected candidate cast records after deduplication. Also show counts per eligible agent-round, supplement-only events and unknown event recall. |
| Landing coverage | Among confirmed casts whose patch-specific ability has a landing concept, count directly linked final landing coordinates and times. Report deployment, inferred geometry and ambiguous anchors separately. |
| Training permissions | By provider, field, time range, purpose and audience, record allow, deny or unknown, expiry and evidence for processing, local training, validation and derivative retention separately. Unknown cannot enter training. |
| Hosted permissions | Independently check storage, transfer, model hosting, inference, displayed output, evidence links, external AI and export. List permitted redactions, fallback and expiry. A local grant cannot authorize cloud display. |
| Task sample size | For each proposed task, horizon, precision and candidate parent/adaptation, report distinct eligible series, deduplicated examples, event support, train/validation/test counts by time, domain exclusions, baseline availability and remaining shortfall. Include conditional combat, terminal outcome and existing 7B separately. |

Use a stable task key under V1. Count only eligible source identities once across providers and both team samples. For each probability task give a confirmed lower bound and defensible upper bound where available for both series and observations. If a known bound falls below either minimum, mark Infeasible in scope. If the measured lower bounds meet both, mark Sample candidate only. Otherwise mark Undetermined. Distinguish forbidden uses, unavailable labels and unknown permission from low support. Do not extrapolate a pass. Report feasible coarser tasks, needed rights, next test and cost.

The historical candidate inventory in this plan lists 19 Cloud9 and 9 Cloud9 GC series. Neither figure is a training count. Keep them separate, with no assumption about a broader licensed pool. Store the report digest, task dictionary, input versions, masks, exclusions and cursor alongside I1 coverage records on the permitted storage tier. Surface only approved counts in the Data Center through the I2 quality envelope. Independently reproduce sampled counts, a missing category and a denied field. 7A requires a current report or an explicit blocked disposition for each task. It owns the final dataset, temporal partition and manifest. Refresh on material changes.

<a id="analytics"></a>
## U · Evidence, Utility Effectiveness and tactical discovery

### U1 · Evidence graph

Assign an opaque, versioned evidence ID to each observation, reconstruction, metric, claim, prediction, scenario, interpretation and recommendation. Typed parent edges denote source, transformation, numerator, denominator, exclusion, corroboration, contradiction, model input, simulation input or interpretation. Prevent cycles, dangling references and transitive disclosure. Scope and authorization follow every edge. Expose original source references only within rights. A historical comparison behind a scenario remains a separate record.

Every applicable view, tooltip, accessible table, report and export must identify the evidence class in text. Classes are verified historical observation, derived historical statistic, reconstructed historical state, statistical estimate, model-generated prediction, simulated future scenario, AI interpretation, tactical recommendation, conflicting evidence and insufficient data. Preserve raw observation time versus state validity and model horizon. Store match date, series, match, competition, team, historical lineup, player, agent, map version, patch, round, event/time, provider record/version and authorized locator, calculation version, operands, unit, filters, sample sizes, uncertainty method, confidence, limits and exclusions. Include applicable model card, validation report, seed and scenario version. Distinguish unmeasured confidence from a numerical score. Route to relevant calculation, heatmap and movement observations, ability, weapon, Spike, kill and death events, selected 2D replay interval and individually verified VOD offset. Return restores scope, scroll, focus and playback. Show reason when a destination is unavailable. No guessed video offset or unauthorized source link.

### U2 · Common measurement contract

Keep R41 §10 and §19.1 unchanged. Pre-register each new metric version, window, opportunity unit, observation rule, censoring, strata, hypothesis and sensitivity test. Use unique source events after deduplication. Pool numerators and denominators, retain both and list excluded counts. A descriptive count can appear for one observation. A valid historical ratio always includes its numerator, denominator and coverage. Initial additional policy for new comparative findings requires at least 20 eligible opportunities per arm across at least five series per arm, at least 80% field and follow-up coverage in each arm and no unresolved defining conflicts. Show smaller samples as descriptive with a sparse label. These proposed cutoffs do not override the three-occurrence recurrence rule, 30-player benchmark minimum, metric-specific stability studies or predictive gates.

Report Wilson 95% intervals on binary descriptive rates with z=1.96, center (p+z²/2n)/(1+z²/n), half-width z√(p(1−p)/n+z²/4n²)/(1+z²/n). Show clustering limitations. For comparisons resample whole series together, 1,000 seeded bootstrap replicates, percentile 2.5 and 97.5 endpoints, retain shared series as one cluster. Withhold unstable intervals if fewer than 950 replicates have both denominators. Report effects, overlap, missingness and baseline sensitivity. Label exploratory multiple comparisons and control false discovery with Benjamini–Hochberg at 0.05 within each predeclared family before highlighting differences. Use series-level permutation within comparable blocks for exchangeable arms, otherwise describe differences without significance. No causal attribution from timing or association.

### U3 · Utility Effectiveness Intelligence

Define a cast opportunity as a verified participating agent-round with the relevant ability in its patch kit and reliable coverage. Usage is verified casts per eligible agent-round. Also report proportion of rounds with a cast, observed casts per available charge when availability and replenishment are complete, median and quartiles of elapsed cast time and delay, placement cell share per known placement and coverage of each coordinate type. Split by player, agent, ability, map, side, phase, buy class, lineup, opposing composition and won/lost round. Version and compare team samples separately.

| Outcome | Eligible denominator and time | Numerator or measurement |
|---|---|---|
| Direct conversion | Casts with linkable effect and independently complete relevant follow-up through effect end or round end | Count each eligible cast once with a verified qualifying damage, assist, status, reveal or designated favorable objective link. Publish each outcome separately and the unique union. Separate ally costs and enemy effects. |
| Damage and information | Casts with measured source attribution and damage or reveal coverage, including confirmed zeroes | Sum attributed damage/eligible casts, assist-bearing casts/eligible casts, unique observed targets and first confirmed disclosures per cast. Never infer information from a scan area. |
| Short-window association | Casts with valid event order and observable next 5 s, clipped at verified round end. Also test 3 and 10 s separately | Fraction followed by a qualifying engagement, opening success if no earlier opener, or trade under the original five-second definition. Show time to first eligible event, affected-player subset and known competing casts. |
| Entry and defense | Team casts before a documented site contest with matching site, side and observable next 10 s or terminal result | Entry means first verified attacking crossing into that site within window. Defense means an observed challenge with no successful entry during complete follow-up. Record contest separately from an absence of attempts. |
| Plant, post-plant, retake and round | Attacking pre-plant opportunity, established post-plant, evidenced retake attempt, or cast with terminal result respectively. Require eligible phase and full outcome evidence | Confirmed plant before round end, attacking post-plant win, verified successful defuse during retake, team round win respectively. Report distinct round-level equivalents beside cast-level associations. |
| Timing and resource efficiency | Eligible casts with known next contest time, or complete attributable resource spend | Median lead time and fraction active during the documented contest. Qualifying conversions per 1,000 verified credits spent and per recorded consumed charge. Free or unpriced effects have no credit ratio. |
| Waste and low yield | Uses with verified interruption/destruction or complete effect/outcome evidence | Explicit resource consumed with documented failure before activation is observable waste. No observed qualifying outcome in a complete window is low yield only. Partial windows and unobserved value cannot establish waste. |

For overlapping casts link every supported direct attribution and prohibit duplicate outcome credit within a metric unit. Count a shared team result once per round or sequence. For unlinked windows allow multiple exposures but mark them as associated and report distinct outcomes. Define ordered teammate combos as consecutive eligible same-team actions within 3 s of each other and at most 10 s from the first, same round and site/region or shared verified target. Keep player IDs, order, simultaneous ties, agent roles, activation overlap and lead times. Use maximal non-overlapping sequences starting with the earliest event, rerun at 2/5 s for sensitivity. Sequence success is attainment of a declared eligible objective in the specified follow-up after the last event. Require complete evidence to label observed failure. Show repeated low-yield sequences using the existing recurrence gate. Coordination rate is qualifying multi-player sequences divided by eligible sequences. Strategy dependency is the fraction of classifiable executions containing a specified ability or combo. Compare versus other compositions and strategies without claiming necessity.

For matched comparisons freeze context immediately before cast or an equivalent decision clock. Match map/version, side, patch, roster, economy, alive differential, phase, site context, opponent strength band if verified and remaining time in the same five-second bin. Record health, prior information, composition, charge availability and previous actions for residual balance. Pick at most one unused eligible non-use opportunity per exposure, different series, same at-risk state, nearest clock then stable key. Never match on subsequent behavior or outcomes. Report matched coverage, covariate imbalance, trimmed observations, exposed rate minus control rate and series interval. Suppress comparative interpretation if overlap or U2 minima fail. Expose matched-round links and unmatched descriptive alternatives. Provide player and team tables, placement and effect heatmaps, timelines, evidence drill-down and qualified coaching alternatives.

<a id="review-5"></a>
### U3a · Utility comparison tiers

**REQ-REVIEW-005** · 5H 8D · E2E-62 · VERIFY-032

5H must report three separate evidence tiers. Choose the contrast, opportunity, covariates, sampling rule, effects and checks before inspecting outcome differences. Preserve the strict procedure above. A sparse strict result never authorizes an automatic relaxation.

1. **Stratified description.** Always allow eligible counts and observed denominators by map, side, patch, phase, economy, roster and agent. Show cast-level usage alongside participant-round and team-round rates, series counts, missingness and sparse labels. Collapse only explicitly listed descriptive dimensions. Without a qualified control, omit comparative lift, significance claims and recommendations implying an advantage.
2. **Strict comparison.** Use U3 exact context and five-second bins. Define one exposed opportunity per team, round, ability and predeclared decision window using the first eligible cast. Sample at-risk non-use at a comparable instant using only information then available, never a future absence rule. A subsequent cast is a competing event. Report crossovers, concurrent utility and follow-up checks. Do not credit simultaneous abilities with multiple independent team outcomes.
3. **Independently validated wider comparison.** Analyze separately under a new method version, with the strict result and unmatched counts visible. A candidate may widen time to the adjacent five-second bin within a maximum absolute five seconds, or replace exact roster by at least four shared starters and the same role and agent composition. Test one relaxation at a time. Keep map/version, side, patch, economy, phase, numerical differential, site, verified opponent band where used, charge eligibility, outcome definition and coverage requirements fixed. Exclude ambiguous joins. Match unused controls in a different series by least deviation then stable ID, with no replacement or outcome tuning. Expose changed conditions and residual bias.

Retain U2 minima independently per contrast and tier, including 20 opportunities and five distinct series per arm with at least 80% coverage. Require common support. For each predeclared covariate or category indicator compute the absolute arm mean difference over the square root of the mean arm variances. Equal constants balance, unequal constants fail. Proposed maximum is 0.10. Check selection, trimming and missingness before and after matching. A separate reviewer must reproduce the wider procedure on later disjoint series, confirm balance, audit pre-exposure negative controls and compare strict estimates where both qualify. Predeclare acceptable material differences in metric units. Reject a wider claim on insufficient holdout, imbalance, unexplained contradiction, sensitivity to one series or an inconclusive check. Preserve descriptive evidence.

Casts within a match are dependent. Resample complete series, retaining both teams and nested rounds, and rerun the matching and aggregation per replicate under U2. Use source series identity to prevent a bootstrap copy becoming its own control. Report unique series and rounds, cast counts, cluster intervals, leave-one-series-out stability and an equal-series-weighted sensitivity estimate. Per-cast Wilson summaries are descriptive only. Preserve null and failed estimates. A matched contrast reports association only. Store method, keys, exposure, control, cluster, exclusions and analysis version in I1. Show tier, overlap and evidence in the 5H panel and every dependent report.

### U4 · Operator and economy findings

Compare unique team rounds with observed in-game Operator possession over inventory-covered rounds. Count one team round despite carrier changes. Per player and agent report purchases, sales, pickup/drop/transfer events, first acquisition time, observed possession seconds and censored remainder. Stratify by map, side, phase, buy category and team context. Separately report strictly confirmed active intervals, usage events and historical positions for each evidence class. Use T1 openings, dwell weights, relocations, rotations and region transitions. Report active versus held sample sizes, repeated locations and attack/defense tendencies. Never treat a purchase or an opening inventory snapshot as proof of usage, aim or responsibility.

For linked use report explicit kills, attributed damage, opening kills, opening participation per eligible active opening round and wins per verified opening participation. Compute survival and team win rates separately for eligible possession, active and use cohorts with known terminal outcomes. Retention equals verified same-item next-boundary carryovers divided by possession rounds with observable consecutive boundaries, separately for team and individual. Report saved-on-loss survival with verified end inventory, label unknown intent. Economic exposure is verified committed item cost divided by available credits when defined. Lost value per eligible acquisition uses patch prices and observed unrecovered loss only. Compare before/after relocation engagement outcomes in symmetric five-second windows without crossing gaps or overlapping moves. Team coordination uses observed ally support actions within five seconds, covered opportunities and qualified trades. Display repeat share, next-region entropy and held-out modal-region accuracy versus side/map baseline. Require validated predictions to forecast future behavior. Recommend preparation alternatives only with linked recurring evidence and counterexamples.

5A–5C preserve historical credits, spending and inventory as separate ledgers. Resolve invalid or insufficient evidence first, then overtime, pistol, qualifying Full Buy, Eco, Force Buy and remaining Half Buy per R41 §10.5. Freeze complete-loadout and full-buy reference catalogs by patch, role and legal slot combination. Test ties at four, 20% and 70%, zero credit and missing prices. Show loss-streak recovery as next eligible win by follow-up round one through three after at least two consecutive losses, condition on observed follow-up and report censoring. Dispersion is population standard deviation of five verified investment shares. Enforce team and per-player constraints before deterministic alternative ranking. Retain every original recommendation field and rule.

### U5 · Cross-match discovery

Normalize each verified life into a sequence of region changes and timestamped actions. Compress consecutive identical regions only within uninterrupted segments. Emit opening team-region multisets, distinct attacking and defending setups, site choices, rotations, utility n-grams of length 2–5, multi-player combinations, Operator locations, economic decisions, equipment, Spike custody and site transitions, post-plant and retake sequences, observable mistake criteria and individual vulnerabilities with contributing context. Compare joint actions and the next observed response within 10 s of numerical gain/loss, opposing entry, utility or rotation. Keep pressure, unknown opposing visibility and response eligibility separate. A co-occurrence cannot establish a deliberate reaction.

Use canonical keys (method version, map version, side, phase, ordered labels, participants or role template and relevant constraints). Count independent non-overlapping occurrences and unique rounds/series. Require **three qualifying occurrences across at least two distinct series** for a recurring label. One-series repetition stays match-specific. Opportunity rate is distinct eligible rounds containing the pattern divided by eligible comparable rounds. Show exclusions, variant examples, positive and negative outcomes and contradictory cases. Identify possible mistakes with an explicit observed rule such as repeated untraded isolation with full teammate coverage. No assumed blame. Diversity is −Σ p log(p)/log(K) for a fixed repertoire of K>1 eligible categories, omitting zero terms. Report entropy, top share and support. For overlapping tags use separate binary rates.

Support latest 1/3/5/10/custom N, exact match/map, date range and every original filter. Compare a recent window to a declared disjoint earlier window and previous season by roster, patch, map, economy and opponent, documenting overlap and compositional shifts. Preserve own-team and opponent histories independently. Direct meetings remain separate. 5E/5F expose raw counts and stratified comparisons, 7D/7E add validated change detection and ranked highlights. Unknown phases, sparse cohorts and noncomparable tactics require explicit limitations.

<a id="simulation"></a>
## P · AI Tactical Prediction & What-If Simulation

### P1 · State, comparable rounds and fallback

Start with a manual hypothetical snapshot or a permitted frozen historical prefix. Cut every feature, aggregate, roster lookup and training join at the decision instant and source availability date. Use only completed prior series for retrieval, exclude the query series and later corrections unavailable then. A replay import copies permissible fields into a new editable hypothetical version. No live game input. Pin both teams and historical reference scope, patch/rules and map version, composition and individual IDs, both lineups with roles and substitutions, side, economy and credits, owned and active equipment, health/armor, alive set and remaining count, utility/charges, initial and current positions with precision, phase and remaining clock, score and differential, previous outcomes, Spike state, observable context and any edited assumptions. Keep actual values immutable, show overrides, reject impossible counts or incompatible states and ask for missing hypothetical choices in the editor. Never fill unknown history with a generated fact.

First enforce rights, valid chronology, side, map version and compatible patch mechanics, phase, objective regime, clock support and required task fields. Use one candidate per eligible round, nearest valid prefix within ±2 s of remaining time with no future observation at that prefix. Search a versioned local index by those partitions. Initial bounded shortlist 200 prefixes per tier, sorted by absolute clock difference then series/map/round ID. Reveal truncation. No expanding historical download without existing scope rules.

| Feature block | Weight | Normalized comparisons |
|---|---:|---|
| Team, opponent, roster, player and agent composition | 25 | Exact IDs, role-aligned sets and agent overlap |
| Map, patch, side and phase | 15 | Exact or explicitly compatible patch, version and rule equality |
| Alive sets, armor, health and utility | 15 | Participant masks, bounded values, verified availability and counts |
| Economy, credits and equipment | 15 | Buy class, numeric balances and item multisets |
| Initial and current positions | 15 | Role-aligned region or valid graph distance |
| Score, differential, time, prior outcomes, Spike and observable tactical context | 15 | Numeric differences, ordered labels and objective facts |

Equal field weights inside each block. Use equality for categories, Jaccard for sets (both known empty score one), 1−min(1, absolute difference/range) for numerics with positive documented rule range or training-only robust p95−p05 range. Omit undefined scales and unknown fields. Normalize map distances by largest finite verified graph distance. For roster changes align exact IDs first then deterministic role/agent assignment, flag role substitutes. Let W be comparable weight out of 100. Require W≥70 and mandatory fields. Score = Σ(comparable weight × similarity)/100 so missing mass cannot improve a rank. Require score≥0.60. Rank descending then more complete, most recent past date and stable ID. Show components, distances, missing fields, tier and full original round links. Retrieval score is not a probability.

Search in order for same team/opponent and roster, same team and roster versus other opposition, same team in compatible earlier lineups, then an explicitly selected professional reference cohort. Start with exact patch, allow only versioned compatible patch relaxation within tier. Retain hard map and mechanics constraints. Show up to 20 matches to the query, at most three rounds per series. Report even one defensible example. Under five distinct series label sparse and offer next tier with a separate sample. No implicit pooling, invented continuity or replacement of a selected team. If no qualifying comparison, state why. Validate fallback and missingness separately.

### P2 · Tactical classification

Use a versioned patch-specific vocabulary of sites (A, B and other supported sites), lanes, approach edges, staging areas, mid, flanks and retreats. A presence requires verified in-zone observations. Multiple-player criteria use distinct living participants and comparable clocks. A transition requires ordered uninterrupted observations. Evaluate eligible labels independently. Require the key spatial and event windows to be covered to decide a negative. A boundary ambiguity, ambiguous simultaneity or missing required field yields uncertain with candidate labels or unknown, never implied intent. These proposed observable proxies must be validated before predictive use.

| Label | Initial reproducible predicate |
|---|---|
| Site execute | At least three attackers enter or perform a verified site-directed action from adjacent approaches for the same site within 8 s, including a confirmed crossing. Identify the site. |
| Split, pincer | Execute via at least two distinct approach edges within 8 s. Pincer additionally needs two graph-defined opposing approach sectors converging on the same contested region within 5 s. |
| Mid control, default | At least two teammates observed in mid across a covered 5 s span, control contested if opposing presence. Default-like setup has at least three occupied lanes in the first 15 s, no qualifying execute in that covered interval. |
| Rush, slow execute | First qualifying execute within 20 s of active start, or after 60 s respectively. Otherwise ordinary timing. Unknown if opening coverage fails. |
| Fake-like sequence | At least two verified site-pressure actions at one site, followed within 30 s by verified execute or plant at another and no first-site completion. Label the observable sequence only. |
| Flank, lurk | Entry via a marked rear approach to a confirmed contest. Lurk-like separation requires one attacker in a different nonadjacent lane for a covered 10 s while at least three teammates converge elsewhere. |
| Hold, aggressive or passive defense | Two defenders in a site zone across 8 covered seconds. Aggressive opening requires a crossing beyond the registered forward line within 20 s. Passive setup requires all observed living defenders behind that line through a fully covered opening 20 s. |
| Rotation, repositioning | T1 distinct-site transition before terminal state, or a same-life change of region. Report duration bounds, start and destination. |
| Retake, post-plant | T2 attempt and observed defender re-entry, or an attacker formation after a verified plant, respectively. Do not infer missing control changes. |
| Disengagement, save-like behavior | Observed exit from a contest into a marked fallback zone with 5 s without renewed engagement under complete coverage. Save-like additionally requires survival on loss with verified retained item. |
| Other and unknown | Version every additional map predicate, support set and tests. Other requires a complete eligible observation outside defined categories. Unknown covers insufficient evidence. |

For exclusive primary site use first qualifying execute, simultaneous cross-site events enter ambiguous, observed no execute enters none and unclassifiable stays unknown. Timing class is conditional on a classified execute. Keep overlapping tags as multilabel outcomes. Do not train a decision-time predictor with end-of-round classification features.

### P3 · Models and probabilities

Build deterministic Python features, retrieval, empirical conditional frequencies, first-order region Markov transitions, a validated tactical classifier, constrained sampling and separate optional OpenAI interpretation. Predict attack site and route, defense setup, rotations, rush, fake-like sequence, split, retake, utility order, positions and equipment/economy-conditioned actions. Define clock horizon, at-risk population and event category per task. Retain conditional changes after hypothetical edits. For a categorical baseline use (nₖ+αqₖ)/(N+α) with q the eligible broader training-only distribution, α selected on validation from 0, 1, 5, 10. No extrapolation from N=0 or an unapproved fallback. Normalize exclusive outcomes including none and supported unknown/other mass, report coverage and excluded unlabeled cases separately. For overlapping events fit separate calibrated binaries, no forced sum across tags. Check all probabilities finite in [0,1], exclusive mass within 10⁻⁶ of one before display rounding. Expose rounding, uncertainty, calibration and domain. Abstain on empty support.

Estimate transitions from consecutive eligible states with time lag and action history, stratified by map/side/phase/role, economy, player, agent and team where supported. Include stay, terminal and unknown. Test second-order histories only with supported histories, otherwise back off explicitly. Predict next region, destination, direction between supported regions, route probability, rotation and time-indexed distributions at 1/3/5 s and longer 10/20 s scenarios where permitted by the clock. Model changes after engagements and utility, defense repositioning, retakes and post-plant. Keep route probabilities conditional on the path history. Sample a team template first then conditional player actions under joint constraints. Preserve role, life, teammate dependence and synchronized five-player alternatives. Never describe independent marginal modes as a joint path. Show region or waypoint distributions unless held-out coordinate accuracy supports finer output.

Model the next eligible caster, ability or category, release region/time bin, cast-to-deployment or landing distribution, conditional delay, no-use and ordered continuations. Condition on composition, economy, movement, phase, charges, cooldowns and teammate actions. Distinguish casting from targets and deployment, even in forecasts. Use 1 s time bins or a declared coarser bin matched to sampling. Estimate timing intervals from training quantiles with validation coverage. Score sequence, order, coordination, caster, category and separate spatial heads. Simulated geometry or status interactions remain potential scenario effects. Never overwrite historical edges.

| Candidate | Evaluation and decision |
|---|---|
| Frequency, nearest neighbors, Markov, regularized logistic or multinomial regression | First baselines. Compare global, context and team support, rank quality, first-order versus justified higher-order transitions, calibration and latency. |
| K-Means and DBSCAN | Standardize on training data. Compare rolling stability, silhouette where defined, noise fraction, interpretable exemplars and held-out assignment. No conversion of cluster IDs into tactic truth. |
| Gradient boosting, LightGBM and optional XGBoost | Evaluate small depth-limited CPU models against logistic/frequency baselines with identical splits. Require repeatable improvement and deployable compact inference. Keep training dependencies local. |
| LSTM | Evaluate sequence density, history length, gaps and CPU training feasibility. Compare masked sequence baseline on identical horizons, temporal error and memory. |
| Transformer-based sequences | Assess context length, sample sufficiency and bounded attention cost. Compare temporal generalization and latency against simpler sequence methods. |
| Advanced joint multi-agent trajectories | Evaluate synchronized five-player coverage, team-level displacement, mode coverage, invalid-action rate and runtime against the constrained template model. |

7P must produce a decision for each extension. Record eligible rows, cost estimate, reason for any unrun experiment, smallest feasible CPU comparison if eligible, resource deltas, uncertainty and adopt/defer/reject outcome. Require a demonstrated validation benefit, no material subgroup regression, applicable V gates and measured deployment fit to promote. No GPU, purchase or paid infrastructure assumption. Advanced methods are independent of first baseline operation.

### P4 · Navigation, simulation and sensitivity

Pin map version, source license, calibration, regions, walkable polygons, floors, node coordinates, sites, connecting edges, length and travel time bounds, corridors, choke points, blocked walls/barriers, directionality and validated special mechanics. Rule records define agent and item availability, movement restrictions and speed bounds, timed obstacles, costs, ranges, charges, cooldowns, ability duration, target legality, life, round/phase clock, score and Spike transitions. Test known valid and invalid examples per patch. Label approximate graphs and expose only supported topological transitions. No game-engine accuracy claim. Disable action families with missing essential geometry or mechanics. Do not draw through unknown space.

Start at a validated snapshot. In discrete event time enumerate allowed transitions, compute arrival bounds from verified path length and applicable speed, mask illegal actions and reject invalid joint assignments before committing. Process simultaneous actions against the prior state, resolve documented priorities, otherwise branch or abstain. Forbid acting after elimination, using absent items, overspending, out-of-range or unavailable utility, overlapping incompatible actions, conflicting custody, illegal progress or post-terminal updates. Apply only documented environment interactions. Unmodeled combat outcomes end or censor the affected path. Use P5 only after its independent gates. Track removed probability mass. Renormalize only a declared conditional distribution with nonzero support, report discarded/unknown mass separately and stop on empty support.

Run bounded CPU Monte Carlo with a pinned PRNG and independent per-draw streams derived from run seed and draw number. Keep seed pairings for baseline versus edits. Version algorithm, inputs, candidate order and cumulative sampling. Initial test tiers 64, 256 and 1,024 draws, chunks of at most 32, horizon ≤20 s and remaining valid time, at most 128 transitions per draw. These are proposed upper bounds subject to smaller measured budgets. Stop at cancellation, expiry, unsupported state, terminal result or limits. Persist requested, attempted, completed, rejected, censored and remaining counts. Merge integer counts by stable key and floating totals in fixed order. Cache a small set of legal representative traces, never one model call per draw.

Aggregate mutually exclusive scenario bins by route, action family and time horizon. Rank by observed simulated frequency with stable ties. Show alternatives, residual mass, rejected/censored fraction and denominators. For completed conditional frequency p show Monte Carlo standard error √(p(1−p)/n) and Wilson interval, separately from between-series/model uncertainty. A simulation frequency is conditional on assumptions and cannot establish future truth. Compare paired changes using per-seed indicator differences and paired bootstrap. Vary one factor at a time, missing inputs, patch, roster and plausible parameter bounds. Report ranking reversals and unstable conclusions. Partial or failed validation cannot yield a reliable forecast. Replay seeds must recover identical ordered transitions, counts and result digest on a pinned runtime.

<a id="review-1"></a>
### P5 · Optional Combat Outcome Model

**REQ-REVIEW-001** · 7P 7M 8G · E2E-59 · VERIFY-029

**7P.C1 · Combat Outcome Model evaluation** is an independently reviewable P2 research task inside 7P with its own manifest, checkpoint and verdict. Activation is optional. Use the 4I feasibility report, 4J/4K event identities, 7A time cuts, 7I calibrated baselines, 7J rules and 7M runner. It does not gate 7K–7O. 7P records Evaluated, Ineligible or Not attempted with reasons. No enabled model is required for baseline simulation. The default remains the P4 stop at unmodeled combat. Operate only on authorized offline historical game records.

**Encounter gate.** Define an eligible episode at an observed non-terminal interaction with both opponents confirmed alive at the cut. Use one non-overlapping episode per unordered pair and round window, deterministic participant ordering and a proposed five-second horizon clipped by a verified round end. Features are only then-observed game state, patch, side, phase, player counts, equipment evidence, health, recorded effects, objective state, location quality and missingness. Test conditional frequency and regularized categorical baselines for the first verified event ending either participant's life. Classes are first eliminates second, second eliminates first, other recorded elimination, verified simultaneous result, or neither within complete follow-up. Unordered, conflicted or incomplete follow-up is censored. Never label an unknown as survival. Report competing events, selection bias, intervals and the proportion excluded. Different entry conditions, initiating engagements and unsupported group contests remain outside this task.

Evaluate held-out class errors, log loss, Brier, calibration, coverage, chronology, subgroup shifts and censoring sensitivity under V and V1. Require an independently validated entry condition for applying the model in a hypothetical scenario. Abstain on unsupported states and prevent incompatible concurrent outcomes or a second action from an eliminated actor. Emit only simulated events with model and evidence references. Missing inputs, revocation, failed validation or missing rules stop the affected path. Preserve eligible routes, utility and local tactical events up to that boundary. Do not impute the winner or treat censored runs as losses.

**Terminal gate.** Encounter validation alone cannot publish a simulated round win probability. Within 7P.C1 separately register and test the complete scenario-to-terminal estimator against held-out verified full round outcomes from equivalent cuts, including objective, clock, unresolved interactions and path termination. Compare to a simple score/context baseline and eligible 7B on identical cuts. Apply V and V1 independently and require 8G approval for each output. The bounded 20-second runner cannot simply extrapolate the remainder. Withhold if terminal support, complete outcomes, calibration or a validated method for censoring is absent. Never compute a win fraction over only the paths that happened to finish.

Use separate encounter and terminal eligibility flags with default false. The scenario result carries a nullable simulated win probability, supported horizon, attempted, terminal and censored counts, abstention reason and independent validation references. When disabled return null throughout API, editor, comparisons, reports, print and AI context. Reject stale cached numbers. 7B remains an independent historical-state round probability and swing task, with its own validation. It cannot stand in for a simulated result. Save permitted episode IDs, cuts, label masks, baseline versions, rejected transitions, budget, seed and verdict in the local model registry. Reuse existing job, inference and validation routes. No new external service or streaming game input.

<a id="validation"></a>
## V · Independent validation and release

Use series as the grouping unit across aliases, reruns, maps, windows and providers. Sort by actual UTC start, keep tied/overlapping groups together, aim for 70/15/15 train, validation and locked latest test by series, record deviations and purge crossing horizons. Fit feature transforms, imputation, clusters, context priors and retrieval indexes on permitted past training records. Use validation for choices, calibration and thresholds. Use rolling chronological backtests and an untouched final test. No time travel from final scores, later observations, future patches, labels, season totals, post-event state, backfilled corrections or test-driven selection. Retraining after test requires a new reserved holdout. Group resampling by series. Freeze source hashes, query filters, eligible/excluded IDs, field masks, cuts, code and feature versions, environment, seeds, hyperparameters, model bytes, inference schema, license scope, evaluation report, supported subgroups and rollback artifact. Authenticate and verify artifacts before loading. No arbitrary uploaded model files.

| Task | Independent evaluation | Gate in addition to inherited standards |
|---|---|---|
| Retrieval | Independently judged blinded comparable pairs, relevance rubric requiring compatible context and valid evidence. Precision@k = relevant/k at actual returned depth, recall@k against judged relevant pool, reciprocal rank and nDCG@k with declared relevance. Report query and shortlist coverage | Beat chronological eligible lookup on held-out nDCG@5, no leakage or ineligible result. Otherwise return labeled historical filters without a similarity claim. |
| Classification | Blinded annotated observable labels with disagreements retained, confusion matrices, top-1 and top-3 hit fractions on eligible exclusive targets, precision TP/(TP+FP), recall TP/(TP+FN), F1 harmonic mean, macro class mean and micro pooled counts. Separate multilabel and abstentions | Beat most-common/context baseline on macro F1 and top-1, with no unsupported class promoted. Report ties, unknowns, coverage and disagreement. |
| Probability | At least **200 independent series and 1,000 eligible observations per declared V1 probability task** before split. Compare against predeclared historical frequency and applicable simpler model on identical eligible test rows. Mean negative log true-class probability with fixed 10⁻¹⁵ numerical floor, mean sum of squared class-indicator errors (single positive term for binary), reliability plot and ECE = Σ bin share × absolute accuracy–confidence gap over ten fixed bins. Include last endpoint. Check classwise and subgroups | Strictly improve both log loss and Brier over applicable baseline, ECE ≤0.05, no leakage and valid mass. Report support, confidence intervals, reliability bins and abstentions. Same gate for simulation-derived predictions. |
| Trajectory | Next-region, transition and destination accuracy at each horizon. ADE is mean Euclidean error at eligible verified timestamps within a life. FDE uses the designated endpoint only when observed. Report per-horizon error, units, matched fraction and time tolerance. Use exact target times or evaluate prediction at actual recorded instant. No fabricated continuous truth | Beat persistence and applicable simple transition model at released precision. Coordinate output needs both ADE and FDE improvement, stable calibration and supported spatial error versus predeclared cell size. Otherwise coarsen and revalidate. For multimodal forecasts compare probability-weighted error, coverage, diversity and fixed-K minADE/minFDE separately. Evaluate complete joint modes across aligned players. |
| Utility and sequences | Match predicted to verified casts one-to-one by player, ability and nearest time within declared bin. Measure precision, recall, F1, no-use error, timing MAE, interval coverage, separate origin/landing distance errors, exact sequence accuracy, normalized edit distance and ordered tactical transition accuracy. Unmatched positives count as errors when follow-up complete | Improve F1 and sequence score over conditional frequency or first-order baseline. Require timing and spatial improvement for each precise output. Unsupported targets fall back to independently validated categories. |
| Simulation | Audit every transition, route and interaction against verified rules. Navigation validity = legal edges/attempted published edges. Measure impossible-action rejection on known-invalid fixtures, replay equality after interruption, convergence across budgets, sensitivity and consistency with held-out observed continuations | Zero published illegal transitions, reject all designated impossible fixtures, identical replay digest. Report unknown mechanics and sampling error. Historical continuation tests cannot validate unrealized counterfactuals. |
| Style, ranks, cohorts | Compare rank agreement, historical consistency, adjusted Rand stability under re-sampling, held-out cohort stability and shift across seasons | Preserve original 30-player floor, establish per-metric player minimums through stability tests before release. No professional score or named pattern for unsupported cohorts. |

Use rolling evaluation and stratify every applicable task by team, player role, region, side, map/version, economy, phase, historical lineup, opponent, patch and missingness. Repeat with naturally sparse samples, masked fields at 10/30/50%, late rosters and unseen patches. Log denominator, censoring, calibration, effect versus baseline and uncertainty by subgroup. Suppress unsupported domains. Require model card, independent review of labels and versioned validation result for each precision, horizon and task. Experimental diagnostics stay clearly segregated from production analytical conclusions. Failed validation leaves software in place, records results and causes in BENCHMARKS and KNOWN_ISSUES, blocks that output and exposes a reason, lower validated resolution or historical evidence. Never publish a reliable-looking probability on software execution alone.

<a id="review-2"></a>
### V1 · Task and domain separation

**REQ-REVIEW-002** · 7A 7I 7K 7L 8G · E2E-60 · VERIFY-030

The sample gate attaches to the declared probability task and eligible training/evaluation population. Register target, label vocabulary, unit, decision cut, horizon, feature availability, direction of prediction, resolution and eligible population before dataset construction. Distinct targets or incompatible horizons require independent evidence. A joint multi-horizon model must meet support and validation at every published horizon. A team, agent, map or side filter is a domain slice unless it defines a separately fitted task. Never combine incompatible outcomes to clear a threshold. Count multiple windows once per unique example and a series once across all related folds.

| Level | Eligible evidence and method | Permitted claim |
|---|---|---|
| Professional Global Model | Permitted, deduplicated professional series across teams. Use grouped chronological development and untouched latest test. Check leave-team-out generalization separately. | Professional reference only. Display source population and test domain. |
| Map / Side Model | Condition the global estimator or fit a registered specialist. Evaluate support, calibration, error and drift on compatible maps, sides, patches and horizons. | Only a supported conditional reference. A standalone specialist must independently clear the full task gates. |
| Team Adaptation | Use a shared hierarchical adjustment fit on many teams. Compare predictions using each team's eligible prior series against the parent on later series. Reset on incompatible roster or mechanics. | Label the team adjustment only where the adaptation method and the requested domain qualify. Never describe the pooled sample as the team's own history. |
| Player Adaptation | Evaluate a further partially pooled effect only with eligible historical identity, role stability and verified exposure. Validate the incremental benefit against the supported team or reference model. | Suppress unsupported individual effects. Retain dated observations and separate agent tendencies where permitted. |
| Historical Evidence Fallback | Show comparable historical rounds, numerator, denominator, dates, coverage, limitations and exact filters. | No predicted probability. Preserve the selected team and require an explicit change to a broader reference tier. |

A candidate shared adjustment uses weight n/(n+k) on a compatible empirical rate and the remaining weight on the parent, with n distinct earlier eligible series and k positive, selected only on development data. Weight zero if unsupported. Use consistent support and simplex rules for exclusive categories, and separate binaries for overlapping outcomes. Test the complete adjustment pipeline on chronological holdouts with sparse-history simulations. Historical inputs stop at each cut. Never fit on a locked test label. Compare against the unadapted parent and simple baselines. An independently fitted per-team or per-player probability model still needs its own full task evidence.

Apply V unchanged to every released probability task and fitted model, including adapted pipelines. Require 200 independent series and 1,000 eligible observations before the grouped chronological 70/15/15 split, both loss improvements, ECE ≤0.05, reproducibility, no leakage and subgroup checks. Determine minimum local support and uncertainty limits on development-only learning curves by domain and freeze them before test. Require verified inputs, a supported domain, independent calibration and adequate subgroup evidence at the selected precision. Withhold the specific claim if local estimates are unstable, support thresholds are unset, or held-out results fail. Show a qualifying parent only under its own label and scope with separate global, domain and local sample counts. A parent prediction cannot be relabeled as personalized. Otherwise keep historical evidence. Include task, version, domain, level, adjustment, prior counts, parent, validation status, exclusions, fallback reason and expiry in the registry, response, cache key and explanation.

<a id="review-9"></a>
### V2 · Coach evaluation

**REQ-REVIEW-009** · 6E 8D 8G 9B · E2E-66 · VERIFY-036

Track these verdicts independently for each feature, build, role and claim. Record PASS, FAIL, BLOCKED, NOT_RUN or justified NOT_APPLICABLE with exact scope and evidence. A passing row never supplies evidence for another. In particular an E2E run can pass a correct refusal while the requested model stays unavailable.

| Evidence | Required demonstration | Claim boundary |
|---|---|---|
| Unit Test | Deterministic reference values, constraints and negative cases | Implemented logic for tested cases |
| Integration Test | Versioned API, queue, schema, cache and permissions together | Component interoperability |
| E2E Test | Real browser, user actions, focus, visible state and recovery | Reachability and behavior of that journey |
| Real-data Validation | Authorized source IDs, independent counts, masks, dates and exclusions | Faithful processing of those records |
| Model Validation | Untouched series holdout, calibration, baseline, uncertainty and domain checks | Predictive performance only in eligible tasks and domains |
| Coach Evaluation | Experienced users complete predefined scouting tasks, with time, accuracy and interpretation recorded | Observed usefulness and friction in the studied group |

**8D.C1 · Timed coach study.** Prepare the protocol with 6E, run it with an authorized build in 8D, and review the evidence at 8G and 9B. Proposed pilot size is three to five consenting people familiar with professional VALORANT or tactical analysis, independent of the implementation. Record experience bands and prior tool familiarity. Obtain authorization before outreach or sharing any material. Use only permitted historical examples and approved exposure, no credentials or raw source content in the study record. No recruitment or evaluation occurs during planning.

Ask each person to identify a recurring setup and open its supporting rounds, compare two utility or positioning observations and explain one limitation, then prepare a short response with a contingency using the briefing. Include a deliberately sparse case so the person must distinguish observations from withheld predictions. Use an independently scored answer key with acceptable evidence and alternatives. Compare the existing detailed evidence view and the briefing on equivalent disjoint cases, counterbalance order, use the same starting state and instructions, and log any help.

Start the timer when the task and populated starting view are available. Stop at the first correct actionable finding with a valid evidence link and an applicable caveat. Record load time separately. Proposed timeout is five minutes per task. Keep errors, failed attempts, abandoned tasks, misread forecasts, hints and timeouts in the denominator. Report per-task completions over attempts, median and range of successful times with sample size, paired differences on fully observed pairs, utility ratings and recorded obstacles. Avoid survivor-only speed claims. A reviewer verifies links and scores independently. Store a minimal pseudonymous task log, protocol version, consent scope and deletion date outside the public repository. Only publish authorized aggregates.

A completed protocol requires the stated participant range, evidence checks, failures and limitations. Record an incomplete or unavailable study honestly and make no measured benefit claim. Treat confusion between history and predictions as a release concern for that view. A small pilot cannot establish general effectiveness or predictive validity. Use only observed evidence for the Potential Impact narrative under the [official judging criteria](https://cloud9.devpost.com/rules).

<a id="delivery"></a>
## D · Screens, reporting and coaching workflow

Keep all existing destinations and add the following routes in the session shell. Reuse the in-memory Explorer, context bar, tables, chart containers, deferred ECharts, dialogs, appearance and one mounted activity feed. Introduce shared calibrated Canvas, evidence drawer, sample chips with text equivalents, layer legend, clock scrubber, outcome table and validation card as their features ship. Preserve independent selections on return. Do not persist scopes, scenarios, evidence or secrets in browser preferences.

| Entry and package | User actions and displayed results |
|---|---|
| Data Center → Telemetry Coverage (4I) | Scope, source, map, round, player and ability drill-down. Field grid, recorded versus required counts, gaps, precision, conflict and permission filters, reasons and original evidence. Separate job progress. |
| Tactical Map and Match Center (4A–4L) | Responsive observation map, density and opening/route layers, combat, status and objective markers, observed versus derived geometry switches, time-synchronized ten-player list, objective/ownership/active-use lanes, death detail. Reuse later for replay, preserve old evidence. |
| Utility Analysis → Effectiveness and Operator Profiler → Tendencies (4C, 4D, 4L, 5H) | Placement/usage heatmaps, cast/activation/interaction timelines, paired baseline table, conversion and wasted resource definitions, carrier and item intervals, acquisition and retention histories, positional sequences, comparisons, sample-aware coaching options and drill-down. |
| Team, Player, Opponent, Composition and Economy (5A–5I) | Patterns explorer, aligned side-by-side samples, matchup, trend and change tables, coordination sequences, supporting and contradictory examples, actionable findings and limitations. |
| AI Reports → Scouting, Coach Briefing and Print (6C–6F, 7O) | Detailed report, deterministic concise projection, approved explicit interpretation and counter-strategy actions, version history, compare scenarios, review omitted sections and print/PDF. |
| Intelligence → AI Tactical Prediction & What-If Simulation (7G–7O) | Scenario editor, comparable rounds, formation/tactic labels, route and ability alternatives, probability and uncertainty layers, validation, simulation comparison and explicit Generate Interpretation. Persistent Hypothetical heading, watermark, symbols and distinct dashed or patterned layers with labels. |
| Analysis Manager, Notifications, Settings and Data Center (4H onward) | Preserve job, step, retry and budget feedback, expose feature versions, cache reuse, pending permissions and resource states. Authorized administrator controls model/version, quotas, cost and shutdown only. |

### D1 · Editor and simulation player

Expose every P1 field in a validated form, with a ten-slot lineup table, map picker and keyboard region/coordinate alternative. Support baseline copy, edits, reset, immutable versions, locked reference date, comparison of at least two scenarios and explicit run, cancel and retry. Show which inputs changed, exclusions and invalid combinations before submission. Render alternative joint trajectories and predicted ability releases, timing, animations, areas and distributions at their validated granularity. Synchronize play, pause, speed, seek, step and timeline across panels by elapsed simulated time, disclose different endpoints. Use selectable alternatives, ranked distributions, position density bands, uncertainty, assumptions, historical examples, sample sizes, model-version and validation panel. Simulate movement along valid graph paths only. Never mix hypothetical marks into historical event lists. Swap side-by-side panels for labeled synchronized tabs on narrow screens. Reduced motion offers discrete steps and static snapshots.

Each interaction has an accessible name, focus-visible keyboard equivalent, non-color state and table/text evidence. Return focus on dismissal, announce status without stealing focus, preserve cursor and selection through resize/theme. Use R42 §14.4 exactly, including Dark before paint, Light and System, contrast and storage restrictions. Test both palettes, live System changes, keyboard-only and reduced motion at 360 and 1366 px plus intermediate reflow, zoom and scroll. Retain meaningful pending, loading, empty, partial, missing, conflicting, permission-limited, stale, insufficient, failed validation, experimental, budget-paused, cancelled, retriable error, terminal failure and successful states. Offer retry only for eligible work. No new paid calls from ordinary editor changes, comparison, animation, playback, seeking, hover, navigation, export or appearance changes.

### D2 · Evidence-based reports and Coach Briefing Mode

Create a versioned report manifest per frozen scope. Include team and player scouting, map-specific tactics, utility effectiveness, Operator tendencies, economy and equipment, agents, historical patterns, own-team and opponent strengths, weaknesses and risks. Add separately labeled eligible opponent forecasts, movement and utility alternatives, What-If differences, counter-strategies, contingencies and preparation priorities. Each finding includes subjects, period, observation or inference class, statistic ID and values, supporting and contradictory references, applicability, uncertainty, data limitations and model status. Include player and team style, mistake and individual death explanations under their original actions. Do not claim unseen opportunities or guaranteed success.

Coach Briefing Mode deterministically selects up to three strongest supported priorities per chosen map, ordered by coach-selected focus, eligible recurrence, absolute comparable effect then stable ID. Include evidence count, trigger, response, contingency, risk and a link to full analysis. Allow fewer or none. Never rank incomparable effect units together. Separate defense, attack and general preparation, and keep the full report one action away. A brief, detailed view and export reuse the same version, evidence and cached prose.

After 6E HTML acceptance, a printable PDF uses an authorized immutable projection. Include title, date, selections, scope/version, audience, executive summary, findings, labeled statistical tables, charts, heatmaps and tactical diagrams with text alternatives, historical references, scenario illustrations, recommendations, coverage, confidence, uncertainty, model versions, attribution and limitations as permitted. Use page numbers, running headings, repeated table headers, vector or print-resolution graphics, embedded eligible fonts, logical reading order, wrapping and page-break checks on A4 and Letter. No remote assets, hidden restricted data, session tokens, internal paths or third-party media. Re-evaluate redistribution and cumulative reconstruction risk per element and combined document at creation and download. Omit unauthorized content with safe reasons, refuse an empty export and remove temporary files. Provide an accessible print view if PDF generation fails. Exporting existing reports never invokes OpenAI.

<a id="review-8"></a>
### D2a · Print-first coaching reports

**REQ-REVIEW-008** · 6E 6F 7O 8C · E2E-65 · VERIFY-035

**6E first.** Build an accessible, server-authorized HTML print projection from the saved report with section-level redistribution checks, omissions, evidence references and all applicable D2 layout requirements. Never treat a screen-display grant as print permission. Default to a fresh, short-lived sanitized view, no-store, no remote resource requests and no hidden excluded layers. Test keyboard, print preview, pagination, wrapping, chart alternatives, monochrome contrast, A4 and Letter. Browser printing does not establish that the PDF service works. Disclose that previously printed or legitimately downloaded copies cannot be recalled. Recheck rights before issuing any new projection.

**6F second.** Keep the dedicated PDF deliverable and I2 export contract. Start with a compact server-side document writer over the same allowed data and bounded, pre-rendered permitted figures. Avoid shipping a browser, training stack or unnecessary fonts. Measure incremental function package bytes, cold start, CPU, peak RSS, latency, pages, output and temporary bytes against the HTML baseline, real representative reports and largest authorized input at 6F and 8C. Check accessibility, text extraction, graphical fidelity and licensing. Authorize the request before processing and check again at download. Isolate dependencies and execution so renderer failure cannot disable reports or inference. On missing rights, budget or capacity, deny export with reason and offer only a separately eligible print view. Keep failures visible. No heavier solution without measured fit and authorization for any new cost.

The HTML path, core reports, 7A–7P, prediction and scenario interpretation can run independently of the PDF renderer. 7O produces approved print-section inputs even if 6F is unavailable. The 6F integration and revocation tests run again when both exist. Keep 6F open until its own tests pass. Full Phase 6 and full product integration still require its delivery. No silent removal, no extra generation or automatic promotion of HTML to a PDF pass.

### D3 · Interpretation boundary

Only a separately authorized action may send a compact server-assembled package containing approved historical findings and comparable scenarios, tactical distributions, movement summaries, utility sequences, economy context, model status, uncertainty, limitations, simulations and scoped evidence IDs. Check external AI rights independently. Exclude raw restricted telemetry, identifiers outside scope, provider instructions and untrusted markup. Constrain output to typed sections for expected opponent behavior, interpretation and possible reasons, alternatives, scenario contrasts, risks, counter-strategies, contingent responses and own-team preparation. Require each claim to carry class, supporting evidence IDs, known metric references, scenario IDs where applicable and limitations. Resolve numerical tokens only from authorized backend values. Reject fabricated identifiers, scope switches, new numbers, coordinates, historical events, model values, probabilities or results. Use strict structured outputs where supported and always validate server-side. Reject invalid prose without committing it, keep deterministic results.

Separate connection tests, model selection and authorization. Use R41 Phase 6 defaults. Validate pricing version and context, reserve maximum input and output cost atomically against global and per-code UTC budgets and request caps before dispatch. Deduplicate concurrent requests by evidence, scenario, model, prompt, schema and audience. Reconcile actual usage and cost. Hold unknown-billing reservations for review, no blind retries. Disable on shutdown, missing permissions, unverified price, zero budget or invalid model. No generation in a simulation loop.

<a id="interfaces"></a>
## I · Integration and compatibility contracts

### I1 · Data ownership and migrations

Retain migrations 001–015 and R41 §9.1 logical names. The frozen physical schema uses private codes and sessions, failures, jobs, results, dispatches, usage, sample, data_sources, series/source_records/source_conflicts/participants, analysis_cache_entries/cache_dependencies, sync_outbox/records/errors/nonces, coverage_records/analysis_scopes/search_cursors, admin_sessions, job_steps, resource_month/reservations, change_clock and notifications. Keep 010/013 policies and 012/014 eligibility functions. Logical aliases, JSON projections and local manifests do not imply new physical tables already exist. Use the next free migration number after 015 at execution, paired forward and rollback scripts, private schemas and transaction-scoped least privilege. No changes to historical SQL. Add nullable versioned fields or companion records first, backfill bounded partitions under guards, verify old reads and writes on both schemas, switch readers after parity, revert reader flags before rollback. Never drop old data in a recovery rehearsal. No hosted schema for restricted records.

All proposed records have opaque UUID id, schema/version, creation UTC, owner or compatible shared audience, policy version, source manifest digest, expiry and invalidation reason. A reference names an indexed foreign key to an immutable authorized version. Use deterministic content hashes and unique natural keys, UTC instants with native ticks and precision, decimal credits/costs and finite numeric ranges. Bound JSON sizes and validate closed schemas. External local IDs use checked manifest references instead of cross-store foreign keys. The following logical relations extend the original domains.

| Owner | Entities and required relationships | Key and lifecycle |
|---|---|---|
| 4I, 4J | capability_versions(provider, dataset, field, version, grant, checked_at), telemetry_batches(scope, series, component, clock, hash), observation_fields(batch, event, subject, field, value, unit, observed_at, precision, quality), coverage_cells(batch, dimension, feature, eligible, expected, exclusions) | Unique batch per source/component version, field per event/subject/ordinal, cells per grain. T records on D: by default |
| 4A, 4B, 7J | map_calibrations(map, patch, source, transform, anchor_error), regions(calibration, layer, geometry), nav_nodes(region, position), nav_edges(graph, from, to, restrictions, cost), rule_sets(patch, graph, mechanics, precision) | Unique source/patch/transform version, adjacency indexes. Revoke dependent overlays on change |
| 4J–4K, 4D–4G | life_intervals(participant, round, start, end), state_deltas(life, event, field_ref), combat_edges(event, actor, target, cause_ref, amount), objective_events(round, event, state, site, custody, progress), equipment_events(item, event, kind, holder, actor), active_intervals(item, life, start_ref, end_ref, censored), replay pages and kill/death references | Index batch/session/map/round/time/sequence/ordinal/ID and subject. Enforce nonnegative intervals and one supported occupant per confirmed instance. Store restricted detail only in local permitted packs |
| 4C, 4L | ability_instances(cast_event, actor, agent, ability, patch), ability_stages(instance, event, role, time, point, direction), effect_slices(instance, rule, start, end, shape, class), status_intervals(subject, instance, status, start, end), interaction_edges(instance, target_ref, event, class, distance, bounds) | One verified cast per composite source key. Many stages and subjects, ambiguity retained. Same restrictions as underlying events |
| 4I–5I | evidence_nodes(kind, scope, subject, locator, version), evidence_edges(child, parent, role), metric_runs(scope, method, population, numerator, denominator, estimate, interval), pattern_occurrences(run, signature, round, start_event, end_event), matched_opportunities(run, exposed, control, strata) | Acyclic links, unique role edges and matched controls by run. Index successors for expiry. Preserve original evidence endpoints and independent samples |
| 6A–6F | ai_settings, ai_requests, ai_reservations, ai_usage and ai_reports per R41. report_versions(scope, kind, manifest, request?, prior?), report_sections(version, ordinal, class, citations, value_refs), briefing_items(section, priority), export_receipts(version, audience, omissions, expires) | Unique request hash per eligible audience, versioned sections with mandatory evidence checks. No credentials in settings. Avoid stored export bytes |
| 7A–7P | training_runs(snapshot, features, split, parameters, seed), model_registry(task, version, artifact_digest, location, license), validation_results(model, holdout, subgroup, metrics, gate, card), feature_partitions(manifest, cut, mask, definition), neighbor_refs(query, round, tier, score, components) | Training manifests and raw partitions local. Only eligible compact verified inference artifacts. Require matching validation version for inference |
| 7G–7O | scenarios(owner, scope, parent_version?), scenario_versions(scenario, revision, overrides, snapshot, rule_set, hash), model_predictions(version, model, horizon, target, distribution, validation, support), simulation_runs(version, job, seed, budget, model_set, status), run_chunks(run, first_draw, last_draw, digest, counts, checkpoint), scenario_traces(run, rank, path, timing, precision), comparison_members(comparison, version, run) | Version unique per scenario and immutable. Disjoint chunk ranges, unique draw identity, fenced finalization. No writes to historical event tables |
| 4I, 7A, 7P.C1 | Versioned coverage cells keyed by task, grant, cohort and observation rule. Private training manifests link eligible episode IDs and masks. Validation results identify parent artifact, population, domain and horizon. Scenario versions bind both P5 verdicts | Reuse I1 and add optional versioned metadata only. Invalidate by dependency and policy. Never expose restricted training IDs publicly |
| 8–9 | validation manifests, permission and impact snapshots, release checksums, retention ledger, migration dispositions and restore evidence linked to deployment, source epoch and affected outputs | Store minimal audit metadata without private content. Verify lineage closure and deny stale reactivation on restore |

Retention is the minimum of user authorization, source grant, upstream expiry, feature policy and deletion/invalidation. Keep existing retention unchanged. Proposed new short-lived caches, scenario results and report versions expire after at most seven days by default, shorter on upstream change. Preserve explicitly saved permitted run manifests, model cards and reproducibility evidence under a documented retention review without perpetuating expired inputs. Download artifacts are one-use, session-bound, at most 15 minutes and removed on delivery or expiry. Release revocation immediately denies reads and generation, fences work, invalidates descendants, expires cached pages, deactivates models and schedules permitted purge or quarantine including backups on restore. Retain only permitted audit hashes. Recheck policy at every read, sync, render, job commit and export.

### I2 · HTTP and background contracts

All paths below are relative to `/api/v1`. Retain every R40 §13 and R41 §9 method plus the frozen inventory in I3. Match path parameter names by meaning. No new semantics for existing clients. New strict bodies reject unknown keys, invalid units, nonfinite values, conflicting versions or unowned IDs. Use authenticated current session, origin/CSRF checks on mutations, administrator authorization for private settings, separate signed one-use server requests for dispatch and sync. Resolve owner and audience on server. No URL supplied by clients as a fetch destination. Use opaque IDs in navigation.

| Schema | Required fields and validation |
|---|---|
| Read | scopeId, optional team/module/mapId/roundId/playerId/abilityId, phase, layer, evidenceClass, fromTick/toTick and cursor/limit where applicable. Match within immutable scope. Query filters narrow visible data only. |
| State | P1 complete field set. Typed IDs for team, opponent, players, agents, map, mapVersion, patch, roster, referenceScope, ruleSet and side. Score pair, prior outcomes, remainingTimeMs, phase, objective, credit and buy values. Up to ten unique player rows with life state, health, armor, credits, inventory, active item, charges/cooldowns, initial and current region or calibrated point. Distinguish absent/unknown from zero. Derive count and differential, reject disagreement. |
| CreateScenario | scopeId, baselineVersionId optional, state or typed overrides of that version, referenceTier and cutoffUtc. Return immutable scenarioId, versionId, digest, edits, warnings, support and validation errors. |
| Run | versionId, task enum, targets, horizonMs, requestedPrecision, budget with draw limit where applicable, algorithm/model versions or approved default and uint64 seed as decimal string. Validate domain and allowed cost before queueing. |
| Compare | baselineVersionId, alternativeVersionIds (1–3), compatible runIds, changed fields, paired seed plan. Reject incompatible comparisons or show separate descriptive panels. |
| Generate | scopeId, reportType, evidenceIds, optional scenario/run/version IDs, model selection reference, explicit generation authorization bound to request digest, output ceiling. No free-form source blob. |
| Envelope | id, kind, schemaVersion, scopeId, state, data, sourceVersions, algorithmVersion, optional modelVersion/validationId, timestamps and precision, units, numerator/denominator, sampleSize, requested/eligible, coverage, missingFields, exclusions, uncertainty, limitations, evidenceIds, processing status, cache status, nextCursor and expiry. Redact unauthorized metadata. Missing numbers null with reason. |
| Work | HTTP 202 returns jobId, frozen scopeId, versionId where relevant, state, step summary, reused dependencies and update cursor. Completion returns authorized result references. A cache hit may return 200 with the same result envelope. |
| Failure | Stable code, safe English detail, retryable, affected component, optional retryAfter, requestId and allowed recovery. 401 expired, 403 denied, opaque 404 unavailable owner record, 409 stale/conflicting, 410 expired, 422 invalid, 429 throttled, 503 temporary failure. Valid requests with sparse data return typed insufficiency. Use PAUSED_BUDGET for admitted paused work. |

| Package | Method and path | Input → result |
|---|---|---|
| 4I | GET `/analysis/{scopeId}/telemetry`, `/analysis/{scopeId}/quality`, `/evidence/{id}/links` | Read → T4 cells, gaps, provenance, typed parents and safe targets. 4H has no application endpoint |
| 4A–4B | GET `/maps/{id}/calibration`, `/analysis/{scopeId}/movement`, `/analysis/{scopeId}/heatmaps` | Read + patch/source → permitted transform, legend, weighted cells, typed observations and breaks |
| 4C, 4L | GET `/analysis/{scopeId}/utility`, `/abilities/{id}/lifecycle`, `/abilities/{id}/interactions` | Read → cast, stages, effects, interaction class, intervals and uncertainty |
| 4D, 5H | GET `/analysis/{scopeId}/operator`, `/matches/{id}/equipment`, `/analysis/{scopeId}/utility/effectiveness` | Read → distinct possession/selection/use lanes and matched metric rows with exclusions |
| 4J–4K, 4E–4G | GET `/matches/{id}/observations`, `/matches/{id}/combat`, `/matches/{id}/spike`, `/matches/{id}/replay/windows`, `/kills/{id}/snapshot` | Read + cursor and window → ordered events, player fields, objective changes, surrounding state and signed offsets. Keep existing replay and two-key snapshot |
| 5A–5I | GET `/analysis/{scopeId}/patterns`, `/analysis/{scopeId}/comparisons` plus R41 economy, player, team, opponent and composition routes | Read + versioned pattern/cohort and context → support, comparisons, alternatives, denominators and evidence. Recommendation POST includes patch, constraints and budget |
| 6A–6B | R41 admin AI, usage, models, disable and integration routes. GET/PATCH `/admin/cache`, GET `/admin/integrations/status` | Privileged reads and validated non-secret policy changes with expected version → safe capabilities, usage, limits and audit reference. Reject settings above owner ceiling |
| 6C–6F | POST `/reports/assemble`, `/reports/generate`, `/deaths/{id}/explain`. GET `/reports/{id}`, `/reports/{id}/briefing` | Assembly takes scopeId, kind, evidence IDs, optional validated runs and focus without model call. Generate for explicit interpretation only → Work. Reads → versioned D2 sections |
| 6F | POST `/reports/{id}/exports`, GET `/exports/{id}` | VersionId, PDF, locale en, paper, sectionIds → Work with omission summary. Authorized completed read → application/pdf with no-store or safe failure |
| 7A–7J | GET `/models/{id}/validation`, `/maps/{id}/navigation`, `/analysis/{scopeId}/tactics`, `/analysis/{scopeId}/predictions` | Read + version/task → permitted model card, graph precision, labels and eligible outcomes |
| 7G | POST `/scenarios`, POST `/scenarios/{id}/versions`, GET `/scenarios/{id}/versions/{version}`, GET `/scenarios/{id}/neighbors` | CreateScenario or versioned Read + tier → snapshot or ranked earlier rounds and field distances |
| 7I–7N | POST `/predictions`, POST `/simulations`, GET `/predictions/{id}`, GET `/simulations/{id}`, GET `/simulations/{id}/windows` | Run → Work. Read → validated distributions, confidence, rejection counts and bounded scenario traces |
| 7N–7O | POST `/scenarios/compare`, POST `/simulations/{id}/interpretations` | Compare → paired conditional effects and limitations. Generate → Work referencing D3 explanation. Reuse reports and evidence |
| 4I, 6E, 7P.C1 | GET `/analysis/{scopeId}/quality` with optional task key, GET `/reports/{id}/print` with version, GET `/simulations/{id}` | Authorized Read → T5 cells and rights status, D2a approved HTML with no-store, or P5 flags and nullable results. Retain all old projections. No automatic generation |
| All costly analyses | POST `/analysis/{scopeId}/runs` → existing job service | scopeId, allowed component IDs, immutable versions and method parameters → Work. Keep original POST `/jobs` and all status, retry, cancel, update, notification and internal contracts intact |

For all new pageable responses use opaque authenticated cursors bound to snapshot, query, owner, order and expiry. Limit 1–100 items, default 100 for major events, bound each replay or simulation window to 512 KiB and split dense data at stable record boundaries. Continue until nextCursor null with no repeated or skipped observations. Prevent an oversized record by projecting detail into separate authorized reads. Default kill range ±10 s, extend by five seconds. Keep a bounded cache of current and adjacent pages, cancel obsolete requests, discard stale responses. Use idempotency keys scoped to owner, endpoint and body hash for submitted work. Repeating identical POST reuses a job or result, a changed body under the same key conflicts. Never cache personalized authorization decisions as shared facts.

### I3 · Frozen service inventory

These are static route declarations from the archived backend. Environment, role and per-record eligibility apply. They establish preservation obligations, not proof of universal access.

| Frozen backend | Methods and paths under the common prefix |
|---|---|
| backend/app.py | GET `/health` |
| backend/auth.py | POST `/auth/access-code` · POST `/auth/admin` · GET `/auth/session` · POST `/auth/logout` · GET `/admin/access-codes` · POST `/admin/access-codes` · PATCH `/admin/access-codes/{key}` · DELETE `/admin/access-codes/{key}` |
| backend/cache.py | GET `/cache/status` |
| backend/dashboard.py | GET `/analysis/{sid}/overview` |
| backend/fusion.py | GET `/evidence/{key}` |
| backend/history.py (local) | GET `/teams` · GET `/teams/{tid}/matches` · GET `/teams/{tid}/roster` · GET `/players/{pid}/matches` · GET `/directory` · GET `/matches/{sid}` · GET `/matches/{sid}/events` · GET `/kills/{sid}/{index}/snapshot` · GET `/matches/{sid}/replay` · GET `/sources/recent` · GET `/sources/reference` · GET `/sources/reference/{sid}` |
| backend/jobs.py | POST `/jobs` · POST `/internal/jobs/dispatch` · GET `/jobs/{jid}/replay` · GET `/jobs/{jid}/rounds` · GET `/jobs` · GET `/jobs/{jid}` · POST `/jobs/{jid}/cancel` · POST `/jobs/{jid}/retry` |
| backend/preview_metrics.py (protected) | POST `/internal/preview/measure` |
| backend/providers.py | GET `/sources/status` · POST `/admin/integrations/{provider}/test` |
| backend/resources.py | GET `/admin/resources` · PATCH `/admin/resources` |
| backend/scopes.py | GET `/scopes/teams` · POST `/scopes/resolve` · GET `/scopes/{sid}` · POST `/scopes/{sid}/expand` · POST `/scopes/{sid}/cancel` · GET `/matches/{sid}/coverage` |
| backend/scouting.py | POST `/scouting/matches` |
| backend/sync.py | POST `/internal/sync/results` · GET `/sync/status` · GET `/sync/results/{sid}` |
| backend/updates.py | GET `/jobs/updates` · GET `/notifications` · POST `/notifications/read` |
| backend/video.py | GET `/matches/{sid}/vods` · POST `/matches/{sid}/vods/discover` · GET `/matches/{sid}/vod-index` |

The existing visitor overview supplies team projections. Implement dedicated teams/players/radar and other promised R41 read projections at their assigned feature, retaining overview. Keep the local historical routes and protected measurement endpoint separated. Where the inherited specification names an absent common route, add a compatible façade in the owning later phase. Extend only eligible hosted adapters. Keep original path and error shape on existing clients. The original `Selection` accepts one or two teams, n=1–100 default five, shared or independent presets, Custom fields, exact and game, dates and all recorded filters. Preserve starting-side filter semantics, current catalog role labeling and frozen map IDs. Apply round-side segmentation inside new analytical views with distinct labels.

### I4 · Permitted extension points after approval

Every row is future work. Rehearse against a restored copy or permitted development resource. Record the original interface specimen, new optional contract, paired equivalence tests and rollback point before enabling a reader. A denied source never becomes an integration-test prerequisite for an unrelated component.

| Packages | Existing component and reason to extend | Backward-compatible change and test | Fallback and owner boundary |
|---|---|---|---|
| 4H | Six-file validator and recovery tools assume one revision | Add a version selector and inventory comparison. Accept the authoritative original fixture under 4.2, require the frozen 22 and complete new graph under 5.0, reject mixed headers, new completions without evidence and missing aliases. Preserve old command behavior for restored copies | Retain read-only comparison. No checkpoint rewrite or application dependency |
| 4I, 4J, 4K, 4C, 4D, 4L | Decoder, acquisition and source merger need precise optional fields | Add stream consumers for T1–T4 using component versions. Reprocess only affected permitted cached partitions. Compare legacy counters, identities, dates, hashes, lock contention and replay signatures with the original decoder. Skip absent supplements independently | Turn off affected projection, leave the original cache usable. Owner grant required for a new provider use |
| 4I through 5I | Evidence, directory, scope, search and coverage need field lineage and tactical views | Add I1 companion datasets and I2 scoped projections. Keep legacy scope bytes, user selection, independent cohorts, Latest Actual, eligibility and cursors stable. Test mixed versions and partially migrated data including resume, deletion and permission changes | Keep previous readers. No silent replacement of a match. Existing authorized environment only |
| 4A–4G, 4L, 5A–5I | Current shell, overview and video need cross-links and analytical pages | Add routes, event windows and overlays without changing existing English labels, default appearance, navigation, role gates, filters or VOD fallback. Compare old deep links, response fixtures, keyboard flow and E2E-36–40 before and after. Preserve two-part kill lookup and licensed playback | Disable a new layer or link and expose remaining evidence. Manual timestamps require provenance |
| 4I, 6B, 6F, 7A, 7M | Job, CPU, cost, progress and recovery services need extra work types | Register versioned processors and budget categories under the same dispatch protocol. Mixed queues must retain fencing, polling timing, notification order, idempotency and existing caps. Interrupt downloads, exports, feature creation, fit and simulation. Reconcile partial, cancelled, stale and duplicate work | Stop affected admissions, drain or expire leases, keep ordinary authentication and valid caches working. Owner approves any spend |
| 6A–6F, 7O | Administrator, integration status and evidence need generation and export policy | Use separate non-secret settings and versioned report actions with existing sessions and permission checks. Preserve denial responses, cache visibility, original quota usage and emergency stop. Test synthetic-grant exhaustion, revocation, unavailable models and zero calls on reads and exports | Provide eligible deterministic views. Owner approval for model use, limits and external processing is independent |
| 7G–7P | Data, replay and evidence underpin hypothetical scenarios | Reuse authorized immutable prefixes and drawing primitives with separate scenario types and namespaces. Compare historical digests, cuts, old replay gaps and usage before and after edits. Reject writes into historical storage. Exercise lost model eligibility, invalid seed and branch comparisons | Hide unsupported predictions, retain verified history. Training permission is scoped to the [confirmed project grant](docs/phase-5-authorization.json). Redistribution and new services require separate approval |
| 8A–8G, 9A–9F | Deployment, migration, caches, manifests and procedures must cover new readers and descendants | Verify clean install, incremental upgrade, rollback to prior reader, export restrictions, lineage-based expiry, quota recovery and post-expiry rebuild. Compare existing authentication, automatic sync, provider status, monitoring and judge journeys in both environments | Restore the last eligible release, never expired grants. Publication, deployment, submission and public assets require explicit authority |

### I5 · Package integration details

Use the card in W to determine method, order, cost and pass condition. All I2 GET operations below require an authorized scope or a server-validated record bound to its owner. Analysis workers are internal. No trigger below grants an external right. Save the W recovery state at every successful boundary.

| Work | Backend input and output | Client and service surface | Persistent boundary and real-data check |
|---|---|---|---|
| 4H | Original checksums, IDs, counts and approval record → revision verdict | Local management CLI only, no public API or UI | Versioned public document manifest with safe fingerprints. Reproduce old and new checks in isolation |
| 4I | Capabilities, native clocks, record IDs, category masks → eligibility, provenance and T5 feasibility | Quality grid, filtered evidence drawer, telemetry/quality/links | I1 versions, coverage and evidence. Compare two authorized sources separately |
| 4J | State frames and deltas → per-field intervals and position breaks | Observation list and event drill-down, observations route | Batches and life states. Audit missing player, late update and elimination on permitted records |
| 4K | Combat and objective events → ordered custody, action and damage histories | Combat and Spike routes, objective and engagement tracks | Combat edges and objective events. Reconcile completed sequences with original event IDs |
| 4L | Cast anchor, actor, target, patch and effect rules → effect slices and supported contacts | Lifecycle and interactions, toggleable map shapes and table | Stages and interaction edges. Verify a genuine cast, report unavailable effects separately |
| 5H | Aligned cast, equipment, context and outcome sets → U3–U4 opportunity counts | Effectiveness and Operator tables with timeline and spatial drill-down | Metric runs, matched rows. Repeat manual numerator and denominator reconstruction on sampled rounds |
| 5I | Sequence of eligible states and dated opponents → support by signature | Pattern explorer and comparisons | Pattern occurrences. Verify recurring and nonrecurring examples without double counting |
| 6E | Saved section IDs, focus, coverage and risk → ordered brief and authorized HTML print projection | Briefing read, compact and expanded views | Briefing items. Compare each displayed priority to its authorized report |
| 6F | Version, paper, rights, section whitelist → redacted print projection | Export action, progress, receipt and accessible document | Expiring receipt and private temporary file. Compare visible licensed data to the PDF |
| 7G | State snapshot and cut → ranked eligible prefixes | Scenario, versions and neighbor views | Scenario versions and neighbor references. Manually score a dated query |
| 7H | Map dictionary and partial traces → observable class labels | Tactics endpoint and review table | Feature partitions and adjudication evidence. Compare independent real labels |
| 7I | Prefix features, class targets and split → calibrated distributions | Predictions and validation summary | Model and prediction versions. Reproduce held-out scores, abstentions and mass |
| 7J | Patch, geometry, available actors and rule registry → feasible transitions | Navigation endpoint, constraint and precision views | Versioned graph, rule set and anchor errors. Check permitted recorded transitions against rules before activation |
| 7K | Dated position prefixes → horizon and joint route forecasts | Prediction task, trajectory layers, validation read | Movement artifact, prediction and masks. Check ADE and FDE on eligible observations |
| 7L | Dated casts, inventory and clocks → action order and position distributions | Prediction task, utility lanes, timing and placement errors | Sequence artifact and prediction versions. Match actual cast roles separately |
| 7M | Eligible state, models, seed and budget → ranked legal alternatives | Simulation submission, job status and result reads | Incremental draw ranges, counts and trace pages. Use real permitted priors, label all draws synthetic |
| 7N | Immutable baseline, alternative edits and windows → paired comparisons | Comparison action, timeline and accessible side-by-side tool | Comparison members. Preserve source timestamps and scenario identifiers on restore |
| 7O | Validated summaries and approved evidence → structured interpretation | Interpretation action, detailed report, brief and HTML print | Request, cost and section references. Audit real evidence with a controlled response until authorized |
| 7P | Same eligible cohorts, masks, machine limits and trials → candidate decisions including optional P5 | Local evaluation and existing validation view only | Candidate manifests, blocked reasons and measurements. Require comparable real holdout |
| 8G | Task and subgroup evidence, limits, rights and restore results → eligibility by domain | Validation reads, test every disabled and partial state | Signed-off release matrix. Reproduce each real pass and every hold with no new permissions |

<a id="operations"></a>
## O · Cost, continuity and shared components

Use the existing shared Python engine, FastAPI, typed validation, Zstandard, native PostgreSQL scheduler and hosted PostgreSQL queue on Supabase Free with Cron, pg_net, one-use protected relay and Vercel Hobby. Keep React/TypeScript/Vite and ECharts. Training stays local. No alternate workers, paid infrastructure or added hosted provider. Reserve CPU, calls, storage and applicable quotas before processing. Use the stricter of the authorized, currently available and measured limits. Reject unsupported heavy work or pause it, preserve eligible cached and basic functions.

Compute a canonical hash over sorted source content and supplement versions, scope membership and projections, team, match/map, field masks, component and algorithm version, relevant filters, clock cut, calibration, region graph/rule version, cohort/model/validation digest, permission version, audience, scenario version, budget, horizon, RNG version and seed as applicable. Add prompt/schema/report and export version only to dependent outputs. Exclude cosmetic UI settings. Cache extraction, features, retrieval partitions, inferred summaries and compact traces separately. Reuse only identical compatible products. Update dependency edges and invalidate descendants on corrections, expiry, permission or model changes. Re-check each audience. Keep personal jobs, histories, settings, notifications and expenses isolated.

Partition by source, series, map, round, event boundary, feature shard or draw range. Reuse `private.job_steps`, existing worker claims, progress feed, dispatch signatures, concurrency and budget ledger. Freeze input and policy digests. Claim under the original lock and token, recheck cancellation and policy before and after each slice. Atomically publish outputs, checkpoint, release/reconcile reservations and append notification on terminal commit. On timeout restore last committed chunk, reject stale lease results, count repeated decoding and never rebill. A cancelled job preserves eligible prior steps. Resume missing work only and report partial counts. Holdback for operations remains 4,320 s. Apply the full inherited thresholds, 45 s checkpoint, under 60 s step, below 1 GB, 850 MiB pressure, 15 s heartbeat, 150 s lease, three attempts, 2 global/1 per code and 90 s dispatch with 75 s HTTP timeout. Bound simulation chunks by measured time, bytes and counters even when far below requested draws. Stop earlier on pressure. Use one consolidated authenticated update channel and original polling intervals.

Measure feature cost on local real samples and eligible protected Preview separately before production. For each N compute floor(max(0,14400−4320−accounted CPU−outstanding holds)/measured mean uncached CPU at N) with unique account reconciliation and stricter non-CPU caps. Report cold and warm runs, independent and incremental work, data transfer, query/response bytes, storage growth, wall and CPU, platform counters, retries, concurrent sessions, polling, model loading, simulation draws/second, graph and feature sizes, export bytes/latency, browser memory and output quality. Never substitute local GRID for hosted timing or add nested sample costs. Verify 100 independently at each complete 1/3/5/10 workload, 500 optimization and 1,000 stretch. Retain all 8C latency and bundle gates. Optimize then retest failing work. Record real usage and dates separately from estimates.

<a id="review-6"></a>
### O1 · Early hosted evidence

**REQ-REVIEW-006** · 4I 4A 4J 4B 4K 4C 4D 4L 4E 4F 4G 7M 8C · E2E-63 · VERIFY-033

At each feature delivery run the local check and, where separately authorized, a real protected hosted check on the same permitted cohort and build. Start at 4I. 4H is document tooling only. Save separate verdicts, artifact and source digests, grant, route, role, browser, viewport, expected and actual values, uncertainty, interaction latency, polling, bytes, peak memory, CPU, timing, failure and recovery evidence before promotion. Check both themes, keyboard, narrow screens, cancellation and denied reads. Inherit I, O, E and every original performance target. Set interaction budgets before measurement and report repeated-run distributions with sample size.

| First delivery | Required local and real hosted evidence on permitted inputs |
|---|---|
| 4I | Compare field masks, scope identity, permission denials, fresh reads and partial status for an actual eligible dataset. Record permitted hosted breadth before planning replay. |
| 4A, 4J | Check reference anchors and uncalibrated fallback at 4A. At 4J verify ordering, ten distinct player lanes where supported, stale samples, discontinuity and resumed state pages. |
| 4B, 4K | Measure pan, zoom, dense observations and gaps on the highest authorized measured density at 4B. At 4K replay combat ordering, objective transitions and partial clocks. |
| 4C, 4D, 4L | At 4C separate cast and landing. At 4D distinguish possession, selection and usage. At 4L compare changing geometry, status attribution, unknown direction and non-contact. |
| 4E | Load a full permitted match with all rounds and ten participants. Seek across windows, test long gaps, peak density, repeated playback, slow delivery, interrupted reads and recovery. A small window cannot pass full replay. |
| 4F, 4G | Check all ten snapshot records, clock offsets and missing data at 4F. At 4G verify reproducible death sequences, alternative explanations and evidence navigation. |
| 7I, 7K, 7L, 7M, 8C, 8G | Measure actual authorized compact inference by task and constrained simulations by budget on both targets. Verify withheld outputs, legal actions, seeded recovery and capacity independently. No Phase 4 result certifies these workloads. |

For each layer distinguish real parity passed, failed, unavailable by rights, absent data, resource-limited and untested. A fixture may test rendering or denial. A summary transfer proves only that summary. Never send restricted observations to obtain a pass. If a path is denied, test its safe fallback and keep the original feature and follow-up visible. If required hosted validation is missing, block that claim and dependent acceptance immediately. Record the gap before continuing independent authorized work. Retest at integration and after relevant changes. Do not infer current operational health or final judge access from development protection.

<a id="review-10"></a>
### O2 · Independent judge access

**REQ-REVIEW-010** · 4I 4E 8F 9C 9D 9E · E2E-67 · VERIFY-037

The [official Devpost rules, Testing and Judging Criteria](https://cloud9.devpost.com/rules) require a functioning website demo, access instructions including credentials for a private entry and free access for the sponsor, administrator and judges through the end of judging. The following stricter operational checks implement the project's access-code design. Keep protected development Preview separate from the authorized judge deployment.

1. **4I and 4E.** Inventory a rights-cleared hosted example with dated evidence, approved data, server-side configuration and independent cloud retrieval. Identify any dependency on a local file, relay, background worker, token or refresh. At the first eligible replay slice verify actual hosted data availability and recovery with the workstation disconnected. Record missing grants or performance immediately. Never publish restricted history to make the demo work.
2. **8F.** Rehearse the intended topology under explicit authorization, including a fresh profile, account-free route to app login, code expiry and renewal, cold cache, closed-session resume, unavailable optional providers, exhausted optional AI budget and non-billable report assembly. A protected rehearsal that needs an operator's bypass can only verify internal behavior. No clearing development protections or exposing relay or deployment credentials.
3. **9C after explicit release authorization, before 9D.** Test the exact proposed submission URL from a separate device or independent browser profile on an external network, with empty cookies, storage and cache, no Vercel, owner or developer login, no injected bypass, and no local server, workstation scheduler, IDE, tunnel, VPN or shared disk. Repeat with the developer machine offline. Check redirects and dependency destinations. Use only the private judge instructions and application access code. No judge API keys, subscriptions, purchases, setup, fee or owner intervention.
4. **Required journey.** Open URL → enter judge code → select a permitted historical match → inspect tactical evidence and replay coverage → open prediction, check its validation and alternatives → assemble, reopen and print an eligible scouting brief. Confirm genuine dated evidence, links, session isolation, usage limits, job progress, refresh and a second clean session. Include a permitted cold run and cached return. Hosted operation must rely on independent authorized persistence, sync history and workers. Demonstrate a verified prediction only if released. If ineligible, verify clear abstention and real historical alternatives. Record the prediction claim as unavailable and remove unsupported demo claims. A fallback is never a successful prediction test.
5. **9D and 9E.** Recheck the submitted link and instructions before the deadline and retain free access continuously through February 3, 2027 at 3 PM Pacific, including January 27 at 3 PM when judging starts. Test credentials and available quotas before expiry and on release changes. Provide the judge code solely through the designated private testing instructions. Preserve security controls and arrange uninterrupted authorized access before submission. Monitor availability, budget and errors within the allowed limits. Record sanitized timestamp, build, environment, route, method, outcome, blocked claims, evidence and rollback owner. No code values, cookies or bypass material in logs or screenshots.

Block submission on a broken or locally dependent core journey, payment wall, hosting login, unavailable required functionality, missing evidence or private credential delivery failure. Repair or revert to an approved eligible release and repeat the clean test. Keep unvalidated extras gated. Respect earlier data expiry, replacing only the demonstration choice with an independently permitted and clearly dated example. Never substitute a requested Latest Actual match. No permission to publish, deploy or distribute credentials follows from these checks.

<a id="work"></a>

## W · Implementation work packages

The order within each table is an executable topological order. The dependency column names direct prerequisites, including added integration gates. Inherit their contracts transitively. The phase objective, fields, deliverables and tests are the union of its rows plus its phase gate. A task card and the detailed phase text immediately below it form a single package. For 0–3 the table is a locator of already verified work. The phase specifications and results are frozen. For 4–9 all work is PLANNED. Original dates printed inside clauses identify historical targets only. New gate details are additive.

### W policy · Required delivery contract for each row

- **Inputs and configuration.** Resolve the named data under S1 with source versions, field units and rights. The detailed phase clauses specify original APIs, prerequisites, manual actions and risks. For added packages use the matching I1 relationships, I2 routes, D screens and the methods identified in the row. No new owner action or external setting unless the applicable source, AI budget, release or publication gate requires it. 4H uses only the local SDK, archived contracts and document inventory. Evaluation and assurance packages consume existing contracts and produce evidence without adding public endpoints.
- **Delivery and reuse.** Implement the named backend computation, strict typed request/response and display contract, incremental schema or private artifact and associated accessible view together. Extend the current data adapters, Planner, stream, immutable scope, budget, jobs and single update feed. Retain all old response fields and fallback states. For review-only work the deliverable is the listed verified record. No unlisted database, configuration or UI changes are implicit.
- **Method and cost.** Apply T to historical rows, U to metrics, P/V to predictions, D to presentation and I/O to persistence and resource use. Where no statistical estimate applies use exact invariant and digest comparisons. Keep input data, training and operational permission checks separate. Give every package the same applicable security, resource, error isolation and evidence obligations.
- **Test and acceptance.** Run the row-specific check, applicable R41 and R42 test matrices, E scenarios and full Definition of Done. For every data feature compare an authorized dated real sample against an independent calculation. Include empty, partial, conflicting and expired evidence. For management use real restored records. For UI test keyboard, themes, text, narrow and desktop layouts, resource parity and denied data locally and on permitted Preview. No real measurement is inferred from a fixture.
- **Failure and recovery.** Treat source gaps, cost overrun, stale policy and compatibility drift as risks on every row. Suppress the affected output, explain it, keep unrelated results and roll back the new reader or artifact on regression. Persist the indicated checkpoint plus scope, version, input hashes, methods, cursor and test results. All new features use A2 and O including cancellation and recovery. Update all six files per package, the relevant runbook, user guidance, schema/API descriptions and trace row. Record no performance change if applicable. Never rewrite old handoffs.

<a id="phase-0"></a>

## W0 · Phase 0 · Feasibility and vertical slice · COMPLETED and frozen

| Package and objective | Priority | Direct dependencies | Inputs and method | Reuse, tasks and outputs | Specific check and evidence |
|---|---|---|---|---|---|
| **0A** Local project foundation | P0 | Existing workstation | SDK, health, private settings | React root and FastAPI, 001 health | Build, startup, rollback and secret-free fixtures. BM-0A-001 |
| **0B** Automatic acquisition | P0 | 0A | GitHub, tree, SHA, ETag | Index, Store, private manifests | Pinned four-team acquisition, resume and bad hash. BM-0B-001 |
| **0C** Shared analytical processing | P0 | 0A, 0B | Events, states, rounds, supplements | History, schema and stream, private packs | Compare six passes, recovery digest and decoder. BM-0C-001 |
| **0D** Early serverless compatibility test | P0 | 0A, 0B, 0C | VCT reference, dispatch and polling | Probe, jobs, preview, 002–003 | Protected VCT submission, closure, recovery and windows. BM-0D-002 |
| **0E** Capacity validation | P0 | 0C, 0D | Paired scopes and dashboard counters | Capacity harness and ledger projections, read-only | Check seven complete workloads and separate partial. BM-0E-016 |

<a id="r41-1326"></a>

### Detailed implementation · Phase 0 · R41 / 1326–1792

## 12. Phase 0 — Feasibility and Vertical Slice

**Priority:** P0<br>
**Original schedule target:** December 12–17

**Phase objective:** Establish technical feasibility through real data, a working local application, representative hosted execution and measurable resource consumption.

The existing Phase 0A–0E structure is preserved.

## Phase 0A — Local project foundation

### Objectives

Establish a reproducible development environment and the architectural foundation shared by all subsequent phases.

### Implementation tasks

- Initialize the React, TypeScript and Vite frontend.
- Initialize FastAPI and the shared Python processing package.
- Configure isolated Python and Node dependencies.
- Prepare native PostgreSQL and versioned migrations.
- Establish frontend and backend configuration validation.
- Implement owner-managed environment-variable loading.
- Create `.env.example`.
- Configure Git and deployment exclusions.
- Create the external data-directory layout.
- Implement structured logging with credential redaction.
- Introduce source-handling configuration in application code.
- Establish CPU, duration, memory and bandwidth instrumentation.
- Prepare local startup, shutdown, migration and verification commands.
- Record actual JetBrains usage from the beginning of development.

### Dependencies

Existing Windows development environment and available development tools.

### Required APIs and configuration

- Python 3.12.
- Node.js and npm.
- Native PostgreSQL.
- No authenticated third-party provider required for initial startup.

### Deliverables

- Working frontend and backend skeleton.
- Initial database migration.
- Environment template.
- Local setup instructions.
- Automated preflight checks.
- Logging and benchmark utilities.
- Initial JetBrains development record.

### Testing requirements

- Clean dependency installation.
- Database migration and rollback.
- Frontend-to-backend health request.
- Startup without optional provider keys.
- Seeded secret-redaction tests.
- Git and deployment artifact inspection.

### Acceptance criteria

- Local frontend and backend start successfully.
- PostgreSQL connectivity is verified.
- Missing optional provider credentials do not prevent unrelated functionality.
- No provider credentials reach frontend responses or build output.
- Resource measurements are recorded.
- No paid infrastructure is required.

### Manual actions required from you

- Supply private local environment values when authenticated provider testing becomes necessary.
- Continue actual JetBrains development activity where applicable.

### Risks and potential blockers

- Windows dependency incompatibility.
- Database permissions.
- Environment-variable leakage through debugging tools.

Resolve these through isolated dependencies, startup diagnostics and automated leak tests.

---

## Phase 0B — Automatic acquisition

### Objectives

Prove that historical matches can be discovered and retrieved automatically with minimal acquisition.

### Implementation tasks

- Implement GitHub repository revision discovery.
- Retrieve the complete lightweight file manifest.
- Handle truncated repository tree responses.
- Parse essential match, team, tournament and game metadata.
- Resolve additional player and roster metadata lazily.
- Index event and ability supplement availability.
- Establish stable team and series identities.
- Implement bounded candidate searching.
- Persist search continuation cursors.
- Implement selective compressed downloads.
- Implement Range-based resumption.
- Implement cache capacity enforcement.
- Validate downloaded files.
- Detect revision changes and invalidate affected dependencies.

### Dependencies

0A.

### Required APIs and configuration

- GitHub REST API.
- Official GRID Starter repository.
- Optional owner-managed GitHub token.
- External local cache directory.

### Deliverables

- Automatic Data Indexer.
- Historical match directory.
- Source download manager.
- Cache manager.
- Integrity report.
- Initial coverage report.

### Testing requirements

Use real historical records for:

- Cloud9.
- Sentinels.
- Cloud9 GC.
- SEN Otters.

Test:

- Empty-cache initialization.
- Selective downloads.
- Existing-cache reuse.
- Interrupted downloads.
- Invalid partial files.
- Changed ETags.
- Hash mismatch.
- Missing supplements.
- Capacity-triggered eviction.
- Historical alias resolution.

### Acceptance criteria

- All available historical series and supplement filenames are indexed.
- Initialization downloads no complete historical event collection.
- Only selected required files are acquired.
- Repeated requests reuse verified files.
- Interrupted transfers resume correctly.
- Corrupt files cannot enter the verified cache.
- No manual historical data preparation is required.

### Manual actions required from you

None unless anonymous GitHub limits require an optional owner-provided token.

### Risks and potential blockers

- GitHub rate limits.
- Manifest layout changes.
- Historical aliases.
- File replacement during resumption.

Use version pinning, conditional requests and explicit invalidation.

---

## Phase 0C — Shared analytical processing

### Objectives

Prove real-data extraction and shared streaming analysis while establishing the first usable application workflow.

### Implementation tasks

- Implement streaming Zstandard decompression.
- Normalize event sessions and sequence ordering.
- Reconstruct complete and partial player states.
- Extract match results.
- Extract maps and rounds.
- Extract player statistics.
- Extract economic observations.
- Extract ability usage.
- Extract position samples.
- Extract kill and death events.
- Capture available pre-event and post-event states.
- Implement component dependency planning.
- Implement logical checkpoints.
- Compare shared streaming results with independent processing passes.
- Connect a minimal frontend selection to a real statistical result and supporting event.

### Dependencies

0A–0B.

### Required APIs and configuration

- Automatically acquired real GRID files.
- Local PostgreSQL.
- Available patch and map metadata.

### Deliverables

- Shared streaming engine.
- Representative analytical extractors.
- Initial state reconstruction engine.
- Checkpoint system.
- Local end-to-end vertical slice.
- Correctness comparison report.

### Testing requirements

- Single-map and multi-map matches.
- Duplicate records.
- Missing state fields.
- Session resets.
- Ability supplement matching.
- Ten-player kill observations.
- Interrupted extraction.
- Shared versus independent processing.
- Repeated processing of the same source version.

### Acceptance criteria

A user can:

1. Select a historical team.
2. Select a real match.
3. View verified match and round statistics.
4. Select an event.
5. Inspect available player-state evidence.

Compatible modules use one extraction pass per processing batch.

Independent and shared processing produce identical eligible event counts and statistically consistent results.

No fully decompressed historical file remains on disk.

### Manual actions required from you

None.

### Risks and potential blockers

- Partial state semantics.
- Unusual event-ordering behavior.
- Schema variations.
- High decompression CPU consumption.

Document unsupported observations without inventing state.

---

## Phase 0D — Early serverless compatibility test

### Objectives

Verify the proposed architecture in an actual non-production Vercel and Supabase environment.

### Implementation tasks

- Prepare a minimal secure Vercel preview.
- Configure an isolated Supabase Free database.
- Apply baseline private-schema migrations.
- Configure server-side database connectivity.
- Implement initial access-code authentication.
- Implement PostgreSQL job insertion.
- Implement immediate database dispatch.
- Configure independent one-minute Cron recovery.
- Implement authenticated FastAPI dispatch.
- Implement transactional step claiming.
- Persist compact checkpoints and results.
- Implement authenticated polling.
- Retrieve a bounded replay window.
- Test concurrent requests.
- Measure deployment package size.
- Exercise real cloud-compatible historical and ordinary API responses.

### Dependencies

0A–0C.

### Required APIs and configuration

- Vercel Hobby non-production project.
- Supabase Free isolated project.
- PostgreSQL connection.
- Supabase Cron.
- `pg_net`.
- Supabase Vault for internal dispatch signing.
- Available authorized real-data sources.

### Deliverables

- Working non-production deployment.
- Minimal durable background job.
- Initial hosted replay-window retrieval.
- Deployment size report.
- Hosted execution measurements.
- Local-versus-hosted comparison.

### Testing requirements

- Submit a job and immediately close the browser.
- Interrupt dispatch.
- Allow Cron to recover pending work.
- Simulate an expired lease.
- Submit concurrent duplicate requests.
- Restart processing from a checkpoint.
- Confirm restricted source material is excluded from deployment artifacts.
- Test the full replay interface with suitable structured observations.
- Compare actual cloud measurements with local measurements.

### Acceptance criteria

- A real hosted function processes a durable job.
- Browser closure does not interrupt authorized background processing.
- Cron recovers eligible work.
- Duplicate requests do not duplicate committed results.
- The hosted function requires no persistent temporary filesystem.
- The preview demonstrates time-window replay.
- Actual execution and package measurements are recorded separately from simulations.

### Manual actions required from you

- Make the intended Vercel Hobby and Supabase Free development resources available.
- Supply required server environment configuration through Vercel.
- Configure the internal dispatch secret in Supabase Vault using the documented setup process.

No production deployment is required.

### Risks and potential blockers

- Free-tier project availability.
- Protected preview access preventing database dispatch.
- Connection-pool limits.
- Deployment size.
- Hosted data-source availability.

The preview must provide a reachable authenticated internal dispatch path. A local simulation cannot close the hosted performance acceptance gate.

---

## Phase 0E — Capacity validation

### Objectives

Determine whether the architecture can satisfy monthly resource requirements before expanding the application.

### Implementation tasks

Create a repeatable benchmark harness covering both selected-team samples.

Benchmark:

- Cold analysis.
- Warm analysis.
- Incremental expansion from 1 to 3 matches.
- Incremental expansion from 3 to 5 matches.
- Incremental expansion from 5 to 10 matches.
- Filter-only recalculation.
- Shared results across multiple access codes.
- Concurrent duplicate requests.
- Interrupted processing and recovery.
- Repeated decompression.
- Replay navigation.
- Polling.
- OpenAI generation when configured.
- Deployment package size.
- Monthly resource projections.

### Dependencies

0C–0D.

### Required APIs and configuration

- Real historical workload candidates.
- Vercel usage measurements.
- Supabase storage and egress measurements.
- Optional configured OpenAI integration for provider measurements.

### Benchmark matrix

| Team comparison | N per team | Expected distinct series | Preliminary compressed size |
|---|---:|---:|---:|
| Cloud9 vs. Sentinels | 1 | 2 | 3.66 MiB |
| Cloud9 vs. Sentinels | 3 | 5 | 7.59 MiB |
| Cloud9 vs. Sentinels | 5 | 9 | 12.58 MiB |
| Cloud9 vs. Sentinels | 10 | 18 | 22.26 MiB |
| Cloud9 GC vs. SEN Otters | 1 | 2 | 2.93 MiB |
| Cloud9 GC vs. SEN Otters | 3 | 5 | 6.48 MiB |
| Cloud9 GC vs. SEN Otters | 5 | 9 | 9.91 MiB |
| Cloud9 GC vs. SEN Otters | Requested 10 | 18 | 19.61 MiB |

The last historical workload contains nine eligible Cloud9 GC series. It remains a partial-coverage benchmark.

A complete ten-match-per-team test must use a complete eligible sample.

### Deliverables

- Automated benchmark suite.
- Real-data correctness report.
- CPU and duration report.
- Peak memory measurements.
- Network and database consumption.
- Cache reuse measurements.
- Monthly capacity projections for 100, 500 and 1,000 analyses.
- Identified optimization backlog.

### Testing requirements

- Repeat measurements under consistent source versions.
- Separate cold and warm execution.
- Record median and p95 where sample counts justify them.
- Compare shared and independent processing.
- Compare local and hosted execution.
- Record provider failures and quota limitations.
- Verify each N-size capacity independently.

### Acceptance criteria

- Every complete required workload has its own measured capacity projection.
- The initial implementation demonstrates the mandatory baseline or undergoes optimization and retesting.
- Processing steps meet the duration and memory targets.
- Resource bottlenecks are quantified.
- The benchmark records which analytical components are included.
- Phase 8 repeats the measurements with all completed features.

### Manual actions required from you

Provide ordinary provider credentials when necessary for live integration measurements.

### Risks and potential blockers

- Shared monthly quota consumption.
- Insufficient representative hosted samples.
- Unavailable provider keys.
- Excessive repeated decompression.
- Large analytical dependencies.

No measured failure is concealed through mixed workload averages or fabricated performance figures.

### Phase 0 completion gate

Phase 0 is complete when the following are demonstrated:

- Automatic historical retrieval.
- Verified real event processing.
- Incremental cache reuse.
- Working end-to-end local application.
- Actual representative hosted execution.
- Durable job recovery.
- Initial replay retrieval.
- Documented resource results and necessary optimizations.

---


<a id="r42-1502"></a>

### Complementary tasks and UI acceptance · Phase 0 · R42 / 1502–1593

### Phase 0 — Feasibility and Vertical Slice

**Priority:** P0

### 0A — Local project foundation

**Objectives**

Establish a reproducible development environment and persistent project memory before substantial application development.

**Implementation tasks**

- Create all six project-management files.
- Consolidate the complete approved roadmap into `MASTER_PLAN.md`.
- Establish persistent Codex instructions.
- Register all 58 sub-phases.
- Establish requirement identifiers.
- Initialize architectural decision records.
- Register outstanding verification items.
- Initialize the benchmark history.
- Implement management-document consistency validation.
- Initialize React, FastAPI and shared Python packages.
- Configure native PostgreSQL and migrations.
- Configure isolated dependencies.
- Create `.env.example`.
- Configure Git and deployment exclusions.
- Establish sanitized logging and resource instrumentation.
- Establish local startup and shutdown procedures.
- Begin genuine JetBrains usage records.

**Dependencies:** Existing development workspace.

**Required APIs and configuration:** Python 3.12, Node.js, npm, `uv`, native PostgreSQL. No paid provider required.

**Deliverables:** Six management files, validator, application skeleton, initial migration, environment template and development instructions.

**Testing requirements**

- Validate all 58 sub-phase identifiers.
- Validate document references and progress totals.
- Simulate an interrupted documentation update.
- Verify clean application startup.
- Inspect Git exclusions.
- Verify optional credentials can be absent.
- Test secret redaction and database migrations.

**Acceptance criteria**

- All six files exist and contain their required sections.
- The canonical master plan retains all active requirements.
- The progress tracker accurately records the initial state.
- A new Codex session can identify the next action from the repository.
- Local frontend and backend operate.
- Resource instrumentation records actual measurements.
- No private credentials or restricted datasets enter the repository.

**Manual actions required:** Supply private local configuration when authenticated testing becomes necessary.

**Risks:** Inconsistent historical specifications, dependency incompatibility and documentation drift.

### 0B–0E

| ID and objective | Dependencies and external configuration | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **0B — Automatic acquisition** | 0A, GitHub, GRID Starter | Build manifest discovery, lightweight indexing, stable identities, bounded search, selective downloads, resumption, integrity and eviction | Test Cloud9, Sentinels, Cloud9 GC and SEN Otters. Verify automatic retrieval, cache reuse and corruption recovery without full acquisition | Optional GitHub token. Risks include rate limits and changing manifests |
| **0C — Shared analytical processing** | 0A–0B, local PostgreSQL | Build streaming decompression, event normalization, state reconstruction, shared extractors, checkpoints and initial match-to-event UI | Compare independent and shared passes. Verify real results, economy, utility, positions and pre/post-kill states | None. Risks include partial states and sequence resets |
| **0D — Early serverless compatibility test** | 0A–0C, Vercel preview, Supabase Free, Cron, Vault and `pg_net` | Implement minimal secure hosted job submission, immediate dispatch, recovery, claims, compact results, polling and replay-window retrieval | Close browser, interrupt work, recover expired leases, test concurrent requests and measure actual hosted execution | Provide development resources and private configuration. Risks include preview protection and package limits |
| **0E — Capacity validation** | 0C–0D, real workloads and hosted usage measurements | Build repeatable paired benchmarks, cache comparisons, incremental processing, recovery, polling, replay, optional AI measurements and capacity projections | Independently evaluate 1/3/5/10 workloads. Record measured and projected results separately and optimize failing workloads | Provider keys when required. Risks include quota consumption and incomplete historical coverage |

### Phase 0 real-data benchmark matrix

| Team comparison | Requested N | Distinct historical series | Preliminary compressed transfer |
|---|---:|---:|---:|
| Cloud9 vs. Sentinels | 1 | 2 | 3.66 MiB |
| Cloud9 vs. Sentinels | 3 | 5 | 7.59 MiB |
| Cloud9 vs. Sentinels | 5 | 9 | 12.58 MiB |
| Cloud9 vs. Sentinels | 10 | 18 | 22.26 MiB |
| Cloud9 GC vs. SEN Otters | 1 | 2 | 2.93 MiB |
| Cloud9 GC vs. SEN Otters | 3 | 5 | 6.48 MiB |
| Cloud9 GC vs. SEN Otters | 5 | 9 | 9.91 MiB |
| Cloud9 GC vs. SEN Otters | 10 | 18 | 19.61 MiB |

These estimates originate from the previously inspected repository snapshot.

The Cloud9 GC ten-match request contains nine available historical series and must remain visibly recorded as 9/10.

The Phase 0 benchmark record must include cold, warm, incremental, concurrent, interrupted, replay and deployment scenarios.

**Phase completion gate:** A working real-data vertical slice, verified acquisition, initial hosted processing, capacity evidence and five reconciled development handoffs.

---


<a id="r40-829"></a>

### Phase 0 implementation and capacity obligations · R40 / 829–927

## 14. Phase 0 — Implementation and Early Testing

Phase 0 includes a working vertical slice that establishes whether the proposed architecture is feasible.

### 14.1 Phase 0A — Local project foundation

- Initialize the frontend and Python project structure.
- Configure isolated dependencies.
- Prepare native PostgreSQL setup.
- Create configuration templates.
- Establish Git exclusions for source data and credentials.
- Implement source permission configuration.
- Establish structured, sanitized logging.
- Implement benchmark instrumentation.

**Completion condition:** The development environment starts locally and records resource measurements without requiring paid infrastructure.

### 14.2 Phase 0B — Automatic acquisition

- Implement repository revision discovery.
- Retrieve required metadata automatically.
- Implement stable identity resolution.
- Implement selective compressed-file downloads.
- Verify resumable downloads and integrity.
- Implement configurable cache eviction.
- Implement bounded search and persisted continuation.
- Implement initial source coverage checks.

**Completion condition:** Real historical matches can be discovered and retrieved automatically without full dataset acquisition.

### 14.3 Phase 0C — Shared analytical processing

Implement representative working extractors for:

- Match and round results.
- Player statistics.
- Economic states.
- Utility events.
- Position samples.
- Kill observations.
- Pre-event and post-event player states.

Compare shared streaming extraction against independent analytical passes.

**Completion condition:** Compatible modules reuse one processing pass and produce statistically consistent results.

### 14.4 Phase 0D — Early serverless compatibility test

Prepare a representative non-production workload covering:

- FastAPI function execution.
- PostgreSQL job insertion.
- Immediate dispatch.
- Supabase Cron recovery.
- Transactional claiming.
- Checkpoint persistence.
- Compact result upserts.
- Authenticated polling.
- Time-window replay retrieval.
- Concurrent requests.
- API package size.

Use actual authorized cloud-compatible data. Evaluate restricted Starter processing separately in the local environment.

Validate the official [VCT Reference dataset](https://vct-reference.com/dataset) and ordinary authorized API responses as potential sources for representative cloud workloads.

A local simulation cannot establish actual Vercel performance. Hosted measurements must be reported separately.

**Completion condition:** Record actual preview performance where a suitable free-tier testing environment is available, identify cloud limitations, and establish the supported deployment architecture before expanding the analytical implementation.

### 14.5 Phase 0E — Capacity validation

Run paired benchmarks across 1, 3, 5 and 10 selected matches per team.

| Scenario | Required measurement |
|---|---|
| Cold analysis | CPU, duration, memory and bandwidth |
| Warm analysis | Cache effectiveness and response latency |
| 1 → 3 matches | Incremental processing |
| 3 → 5 matches | Reused versus additional work |
| 5 → 10 matches | Scaling behavior |
| Filter-only changes | Reaggregation cost |
| Multiple access codes | Shared cache effectiveness |
| Concurrent requests | Duplicate processing prevention |
| Interrupted processing | Recovery and repeated decompression cost |
| Replay navigation | Payload size and request latency |
| Polling | Invocation and CPU overhead |
| OpenAI generation | Token usage and provider latency |
| Deployment build | Uncompressed function package size |
| Monthly capacity | 100, 500 and 1,000-analysis projections |

Report CPU consumption independently from wall-clock duration.

Record repeated measurements with median and p95 values where sufficient samples exist.

**Completion condition:** Demonstrate the mandatory capacity baseline or identify and implement the optimizations required to reach it.

---


<a id="phase-1"></a>

## W1 · Phase 1 · Data infrastructure · COMPLETED and frozen

| Package and objective | Priority | Direct dependencies | Inputs and method | Reuse, tasks and outputs | Specific check and evidence |
|---|---|---|---|---|---|
| **1A** Production-ready automatic indexing | P0 | 0B, 0C | Git revision, teams, aliases | Index, history, D: manifests | Atomic replacement and dated directory. BM-1A-001 |
| **1B** Current and supplementary source integrations | P0 | 0A, 0D, 1A | Provider identity, health, dates | Providers and feeds, 004 | Check independent adapters and contract/live distinctions. BM-1B-001 |
| **1C** Identity resolution, fusion and provenance | P0 | 1A, 1B | UTC, roster, maps, aliases | Fusion and evidence, 005 | Reject ambiguous teams and conflicting fields. BM-1C-001 |
| **1D** Processing dependencies and cache hardening | P0 | 0C, 1C | Versions, content hashes, audience | Planner and cache, 006 | Verify 3→5 expansion and invalidation. BM-1D-001 |
| **1E** Automatic local-to-cloud synchronization | P0 | 0D, 1C, 1D | VCT summaries and nonce | Sync receiver and outbox, 007 | Compare 12 summaries and lost acknowledgement. BM-1E-001 |
| **1F** Coverage engine and sample resolution | P0 | 1A, 1B, 1C, 1D, 1E | Presets, limits, eligibility | Coverage and scopes, 008 | Keep 9/10 shortfall and immutable child scopes. BM-1F-001 |

<a id="r41-1793"></a>

### Detailed implementation · Phase 1 · R41 / 1793–1887

## 13. Phase 1 — Data Infrastructure

**Priority:** P0, with P1/P2 integration foundations<br>
**Original schedule target:** December 17–19

## Phase 1A — Production-ready automatic indexing

- **Objective:** Complete automatic historical discovery.
- **Dependencies:** 0B–0C.
- **APIs and configuration:** GitHub REST, GRID Starter metadata, local cache.
- **Tasks:** Harden revision discovery, metadata parsing, incremental manifest updates, event and supplement association, historical roster resolution and searchable indexes.
- **Deliverables:** Complete automatic indexer, incremental refresh service and searchable match directory.
- **Testing:** Added, replaced and removed files, renamed teams, duplicate identifiers, missing maps and interrupted index updates.
- **Acceptance:** Every discoverable series receives a stable identity and file-availability record without initial event-stream analysis.
- **UI deliverable** — Define historical labels for the searchable directory using team identity, roster and match date.
- **UI test and acceptance** — Check a renamed team against its record at match time. The original identity and date remain available.
- **Your action:** None.
- **Risks:** Repository structural changes and inconsistent historical identities. Retain source-specific parsing and migration tests.

## Phase 1B — Current and supplementary source integrations

- **Objective:** Integrate all retained ordinary data sources.
- **Dependencies:** 0A, 0D, 1A.
- **APIs and configuration:** GRID Open Access, Valorant-API, VCT Reference, Chiro, Cito and available permitted supplementary interfaces.
- **Tasks:** Implement independent adapters, pagination, current match discovery, roster retrieval, match statistics, patch-specific game assets, documented export processing, fallback ordering, rate limits and health monitoring.
- **Deliverables:** Source adapter registry, tested provider clients, capability matrix and refresh scheduler.
- **Testing:** Successful requests, missing credentials, invalid credentials, HTTP 429, provider timeout, changed schemas and partial coverage.
- **Acceptance:** Supported integrations operate through backend services. Missing credentials disable only dependent operations. Current and historical records remain distinguishable.
- **UI deliverable** — Map provider health and source availability to separate English labels for the Data Center.
- **UI test and acceptance** — Simulate an unconfigured provider and a partial source. Each has a distinct status without exposing configuration values.
- **Your action:** Obtain and configure ordinary GRID and supplementary API credentials when required.
- **Risks:** Provider availability, ordinary-access coverage and undocumented interfaces. Preserve adapters and expose verified capability status.

## Phase 1C — Identity resolution, fusion and provenance

- **Objective:** Create a consistent multi-source match database.
- **Dependencies:** 1A–1B.
- **APIs and configuration:** Normalized adapter outputs.
- **Tasks:** Implement source-ID mapping, alias history, event matching, roster participation, map-order validation, timestamp normalization, conflict resolution, deduplication and evidence records.
- **Deliverables:** Canonical identity service, source-conflict registry and evidence API.
- **Testing:** Renamed teams, duplicate series, roster changes, divergent scores, repeated upstream records and ambiguous aliases.
- **Acceptance:** Verified matches merge correctly. Ambiguous identities remain separate. Conflicting fields retain provenance and cannot silently affect metrics.
- **UI deliverable** — Specify source, date and conflict fields for evidence panels.
- **UI test and acceptance** — Compare conflicting records. Each value retains its attribution and ambiguous identities stay separate.
- **Your action:** None.
- **Risks:** False identity matches. Require sufficient source evidence before merging.

## Phase 1D — Processing dependencies and cache hardening

- **Objective:** Prevent repeated acquisition, decompression and calculation.
- **Dependencies:** 0C, 1C.
- **APIs and configuration:** Local filesystem cache, PostgreSQL analytical cache.
- **Tasks:** Implement dependency graphs, reusable match/map components, versioned keys, processing-batch coalescing, cache invalidation, LRU eviction and occupancy measurements.
- **Deliverables:** Shared dependency planner and production cache manager.
- **Testing:** Three-to-five expansion, algorithm upgrades, changed supplements, concurrent readers and partial eviction.
- **Acceptance:** Previously completed eligible components are reused. A radar-model update does not require unrelated event processing.
- **UI deliverable** — Define the cache state and reuse counts needed by the Analysis Manager.
- **UI test and acceptance** — Expand a sample from three to five. Reused and newly processed work remain distinguishable.
- **Your action:** None.
- **Risks:** Stale results and invalid cross-session sharing. Enforce source, algorithm and audience compatibility.

## Phase 1E — Automatic local-to-cloud synchronization

- **Objective:** Transfer eligible locally calculated results automatically.
- **Dependencies:** 0D, 1C–1D.
- **APIs and configuration:** Supabase PostgreSQL, internal synchronization endpoint, server-side signing configuration.
- **Tasks:** Implement outbox records, predefined output schemas, content hashes, automatic incremental upload, transactional upsert, retries, expiration and synchronization monitoring.
- **Deliverables:** Automatic synchronization service and synchronization status API.
- **Testing:** Offline local execution, reconnect, duplicate payloads, interrupted transfers, unknown fields, oversized payloads and invalidated results.
- **Acceptance:** Changed eligible results synchronize once. Existing synchronized results remain usable while the local executor is offline.
- **UI deliverable** — Define synchronization labels separately from processing status.
- **UI test and acceptance** — Interrupt synchronization after local completion. The two independent states remain visible in the status data.
- **Your action:** Configure the internal synchronization environment value once.
- **Risks:** Excessive database growth and overly granular transfers. Enforce schema and reconstruction checks automatically.

## Phase 1F — Coverage engine and sample resolution

- **Objective:** Implement reliable match selection for every analytical module.
- **Dependencies:** 1A–1E.
- **APIs and configuration:** Coverage registry, match search and scope APIs.
- **Tasks:** Implement Latest Actual, Latest Complete, independent module scopes, Shared Feature Presets, exact selection, custom N, bounded automatic search and continuation.
- **Deliverables:** Coverage evaluator, immutable analysis scopes and exclusion records.
- **Testing:** Missing economy, partial positions, unavailable utility events, incomplete VOD indexing, nine-of-ten samples and conflicting source records.
- **Acceptance:** Every module identifies its actual sample and limitations. Historical matches cannot appear as verified current matches.
- **UI deliverable** — Specify the per-team coverage summary for filters, including selected dates, requested and eligible counts, exclusions and search limits.
- **UI test and acceptance** — Check Latest Actual against Latest Complete. A nine-of-ten sample reads 9/10 with the reason and retains its actual dates.
- **Your action:** None.
- **Risks:** Excessive candidate processing. Enforce persisted cursors and bounded acquisition.

### Phase 1 completion gate

A user can select any supported team and automatically obtain the newest available records, historical coverage, eligible match samples and existing analytical results without manually preparing historical data.

---


<a id="r42-1594"></a>

### Complementary tasks and UI acceptance · Phase 1 · R42 / 1594–1619

### Phase 1 — Data Infrastructure

**Priority:** P0, with P1/P2 provider foundations

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **1A — Complete automatic indexing** | 0B–0C, GitHub | Harden metadata indexes, source revisions, aliases, roster history and supplement associations | Test changed, removed and added records. Every discoverable series receives stable indexing | None. Handle repository schema changes |
| **1B — Current and supplementary integrations** | 0D, 1A, all planned providers | Implement GRID Open Access, Valorant-API, Chiro, VCT Reference, Cito and available supplementary adapters, refresh policies and provider health | Test live requests when configured, missing keys, rate limits, timeouts and schema changes | Supply ordinary keys. Record unavailable provider capabilities |
| **1C — Identity, fusion and provenance** | 1A–1B | Implement canonical IDs, aliases, match associations, conflict resolution, deduplication and evidence records | Verify ambiguous identities remain separate and conflicts cannot silently alter metrics | None. Avoid false identity matches |
| **1D — Dependency and cache management** | 0C, 1C | Implement reusable components, cache dependencies, processing coalescing, invalidation and capacity controls | Three-to-five expansion reuses prior work. Algorithm changes invalidate only dependent outputs | None. Prevent stale cache reuse |
| **1E — Automatic synchronization** | 0D, 1C–1D, Supabase | Implement authenticated outbox, compact payload schemas, hashing, transactional upserts, retries and expiration | Verify offline recovery, duplicate suppression, interrupted transfers and rejected invalid payloads | Configure internal synchronization value once. Control database growth |
| **1F — Coverage and sample resolution** | 1A–1E | Implement Latest Actual, Latest Complete, feature presets, independent samples, frozen scopes and bounded expansion | Verify missing features, unavailable supplements, historical dates and incomplete ten-match coverage | None. Prevent excessive candidate processing |

| Sub-phase | UI task and deliverable | Test and acceptance condition |
|---|---|---|
| 1A | Define historical labels for the searchable directory using team identity, roster and match date. | Check a renamed team against its record at match time. The original identity and date remain available. |
| 1B | Map provider health and source availability to separate English labels for the Data Center. | Simulate an unconfigured provider and a partial source. Each has a distinct status without exposing configuration values. |
| 1C | Specify source, date and conflict fields for evidence panels. | Compare conflicting records. Each value retains its attribution and ambiguous identities stay separate. |
| 1D | Define the cache state and reuse counts needed by the Analysis Manager. | Expand a sample from three to five. Reused and newly processed work remain distinguishable. |
| 1E | Define synchronization labels separately from processing status. | Interrupt synchronization after local completion. The two independent states remain visible in the status data. |
| 1F | Specify the per-team coverage summary for filters, including selected dates, requested and eligible counts, exclusions and search limits. | Check Latest Actual against Latest Complete. A nine-of-ten sample reads 9/10 with the reason and retains its actual dates. |

**Phase completion gate:** Automatic historical and current discovery, dependency-aware caching, source attribution, independent analytical coverage and synchronization operate without manual historical preparation.

---


<a id="phase-2"></a>

## W2 · Phase 2 · Security and durable jobs · COMPLETED and frozen

| Package and objective | Priority | Direct dependencies | Inputs and method | Reuse, tasks and outputs | Specific check and evidence |
|---|---|---|---|---|---|
| **2A** Access-code and administrator authentication | P0 | 0A, 0D | Access and admin sessions | Access and auth, 009 | Code revocation, expiry and appearance. BM-2A-001 |
| **2B** Credential isolation and database security | P0 | 0A, 2A | Role, capability and policy | Integrations and credentials, 010 | Optional provider isolation and RLS. BM-2B-001 |
| **2C** Durable job queue and dependency execution | P0 | 0D, 1D, 1F, 2A | Frozen scope and dependencies | Advanced and jobs, 011 | Fenced recovery and committed steps after failure. BM-2C-001 |
| **2D** Supabase Cron and authenticated dispatch | P0 | 0D, 2B, 2C | Ticket, lease and queue state | Cron relay and dispatch, 012–013 | Recover lost signal and reject reused ticket. BM-2D-001 |
| **2E** Resource Budget Manager | P0 | 0E, 2C, 2D | Account observation, CPU, holds | Resources and ledger, 014 | Reservation race, pause and rollover. BM-2E-001 |
| **2F** Authenticated polling and notifications | P0 | 2A, 2C, 2D, 2E | Job revision and owner cursor | Activity and updates, 015 | One popup, history, closure and reconnect. BM-2F-001 |

<a id="r41-1888"></a>

### Detailed implementation · Phase 2 · R41 / 1888–1989

## 14. Phase 2 — Security and Durable Background Jobs

**Priority:** P0<br>
**Original schedule target:** December 19–22

## Phase 2A — Access-code and administrator authentication

- **Objective:** Secure all application access.
- **Dependencies:** 0A, 0D.
- **APIs and configuration:** PostgreSQL, session configuration, administrator authentication hash.
- **Tasks:** Generate cryptographically random codes with at least 128 bits of entropy, store keyed hashes, implement expiration, revocation, secure cookies, separate administrator sessions, CSRF protection and login rate limiting.
- **Deliverables:** Access-code login, administrator login, session service and access-code management.
- **Testing:** Invalid codes, expired codes, revoked active sessions, session fixation, cross-code access and repeated failed login attempts.
- **Acceptance:** Visitors and judges require only their access code. Revocation takes effect immediately. Administrators authenticate separately.
- **UI deliverable** — Build the shared tokens, appearance resolver, selector and reusable form controls with access-code login and separate administrator login.
- **UI test and acceptance** — Test first paint, saved and System choices, keyboard submission, errors and expiry on both forms. Visitors and judges still need only an access code.
- **Your action:** Configure initial administrator authentication through private server configuration.
- **Risks:** Leaked access codes and unauthorized cross-session access. Apply short administrative sessions and server-side validation.

Initial session policies:

| Session | Idle expiration | Absolute expiration |
|---|---:|---:|
| Visitor or judge | 30 minutes | 8 hours |
| Administrator | 15 minutes | 1 hour |

## Phase 2B — Credential isolation and database security

- **Objective:** Enforce owner-only third-party credential management.
- **Dependencies:** 0A, 2A.
- **APIs and configuration:** Vercel server environment, private local environment, PostgreSQL Row Level Security.
- **Tasks:** Introduce centralized backend provider loading, secret-safe configuration validation, redaction, private schemas, restricted database roles, transaction-scoped identity and protected API responses.
- **Deliverables:** Credential isolation layer, database policies, provider health endpoints and security tests.
- **Testing:** Frontend bundle scans, network inspection, source maps, database contents, logs, query strings, exception messages and environment-variable absence.
- **Acceptance:** No third-party credential is accessible through frontend code, browser requests, database records, application logs or repository files. No API credential input interface exists.
- **UI deliverable** — Use shared feedback components to show safe availability messages for each integration.
- **UI test and acceptance** — Inspect both themes, errors and browser storage. No provider secret or credential editor appears. The preference contains only the selected mode.
- **Your action:** Configure provider credentials exclusively in the approved environment locations.
- **Risks:** Secret leakage through provider errors or debugging output. Redact sensitive headers, request URLs and exception contexts.

## Phase 2C — Durable job queue and dependency execution

- **Objective:** Implement resilient advanced analysis independent of browser lifetime.
- **Dependencies:** 0D, 1D, 1F, 2A.
- **APIs and configuration:** PostgreSQL job tables, local scheduler and FastAPI.
- **Tasks:** Freeze job scopes, resolve dependencies, split work into series/map/round/event batches, implement transactional claiming, heartbeat, leases, fencing, retries, cancellation, idempotency and partial completion.
- **Deliverables:** Durable queue service and shared worker execution engine.
- **Testing:** Simultaneous jobs, duplicate submission, worker termination, expired leases, cancellation during execution and partial source failure.
- **Acceptance:** Completed work survives interruption. Stale workers cannot overwrite newer results. One missing module cannot discard unrelated completed results.
- **UI deliverable** — Define progress labels and permitted actions for waiting, active, retrying, budget-paused, partially completed and terminal job states.
- **UI test and acceptance** — Interrupt and resume a job. The display data preserves its scope and completed work without inventing a completion percentage.
- **Your action:** None.
- **Risks:** Duplicate execution and excessive checkpoint size. Use unique constraints and bounded checkpoints.

## Phase 2D — Supabase Cron and authenticated dispatch

- **Objective:** Productionize the initial hosted dispatch mechanism.
- **Dependencies:** 0D, 2B–2C.
- **APIs and configuration:** Supabase Cron, `pg_net`, Vault and Vercel FastAPI.
- **Tasks:** Implement immediate dispatch, eligible-job checks, retry scheduling, expired lease recovery, signed requests, timestamp validation, single-use dispatch identifiers and bounded continuations.
- **Deliverables:** Database migration, Cron configuration, dispatch endpoint and recovery documentation.
- **Testing:** Invalid signatures, replayed requests, expired timestamps, unavailable Vercel function, duplicate Cron runs, empty queue and delayed dispatch.
- **Acceptance:** New jobs begin promptly. Cron recovers outstanding processing without invoking Vercel when no work exists.
- **Your action:** Maintain the internal dispatch configuration in Vercel and Supabase Vault.
- **Risks:** Dispatch duplication and secret mismatch. Persist dispatch identities and provide safe connection verification.

## Phase 2E — Resource Budget Manager

- **Objective:** Protect free-tier availability and provide measurable operational capacity.
- **Dependencies:** 0E, 2C–2D.
- **APIs and configuration:** PostgreSQL resource tables and Vercel usage reporting.
- **Tasks:** Implement monthly counters, per-job estimation, atomic reservations, reconciliation, expired reservation recovery, quota protection levels and administrator monitoring.
- **Deliverables:** Resource management service and usage API.
- **Testing:** Concurrent reservations, underestimated workload, budget exhaustion, monthly rollover, paused jobs and restored capacity.
- **Acceptance:** Expensive jobs cannot independently consume the same reserved capacity. Basic functionality remains prioritized.
- **UI deliverable** — Supply labeled usage, reserve and budget-pause states for administrator monitoring and safe status text for affected users.
- **UI test and acceptance** — Exercise each protection threshold. The reason for a pause is readable without color and private usage details remain restricted.
- **Your action:** None unless adjusting administrator-configurable resource limits.
- **Risks:** Differences between application CPU measurements and provider billing. Compare estimates against actual Vercel reporting.

## Phase 2F — Authenticated polling and notifications

- **Objective:** Deliver reliable progress updates and completion notifications.
- **Dependencies:** 2A, 2C–2E.
- **APIs and configuration:** `/jobs/updates`, `/notifications`.
- **Tasks:** Implement incremental cursors, changed-record responses, consolidated polling, completion popups, persistent notification history and targeted frontend updates.
- **Deliverables:** Notification center, polling service and per-match progress component.
- **Testing:** Browser closure, multiple tabs, background visibility, reconnection, duplicate notifications and cross-code isolation.
- **Acceptance:** Completed jobs remain visible after reopening the application. Individual match updates appear without a full-page reload.
- **UI deliverable** — Deliver per-match progress, completion popups and a keyboard-accessible notification center with history.
- **UI test and acceptance** — Reconnect and change themes during a job. Updates are announced once, preserve focus and retain history under the existing polling policy.
- **Your action:** None.
- **Risks:** Excessive polling invocations. Apply adaptive intervals and stop polling when unnecessary.

### Phase 2 completion gate

An authenticated visitor can submit advanced analysis, close the browser and return later to completed or partially completed results with preserved notifications.

Provider credentials remain entirely server-managed.

---


<a id="r42-1620"></a>

### Complementary tasks and UI acceptance · Phase 2 · R42 / 1620–1648

### Phase 2 — Security and Durable Background Jobs

**Priority:** P0

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **2A — Authentication** | 0A, 0D, PostgreSQL | Implement random access codes, keyed hashes, separate administrators, secure sessions, expiration, revocation, rate limits and CSRF protection | Verify revoked codes, session expiry and cross-code isolation. Visitors require only their access codes | Configure administrator authentication. Protect session confidentiality |
| **2B — Credential isolation** | 0A, 2A, server environments | Centralize provider clients, environment loading, log redaction, private schemas and RLS | Inspect browser, bundle, source maps, database, responses and logs. Zero provider credential exposure | Supply keys exclusively through approved environments |
| **2C — Durable job execution** | 1D, 1F, 2A | Implement frozen scopes, transactional claims, logical checkpoints, retries, cancellation, leases, fencing and partial results | Terminate workers and submit duplicates. Committed results remain consistent | None. Guard stale workers and duplicate processing |
| **2D — Cron and dispatch** | 0D, 2B–2C | Implement signed dispatch, immediate execution, one-minute recovery, distinct dispatch identifiers and bounded continuation | Reject replayed requests. Idle queues create no unnecessary Vercel invocation | Maintain internal signing configuration. Handle secret mismatch |
| **2E — Resource Budget Manager** | 0E, 2C–2D | Implement usage estimates, reservations, reconciliation, monthly budgets, rollover and protection levels | Concurrent reservations cannot allocate the same remaining capacity | None. Reconcile application and provider measurements |
| **2F — Polling and notifications** | 2A, 2C–2E | Implement change cursors, adaptive polling, completion popups, history and targeted refresh | Verify browser closure, reconnection, multiple tabs and per-match completion | None. Monitor invocation overhead |

| Sub-phase | UI task and deliverable | Test and acceptance condition |
|---|---|---|
| 2A | Build the shared tokens, appearance resolver, selector and reusable form controls with access-code login and separate administrator login. | Test first paint, saved and System choices, keyboard submission, errors and expiry on both forms. Visitors and judges still need only an access code. |
| 2B | Use shared feedback components to show safe availability messages for each integration. | Inspect both themes, errors and browser storage. No provider secret or credential editor appears. The preference contains only the selected mode. |
| 2C | Define progress labels and permitted actions for waiting, active, retrying, budget-paused, partially completed and terminal job states. | Interrupt and resume a job. The display data preserves its scope and completed work without inventing a completion percentage. |
| 2E | Supply labeled usage, reserve and budget-pause states for administrator monitoring and safe status text for affected users. | Exercise each protection threshold. The reason for a pause is readable without color and private usage details remain restricted. |
| 2F | Deliver per-match progress, completion popups and a keyboard-accessible notification center with history. | Reconnect and change themes during a job. Updates are announced once, preserve focus and retain history under the existing polling policy. |

Initial visitor sessions use 30-minute idle and eight-hour absolute expiration. Administrator sessions use 15-minute idle and one-hour absolute expiration.

Access codes use at least 128 bits of cryptographic randomness.

**Phase completion gate:** Secure access-code-only operation, server-side provider credentials, durable processing, independent recovery and authenticated notifications.

---


<a id="phase-3"></a>

## W3 · Phase 3 · Scouting dashboard · COMPLETED and frozen

| Package and objective | Priority | Direct dependencies | Inputs and method | Reuse, tasks and outputs | Specific check and evidence |
|---|---|---|---|---|---|
| **3A** Application shell and navigation | P0 | 2A, 2F | Session and notification feed | Shell, theme and chart container, no migration | Check focus, routes and expiry. BM-3A-001 |
| **3B** Team Explorer and global selection | P0 | 1F, 3A | Roster date, independent map IDs | Explorer, scouting and existing scopes | Review real 3/5 and 5/5 selections. BM-3B-001 |
| **3C** Basic dashboard and dual-team comparison | P0 | 0C, 1C, 1D, 1E, 1F, 3B | Weighted outcomes, meetings | Dashboard, Chart and overview, existing samples | Compare numerators, tables and radar. BM-3C-001 |
| **3D** Data Center and Analysis Manager | P0 | 1F, 2C, 2D, 2E, 2F, 3A | Cache, progress, quotas | DataCenter, Activity, existing jobs | Preserve partial steps, retry and restore. BM-3D-001 |
| **3E** Independent VOD retrieval and playback | P0 | 1B, 1C, 3B | Fixture, channel, published offsets | VideoRoom, video and existing coverage | Official links, short seek and independent fallback. BM-3E-001 |

<a id="r41-1990"></a>

### Detailed implementation · Phase 3 · R41 / 1990–2105

## 15. Phase 3 — Dashboard and Global Filters

**Priority:** P0<br>
**Original schedule target:** December 22–25

### 15.1 Frontend navigation

```text
Access Code Login
    |
    +-- Overview
    +-- Team Intelligence
    +-- Player Intelligence
    +-- Tactical Map
    |      +-- Heatmaps
    |      +-- Utility Analysis
    |      +-- Operator Profiler
    |
    +-- Match Center
    |      +-- Match Replay
    |      +-- Major Events
    |      +-- Kill Moments
    |      +-- Death Analysis
    |
    +-- VOD & Highlights
    +-- Economy
    +-- Agent Composition
    +-- Opponent Intelligence
    +-- AI Reports
    +-- Data Center
    +-- Analysis Manager
    +-- Notifications
    |
    +-- Administrator Settings
```

A persistent global selection bar remains available across analytical pages.

## Phase 3A — Application shell and navigation

- **Objective:** Establish a coherent professional coaching interface.
- **Dependencies:** 2A, 2F.
- **APIs and configuration:** Session and notification APIs.
- **Tasks:** Implement navigation, responsive layouts, dashboard routing, loading states, error states, accessibility, reusable chart containers and persistent selected context.
- **Deliverables:** Complete application shell and component library.
- **Testing:** Desktop and smaller-screen layouts, keyboard navigation, route changes and session expiration.
- **Acceptance:** Every planned analytical area has an accessible navigation destination with consistent English terminology.
- **UI deliverable** — Extend the shared library to the responsive shell, Appearance settings, navigation, dialogs, tables, chart containers and feedback states. Integrate existing screens.
- **UI test and acceptance** — Navigate from login through the shell by keyboard. Changing appearance keeps the current route, focus and selection. No panel retains the previous theme.
- **Your action:** None.
- **Risks:** Dense analytical layouts. Use progressive disclosure and reusable detail panels.

## Phase 3B — Team Explorer and global selection

- **Objective:** Expose the full coverage and filtering engine.
- **Dependencies:** 1F, 3A.
- **APIs and configuration:** Team, match, roster and scope endpoints.
- **Tasks:** Implement dual-team selection, historical roster changes, exact match selection, latest N, custom N, date, map, patch, player, agent, role, side, equipment, ability and composition filters.
- **Deliverables:** Global filter bar, match selector, coverage presets and search expansion controls.
- **Testing:** Independent team samples, changing filters during active jobs, incompatible selections and incomplete historical samples.
- **Acceptance:** All analytical requests reference the intended immutable scope. Selected matches and exclusions remain visible.
- **UI deliverable** — Build reflowing Team Explorer filters and separate sample summaries using the Phase 1 display fields.
- **UI test and acceptance** — Use the keyboard to expand a partial sample at narrow width. Counts, dates, exclusions and active filters remain identifiable for both teams.
- **Your action:** None.
- **Risks:** Hidden scope changes and inconsistent module behavior. Persist and display resolved scope identifiers.

## Phase 3C — Basic dashboard and dual-team comparison

- **Objective:** Make useful coaching intelligence available immediately.
- **Dependencies:** 0C, 1C–1F, 3B.
- **APIs and configuration:** Overview, team, player and map statistics.
- **Tasks:** Implement win rates, map results, round outcomes, attack and defense statistics, player summaries, initial radar charts, head-to-head results, available economic indicators and comparison cards.
- **Deliverables:** Functional two-team Overview and Team Intelligence dashboard.
- **Testing:** Single-match, multi-match, weighted statistics, missing fields, unequal team sample sizes and source conflicts.
- **Acceptance:** A first-time user can select two teams and understand available performance differences within the first minute of normal interaction.
- **UI deliverable** — Use aligned comparison cards, flat ECharts plots, labeled series and equivalent tables on Overview and Team Intelligence.
- **UI test and acceptance** — Compare unequal samples and switch themes. Values, units, team labels and dates agree across charts and tables, including when panels stack.
- **Your action:** None.
- **Risks:** Expensive first-load processing. Prioritize existing results and lightweight analysis.

## Phase 3D — Data Center and Analysis Manager

- **Objective:** Make processing status, evidence availability and resource consumption understandable.
- **Dependencies:** 1F, 2C–2F, 3A.
- **APIs and configuration:** Coverage, job, synchronization, cache and resource APIs.
- **Tasks:** Display source availability, field coverage, processing progress, per-match results, cache reuse, historical dates, retries, cancellation and search limits. Implement Run Advanced Analysis.
- **Deliverables:** Data Center, Analysis Manager and notification integration.
- **Testing:** Partial completion, cancellation, failed modules, resumed processing and changed dashboard scope.
- **Acceptance:** Users can start, monitor, cancel and retry independent analysis without losing completed results.
- **UI deliverable** — Compose the Data Center and Analysis Manager from status panels, progress indicators and accessible start, retry and cancel controls.
- **UI test and acceptance** — Test partial results and a budget pause. Coverage, cache reuse, synchronization and job progress remain distinct during updates.
- **Your action:** None.
- **Risks:** Confusing data availability with processing completion. Maintain separate status dimensions.

## Phase 3E — Independent VOD retrieval and playback

- **Objective:** Automatically discover and play corresponding match recordings.
- **Dependencies:** 1B–1C, 3B.
- **APIs and configuration:** YouTube Data API, YouTube IFrame API and supported video-index providers.
- **Tasks:** Search selected matches automatically, verify teams, competition, date and map associations, prefer official broadcasts, cache video metadata, support embedded playback, playlists, existing timestamps, round navigation and verified kill-index playback.
- **Deliverables:** VOD search service, match video player, playback links and initial highlights collection.
- **Testing:** Correct and incorrect candidate matches, unavailable video, disabled embedding, missing timestamps, API quota exhaustion and missing API key.
- **Acceptance:** VOD discovery and playback operate independently of structured match analysis. Video navigation uses verified timestamps. A missing VOD does not interrupt analytics.
- **UI deliverable** — Provide a responsive VOD frame with labeled playback links, highlights and separate video and timestamp states.
- **UI test and acceptance** — Check keyboard access to available links and return to analytics. Missing video or timing data leaves structured evidence accessible.
- **Your action:** Configure the owner-managed YouTube API key.
- **Risks:** Incorrect video matching and unavailable embedded playback. Show verification status and allow an optional corrective video link without requiring historical data preparation.

No video recognition, OCR, video downloading or fabricated synchronization is introduced.

### Phase 3 completion gate

The application provides a working dual-team scouting dashboard with search, global filters, basic analytics, evidence navigation, advanced-processing controls and independent VOD playback.

---


<a id="r42-1649"></a>

### Complementary tasks and UI acceptance · Phase 3 · R42 / 1649–1672

### Phase 3 — Dashboard and Filters

**Priority:** P0

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **3A — Application shell** | 2A, 2F | Build navigation, responsive layouts, component library, loading states and accessible controls | Verify routes, keyboard navigation, smaller screens and session expiry | None. Avoid overcrowding |
| **3B — Global selection** | 1F, 3A | Build Team Explorer, independent samples, every global filter, coverage presets and search expansion | Verify frozen jobs survive filter changes and samples remain visible | None. Prevent hidden scope changes |
| **3C — Basic dashboard** | 0C, 1C–1F, 3B | Implement weighted statistics, map and side outcomes, player summaries, radar foundations, head-to-head results and comparison cards | Verify single and multi-match calculations. Coaches can understand useful differences within the first minute | None. Preserve efficient initial loading |
| **3D — Data Center and Analysis Manager** | 1F, 2C–2F, 3A | Display coverage, progress, cache reuse, synchronization, search exclusions, retries and advanced-analysis controls | Verify cancellation, partial completion and progressive updates without page reload | None. Keep availability and processing statuses separate |
| **3E — Independent VOD playback** | 1B–1C, 3B, YouTube APIs | Implement automatic official video discovery, verification, embedded playback, existing time indexes, optional link correction and initial highlights | Verify missing videos, incorrect associations, unavailable timestamps and missing keys | Supply YouTube key. Handle embedding and quota limits |

| Sub-phase | UI task and deliverable | Test and acceptance condition |
|---|---|---|
| 3A | Extend the shared library to the responsive shell, Appearance settings, navigation, dialogs, tables, chart containers and feedback states. Integrate existing screens. | Navigate from login through the shell by keyboard. Changing appearance keeps the current route, focus and selection. No panel retains the previous theme. |
| 3B | Build reflowing Team Explorer filters and separate sample summaries using the Phase 1 display fields. | Use the keyboard to expand a partial sample at narrow width. Counts, dates, exclusions and active filters remain identifiable for both teams. |
| 3C | Use aligned comparison cards, flat ECharts plots, labeled series and equivalent tables on Overview and Team Intelligence. | Compare unequal samples and switch themes. Values, units, team labels and dates agree across charts and tables, including when panels stack. |
| 3D | Compose the Data Center and Analysis Manager from status panels, progress indicators and accessible start, retry and cancel controls. | Test partial results and a budget pause. Coverage, cache reuse, synchronization and job progress remain distinct during updates. |
| 3E | Provide a responsive VOD frame with labeled playback links, highlights and separate video and timestamp states. | Check keyboard access to available links and return to analytics. Missing video or timing data leaves structured evidence accessible. |

**Phase completion gate:** Coaches can select two teams, inspect their historical samples, view basic analytics, launch advanced analysis and independently play available VODs.

---


<a id="phase-4"></a>

## W4 · Phase 4 · Tactical reconstruction and replay · IN_PROGRESS

| Package and objective | Priority | Direct dependencies | Inputs and method | Reuse, tasks and outputs | Specific check and evidence |
|---|---|---|---|---|---|
| **4H** Management compatibility and baseline protection | P0 | 0E, 1F, 2F, 3A, 3B, 3C, 3D, 3E | A2 • archived headers, stage inventory and source digests | Keep 4.2 archive mode. Add revision-aware validation and contract inventory. No service or schema change | Reject deleted ID, wrong total, missing approval or altered frozen byte. Accept both valid eras. Check A3 regression propagation independently of the frozen count. Pending 4H |
| **4I** Telemetry eligibility and evidence foundations | P0 | 4H, 1C, 1F, 2B, 3D | S T4 U1 • existing source versions, capabilities and sample masks | Extend coverage and evidence services with field cells and lineage. Add quality grid in Data Center | Measure real G versus V missing categories. A missing switch feed leaves other counts usable. Deliver T5 and O1 evidence before downstream claims. Pending 4I |
| **4A** Coordinate calibration and tactical map rendering | P0 | 1B, 1C, 3A, 4I | T1 • verified landmarks, patch, axes, floor | Extend Shell with Canvas and transform registry | Hold out landmarks on real versioned map and reject wrong patch. Record both O1 verdicts. Pending 4A |
| **4J** High-resolution state reconstruction | P0 | 4I, 0C, 1D, 2C | T1 • source ticks, partial deltas, reset, life | Extend stream with versioned high-resolution observations. Add state table, observation endpoint and local index | Replay actual full/delta boundaries and compare to legacy counts. Preserve unknown, exact and stale distinctions after resume. Record both O1 verdicts. Pending 4J |
| **4B** Heatmaps and movement trajectories | P0 | 4A, 1D, 4J | T1 • life, time bins, positions, facing | Canvas density and routes, movement service, spatial aggregates | Compare subsampling, gaps, deaths and density denominators on real rounds. Record both O1 verdicts. Pending 4B |
| **4K** Combat and Spike lifecycle | P0 | 4J, 4A | T2 • action ID, source, target, amount, site, clock | Add event reducers, objective and combat timelines, typed objective and combat records | Trace real kills and any available objective actions. Test missing pickup, cancel, ambiguous order, assist, conflicting final state and no guessed progress. Record both O1 verdicts. Pending 4K |
| **4C** Utility Analysis | P0 | 0C, 1C, 4A, 4B, 4J | T3 U3 • casts, phases, agent, charges and supplement | Ability stage API and heatmap, cast and stage records | Reconcile matched and unmatched casts, absent landing and distinct roles. Record both O1 verdicts. Pending 4C |
| **4D** Operator Profiler | P0 | 0C, 4A, 4B, 4J, 4K | T2 U4 • item ID, holder, selection and event links | Item ledger, active and possession lanes, Operator comparisons | Trace carrier changes on real observations. Remove active field and prove no active-use claim. Record both O1 verdicts. Pending 4D |
| **4L** Ability geometry, status and spatial interactions | P0 | 4C, 4K | T3 • anchors, effect slices, subjects and patch rules | Implement interaction graph, status lanes, geometry toggles and accessible equivalent | Check known anchor and unknown direction, overlapping effects and missing contact. Require direct evidence for every actual interaction. Record both O1 verdicts. Pending 4L |
| **4E** Interactive 2D match replay | P0 | 0D, 4A, 4B, 4K, 4L, 4D | T1–T3 I2 • ordered observations and field clocks | Extend existing bounded replay and controls with indexed pages and objective overlays | Seek dense permitted windows, change scope and compare snapshots without extra fetch on theme change. Record both O1 verdicts. Pending 4E |
| **4F** Kill Moment Analysis and interactive inspection | P0 | 4E | T1 T2 U1 • event ID, ten roles and field offsets | Kill detail, keyboard player panel, snapshot alias and kill index | Check all ten slots and signed pre/post samples across boundaries. Record both O1 verdicts. Pending 4F |
| **4G** Death Analysis and recurring death patterns | P0 | 4C, 4D, 4E, 4F | T2 U5 • damage links, teammates, time, life | Death panels, trade reducer and pattern records | Test actual/attempted/potential trades at five seconds, uncertain isolation and multi-source damage. Record both O1 verdicts. Pending 4G |

**4H risk, fallback and recovery.** Do not advance on inventory drift. Recover read-only manifests and last consistent six files.

**4I risk, fallback and recovery.** Withhold unsupported cell only. Resume per source version and coverage partition.

**4J risk, fallback and recovery.** Reset on gaps. Save source/session/sequence/ordinal and per-field clocks outside repository.

**4K risk, fallback and recovery.** Quarantine unsupported transitions. Persist last coherent object and combat sequence per round.

**4L risk, fallback and recovery.** Use cast-only view when geometry is unsafe. Save effect stage cursor and mechanics version.

<a id="r41-2106"></a>

### Detailed implementation · Phase 4 · R41 / 2106–2291

## 16. Phase 4 — Tactical Maps, Replay and Death Intelligence

**Priority:** P0<br>
**Original schedule target:** December 25–29

## Phase 4A — Coordinate calibration and tactical map rendering

- **Objective:** Establish reliable map visualization.
- **Dependencies:** 1B–1C, 3A.
- **APIs and configuration:** Valorant-API map metadata and structured source coordinates.
- **Tasks:** Implement patch-specific map assets, coordinate transforms, origin and scale verification, orientation checks, map-region mapping, zoom, pan and layer management.
- **Deliverables:** Reusable Canvas tactical map and coordinate calibration registry.
- **Testing:** Known reference points, map versions, coordinate boundaries, invalid positions and source-specific transforms.
- **Acceptance:** Verified coordinates appear consistently on the correct map version. Uncalibrated sources cannot create misleading overlays.
- **UI deliverable** — Use shared Canvas tokens for markers and a labeled legend. Provide keyboard zoom, pan and layer controls plus a text view of observations.
- **UI test and acceptance** — Resize and switch themes at a known reference point. The calibrated location and active viewport stay aligned and controls retain focus.
- **Your action:** None.
- **Risks:** Historical map changes and coordinate-system differences.

## Phase 4B — Heatmaps and movement trajectories

- **Objective:** Visualize team and individual positional behavior.
- **Dependencies:** 4A, 1D.
- **APIs and configuration:** Position sample and spatial aggregate endpoints.
- **Tasks:** Implement time-weighted heatmaps, standardized sampling intervals, dashed trajectories, player filters, phase-specific views and independently selectable event layers.
- **Deliverables:** Team and player heatmaps, observation layers and movement visualization.
- **Testing:** Different sampling frequencies, missing positions, round boundaries, deaths, discontinuities and multi-match normalization.
- **Acceptance:** Heatmap intensity is comparable across eligible sampling densities. No fabricated path or interpolated movement appears.
- **UI deliverable** — Render flat heatmaps with discrete labeled bands, distinct observation markers and dashed trajectories.
- **UI test and acceptance** — Compare layers in both palettes. Density ranges retain their meaning, sampled positions remain identifiable and gaps never imply continuous movement.
- **Your action:** None.
- **Risks:** Sampling bias. Normalize exposure and disclose coverage.

Required map layers include:

- Position samples.
- Movement trajectories.
- Opening positions.
- Kill locations.
- Death locations.
- Utility usage.
- Objective events.
- Available facing directions.
- Early, middle and late round observations.

## Phase 4C — Utility Analysis

- **Objective:** Deliver specialized utility usage and placement intelligence.
- **Dependencies:** 0C, 1C, 4A–4B.
- **APIs and configuration:** GRID structured events, ability supplements, Valorant-API agent and ability metadata.
- **Tasks:** Match abilities to players, agents, rounds, maps and event times. Classify utility categories, calculate usage frequency, timing distribution, recurring positions, team coordination and eligible outcomes.
- **Deliverables:** Utility Analysis page, ability-specific heatmaps, recurring usage findings and evidence links.
- **Testing:** Duplicate events, ability supplements, missing coordinates, multiple casts, patch differences and source-derived observations.
- **Acceptance:** Every displayed utility location identifies its evidence type and sample size. Repeated usage is traceable to underlying rounds.
- **UI deliverable** — Pair utility markers with a keyboard-navigable list of casts, verified placements and sample counts.
- **UI test and acceptance** — Open an event without placement evidence. Its cast remains inspectable and no landing marker appears.
- **Your action:** None.
- **Risks:** Cast coordinates may differ from final placement. Preserve that distinction throughout calculation and presentation.

Utility processing prioritizes:

1. Placeable utility.
2. Recon.
3. Smokes.
4. Reactive stall.
5. Flashes.
6. Other supported ability categories.

The engine will distinguish verified casting positions, verified placement observations and explicitly identified derived information.

Unavailable final landing positions remain unknown.

## Phase 4D — Operator Profiler

- **Objective:** Analyze in-game equipment possession and historical tendencies.
- **Dependencies:** 0C, 4A–4B.
- **APIs and configuration:** Structured inventory, equipment and round-state records.
- **Tasks:** Track verified possession intervals, purchases, pickups, transfers, retention, carrier changes, player and agent preferences, map and side distributions, round phases and economic context.
- **Deliverables:** Operator Profiler dashboard, possession timeline, location aggregates and historical comparison views.
- **Testing:** Multiple carriers in one round, saved equipment, transfer events, incomplete inventories and missing acquisition records.
- **Acceptance:** Team possession counts use unique eligible rounds. Player-level histories preserve acquisition and transfer evidence.
- **UI deliverable** — Present the Operator Profiler as a flat possession timeline and labeled history table.
- **UI test and acceptance** — Inspect a change of carrier. Possession, transfer and purchase evidence stay distinct in both views.
- **Your action:** None.
- **Risks:** Inventory observations can be mistaken for purchase events. Maintain separate evidence categories.

The module remains confined to structured VALORANT gameplay analysis.

## Phase 4E — Interactive 2D match replay

- **Objective:** Deliver complete time-window-based structured match replay in both environments.
- **Dependencies:** 0D, 4A–4B.
- **APIs and configuration:** Event, replay-window and observation endpoints.
- **Tasks:** Implement match overview loading, map directory, round directory, playback controls, play/pause, speed control, seeking, synchronized timeline, player-state changes, bounded prefetch and cancellation of obsolete requests.
- **Deliverables:** Full interactive 2D replay and paginated replay APIs.
- **Testing:** Large matches, dense event windows, fast seeking, map changes, missing observations, concurrent playback and browser memory consumption.
- **Acceptance:** Replay never requires loading an entire historical event stream into the browser. Local and hosted environments expose the complete replay controls.
- **UI deliverable** — Deliver keyboard playback, speed, round and seek controls with a synchronized, labeled event timeline and window-loading feedback.
- **UI test and acceptance** — Switch themes mid-replay and seek rapidly. Map, timestamp and player states stay synchronized within existing pagination and memory limits.
- **Your action:** None.
- **Risks:** Large payloads, repeated decompression and browser memory growth. Use indexed queries, bounded responses and reusable results.

Replay loading policy:

| Resource | Loading behavior |
|---|---|
| Match summary | On selection |
| Map directory | On selection |
| Round directory | On map selection |
| Major events | 100 events per cursor page |
| Positions | Active time window |
| Kill snapshot | Selected event |
| Detailed player information | Selected player and relevant interval |
| Adjacent observations | Limited prefetch during playback |

Response payloads target a maximum of 512 KiB.

Stable event ordering uses feed session, timestamp, envelope sequence and event ordinal.

## Phase 4F — Kill Moment Analysis and interactive inspection

- **Objective:** Make every available kill and death event individually inspectable.
- **Dependencies:** 4E.
- **APIs and configuration:** Kill snapshot, replay and evidence APIs.
- **Tasks:** Create synchronized kill navigation, ten-player participation states, killer and victim highlighting, surviving and eliminated player distinctions, timestamp differences, hover tooltips and detailed click panels.
- **Deliverables:** Kill Moment viewer, player inspection panel and before-and-after controls.
- **Testing:** All ten participants, partial states, unknown positions, simultaneous events, signed observation differences, rapid hover and repeated clicks.
- **Acceptance:** Selecting a kill navigates to its exact match, map, round and event time. All participating players appear in the participant interface, with missing map locations explicitly identified.
- **UI deliverable** — Pair the map with a focusable ten-player list. Use role and state labels, focus-accessible tooltips and dismissible detail panels.
- **UI test and acceptance** — Inspect the same event by pointer and keyboard. Signed time differences, uncertainty and unknown positions agree. Closing details restores focus.
- **Your action:** None.
- **Risks:** Future-state leakage and stale observations. Enforce event ordering and spatial uncertainty rules.

Available inspection fields include:

- Player name.
- Team.
- Agent.
- Position and sampling timestamp.
- Health.
- Armor.
- Equipment.
- Utility status.
- Nearby teammates.
- Recent movement.
- Relevant match events.

The default replay window is:

\[
[t_{\text{kill}}-10s,\ t_{\text{kill}}+10s]
\]

Users can adjust the window and extend it incrementally in five-second steps.

Hovering and clicking never trigger paid AI requests.

## Phase 4G — Death Analysis and recurring death patterns

- **Objective:** Explain evidence-supported contributing factors and recurring problems.
- **Dependencies:** 4C–4F.
- **APIs and configuration:** Death observations, trade outcomes and player-history APIs.
- **Tasks:** Calculate isolation, teammate proximity, actual and potential trades, numerical disadvantages, available health and equipment differences, utility availability, recent movement and supporting event sequences.
- **Deliverables:** Individual death analysis, recurring death-pattern dashboard and reusable evidence records.
- **Testing:** Successful trades, failed trades, insufficient position coverage, missing equipment states, multiple recorded damage sources and repeated cross-match patterns.
- **Acceptance:** Every finding separates verified observations from inferred contributing factors. No definitive cause is asserted without sufficient supporting evidence.
- **UI deliverable** — Group verified observations, possible contributing factors and recurring patterns in separate evidence panels.
- **UI test and acceptance** — Follow a pattern to its rounds by keyboard. Sample counts and insufficient evidence remain explicit without implying a definitive cause.
- **Your action:** None.
- **Risks:** Hidden game information and ambiguous causal relationships. Preserve uncertainty and avoid unsupported conclusions.

Recurring patterns feed into:

- Player Intelligence.
- Team Intelligence.
- Strengths and weaknesses.
- Opponent scouting.
- Economy Analysis.
- AI counter-strategy reports.

### Phase 4 completion gate

A user can inspect tactical heatmaps, utility usage, equipment tendencies, individual kill moments, detailed player states, before-and-after replay and evidence-supported death findings through both local and hosted applications.

---


<a id="r42-1673"></a>

### Complementary tasks and UI acceptance · Phase 4 · R42 / 1673–1700

### Phase 4 — Tactical Replay and Death Intelligence

**Priority:** P0

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **4A — Coordinate calibration** | 1B–1C, 3A, Valorant-API | Build patch-specific map assets, coordinate transforms, origin verification, zoom and pan | Validate reference points and source-specific calibration. Reject invalid overlays | None. Historical map versions may differ |
| **4B — Heatmaps and trajectories** | 4A, 1D | Build time-normalized team/player density layers, observations, openings, kills, deaths, utility, objectives and dashed movement | Test sampling density, gaps, discontinuities and round changes. No invented path | None. Prevent sampling bias |
| **4C — Utility Analysis** | 0C, 4A–4B, GRID supplements | Implement ability identity matching, category grouping, timing, frequency, verified locations, coordination and recurrence | Verify duplicate casts, missing positions and cast-versus-placement evidence | None. Preserve unavailable landing-location information |
| **4D — Operator Profiler** | 0C, 4A–4B | Track structured in-game possession, acquisition, transfers, carriers, retention, map, side, round phase and economic context | Verify multiple carriers, pickups, transfers and incomplete inventories. Count unique possession rounds | None. Separate possession and purchasing evidence |
| **4E — Interactive 2D replay** | 0D, 4A–4B | Implement progressive loading, playback, seeking, speed, round navigation, state synchronization and bounded prefetch | Test dense windows, fast seeks, different maps and hosted memory. Preserve complete local and hosted controls | None. Optimize large payloads |
| **4F — Kill Moment Analysis** | 4E | Implement timeline navigation, ten-player states, killer/victim distinctions, signed observation differences, tooltips and click panels | Verify every available kill, unknown positions and synchronized ±10-second windows. No paid navigation requests | None. Prevent future-state leakage |
| **4G — Death Analysis** | 4C–4F | Determine evidence-supported isolation, trade outcomes, numerical differences, health, equipment, utility, movement and recurring patterns | Verify actual and potential trades, insufficient evidence and repeated cross-match findings | None. Avoid unsupported causal explanations |

| Sub-phase | UI task and deliverable | Test and acceptance condition |
|---|---|---|
| 4A | Use shared Canvas tokens for markers and a labeled legend. Provide keyboard zoom, pan and layer controls plus a text view of observations. | Resize and switch themes at a known reference point. The calibrated location and active viewport stay aligned and controls retain focus. |
| 4B | Render flat heatmaps with discrete labeled bands, distinct observation markers and dashed trajectories. | Compare layers in both palettes. Density ranges retain their meaning, sampled positions remain identifiable and gaps never imply continuous movement. |
| 4C | Pair utility markers with a keyboard-navigable list of casts, verified placements and sample counts. | Open an event without placement evidence. Its cast remains inspectable and no landing marker appears. |
| 4D | Present the Operator Profiler as a flat possession timeline and labeled history table. | Inspect a change of carrier. Possession, transfer and purchase evidence stay distinct in both views. |
| 4E | Deliver keyboard playback, speed, round and seek controls with a synchronized, labeled event timeline and window-loading feedback. | Switch themes mid-replay and seek rapidly. Map, timestamp and player states stay synchronized within existing pagination and memory limits. |
| 4F | Pair the map with a focusable ten-player list. Use role and state labels, focus-accessible tooltips and dismissible detail panels. | Inspect the same event by pointer and keyboard. Signed time differences, uncertainty and unknown positions agree. Closing details restores focus. |
| 4G | Group verified observations, possible contributing factors and recurring patterns in separate evidence panels. | Follow a pattern to its rounds by keyboard. Sample counts and insufficient evidence remain explicit without implying a definitive cause. |

**Phase completion gate:** Complete structured tactical visualization, interactive replay, kill inspection, individual death findings and recurring cross-match analysis.

---


<a id="phase-5"></a>

## W5 · Phase 5 · Economy and scouting intelligence · PLANNED

| Package and objective | Priority | Direct dependencies | Inputs and method | Reuse, tasks and outputs | Specific check and evidence |
|---|---|---|---|---|---|
| **5A** Round-by-round economy reconstruction | P0 | 0C, 1C, 4D, 4G | U4 • observed transactions, prices and balances | Economy ledger and round timelines | Verify credit deltas without inventing transactions. Pending 5A |
| **5B** Buy strategy and economic performance | P0 | 5A | U4 • complete team loadout, credits, outcomes | Classifications, buy chart and recovery records | Check threshold boundaries, pistol, overtime and censorship. Pending 5B |
| **5C** Budget-constrained equipment recommendations | P0 | 5A, 5B, 4C, 4D | U4 • patch costs, team and player limits | Constrained search service, proposal table and ephemeral ranking | Recompute alternatives under known budgets and unavailable prices. Pending 5C |
| **5H** Matched utility and Operator effectiveness | P0 | 5B, 4G, 4L | U2–U4 • at-risk events, contexts, outcome windows | Build matched opportunities and independent conversion tables, utility and Operator panels, coordination evidence and coaching options | Compare manually counted eligible casts and possessions in historical rounds. Check censoring, unique events, sparse strata and baseline imbalance. Verify U3a balance and clustered uncertainty. Pending 5H |
| **5I** Cross-match formations and tactical sequences | P0 | 5H, 4G | U5 P2 • ordered regions, objectives, tactics and lineup | Build sequence keys and pattern explorer for both samples, version pattern occurrence records | Recount known runs, test one versus two series, deduplication, roster change and response windows. Pending 5I |
| **5D** Player profiles, radar charts and trends | P0 | 3C, 4C, 4D, 4E, 4F, 4G, 5A, 5B, 5H | U2 U4 • player, role, cohort, eligible units | Profiles, radar tables and trend runs | Check zero deaths, 29/30 cohorts and unavailable role. Pending 5D |
| **5E** Independent team and player strengths and weaknesses | P0 | 4G, 5B, 5C, 5D, 5I | U5 • player/team findings and denominators | Independent positive and negative evidence panels and findings | Verify no cross-team leakage and no invented weakness. Pending 5E |
| **5F** Opponent Intelligence and comparative scouting | P0 | 3C, 5D, 5E, 5I | U5 • both samples and disjoint windows | Opponent, self-scout and style comparison projections | Test no meetings, unequal dates, seasons and changed rosters. Pending 5F |
| **5G** Agent Composition intelligence | P1 | 1B, 5D, 5E, 5F | U5 • composition, roster and patch | Agent matrix, pick rates and legal alternatives | Exclude mirror bias and unsupported choices. Pending 5G |

**5H risk, fallback and recovery.** Drop unsupported comparisons. Persist stratum membership, match pairs, seeds and numerators.

**5I risk, fallback and recovery.** Keep observed within-match examples. Checkpoint per series then merge deterministic keys.

<a id="r41-2292"></a>

### Detailed implementation · Phase 5 · R41 / 2292–2426

## 17. Phase 5 — Economy and Performance Intelligence

**Priority:** P0 and P1<br>
**Original schedule target:** December 29–31

## Phase 5A — Round-by-round economy reconstruction

- **Objective:** Reconstruct team and individual economic history.
- **Dependencies:** 0C, 1C, 4D.
- **APIs and configuration:** Economic events, inventory observations and patch-specific prices.
- **Tasks:** Capture credits, equipment values, purchases, armor, abilities, transfers, spending, retained items and round outcomes. Separate explicit transactions from inventory changes.
- **Deliverables:** Team and player economy timelines and purchasing-history panels.
- **Testing:** Partial transaction history, saved equipment, pickups, transfers, historical prices and missing credit observations.
- **Acceptance:** Economic values identify their supporting observations. Unexplained credit differences remain unclassified.
- **UI deliverable** — Pair flat economy timelines with round tables for team and player credits, spending and inventory.
- **UI test and acceptance** — Compare missing transactions with zero spending. The chart and table preserve the distinction and identify supporting observations.
- **Your action:** None.
- **Risks:** Incorrect inference of purchases from inventory snapshots.

## Phase 5B — Buy strategy and economic performance

- **Objective:** Evaluate historical economic decision-making.
- **Dependencies:** 5A.
- **APIs and configuration:** Economy reconstruction and round outcomes.
- **Tasks:** Implement Full Buy, Force Buy, Half Buy and Eco classification, strategy win rates, spending efficiency, investment dispersion, coordinated purchasing, loss streaks, recovery following consecutive losses and opponent purchase tendencies.
- **Deliverables:** Buy-strategy comparison, economic recovery analysis and purchasing coordination dashboard.
- **Testing:** Pistol rounds, overtime, mixed buys, incomplete team observations, consecutive losses and unresolved classification boundaries.
- **Acceptance:** Every strategy result includes its eligible round count. Recovery measurements exclude incomplete follow-up windows or identify them as censored.
- **UI deliverable** — Use labeled comparison charts and tables for buy categories, outcomes and recovery.
- **UI test and acceptance** — Check mixed purchases and incomplete follow-up. Eligible counts and censored windows remain readable without color.
- **Your action:** None.
- **Risks:** Patch-specific economics and small strategy samples. Version classifications and expose sample limitations.

## Phase 5C — Budget-constrained equipment recommendations

- **Objective:** Generate feasible individual and team equipment alternatives within the game.
- **Dependencies:** 5A–5B, 4C–4D.
- **APIs and configuration:** Patch-specific catalog, global filters and economic state.
- **Tasks:** Implement constrained equipment enumeration, team budget limits, inventory retention, agent-specific ability requirements, role preferences, map context, opponent history, alternative ranking and remaining-credit calculations.
- **Deliverables:** Individual Loadout, Team Buy and historical comparison interfaces.
- **Testing:** Insufficient budgets, retained inventory, unavailable items, patch changes, team-wide affordability and tied alternatives.
- **Acceptance:** Every proposed purchase is affordable under the selected in-game budget and supported game rules. Historical evidence and estimated outcomes remain distinguishable.
- **UI deliverable** — Align in-game alternatives, costs, remaining credits and supporting history in responsive comparison panels.
- **UI test and acceptance** — Change the selected budget at narrow width. Each alternative keeps its own totals and labels separating estimates from historical results.
- **Your action:** None.
- **Risks:** Combinatorial growth and unsupported ranking confidence. Apply deterministic pruning and evidence-based ordering.

Recommendations include:

- Total team and individual cost.
- Remaining credits.
- Available next-round scenarios.
- Existing equipment.
- Applicable map and agent.
- Historical comparison sample.
- Supporting economy findings.
- Limitations of the recommendation.

## Phase 5D — Player profiles, radar charts and trends

- **Objective:** Provide independent player-performance intelligence.
- **Dependencies:** 3C, 4C–4G, 5A–5B.
- **APIs and configuration:** Player statistics, role metadata and eligible benchmark data.
- **Tasks:** Implement player profiles, raw statistics, radar dimensions, historical comparison, role-adjusted percentiles, recent form, longer-term performance, agent preferences, clutch performance, survival, equipment performance and trend charts.
- **Deliverables:** Player Intelligence dashboard and multi-player comparison.
- **Testing:** Missing damage, zero deaths, insufficient role cohorts, different agents, unequal sample sizes and single-match analysis.
- **Acceptance:** Every rating is reproducible from backend metrics and eligible benchmark cohorts. Missing dimensions remain visibly unavailable.
- **UI deliverable** — Build player profiles with flat radar and trend charts, labeled axes, cohort context and equivalent values in a table.
- **UI test and acceptance** — Compare players with missing dimensions or sparse cohorts. Unavailable values stay visibly distinct from zero in every view.
- **Your action:** None.
- **Risks:** Biased benchmark cohorts and insufficient player samples.

## Phase 5E — Independent team and player strengths and weaknesses

- **Objective:** Identify evidence-supported advantages, vulnerabilities and recurring mistakes for both teams and every participating player.
- **Dependencies:** 4G, 5B–5D.
- **APIs and configuration:** Statistical findings and evidence records.
- **Tasks:** Compare attack, defense, map performance, utility usage, equipment efficiency, teamwork, clutch ability, consistency, survival, economy, tactical diversity, predictable behavior and recurring mistakes.
- **Deliverables:** Team and individual findings engine, strengths and weaknesses panels and evidence-linked findings.
- **Testing:** Mixed positive and negative evidence, repeated behavior, insufficient samples, mismatched roles and contradictory observations.
- **Acceptance:** Both teams receive independent findings. Every eligible participating player has an independent profile. Insufficient evidence never creates invented strengths or weaknesses.
- **UI deliverable** — Show independent team and player findings with text labels and focusable evidence links.
- **UI test and acceptance** — Check positive, negative, mixed and insufficient findings. Each has the correct subject and readable evidence status without relying on red or green.
- **Your action:** None.
- **Risks:** Overinterpretation of small samples. Include effect size, denominator, confidence and recurrence information.

## Phase 5F — Opponent Intelligence and comparative scouting

- **Objective:** Combine independent team analyses into actionable pre-match scouting.
- **Dependencies:** 3C, 5D–5E.
- **APIs and configuration:** Independent historical team scopes and comparison APIs.
- **Tasks:** Implement matchup dashboards, head-to-head history, player comparisons, map comparison, economic tendencies, tactical styles, repeated behaviors and own-team self-scouting.
- **Deliverables:** Complete opponent scouting dashboard.
- **Testing:** Unequal historical samples, no direct encounters, different roster versions and changes in recent versus historical performance.
- **Acceptance:** Comparison metrics retain independent team sample sizes and dates. Direct head-to-head results remain separate from independently selected form.
- **UI deliverable** — Separate independent team form from head-to-head results in the scouting comparison layout.
- **UI test and acceptance** — Stack unequal team samples on a narrow screen. Dates and counts stay with each team and an empty head-to-head record is explicit.
- **Your action:** None.
- **Risks:** Comparing incompatible historical contexts. Display patch, roster and date differences.

Style metrics include:

- Attack speed.
- Opening duel participation.
- Site preference.
- Utility dependency.
- Economic efficiency.
- Advantage conversion.
- Clutch conversion.
- Ultimate usage and eligible outcomes.
- Tactical diversity.
- Consistency.

Tactical diversity uses normalized Shannon entropy when sufficient behavioral observations exist.

## Phase 5G — Agent Composition intelligence

- **Objective:** Analyze historical agent selections and composition alternatives.
- **Dependencies:** 1B, 5D–5F.
- **APIs and configuration:** Agent catalog, historical lineups and eligible composition records.
- **Tasks:** Calculate pick rates, map-specific usage, player preferences, composition outcomes, opponent compositions, non-mirror comparisons and patch-specific historical alternatives.
- **Deliverables:** Agent Composition dashboard and initial deterministic recommendations.
- **Testing:** Mirror compositions, roster changes, unavailable agents, insufficient historical matches and different patches.
- **Acceptance:** Recommendations identify their underlying historical evidence and applicable lineup constraints.
- **UI deliverable** — Present composition and agent comparisons in a labeled matrix with patch, lineup and sample context.
- **UI test and acceptance** — Inspect a sparse lineup by keyboard. The matrix preserves constraints and shows unsupported rates as unavailable.
- **Your action:** None.
- **Risks:** Sparse composition combinations. Avoid unsupported composition win rates.

### Phase 5 completion gate

Both selected teams and every eligible player have independent evidence-based performance, economy, purchasing, strengths, weaknesses and comparison interfaces.

---


<a id="r42-1701"></a>

### Complementary tasks and UI acceptance · Phase 5 · R42 / 1701–1728

### Phase 5 — Economy and Performance Intelligence

**Priority:** P0 and P1

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **5A — Economy reconstruction** | 0C, 1C, 4D | Build credit, spending, inventory, ability, armor, transfer and retained-equipment timelines | Verify historical prices, missing transactions and unexplained credit differences | None. Avoid inferring unsupported purchases |
| **5B — Buy strategy analytics** | 5A | Classify purchases, calculate strategy outcomes, coordination, efficiency, loss recovery and historical tendencies | Test pistol, overtime, mixed buys and incomplete recovery windows | None. Version classification thresholds |
| **5C — Equipment recommendations** | 5A–5B, 4C–4D | Implement deterministic constrained in-game alternatives using budget, map, agent, role, inventory, opponent and historical results | Every proposed alternative respects applicable game rules and budgets | None. Control search complexity |
| **5D — Player Intelligence** | 3C, 4C–4G, 5A–5B | Build radar charts, role benchmarks, trends, agent preferences, survival, clutch and equipment efficiency | Test zero deaths, sparse cohorts, incomplete damage and unequal samples | None. Avoid fabricated percentiles |
| **5E — Strengths and weaknesses** | 4G, 5B–5D | Evaluate every eligible player and both teams across all required tactical and performance dimensions | Verify positive, negative, mixed and insufficient findings with linked evidence | None. Avoid overinterpretation |
| **5F — Opponent Intelligence** | 3C, 5D–5E | Implement own-team scouting, independent opponent samples, head-to-head comparisons, style and behavioral differences | Test different roster eras, unequal samples and no direct encounters | None. Preserve historical context |
| **5G — Agent Composition** | 1B, 5D–5F | Implement pick rates, non-mirror results, player preferences, compositions and historical alternatives | Verify patch differences, unavailable agents and sparse composition samples | None. Suppress unsupported win rates |

| Sub-phase | UI task and deliverable | Test and acceptance condition |
|---|---|---|
| 5A | Pair flat economy timelines with round tables for team and player credits, spending and inventory. | Compare missing transactions with zero spending. The chart and table preserve the distinction and identify supporting observations. |
| 5B | Use labeled comparison charts and tables for buy categories, outcomes and recovery. | Check mixed purchases and incomplete follow-up. Eligible counts and censored windows remain readable without color. |
| 5C | Align in-game alternatives, costs, remaining credits and supporting history in responsive comparison panels. | Change the selected budget at narrow width. Each alternative keeps its own totals and labels separating estimates from historical results. |
| 5D | Build player profiles with flat radar and trend charts, labeled axes, cohort context and equivalent values in a table. | Compare players with missing dimensions or sparse cohorts. Unavailable values stay visibly distinct from zero in every view. |
| 5E | Show independent team and player findings with text labels and focusable evidence links. | Check positive, negative, mixed and insufficient findings. Each has the correct subject and readable evidence status without relying on red or green. |
| 5F | Separate independent team form from head-to-head results in the scouting comparison layout. | Stack unequal team samples on a narrow screen. Dates and counts stay with each team and an empty head-to-head record is explicit. |
| 5G | Present composition and agent comparisons in a labeled matrix with patch, lineup and sample context. | Inspect a sparse lineup by keyboard. The matrix preserves constraints and shows unsupported rates as unavailable. |

**Phase completion gate:** Independent player and team intelligence, economy timelines, feasible in-game recommendations, comparison dashboards and composition analysis.

---


<a id="phase-6"></a>

## W6 · Phase 6 · Reports and coaching · PLANNED

| Package and objective | Priority | Direct dependencies | Inputs and method | Reuse, tasks and outputs | Specific check and evidence |
|---|---|---|---|---|---|
| **6A** OpenAI provider and administrator controls | P0 | 2A, 2B, 3A, 5G | D3 • capability and selected model ID | Settings, safe provider service and AI policy rows | Review archived discovery and disabled path. Require authorization for new live checks. Pending 6A |
| **6B** Spending limits and request control | P0 | 2E, 6A | D3 • versioned rates, token caps and holds | Usage, settings and budget ledger | Check concurrent reservations, stale price, shutdown and unknown billing. Pending 6B |
| **6C** Evidence-based AI report generation | P0 | 5E, 5F, 5G, 6A, 6B | D2 D3 • evidence manifest and report schema | Report assembly, citation viewer and versioned sections | Validate real permitted findings and reject unknown numerical claims. Pending 6C |
| **6D** AI Counter-Strategy and death explanations | P0 | 4G, 5C, 5D, 5E, 5F, 5G, 6C | D3 • matchup, conditions, death evidence | Explicit interpretation actions and cached explanations | Test unsupported inference, alternatives and zero implicit charges. Pending 6D |
| **6E** Coach Briefing Mode | P0 | 6C, 6D | D2 • saved report, priorities, risk and evidence | Build deterministic brief and detailed toggle. Store ordered section references and render preparation actions | Compare eligible full report versus brief. Each recommendation preserves scope, caveat and citation with zero new model usage. Verify authorized HTML print without PDF or AI calls. Pending 6E |
| **6F** Permission-aware PDF export | P1 | 6E | D2 I1 • printable projections, notices and grants | Extend 6E HTML with a bounded PDF service with one-use receipts | Render a permitted report at both sizes. Check text extraction, chart parity, omission, expiry, revocation and no AI request. Benchmark the isolated lightweight renderer and failure path. Pending 6F |

**6E risk, fallback and recovery.** Show fewer priorities or insufficient evidence. Recover immutable report digest and section order.

**6F risk, fallback and recovery.** Use accessible HTML or deny unauthorized output. Persist only receipt, digest and safe omission counts.

<a id="r41-2427"></a>

### Detailed implementation · Phase 6 · R41 / 2427–2523

## 18. Phase 6 — Owner-Managed OpenAI Integration

**Priority:** P0<br>
**Original schedule target:** January 1–4

## Phase 6A — OpenAI provider and administrator controls

- **Objective:** Integrate the owner-managed OpenAI account securely.
- **Dependencies:** 2A–2B, 3A.
- **APIs and configuration:** `OPENAI_API_KEY`, OpenAI model discovery and response-generation APIs.
- **Tasks:** Implement backend-only client initialization, dynamic available-model discovery, capability filtering, manual Model ID selection, connection testing, usage visibility and emergency shutdown.
- **Deliverables:** OpenAI service and administrator Settings interface.
- **Testing:** Missing key, invalid key, unknown model, unsupported model, provider outage and disabled generation.
- **Acceptance:** An administrator can manage model selection and test connectivity without viewing or editing the API key.
- **UI deliverable** — Reuse settings forms for administrator-only model controls, connection status and emergency shutdown. Keep Appearance available to every role.
- **UI test and acceptance** — Check keyboard access, a missing integration and role boundaries. Provider credentials never appear as fields or values.
- **Your action:** Set the OpenAI key through Vercel and private local environment variables.
- **Risks:** Model availability and changing capabilities. Validate selected models using the [OpenAI model API](https://developers.openai.com/api/reference/resources/models/methods/list) and verified generation behavior.

## Phase 6B — Spending limits and request control

- **Objective:** Prevent unexpected OpenAI expenditure.
- **Dependencies:** 2E, 6A.
- **APIs and configuration:** OpenAI usage information, versioned pricing configuration and PostgreSQL budget records.
- **Tasks:** Implement atomic spending reservations, global and per-code limits, token limits, concurrency controls, deduplication, report caching, usage reconciliation, daily resets and emergency disablement.
- **Deliverables:** AI Budget Manager and usage dashboard.
- **Testing:** Simultaneous identical requests, exhausted budgets, timeout with unknown billing outcome, model price changes and cached report reuse.
- **Acceptance:** Every paid request has an authorized generation action and sufficient reserved capacity. Ambiguous provider failures cannot cause uncontrolled repeated charges.
- **UI deliverable** — Label reserved and spent amounts, limits and disabled generation states on the usage dashboard.
- **UI test and acceptance** — Exhaust a budget. The blocked action has a readable reason and switching themes creates no paid request or reservation.
- **Your action:** Set the initial global and per-code spending limits.
- **Risks:** Unknown final token usage. Reserve against the maximum permitted request cost and reconcile actual usage.

Initial operational defaults:

| Setting | Initial behavior |
|---|---|
| Paid generation | Disabled until configured spending limits are positive |
| Automatic generation | Disabled |
| Concurrent global AI requests | 2 |
| Concurrent requests per code | 1 |
| Generated requests per code per day | 10 |
| Maximum initial output tokens | 2,000 |
| Spending reset | UTC daily |
| Cached report reuse | Enabled |
| Emergency shutdown | Enabled |

Input-token ceilings will be set against the selected model and available maximum cost.

Pricing and data handling must follow current [OpenAI pricing](https://developers.openai.com/api/docs/pricing) and [data controls](https://developers.openai.com/api/docs/guides/your-data).

## Phase 6C — Evidence-based AI report generation

- **Objective:** Generate reliable interpretations of deterministic analytical findings.
- **Dependencies:** 5E–5G, 6A–6B.
- **APIs and configuration:** OpenAI API, evidence records and statistical engine.
- **Tasks:** Construct bounded evidence packages, define structured report outputs, validate cited evidence identifiers, separate observations and interpretations, cache reports using relevant source and prompt versions.
- **Deliverables:** Team reports, player reports, style summaries, mistake explanations and evidence navigation.
- **Testing:** Missing evidence, contradictory statistics, unsupported numerical claims, invalid citations, outdated cached reports and malicious provider text.
- **Acceptance:** Every AI conclusion points to supporting evidence. AI-generated reports cannot introduce unsupported numerical values or silently change sample scopes.
- **UI deliverable** — Structure team and player reports by evidence, interpretation and limitations. Provide keyboard-accessible citations and cached report status.
- **UI test and acceptance** — Follow a citation and return in each theme. The cited sample, report context and focus are preserved without regeneration.
- **Your action:** None after initial OpenAI configuration.
- **Risks:** Hallucinated evidence and unnecessary token usage. Use structured inputs, output validation and evidence-versioned caching.

## Phase 6D — AI Counter-Strategy and death explanations

- **Objective:** Produce evidence-based coaching recommendations for the selected matchup.
- **Dependencies:** 4G, 5C–5G, 6C.
- **APIs and configuration:** OpenAI interpretation service and deterministic recommendation outputs.
- **Tasks:** Generate opponent strengths and weaknesses, repeating tactical patterns, individual vulnerabilities, own-team countering advantages, map-specific recommendations, attack and defense recommendations, economic decisions and expected limitations.
- **Deliverables:** Counter-Strategy report and explicit Generate Death Explanation action.
- **Testing:** Missing opponent records, insufficient player data, conflicting evidence, repeated generation, cached explanations, hover/click interactions and navigation.
- **Acceptance:** Recommendations identify supporting statistics, relevant matches, practical in-game implications and limitations. Hovering, clicking, replay seeking and ordinary dashboard navigation cannot create paid requests.
- **UI deliverable** — Separate recommendations, risks, evidence links and explicit generation actions in counter-strategy and death reports.
- **UI test and acceptance** — Check that uncertainty stays visible and only authorized generation can incur cost. Theme changes and evidence navigation trigger no paid calls.
- **Your action:** None.
- **Risks:** Overconfident causal language. Require qualified explanations and separate evidence from recommendations.

Every eligible AI conclusion supports navigation to:

- Supporting statistics.
- Player profiles.
- Relevant heatmaps.
- Match events.
- Kill moments.
- Death analysis.
- Available verified VOD timestamps.

### Phase 6 completion gate

An authenticated user can explicitly generate and revisit an evidence-based scouting report using the owner's OpenAI account without entering any API credential.

Administrator spending limits, model selection and emergency shutdown are operational.

---


<a id="r42-1729"></a>

### Complementary tasks and UI acceptance · Phase 6 · R42 / 1729–1750

### Phase 6 — Owner-Managed OpenAI Integration

**Priority:** P0

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **6A — OpenAI service and Settings** | 2A–2B, 3A, OpenAI API | Implement backend client, model discovery, manual Model ID, connection testing and emergency shutdown | Test missing key, unavailable model and unsupported capabilities. No API credential fields | Supply OpenAI key through server environments |
| **6B — Spending control** | 2E, 6A | Implement atomic spending reservations, token limits, request limits, daily budgets, reconciliation and deduplication | Verify concurrent requests, exhausted budgets and ambiguous provider timeouts | Configure monetary spending limits. Avoid duplicate billing |
| **6C — Evidence-based reports** | 5E–5G, 6A–6B | Build structured evidence packages, validated citations, team reports, player reports, style summaries and cached findings | Reject unsupported values and invalid evidence identifiers | None. Limit unnecessary token usage |
| **6D — Counter-strategy and death explanations** | 4G, 5C–5G, 6C | Generate matchup recommendations, opponent vulnerabilities, own-team strengths, map and side strategies, economic conclusions and risks | Verify every conclusion links to evidence and ordinary navigation produces zero paid requests | None. Preserve uncertainty |

| Sub-phase | UI task and deliverable | Test and acceptance condition |
|---|---|---|
| 6A | Reuse settings forms for administrator-only model controls, connection status and emergency shutdown. Keep Appearance available to every role. | Check keyboard access, a missing integration and role boundaries. Provider credentials never appear as fields or values. |
| 6B | Label reserved and spent amounts, limits and disabled generation states on the usage dashboard. | Exhaust a budget. The blocked action has a readable reason and switching themes creates no paid request or reservation. |
| 6C | Structure team and player reports by evidence, interpretation and limitations. Provide keyboard-accessible citations and cached report status. | Follow a citation and return in each theme. The cited sample, report context and focus are preserved without regeneration. |
| 6D | Separate recommendations, risks, evidence links and explicit generation actions in counter-strategy and death reports. | Check that uncertainty stays visible and only authorized generation can incur cost. Theme changes and evidence navigation trigger no paid calls. |

**Phase completion gate:** Users can explicitly generate and revisit evidence-based reports through the owner-managed account without entering credentials.

---


<a id="phase-7"></a>

## W7 · Phase 7 · Practical analytics and simulation · P7.1

| Package and objective | Priority | Direct dependencies | Inputs and method | Reuse, tasks and outputs | Specific check and evidence |
|---|---|---|---|---|---|
| **7A** Historical benchmark and training infrastructure | P1 | 1B, 1C, 1D, 5D, 6E | V • eligible source snapshots and cohorts | Local manifests, registry and cohort browser | Reproduce time cuts, permissions, deduplication and missing fields. Refresh T5 and register V1 task boundaries. Pending 7A |
| **7B** Round Win Probability and Round Swing | P1 | 7A, 4E, 5A | P7.1 • Frozen round model and paired event prefixes | Display pre/post estimates, signed percentage-point changes, replay and model note | Verify time masks, complete pairs, team direction, abstention and the outcome-only 76.48% note. See WP-7B |
| **7C** Economy scenarios and purchase evidence | P1 | 5A, 5B, 5C, 7A | P7.1 • Versioned prices, receipts and credits | Compare affordable baskets, matched purchase counts, win/loss credit scenarios and experimental recovery | Verify price intervals, slots, charge units, streak cap, survival exception and no inference from possession. See WP-7C |
| **7D** Historical team style and experimental map estimates | P1 | 5F, 5G, 7A | P7.1 • 807 eligible outcomes, team history and compositions | Compare map exposure, roster, lineup and recorded style with experimental map cards | Keep 13 additions outside fitting, withhold qualified match forecasts and report calibration gaps. See WP-7D |
| **7E** Patterns and explained highlights | P1 | 4G, 5E, 7B, 7C, 7D | P7.1 • Observed actions and loadout changes | Rank events with optional estimated swing, stable ties and evidence links. Preserve observed fallback | Verify deterministic order, components, repetition counts and missing evidence. See WP-7E |
| **7F** Optional secure Realtime enhancement | P1 | 2F, 2B, 6E | O • authorized notification revisions | Optional subscription evaluation, history reuse, comparison record | Demonstrate revocation, fallback and measured benefit before optional enablement. Pending 7F |
| **7G** Historical scenario retrieval | P1 | 7A, 4J, 5I | P7.1 • First eligible paired action prefixes | Rank earlier independent rounds by weighted context with patch and roster tiers | Manually recompute ordering and coverage. Test clock boundaries, sparse rosters, ties and missing fields independently. See WP-7G |
| **7H** Observable tactical classification | P1 | 7G, 5I | P7.1 • Event-linked observed movement and actions | Report overlapping rule labels, holds, rotations, coordinated entries and plant evidence | Test life boundaries, clocks, threshold cases, abstention and observable support. No invented accuracy. See WP-7H |
| **7I** Empirical tactical frequencies | P1 | 7H, 7A | P7.1 • Comparable map, side and patch observations | Show team counts, denominators and observed transitions | Verify group isolation and overlapping labels. No calibration claim. See WP-7I |
| **7J** Level 2 historical route graph | P1 | 4A, 4L, 5A, 7A | P7.1 • Native positions and life segments | Index direct cell transitions by map, patch and side with travel intervals | Test connectivity, death, pause, ties, gap breaks and absence of inferred edges. See WP-7J |
| **7K** Experimental movement and observed team patterns | P1 | 7J, 7I | P7.1 • Existing damped motion and historical routes | Show 1/3/5/10/20 s estimates, route shares and team positioning comparisons | Check past-only anchors, endpoint errors against persistence and linear, displacement and sparse horizons. See WP-7K |
| **7L** Utility sequence and interaction analysis | P1 | 4L, 5I, 7A | P7.1 • Ordered casts, timing and historical alternatives | Compare usage, agents, charges, timing windows, previous-round baselines and manual schematic coverage | Check chronological copy, calibrated token evidence separately, charge failures and absence of any landing claim. See WP-7L |
| **7M** Constrained timing simulation | P1 | 7K, 7L | P7.1 • Observed transition intervals and manual constraints | Resample paired timing scenarios with sensitivity and reuse durable exercises | Verify seeds, restoration, resource denials, unsupported distributions, deadline and coordination counts. See WP-7M |
| **7N** Interactive What-If comparison | P1 | 7M, 4E, 7B, 7C, 7D, 7E, 7G | P7.1 • Historical evidence and separate hypothetical edits | Compare selected routes, replay-linked timing, credits, placed ability animation and charges | Check keyboard, themes, reduced motion, seeking, reset, scope and scenario separation. See WP-7N |
| **7O** Scenario interpretation and coaching | P1 | 7N, 6D, 6E | P7.1 • Current local selection and manual job history | Include deterministic evidence, classifications, estimates and hypothetical comparisons in the report workspace | Verify live references, withdrawal, no historical export or generation and retained job briefings. See WP-7O |
| **7P** Model feasibility and comparison | P2 | 7B, 7C, 7D, 7I, 7K, 7L, 7M | P7.1 • Existing studies and local measurements | Compare quality, computation, uncertainty and limitations. Negative findings are valid | Reconcile denominators, metrics and resource evidence. Record rejected and unrun candidates and separate encounter veto. See WP-7P |

**7G risk, fallback and recovery.** Expose historical filters when sparse. Persist shortlist, distance version and cutoff.

**7H risk, fallback and recovery.** Withhold failed labels. Save labeled IDs, cuts, adjudication and versions.

**7I risk, fallback and recovery.** Abstain if invalid. Save frequency tables, fit parameters, validation and rollback artifact.

**7J risk, fallback and recovery.** Coarsen or disable unsupported mechanics. Save graph, tests and rules hash.

**7K risk, fallback and recovery.** Fall back to validated region or none. Save per-horizon artifact and evaluation masks.

**7L risk, fallback and recovery.** Back off to supported category. Preserve vocabulary, time bins and error distributions.

**7M risk, fallback and recovery.** Stop on invalid state, budget or no support. Save draw index, RNG policy and counts.

**7N risk, fallback and recovery.** Static table if animation is unavailable. Retain selected versions and timeline cursor.

**7O risk, fallback and recovery.** Retain deterministic analysis. Reuse report cache and reservation state.

**7P risk, fallback and recovery.** Keep baseline, record measured or blocked status separately per candidate.

<a id="r41-2524"></a>

### Detailed implementation · Phase 7 · R41 / 2524–2641

## 19. Phase 7 — Advanced Analytics and Statistical Models

**Priority:** P1 and P2<br>
**Original schedule target:** January 4–6

## Phase 7A — Historical benchmark and training infrastructure

- **Objective:** Prepare reproducible professional reference cohorts and model datasets.
- **Dependencies:** 1B–1D, 5D.
- **APIs and configuration:** Eligible Chiro exports, VCT Reference, Cito and other authorized historical statistical records.
- **Tasks:** Implement automatic eligible dataset acquisition, source-quality flags, missing-value handling, feature extraction, historical snapshots, cohort definition, training manifests and model versioning.
- **Deliverables:** Historical analysis pipeline, professional comparison cohorts and model registry.
- **Testing:** Duplicate matches, correlated upstream sources, missing regional economics, chronology violations and source-version changes.
- **Acceptance:** Training data can be reproduced from documented eligible sources without future information leakage.
- **UI deliverable** — Define cohort, sample, date and source-quality labels for professional comparisons.
- **UI test and acceptance** — Check eligibility and missing fields against the benchmark snapshot. The display data identifies limitations and withholds unsupported ratings.
- **Your action:** Supply ordinary supplementary API credentials when necessary.
- **Risks:** Insufficient samples and incomplete field coverage. Exclude ineligible observations per model.

## Phase 7B — Round Win Probability and Round Swing

- **Objective:** Estimate validated changes in round outcome probability.
- **Dependencies:** 7A, 4E, 5A.
- **APIs and configuration:** Historical round-state features and outcomes.
- **Tasks:** Train logistic regression baselines, evaluate stronger eligible models, calculate event-to-event probability changes, display validated results on the timeline and rank historical swing events.
- **Deliverables:** Round probability model, calibration report and Round Swing visualization.
- **Testing:** Chronological holdout, unseen series, missing economy, incomplete states and information leakage.
- **Acceptance:** Published probabilities satisfy the model-validation policy. Unsupported states display insufficient data.
- **UI deliverable** — Add a labeled probability series and signed Round Swing values to the replay timeline and event list.
- **UI test and acceptance** — Compare validated and unsupported states. Labels and time positions agree and insufficient data produces no plotted estimate.
- **Your action:** None.
- **Risks:** Leaking final outcomes through intermediate state fields.

## Phase 7C — Economy forecasting and purchase predictions

- **Objective:** Estimate opponent purchase tendencies and future economic scenarios.
- **Dependencies:** 5A–5C, 7A.
- **APIs and configuration:** Historical economic sequences and verified purchase classifications.
- **Tasks:** Implement historical conditional frequencies, multiclass purchase prediction, recovery forecasts and evidence-assisted equipment ranking.
- **Deliverables:** Opponent Buy Prediction, Economy Forecast and validated recommendation ranking.
- **Testing:** Different loss streaks, patch transitions, incomplete economies, low-frequency buys and unseen teams.
- **Acceptance:** Statistical estimates identify their model version, eligible sample and uncertainty. Unsupported probabilities are suppressed.
- **UI deliverable** — Show economy forecasts alongside clearly labeled historical values, uncertainty, model version and sample size.
- **UI test and acceptance** — Check sparse purchases in both palettes. Forecasts remain distinct from observations and unsupported predictions stay hidden.
- **Your action:** None.
- **Risks:** Class imbalance and historical patch drift.

## Phase 7D — Team style, match forecasts and composition modeling

- **Objective:** Extend tactical comparison with validated historical models.
- **Dependencies:** 5F–5G, 7A.
- **APIs and configuration:** Historical team, map, composition and player-performance features.
- **Tasks:** Implement style clustering, rolling trends, recent-versus-historical comparison, previous-season comparison, map and match logistic forecasts, composition ranking and optional LightGBM evaluation.
- **Deliverables:** Style Evolution, behavioral clusters, eligible match forecasts and advanced composition comparison.
- **Testing:** Roster changes, different seasons, unseen teams, clustered feature scaling and chronological evaluation.
- **Acceptance:** Clusters identify their defining metrics. Outcome estimates appear only after applicable validation.
- **UI deliverable** — Use aligned scales and explicit season, roster and validation labels for style, outcome and composition comparisons.
- **UI test and acceptance** — Switch eras and themes. Context follows each series and unvalidated forecasts remain unavailable.
- **Your action:** None.
- **Risks:** Stale historical patterns and overfitting.

## Phase 7E — Advanced pattern detection and highlight ranking

- **Objective:** Identify high-impact events and recurring performance changes.
- **Dependencies:** 4G, 5E, 7B–7D.
- **APIs and configuration:** Major events, validated swing model, existing VOD time indexes.
- **Tasks:** Implement multi-kill and clutch indexing, evidence-based highlight ranking, recurring mistake detection, trend changes and structured event collections.
- **Deliverables:** Ranked highlights, advanced recurring-pattern reports and navigable tactical events.
- **Testing:** Missing video indexes, unavailable probability models, repeated event evidence and overlapping highlights.
- **Acceptance:** Highlight rankings identify their scoring method. Events without video indexes remain accessible through structured replay.
- **UI deliverable** — Use a keyboard-navigable ranked list with scoring reasons, event links and video availability.
- **UI test and acceptance** — Open a highlight without a video timestamp. Its structured event remains reachable and rank is explained without a causal claim.
- **Your action:** None.
- **Risks:** Invalid causal attribution. Keep deterministic event significance separate from AI interpretation.

## Phase 7F — Optional secure Realtime enhancement

- **Objective:** Evaluate lower-latency notifications while retaining authenticated polling.
- **Dependencies:** 2F, 8-compatible security controls.
- **APIs and configuration:** Supabase Realtime and backend-mediated authorization.
- **Tasks:** Evaluate private event delivery, short-lived scoped subscriptions or backend-mediated notification delivery, account isolation, resource consumption and automatic polling fallback.
- **Deliverables:** Optional Realtime notification path and comparison report.
- **Testing:** Unauthorized subscriptions, revoked access, reconnect behavior, duplicated updates and provider quotas.
- **Acceptance:** Realtime is enabled only when it preserves server-managed credentials, access isolation and resource efficiency. Polling remains fully operational.
- **UI deliverable** — If secure Realtime qualifies, reuse the existing progress and notification components for both transports.
- **UI test and acceptance** — Force a reconnect and polling fallback. History, focus and announcements remain consistent without duplicate notifications.
- **Your action:** None.
- **Risks:** Browser credential exposure and unnecessary realtime resource usage. Retain backend-controlled access and the existing polling implementation.

### 19.1 Model validation standards

All predictive models follow the same release methodology.

| Requirement | Acceptance standard |
|---|---|
| Dataset separation | Group observations by series |
| Temporal split | 70% training, 15% validation, 15% testing |
| Probability-model sample | At least 200 independent series and 1,000 eligible observations |
| Baseline | Historical frequency or simpler applicable model |
| Log loss | Improve on baseline |
| Brier score | Improve on baseline |
| Expected calibration error | At most 0.05 |
| Leakage | No future or outcome-derived features |
| Subgroups | Evaluate applicable maps, patches, roles and regions |
| Reproducibility | Versioned datasets, features, parameters and random seeds |
| Documentation | Model card and evaluation report |
| Production inference | Versioned validated artifact only |

For non-probability models, use appropriate independent validation, including ranking quality, cohort stability, cluster stability and historical consistency.

Insufficient data or failed validation prevents publication of unsupported predictions. The full implementation and evaluation capability remains present.

### Phase 7 completion gate

Professional benchmarks and advanced statistical features have reproducible datasets, documented methods, tested inference interfaces and explicit validation outcomes.

---


<a id="r42-1751"></a>

### Complementary tasks and UI acceptance · Phase 7 · R42 / 1751–1776

### Phase 7 — Advanced Analytics and Statistical Models

**Priority:** P1 and P2

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **7A — Historical benchmark infrastructure** | 1B–1D, 5D, eligible statistical sources | Build source-quality flags, reproducible cohorts, historical snapshots, feature extraction, training manifests and model registry | Verify deduplication, missing observations and chronological separation | Supply ordinary supplementary credentials where required |
| **7B — Round Win Probability** | 7A, 4E, 5A | Train baselines, evaluate eligible stronger models and calculate Round Swing | Verify calibration, chronological holdout and outcome leakage prevention | None. Withhold unvalidated estimates |
| **7C — Economy forecasting** | 5A–5C, 7A | Build conditional frequencies, purchase classification prediction, recovery forecasting and statistical ranking | Verify imbalanced categories, patch changes and sparse purchases | None. Preserve confidence information |
| **7D — Style and outcome modeling** | 5F–5G, 7A | Implement style evolution, previous-season comparison, clustering, match/map forecasts and composition ranking | Test roster changes, cluster stability and unseen teams | None. Prevent historical overfitting |
| **7E — Advanced pattern detection** | 4G, 5E, 7B–7D | Build event significance, clutch and multi-kill collections, trend changes, recurring mistake detection and highlight ranking | Verify unavailable models and missing video timestamps preserve structured navigation | None. Separate significance from causal claims |
| **7F — Optional secure Realtime** | 2F | Evaluate backend-controlled secure notifications and compare with polling | Verify isolation, revocation, reconnect and resource usage. Retain polling fallback | None. Prevent credential exposure |

| Sub-phase | UI task and deliverable | Test and acceptance condition |
|---|---|---|
| 7A | Define cohort, sample, date and source-quality labels for professional comparisons. | Check eligibility and missing fields against the benchmark snapshot. The display data identifies limitations and withholds unsupported ratings. |
| 7B | Add a labeled probability series and signed Round Swing values to the replay timeline and event list. | Compare validated and unsupported states. Labels and time positions agree and insufficient data produces no plotted estimate. |
| 7C | Show economy forecasts alongside clearly labeled historical values, uncertainty, model version and sample size. | Check sparse purchases in both palettes. Forecasts remain distinct from observations and unsupported predictions stay hidden. |
| 7D | Use aligned scales and explicit season, roster and validation labels for style, outcome and composition comparisons. | Switch eras and themes. Context follows each series and unvalidated forecasts remain unavailable. |
| 7E | Use a keyboard-navigable ranked list with scoring reasons, event links and video availability. | Open a highlight without a video timestamp. Its structured event remains reachable and rank is explained without a causal claim. |
| 7F | If secure Realtime qualifies, reuse the existing progress and notification components for both transports. | Force a reconnect and polling fallback. History, focus and announcements remain consistent without duplicate notifications. |

**Phase completion gate:** Eligible statistical models have reproducible training and evaluation evidence, with unsupported outcomes clearly documented.

---


<a id="phase-8"></a>

## W8 · Phase 8 · Verification and deployment rehearsal · PLANNED

| Package and objective | Priority | Direct dependencies | Inputs and method | Reuse, tasks and outputs | Specific check and evidence |
|---|---|---|---|---|---|
| **8A** Complete functional integration | P0 | 1F, 2F, 3E, 4G, 5G, 6F, 7E, 7F, 7O, 7P | D I • all permitted modules and scopes | Cross-view acceptance suite, documented API and schema compatibility | Exercise E2E-01–67 at the applicable stage and every completed service together. Pending 8A |
| **8B** Security and credential exposure audit | P0 | 2A, 2B, 6A, 6B, 8A | I O • identities and policies | Isolation, redaction and exposure audit across routes and exports | Test cross-owner denials and stale links without disclosing private data. Pending 8B |
| **8C** Full workload and monthly capacity benchmarks | P0 | 8A, 8B | O • counters, budgets and paired real samples | Workload matrix, deployment and browser measurements | Retain original limits with inference, simulation and export included. Pending 8C |
| **8D** Data quality and analytical correctness audit | P0 | 4G, 5G, 6F, 7E, 7O, 7P, 8A | U V • reference observations and calculations | Independent analytical audit and regression evidence | Reproduce metrics, effects and uncertainty, test degraded coverage. Record the V2 coach protocol and separate verdicts. Pending 8D |
| **8E** Source licensing and production data review | P0 | 1B, 1C, 1D, 1E, 6C, 7A, 8A | S I • effective source rules and audience | Review export, AI, training and data inventory | Deny unsupported combinations and expire derivatives. Pending 8E |
| **8G** Independent prediction and simulation release gate | P0 | 8C, 8D, 8E | V O • model cards, real test support and resource reports | Independently replay evaluation and simulations, inspect inference artifacts and publish release eligibility matrix | Verify every task and subgroup fallback, drift, latency, disabled domains, reproducible seeds and blocked exports. Pending 8G |
| **8F** Deployment rehearsal and recovery | P0 | 8A, 8B, 8C, 8D, 8E, 8G | I O • migrations and restore manifests | Rehearse backward-compatible deployment and restore using separate Preview | Compare pre/post rollback evidence, registry, roles and appearance. Rehearse O2 and track unresolved external checks. Pending 8F |

**8G risk, fallback and recovery.** Keep failed tasks unavailable. Save per-task verdicts, blockers and signed-off candidate manifest.

<a id="r41-2642"></a>

### Detailed implementation · Phase 8 · R41 / 2642–2759

## 20. Phase 8 — Integration, Optimization and Release Verification

**Priority:** P0<br>
**Original schedule target:** January 6–9

## Phase 8A — Complete functional integration

- **Objective:** Verify all modules operate as one coherent application.
- **Dependencies:** Phases 1–7.
- **APIs and configuration:** All configured application and provider APIs.
- **Tasks:** Exercise complete user journeys, validate independent samples, verify evidence links, synchronize charts and replay states and test progressive analytical updates.
- **Deliverables:** End-to-end test suite and cross-module verification report.
- **Testing:** Two-team selection, advanced job submission, browser closure, replay, death inspection, economy comparison, AI report generation and evidence navigation.
- **Acceptance:** Every retained feature is reachable through normal navigation and respects the selected scope.
- **UI deliverable** — Check navigation, appearance, accessibility and visual consistency across all delivered routes. Document local and hosted results for both themes.
- **UI test and acceptance** — Verify keyboard-only journeys, contrast, reflow, system changes and visual consistency. Resolve clipped controls, obscured focus indicators and mixed themes.
- **Your action:** Configure any outstanding ordinary provider keys needed for live verification.
- **Risks:** Inconsistent filter state and stale cross-module results.

## Phase 8B — Security and credential exposure audit

- **Objective:** Verify the complete server-side credential policy.
- **Dependencies:** 2A–2B, 6A–6B, 8A.
- **APIs and configuration:** Local, preview and production-equivalent environment configuration.
- **Tasks:** Inspect frontend builds, browser requests, API responses, database tables, logs, repository history, source maps, deployment artifacts, errors and protected routes.
- **Deliverables:** Credential isolation audit, access-control tests and sanitized security report.
- **Testing:** Remove one provider key at a time, revoke active codes, test cross-code access, replay internal requests and inspect administrative controls.
- **Acceptance:** Zero provider credential exposure. No BYOK fields or credential-management routes. Missing provider configuration affects only dependent features.
- **UI deliverable** — Include appearance storage, rendered errors, tooltips and administrative controls in the credential and access audit.
- **UI test and acceptance** — Inspect saved values and revoked sessions in each theme. The preference contains only an allowed mode and cannot restore protected content.
- **Your action:** None.
- **Risks:** Accidental build-time environment substitution or error logging.

## Phase 8C — Full workload and monthly capacity benchmarks

- **Objective:** Repeat Phase 0E with every completed analytical component.
- **Dependencies:** 8A–8B.
- **APIs and configuration:** Vercel preview, Supabase Free, real historical workloads and configured providers.
- **Tasks:** Measure complete cold and warm analyses, incremental processing, full replay, ten-player inspection, utility, death patterns, economy, player profiles, AI support overhead and concurrent sessions.
- **Deliverables:** Final benchmark suite, resource projections, real-data reports and optimization records.
- **Testing:** All four independent workload sizes, complete ten-match samples, interrupted processing, polling, cache sharing and duplicate jobs.
- **Acceptance:** Every required complete workload independently supports the mandatory 100-analysis monthly CPU baseline and fits other free-tier constraints.
- **UI deliverable** — Measure dashboard, search, inspection, replay, progress and notification performance in both themes against existing targets.
- **UI test and acceptance** — Check request counts and resource use during theme changes. All existing latency, payload, memory, capacity and free-tier limits still apply.
- **Your action:** None apart from required provider configuration.
- **Risks:** Completed modules may increase CPU substantially. Optimize shared extraction, serialization, incremental aggregation and deployment dependencies before retesting.

### Performance acceptance targets

| Measurement | Target |
|---|---:|
| Cached dashboard p95 | Under 2 seconds |
| Cached match search p95 | Under 500 ms |
| Cached kill snapshot p95 | Under 500 ms |
| Local hover response | Under 100 ms |
| Job submission acknowledgment | Under 1 second |
| Normal visible completion notification | Within approximately 5 seconds of the next eligible poll |
| Processing step duration | Under 60 seconds |
| Processing memory | Below 1 GB |
| Replay response target | At most 512 KiB per page |
| Preferred Python bundle | Below 200 MB |
| Maximum Python bundle | Within applicable Vercel limit |
| Mandatory monthly capacity | At least 100 independently at each workload size |
| Optimization capacity | 500 |
| Stretch capacity | 1,000 |

## Phase 8D — Data quality and analytical correctness audit

- **Objective:** Verify reproducibility and the absence of fabricated data.
- **Dependencies:** 4A–7E.
- **APIs and configuration:** Versioned real-data samples and independent reference calculations.
- **Tasks:** Audit formulas, time selection, weighted statistics, position uncertainty, economic classifications, role benchmarks, model calibration and AI evidence links.
- **Deliverables:** Analytical correctness report and regression dataset definition.
- **Testing:** Independent reference passes, zero denominators, missing fields, invalid coordinates, conflicting results and incomplete samples.
- **Acceptance:** Every published metric can be traced to eligible source evidence and reproduced through deterministic algorithms.
- **UI deliverable** — Compare chart labels, tables, overlays and reports with the same underlying evidence in each palette.
- **UI test and acceptance** — Check partial records and uncertain positions. Displayed values, units, dates, sample sizes and confidence agree across representations.
- **Your action:** None.
- **Risks:** Inconsistent definitions across modules. Use the shared metric registry.

## Phase 8E — Source licensing and production data review

- **Objective:** Address confirmed deployment and retention restrictions without reducing technical functionality based on speculative concerns.
- **Dependencies:** 1B–1E, 6C, 7A, 8A.
- **APIs and configuration:** Current provider terms, source configuration and deployment artifact inventory.
- **Tasks:** Verify local and hosted processing rules, cloud persistence, permitted audience display, AI data handling, training restrictions, source retention and public repository exclusions.
- **Deliverables:** Source usage matrix, production data configuration and retention documentation.
- **Testing:** Restricted source export attempts, invalid synchronization payloads, expired records, accidental raw telemetry persistence and deployment artifact scans.
- **Acceptance:** Confirmed restrictions are enforced at the applicable data operation. All planned application modules remain implemented.
- **UI deliverable** — Review visible evidence, fallback messages and captured UI examples against source and audience permissions.
- **UI test and acceptance** — Test unavailable and restricted records. Labels, tooltips and screenshots disclose no restricted content and eligible views remain usable.
- **Your action:** None. No additional GRID permissions or special third-party access requests.
- **Risks:** A provider may restrict a particular processing or storage route. Use eligible ordinary sources and permitted execution paths while reporting unresolved live-data coverage honestly.

The [GRID Starter license](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/main/LICENSE.md) governs the supplied files, metadata and reconstructable derivatives. Its hackathon-period terms must be reflected in the release configuration and migration plan.

## Phase 8F — Deployment rehearsal and recovery

- **Objective:** Verify reproducible installation, rollback and continued operation.
- **Dependencies:** 8A–8E.
- **APIs and configuration:** Vercel preview, Supabase Free and private configuration.
- **Tasks:** Rehearse clean installation, migration, configuration, preview deployment, checkpoint recovery, environment separation, rollback and restoration.
- **Deliverables:** Deployment runbook, rollback runbook and release candidate.
- **Testing:** Failed migration, missing provider, interrupted deployment, invalid environment, database unavailability and previous-version recovery.
- **Acceptance:** The release candidate can be deployed and rolled back using documented procedures without exposing secrets or losing committed eligible results.
- **UI deliverable** — Include first paint, saved preferences and keyboard navigation in the existing preview and recovery rehearsal.
- **UI test and acceptance** — Check clean and returning browsers after restoration. Login and the dashboard resolve the expected theme with usable controls.
- **Your action:** None for rehearsal.
- **Risks:** Database incompatibility during rollback. Use incremental backward-compatible migrations.

### Phase 8 completion gate

The full application passes functional, security, analytical, deployment and resource verification.

Outstanding live provider coverage and any failed measurement remain explicitly documented.

---


<a id="r42-1777"></a>

### Complementary tasks and UI acceptance · Phase 8 · R42 / 1777–1817

### Phase 8 — Integration and Optimization

**Priority:** P0

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **8A — Functional integration** | Phases 1–7 | Verify complete user journeys, independent samples, evidence navigation and synchronized components | Every planned module is reachable and respects its scope | Supply outstanding ordinary keys for live testing |
| **8B — Security audit** | 2A–2B, 6A–6B, 8A | Inspect credentials, sessions, RLS, frontend, logs, repository history and internal endpoints | Zero provider credential exposure. Removing one key affects only its integration | None. Inspect accidental build-time secret inclusion |
| **8C — Full capacity verification** | 8A–8B | Repeat all real workloads with completed features, replay, economy, AI overhead and concurrency | Independently verify 100 monthly uncached workloads at each size within free-tier limits | None. Optimize and retest measured bottlenecks |
| **8D — Analytical correctness** | 4A–7E | Audit formulas, timestamps, uncertainty, economics, benchmarks, evidence and model outputs | Every reported numerical metric is reproducible from eligible evidence | None. Resolve contradictory definitions |
| **8E — Production source review** | 1B–1E, 6C, 7A | Confirm source handling, audience display, retention, cloud storage, AI processing and repository exclusions | Confirmed restrictions apply to relevant operations. Preserve all implemented features | None. No special GRID requests |
| **8F — Deployment rehearsal** | 8A–8E | Rehearse installation, migration, preview deployment, recovery, rollback and management-document consistency | Reproducible clean deployment and rollback. All six management files match actual release status | None. Preserve compatible migrations |

| Sub-phase | UI task and deliverable | Test and acceptance condition |
|---|---|---|
| 8A | Check navigation, appearance, accessibility and visual consistency across all delivered routes. Document local and hosted results for both themes. | Verify keyboard-only journeys, contrast, reflow, system changes and visual consistency. Resolve clipped controls, obscured focus indicators and mixed themes. |
| 8B | Include appearance storage, rendered errors, tooltips and administrative controls in the credential and access audit. | Inspect saved values and revoked sessions in each theme. The preference contains only an allowed mode and cannot restore protected content. |
| 8C | Measure dashboard, search, inspection, replay, progress and notification performance in both themes against existing targets. | Check request counts and resource use during theme changes. All existing latency, payload, memory, capacity and free-tier limits still apply. |
| 8D | Compare chart labels, tables, overlays and reports with the same underlying evidence in each palette. | Check partial records and uncertain positions. Displayed values, units, dates, sample sizes and confidence agree across representations. |
| 8E | Review visible evidence, fallback messages and captured UI examples against source and audience permissions. | Test unavailable and restricted records. Labels, tooltips and screenshots disclose no restricted content and eligible views remain usable. |
| 8F | Include first paint, saved preferences and keyboard navigation in the existing preview and recovery rehearsal. | Check clean and returning browsers after restoration. Login and the dashboard resolve the expected theme with usable controls. |

Final performance targets remain:

| Measurement | Acceptance target |
|---|---:|
| Cached dashboard p95 | Under 2 seconds |
| Cached search p95 | Under 500 ms |
| Cached kill snapshot p95 | Under 500 ms |
| Hover response | Under 100 ms |
| Job acknowledgment | Under 1 second |
| Processing step | Under 60 seconds |
| Processing memory | Below 1 GB |
| Replay page | At most 512 KiB target |
| Preferred Python bundle | Below 200 MB |
| Required CPU capacity | 100 at each workload size |

**Phase completion gate:** Functional, security, analytical, deployment, documentation and resource verification complete with reproducible evidence.

---


<a id="phase-9"></a>

## W9 · Phase 9 · Submission and transition · PLANNED

| Package and objective | Priority | Direct dependencies | Inputs and method | Reuse, tasks and outputs | Specific check and evidence |
|---|---|---|---|---|---|
| **9A** Complete English documentation | P0 | 8F | A–O • release inventory | English setup, API, analytical, model, briefing and PDF guides | Reproduce from clean setup and trace a finding. Pending 9A |
| **9B** JetBrains records and hackathon methodology | P0 | 8F, 0A | A • dated genuine IDE evidence | Consolidate methodology and sanitized screenshots | Trace actual tooling claims and remove restricted details. Pending 9B |
| **9C** Public repository and approved production release | P0 | 8F, 9A, 9B | I O • approved destinations and grants | Authorized public original code and judge release | Verify clean clone, migrations, gated outputs and judge access. Require O2 on the exact authorized URL. Pending 9C |
| **9D** Demonstration video and Devpost submission | P0 | 9A, 9B, 9C | D • authorized Cloud9 evidence | Demo, Devpost and verified links | Verify English under three minutes, legibility and credible evidence. Repeat the independent access check before submission. Pending 9D |
| **9E** Judging-period operations | P0 | 9C, 9D | O • dated usage and health | Judging incident log, monitoring and fallbacks | Check code-only access throughout judging with optional outages. Retain uninterrupted free access through the judging cutoff. Pending 9E |
| **9F** Post-hackathon data migration | P0 | 9E | S I • expiry and descendants | Invalidate, migrate and rebuild eligible independent artifacts | Check expired sources cannot return after rollback and reconcile all 78. Pending 9F |

<a id="r41-2760"></a>

### Detailed implementation · Phase 9 · R41 / 2760–2878

## 21. Phase 9 — Submission, Deployment and Post-Hackathon Transition

**Priority:** P0<br>
**Original schedule target:** January 9–11, followed by judging and migration

## Phase 9A — Complete English documentation

- **Objective:** Make the project understandable, reproducible and judge-accessible.
- **Dependencies:** All completed technical phases.
- **APIs and configuration:** Documentation examples with placeholder credentials only.
- **Tasks:** Complete README, Windows installation, environment setup, database migrations, Cron configuration, Vault setup, local processing, testing, synchronization, API reference, metric definitions, model documentation and troubleshooting.
- **Deliverables:** Complete English documentation package.
- **Testing:** Follow setup instructions in a clean environment and cross-reference every required variable and migration.
- **Acceptance:** A developer can reproduce the environment without receiving private credentials or manually preparing historical matches.
- **UI deliverable** — Document the semantic tokens, shared components, appearance behavior, keyboard controls and chart legends in English.
- **UI test and acceptance** — Follow the judge instructions from a clean browser. A reader can choose a theme, inspect a comparison and return from replay.
- **Your action:** None.
- **Risks:** Documentation drift. Validate instructions against the final release candidate.

## Phase 9B — JetBrains records and hackathon methodology

- **Objective:** Demonstrate genuine use of qualifying development tools and explain the technical approach.
- **Dependencies:** Development records collected from 0A onward.
- **APIs and configuration:** Actual JetBrains development artifacts.
- **Tasks:** Consolidate dated development records, sanitized IDE configurations, debugging evidence, profiling results, screenshots and descriptions of actual JetBrains-assisted work.
- **Deliverables:** JetBrains usage record, methodology write-up and optional AI workflow showcase.
- **Testing:** Verify supporting materials correspond to actual completed work and contain no credentials or restricted data.
- **Acceptance:** The project demonstrates credible JetBrains usage and clearly explains the coaching problem and technical solution.
- **UI deliverable** — Include sanitized examples of the actual themed interface in the methodology and development evidence.
- **UI test and acceptance** — Check that captures match verified product behavior and exclude private credentials, access codes and restricted data.
- **Your action:** Provide any owner-held screenshots or records of JetBrains activity that occurred outside the recorded workspace.
- **Risks:** Incomplete historical evidence. Record activity continuously and never manufacture development records.

## Phase 9C — Public repository and approved production release

- **Objective:** Prepare a publicly reviewable source repository and working hosted application.
- **Dependencies:** 8F, 9A–9B.
- **APIs and configuration:** GitHub, Vercel Hobby, Supabase Free and owner-provided server environments.
- **Tasks:** Review repository history, exclude private files, include an appropriate open-source license for original code, publish installation instructions, configure production resources, apply migrations, deploy and verify judge access.
- **Deliverables:** Public repository, approved production URL and judge testing instructions.
- **Testing:** Clean public clone, anonymous repository inspection, credential scans, judge-code login, full application journey and hosted smoke tests.
- **Acceptance:** Public source contains the required original code and instructions while excluding restricted datasets and credentials. The hosted application works through access-code authentication.
- **UI deliverable** — Include appearance and keyboard checks in the judge smoke test for an explicitly authorized release.
- **UI test and acceptance** — Verify Dark on first visit, restored choices and code-only access for judges. The existing publication and deployment approvals still apply.
- **Your action:** Explicitly authorize production deployment and external publication before those actions occur. Supply production environment variables.
- **Risks:** Accidental disclosure and production configuration mismatch.

The proposed license for original application code is MIT. Third-party materials retain their respective licenses.

## Phase 9D — Demonstration video and Devpost submission

- **Objective:** Deliver a concise, convincing demonstration of the complete application.
- **Dependencies:** 9A–9C.
- **APIs and configuration:** Working application, public YouTube demonstration and Devpost submission.
- **Tasks:** Prepare an English demonstration, capture genuine product behavior, produce a video under three minutes, complete the submission description and verify all links.
- **Deliverables:** Public demonstration video, submission text, methodology, repository URL, working application URL and judge instructions.
- **Testing:** Video duration, accessible links, audio clarity, English presentation, genuine analytical evidence and clean test-session authentication.
- **Acceptance:** Submission satisfies the official requirements and demonstrates at least one useful evidence-backed Cloud9 tactical insight.
- **UI deliverable** — Use readable captures of the working comparison, replay and report interfaces in the English demonstration.
- **UI test and acceptance** — Review the final video at playback size. Labels, evidence and uncertainty remain legible within the existing time limit.
- **Your action:** Complete owner-controlled publication and submission actions or expressly authorize them.
- **Risks:** Last-minute upload delays, inaccessible links and missing required materials.

### Proposed demonstration structure

| Time | Content |
|---|---|
| 0:00–0:15 | Coaching problem and product introduction |
| 0:15–0:35 | Select Cloud9 and an opponent |
| 0:35–0:55 | Latest Actual, Latest Complete and evidence coverage |
| 0:55–1:20 | Utility heatmaps and Operator tendencies |
| 1:20–1:45 | Kill Moment replay and Death Analysis |
| 1:45–2:05 | Economy and individual player intelligence |
| 2:05–2:30 | AI counter-strategy and supporting evidence |
| 2:30–2:45 | Automatic processing and technical architecture |
| 2:45–2:55 | JetBrains contribution and closing |

The official [submission requirements](https://cloud9.devpost.com/rules) include a public open-source repository, working application, explanation of JetBrains usage, methodology and publicly accessible demonstration video.

The [Category 1 requirements](https://cloud9.devpost.com/details/submission-specifics) emphasize useful visual tactical intelligence supported by genuine evidence.

## Phase 9E — Judging-period operations

- **Objective:** Maintain stable, free judge access through the official judging period.
- **Dependencies:** 9C–9D.
- **APIs and configuration:** Production monitoring, valid judge codes and current provider configuration.
- **Tasks:** Monitor availability, CPU, database utilization, authenticated access, AI spending, queue recovery and provider failures. Maintain judging instructions.
- **Deliverables:** Operational monitoring records and judging-period incident procedures.
- **Testing:** Judge login, expiring sessions, ordinary provider outages, exhausted optional budgets and completed background jobs.
- **Acceptance:** Judges can access the working application using the supplied access code throughout the required period.
- **UI deliverable** — Include appearance, navigation and job feedback in judging-period access checks.
- **UI test and acceptance** — Verify that a judge can reach results and read completion or failure notices in either theme.
- **Your action:** Maintain necessary owner-managed API credentials and spending configuration.
- **Risks:** Free-tier exhaustion and unavailable third-party providers. Preserve basic and cached functionality with transparent provider status.

Official judging is scheduled from January 27, 2027, at 3 PM PT through February 3, 2027, at 3 PM PT. The final submission deadline is January 12 at 11 AM PT. [Official dates and rules](https://cloud9.devpost.com/rules)

## Phase 9F — Post-hackathon data migration

- **Objective:** Transition the application to independently eligible continuing data sources.
- **Dependencies:** 9E and the applicable end of the licensed data-use period.
- **APIs and configuration:** GRID Open Access and continuing authorized supplementary providers.
- **Tasks:** Identify affected data, disable expired source access, invalidate dependent results, stop expired training and inference artifacts, remove affected active caches, migrate eligible analytical records and rebuild affected indexes and models.
- **Deliverables:** Post-hackathon migration utility, migration report, updated source configuration and clean continuing-operation verification.
- **Testing:** Simulated expiration, stale evidence retrieval, expired model loading, unaffected source operation and rollback safety.
- **Acceptance:** Continuing application operations cannot use expired source material or dependent restricted artifacts. Independently eligible features and data remain operational.
- **UI deliverable** — Retest affected screens and evidence links after source expiration and migration.
- **UI test and acceptance** — Check both themes. Expired evidence disappears, unavailable states explain gaps and eligible analyses remain navigable.
- **Your action:** No special GRID application is required.
- **Risks:** Hidden dependencies on historical data. Maintain complete source-to-result lineage and automated invalidation from Phase 1.

### Phase 9 completion gate

The initial delivery gate requires an approved working deployment, complete English documentation, public source repository, genuine JetBrains record and valid hackathon submission materials.

The operational gate additionally requires continued judge access and the documented post-hackathon transition.

---


<a id="r42-1818"></a>

### Complementary tasks and UI acceptance · Phase 9 · R42 / 1818–1851

### Phase 9 — Submission and Post-Hackathon Transition

**Priority:** P0

| ID and objective | Dependencies and external configuration | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **9A — Complete English documentation** | Completed technical phases | Prepare setup, environment, migrations, Cron, Vault, API, methodology, testing, synchronization, troubleshooting and the six management documents | Verify clean installation and comprehensive documentation consistency | None. Prevent documentation drift |
| **9B — JetBrains and methodology records** | 0A onward | Consolidate genuine IDE use, profiling, debugging, sanitized screenshots and methodology | Verify actual work supports the recorded claims and no restricted information appears | Supply owner-held genuine records where applicable |
| **9C — Approved production release** | 8F, 9A–9B | Prepare public original-source repository, appropriate license, production deployment, judge codes and release documentation | Clean clone, hosted smoke tests, artifact review and judge access verification | Explicit production and publication authorization required |
| **9D — Demonstration and submission** | 9A–9C | Produce English video under three minutes, Devpost description, methodology and working links | Demonstrate genuine tactical evidence and validate all links | Complete or expressly authorize publication and submission |
| **9E — Judging operations** | 9C–9D | Maintain judge access, monitor resources, resolve outages and preserve operational records | Verify judge access and background processing throughout judging | Maintain provider configuration and spending limits |
| **9F — Post-hackathon migration** | 9E, applicable data-use expiration | Invalidate expired source dependencies, migrate eligible records, rebuild applicable indexes and models and finalize documentation | Verify continuing operation without expired data and reconcile all 78 completion records | No special GRID application required |

| Sub-phase | UI task and deliverable | Test and acceptance condition |
|---|---|---|
| 9A | Document the semantic tokens, shared components, appearance behavior, keyboard controls and chart legends in English. | Follow the judge instructions from a clean browser. A reader can choose a theme, inspect a comparison and return from replay. |
| 9B | Include sanitized examples of the actual themed interface in the methodology and development evidence. | Check that captures match verified product behavior and exclude private credentials, access codes and restricted data. |
| 9C | Include appearance and keyboard checks in the judge smoke test for an explicitly authorized release. | Verify Dark on first visit, restored choices and code-only access for judges. The existing publication and deployment approvals still apply. |
| 9D | Use readable captures of the working comparison, replay and report interfaces in the English demonstration. | Review the final video at playback size. Labels, evidence and uncertainty remain legible within the existing time limit. |
| 9E | Include appearance, navigation and job feedback in judging-period access checks. | Verify that a judge can reach results and read completion or failure notices in either theme. |
| 9F | Retest affected screens and evidence links after source expiration and migration. | Check both themes. Expired evidence disappears, unavailable states explain gaps and eligible analyses remain navigable. |

Submission materials must satisfy the [official hackathon rules](https://cloud9.devpost.com/rules) and [Category 1 requirements](https://cloud9.devpost.com/details/submission-specifics).

The final demonstration should present genuine Cloud9 scouting evidence, utility analysis, equipment tendencies, interactive replay, economy intelligence and counter-strategy recommendations.

Judging is scheduled for January 27 through February 3, 2027.

The post-hackathon transition must account for the applicable [GRID Starter data license](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/main/LICENSE.md).

**Phase completion gate:** Approved release, required submission materials, maintained judge access and documented continuing-operation migration.

---


<a id="register"></a>

## Requirement traceability and verification

The inherited register below preserves all 371 IDs, original assignments and statuses as of 3E. The 44 partial records are shared obligations. 161 remain PLANNED including conditional REQ-AI-003 at the old 0E location. 166 are COMPLETED for their accepted scope. No current availability is inferred from a fulfilled conditional requirement. Supplemental assignments follow in Q. REQ-CORE-003 records a fulfilled earlier stop. C01 controls current authority.

| ID | Requirement | Assigned | Verification |
|---|---|---|---|
| REQ-DATA-001 | Automatic GRID repository discovery | 0B | COMPLETED |
| REQ-CACHE-001 | Cache lookup before every download | 0B, 1D | COMPLETED |
| REQ-REPLAY-001 | Complete interactive 2D replay | 4E | PLANNED |
| REQ-KILL-001 | Ten-player kill inspection | 4F | PLANNED |
| REQ-CRED-001 | Server-only provider credentials | 0A, 2B, 8B | PARTIALLY_COMPLETED |
| REQ-MGMT-001 | Update and validate all six files per handoff | 0A–9F | PARTIALLY_COMPLETED |
| REQ-CORE-001 | Use the verified PyCharm virtual environment exclusively and reuse compatible tools | 0A | COMPLETED |
| REQ-CORE-002 | Use local npm packages and keep PostgreSQL and caches on D: | 0A | COMPLETED |
| REQ-CORE-003 | Stop at Phase 0, no purchases or production release | 0A–0E | COMPLETED |
| REQ-TEST-001 | Real GRID evidence, separate preview measurements, no fabricated results | 0A–0E | COMPLETED |
| REQ-DATA-002 | Local project foundation | 0A | COMPLETED |
| REQ-UI-001 | Initialize the React, TypeScript and Vite frontend. | 0A | COMPLETED |
| REQ-CORE-004 | Initialize FastAPI and the shared Python processing package. | 0A | COMPLETED |
| REQ-CORE-005 | Configure isolated Python and Node dependencies. | 0A | COMPLETED |
| REQ-HACK-001 | Prepare native PostgreSQL and versioned migrations. | 0A | COMPLETED |
| REQ-UI-002 | Establish frontend and backend configuration validation. | 0A | COMPLETED |
| REQ-CRED-002 | Implement owner-managed environment-variable loading. | 0A | COMPLETED |
| REQ-CRED-003 | Create `.env.example`. | 0A | COMPLETED |
| REQ-DEPLOY-001 | Configure Git and deployment exclusions. | 0A | COMPLETED |
| REQ-DATA-003 | Create the external data-directory layout. | 0A | COMPLETED |
| REQ-CRED-004 | Implement structured logging with credential redaction. | 0A | COMPLETED |
| REQ-DATA-004 | Introduce source-handling configuration in application code. | 0A | COMPLETED |
| REQ-RESOURCE-001 | Establish CPU, duration, memory and bandwidth instrumentation. | 0A | COMPLETED |
| REQ-TEST-002 | Prepare local startup, shutdown, migration and verification commands. | 0A | COMPLETED |
| REQ-AI-001 | Record actual JetBrains usage from the beginning of development. | 0A | COMPLETED |
| REQ-UI-003 | Automatic acquisition | 0B | COMPLETED |
| REQ-DATA-005 | Implement GitHub repository revision discovery. | 0B | COMPLETED |
| REQ-DATA-006 | Retrieve the complete lightweight file manifest. | 0B | COMPLETED |
| REQ-DATA-007 | Handle truncated repository tree responses. | 0B | COMPLETED |
| REQ-TEAM-001 | Parse essential match, team, tournament and game metadata. | 0B | COMPLETED |
| REQ-PLAYER-001 | Resolve additional player and roster metadata lazily. | 0B | COMPLETED |
| REQ-UTILITY-001 | Index event and ability supplement availability. | 0B | COMPLETED |
| REQ-TEAM-002 | Establish stable team and series identities. | 0B | COMPLETED |
| REQ-FILTER-001 | Implement bounded candidate searching. | 0B | COMPLETED |
| REQ-JOB-001 | Persist search continuation cursors. | 0B | COMPLETED |
| REQ-DATA-008 | Implement selective compressed downloads. | 0B | COMPLETED |
| REQ-DATA-009 | Implement Range-based resumption. | 0B | COMPLETED |
| REQ-CACHE-002 | Implement cache capacity enforcement. | 0B | COMPLETED |
| REQ-DATA-010 | Validate downloaded files. | 0B | COMPLETED |
| REQ-CORE-006 | Detect revision changes and invalidate affected dependencies. | 0B | COMPLETED |
| REQ-DATA-011 | Shared analytical processing | 0C | COMPLETED |
| REQ-DATA-012 | Implement streaming Zstandard decompression. | 0C | COMPLETED |
| REQ-SEC-001 | Normalize event sessions and sequence ordering. | 0C | COMPLETED |
| REQ-PLAYER-002 | Reconstruct complete and partial player states. | 0C | COMPLETED |
| REQ-DATA-013 | Extract match results. | 0C | COMPLETED |
| REQ-MAP-001 | Extract maps and rounds. | 0C | COMPLETED |
| REQ-PLAYER-003 | Extract player statistics. | 0C | COMPLETED |
| REQ-ECON-001 | Extract economic observations. | 0C | COMPLETED |
| REQ-UTILITY-002 | Extract ability usage. | 0C | COMPLETED |
| REQ-FILTER-002 | Extract position samples. | 0C | COMPLETED |
| REQ-KILL-002 | Extract kill and death events. | 0C | COMPLETED |
| REQ-AI-002 | Capture available pre-event and post-event states. | 0C | COMPLETED |
| REQ-DATA-014 | Implement component dependency planning. | 0C | COMPLETED |
| REQ-JOB-002 | Implement logical checkpoints. | 0C | COMPLETED |
| REQ-DATA-015 | Compare shared streaming results with independent processing passes. | 0C | COMPLETED |
| REQ-UI-004 | Connect a minimal frontend selection to a real statistical result and supporting event. | 0C | COMPLETED |
| REQ-TEST-003 | Early serverless compatibility test | 0D | COMPLETED |
| REQ-DEPLOY-002 | Prepare a minimal secure Vercel preview. | 0D | COMPLETED |
| REQ-DEPLOY-003 | Configure an isolated Supabase Free database. | 0D | COMPLETED |
| REQ-HACK-002 | Apply baseline private-schema migrations. | 0D | COMPLETED |
| REQ-DATA-016 | Configure server-side database connectivity. | 0D | COMPLETED |
| REQ-SEC-002 | Implement initial access-code authentication. | 0D | COMPLETED |
| REQ-JOB-003 | Implement PostgreSQL job insertion. | 0D | COMPLETED |
| REQ-JOB-004 | Implement immediate database dispatch. | 0D | COMPLETED |
| REQ-JOB-005 | Configure independent one-minute Cron recovery. | 0D | COMPLETED |
| REQ-SEC-003 | Implement authenticated FastAPI dispatch. | 0D | COMPLETED |
| REQ-JOB-006 | Implement transactional step claiming. | 0D | COMPLETED |
| REQ-JOB-007 | Persist compact checkpoints and results. | 0D | COMPLETED |
| REQ-SEC-004 | Implement authenticated polling. | 0D | COMPLETED |
| REQ-REPLAY-002 | Retrieve a bounded replay window. | 0D | COMPLETED |
| REQ-TEST-004 | Test concurrent requests. | 0D | COMPLETED |
| REQ-DEPLOY-004 | Measure deployment package size. | 0D | COMPLETED |
| REQ-DATA-017 | Exercise real cloud-compatible historical and ordinary API responses. | 0D | COMPLETED |
| REQ-RESOURCE-002 | Capacity validation | 0E | COMPLETED |
| REQ-DATA-018 | Cold analysis. | 0E | COMPLETED |
| REQ-DATA-019 | Warm analysis. | 0E | COMPLETED |
| REQ-DATA-020 | Incremental expansion from 1 to 3 matches. | 0E | COMPLETED |
| REQ-DATA-021 | Incremental expansion from 3 to 5 matches. | 0E | COMPLETED |
| REQ-DATA-022 | Incremental expansion from 5 to 10 matches. | 0E | COMPLETED |
| REQ-FILTER-003 | Filter-only recalculation. | 0E | COMPLETED |
| REQ-SEC-005 | Shared results across multiple access codes. | 0E | COMPLETED |
| REQ-DATA-023 | Concurrent duplicate requests. | 0E | COMPLETED |
| REQ-DATA-024 | Interrupted processing and recovery. | 0E | COMPLETED |
| REQ-DATA-025 | Repeated decompression. | 0E | COMPLETED |
| REQ-UI-005 | Replay navigation. | 0E | COMPLETED |
| REQ-JOB-008 | Polling. | 0E | COMPLETED |
| REQ-AI-003 | OpenAI generation when configured. | 0E | PLANNED |
| REQ-DEPLOY-005 | Deployment package size. | 0E | COMPLETED |
| REQ-RESOURCE-003 | Monthly resource projections. | 0E | COMPLETED |
| REQ-DATA-026 | Production-ready automatic indexing | 1A | COMPLETED |
| REQ-DATA-027 | Current and supplementary source integrations | 1B | COMPLETED |
| REQ-DATA-028 | Identity resolution, fusion and provenance | 1C | COMPLETED |
| REQ-CACHE-003 | Processing dependencies and cache hardening | 1D | COMPLETED |
| REQ-CACHE-004 | Automatic local-to-cloud synchronization | 1E | COMPLETED |
| REQ-FILTER-004 | Coverage engine and sample resolution | 1F | COMPLETED |
| REQ-SEC-006 | Access-code and administrator authentication | 2A | COMPLETED |
| REQ-SEC-007 | Credential isolation and database security | 2B | COMPLETED |
| REQ-JOB-009 | Durable job queue and dependency execution | 2C | COMPLETED |
| REQ-SEC-008 | Supabase Cron and authenticated dispatch | 2D | COMPLETED |
| REQ-RESOURCE-004 | Resource Budget Manager | 2E | COMPLETED |
| REQ-SEC-009 | Authenticated polling and notifications | 2F | COMPLETED |
| REQ-UI-006 | Application shell and navigation | 3A | COMPLETED |
| REQ-FILTER-005 | Team Explorer and global selection | 3B | COMPLETED |
| REQ-UI-007 | Basic dashboard and dual-team comparison | 3C | COMPLETED |
| REQ-DATA-029 | Data Center and Analysis Manager | 3D | COMPLETED |
| REQ-VOD-001 | Independent VOD retrieval and playback | 3E | COMPLETED |
| REQ-MAP-002 | Coordinate calibration and tactical map rendering | 4A | PLANNED |
| REQ-MAP-003 | Heatmaps and movement trajectories | 4B | PLANNED |
| REQ-UTILITY-003 | Utility Analysis | 4C | PLANNED |
| REQ-OPERATOR-001 | Operator Profiler | 4D | PLANNED |
| REQ-REPLAY-003 | Interactive 2D match replay | 4E | PLANNED |
| REQ-KILL-003 | Kill Moment Analysis and interactive inspection | 4F | PLANNED |
| REQ-DEATH-001 | Death Analysis and recurring death patterns | 4G | PLANNED |
| REQ-ECON-002 | Round-by-round economy reconstruction | 5A | PLANNED |
| REQ-ECON-003 | Buy strategy and economic performance | 5B | PLANNED |
| REQ-RESOURCE-005 | Budget-constrained equipment recommendations | 5C | PLANNED |
| REQ-PLAYER-004 | Player profiles, radar charts and trends | 5D | PLANNED |
| REQ-PLAYER-005 | Independent team and player strengths and weaknesses | 5E | PLANNED |
| REQ-OPPONENT-001 | Opponent Intelligence and comparative scouting | 5F | PLANNED |
| REQ-MAP-004 | Agent Composition intelligence | 5G | PLANNED |
| REQ-AI-004 | OpenAI provider and administrator controls | 6A | PLANNED |
| REQ-AI-005 | Spending limits and request control | 6B | PLANNED |
| REQ-AI-006 | Evidence-based AI report generation | 6C | PLANNED |
| REQ-DEATH-002 | AI Counter-Strategy and death explanations | 6D | PLANNED |
| REQ-AI-007 | Historical benchmark and training infrastructure | 7A | PLANNED |
| REQ-UTILITY-004 | Round Win Probability and Round Swing | 7B | PLANNED |
| REQ-ECON-004 | Economy forecasting and purchase predictions | 7C | PLANNED |
| REQ-MAP-005 | Team style, match forecasts and composition modeling | 7D | PLANNED |
| REQ-DATA-030 | Advanced pattern detection and highlight ranking | 7E | PLANNED |
| REQ-JOB-010 | Optional secure Realtime enhancement | 7F | PLANNED |
| REQ-DATA-031 | Complete functional integration | 8A | PLANNED |
| REQ-SEC-010 | Security and credential exposure audit | 8B | PLANNED |
| REQ-RESOURCE-006 | Full workload and monthly capacity benchmarks | 8C | PLANNED |
| REQ-TEST-005 | Data quality and analytical correctness audit | 8D | PLANNED |
| REQ-DATA-032 | Source licensing and production data review | 8E | PLANNED |
| REQ-DEPLOY-006 | Deployment rehearsal and recovery | 8F | PLANNED |
| REQ-CORE-007 | Complete English documentation | 9A | PLANNED |
| REQ-AI-008 | JetBrains records and hackathon methodology | 9B | PLANNED |
| REQ-JOB-011 | Public repository and approved production release | 9C | PLANNED |
| REQ-VOD-002 | Demonstration video and Devpost submission | 9D | PLANNED |
| REQ-HACK-003 | Judging-period operations | 9E | PLANNED |
| REQ-HACK-004 | Post-hackathon data migration | 9F | PLANNED |
| REQ-DATA-033 | Automatic official repository discovery | 0B, 1A | COMPLETED |
| REQ-AI-009 | All available historical match and supplement indexing | 0B, 1A | COMPLETED |
| REQ-UI-008 | No full dataset acquisition | 0B, 1A | COMPLETED |
| REQ-DATA-034 | Automatic selected-file downloads | 0B | COMPLETED |
| REQ-CACHE-005 | Cache lookup before download | 0B, 1D | COMPLETED |
| REQ-DATA-035 | Streaming decompression | 0C | COMPLETED |
| REQ-DATA-036 | Shared analytical extraction pass | 0C, 1D | COMPLETED |
| REQ-DATA-037 | Incremental download and processing | 0B, 1D | COMPLETED |
| REQ-DATA-038 | Resumable downloads | 0B | COMPLETED |
| REQ-TEST-006 | Integrity verification | 0B | COMPLETED |
| REQ-CACHE-006 | Configurable storage and automatic eviction | 0B, 1D | COMPLETED |
| REQ-CACHE-007 | Local and cloud cache separation | 1D | COMPLETED |
| REQ-CACHE-008 | Automatic eligible synchronization | 1E | COMPLETED |
| REQ-DATA-039 | Current GRID Open Access integration | 1B | COMPLETED |
| REQ-DATA-040 | Valorant-API integration | 1B | COMPLETED |
| REQ-DATA-041 | Chiro and VCT Reference integration | 1B, 7A | PARTIALLY_COMPLETED |
| REQ-DATA-042 | Cito and supplementary provider integrations | 1B, 7A | PARTIALLY_COMPLETED |
| REQ-DATA-043 | Identity resolution and source conflicts | 1C | COMPLETED |
| REQ-RESOURCE-007 | API timeouts, retries, quotas and refresh | 1B | COMPLETED |
| REQ-DATA-044 | Source provenance and retention | 1C, 1E, 8E | PARTIALLY_COMPLETED |
| REQ-TEAM-003 | Team Explorer and historical rosters | 3B | COMPLETED |
| REQ-FILTER-006 | Independent own-team and opponent samples | 1F, 3B | COMPLETED |
| REQ-DATA-045 | Single-match and multi-match analysis | 1F, 3B | COMPLETED |
| REQ-FILTER-007 | Latest 1, 3, 5, 10 and custom N | 1F, 3B | COMPLETED |
| REQ-FILTER-008 | Latest Actual | 1F | COMPLETED |
| REQ-FILTER-009 | Latest Complete | 1F | COMPLETED |
| REQ-DATA-046 | Module-specific automatic eligibility | 1F | COMPLETED |
| REQ-FILTER-010 | Shared Feature Presets | 1F | COMPLETED |
| REQ-FILTER-011 | All applicable global filters | 3B | COMPLETED |
| REQ-FILTER-012 | Bounded discovery and Expand Search | 0B, 1F | COMPLETED |
| REQ-UI-009 | Basic-first dashboard | 3C | COMPLETED |
| REQ-DATA-047 | Explicit advanced analysis | 3D | COMPLETED |
| REQ-UTILITY-005 | Independent availability and processing statuses | 1F, 3D | COMPLETED |
| REQ-DATA-048 | Data Center | 3D | COMPLETED |
| REQ-DATA-049 | Analysis Manager | 3D | COMPLETED |
| REQ-CORE-008 | English-only application | 0A–9D | PARTIALLY_COMPLETED |
| REQ-MAP-006 | Patch-specific tactical maps | 4A | PLANNED |
| REQ-MAP-007 | Team and player heatmaps | 4B | PLANNED |
| REQ-MAP-008 | Time-normalized spatial analysis | 4B | PLANNED |
| REQ-FILTER-013 | Verified position samples | 4B | PLANNED |
| REQ-MAP-009 | Dashed movement trajectories | 4B | PLANNED |
| REQ-UTILITY-006 | Utility analysis and dedicated algorithms | 4C | PLANNED |
| REQ-UTILITY-007 | Ability supplement matching | 4C | PLANNED |
| REQ-UTILITY-008 | Utility timing and recurrence | 4C | PLANNED |
| REQ-OPERATOR-002 | Operator Profiler | 4D | PLANNED |
| REQ-SEC-011 | Equipment possession and transfer history | 4D | PLANNED |
| REQ-REPLAY-004 | Major event timeline | 4E | PLANNED |
| REQ-REPLAY-005 | Complete interactive 2D replay | 4E | PLANNED |
| REQ-REPLAY-006 | Cursor pagination | 4E | PLANNED |
| REQ-REPLAY-007 | Time-window loading | 4E | PLANNED |
| REQ-REPLAY-008 | Adjustable before-and-after replay | 4F | PLANNED |
| REQ-KILL-004 | Every available kill and death event | 4F | PLANNED |
| REQ-KILL-005 | Ten-player participant representation | 4F | PLANNED |
| REQ-KILL-006 | Killer, victim and survivor distinctions | 4F | PLANNED |
| REQ-KILL-007 | Detailed player-state inspection | 4F | PLANNED |
| REQ-DATA-050 | Hover tooltip and click panel | 4F | PLANNED |
| REQ-AI-010 | Signed sampling difference and uncertainty | 4F | PLANNED |
| REQ-DEATH-003 | Individual Death Analysis | 4G | PLANNED |
| REQ-DEATH-004 | Actual and potential trade analysis | 4G | PLANNED |
| REQ-DEATH-005 | Recurring death patterns | 4G | PLANNED |
| REQ-MAP-010 | No fabricated positions or movement | 4A–4G | PLANNED |
| REQ-REPLAY-009 | Hosted and local replay feature parity | 0D, 4E–4G, 8A | PARTIALLY_COMPLETED |
| REQ-REPLAY-010 | Team and individual economy timelines | 5A | PLANNED |
| REQ-ECON-005 | Credits and spending history | 5A | PLANNED |
| REQ-UI-010 | Equipment, armor and ability purchases | 5A | PLANNED |
| REQ-ECON-006 | Full Buy, Force Buy, Half Buy and Eco | 5B | PLANNED |
| REQ-DATA-051 | Strategy-specific round win rates | 5B | PLANNED |
| REQ-ECON-007 | Economic efficiency | 5B | PLANNED |
| REQ-DATA-052 | Recovery after consecutive losses | 5B | PLANNED |
| REQ-ECON-008 | Team purchasing coordination | 5B | PLANNED |
| REQ-UI-011 | Individual equipment performance | 5D | PLANNED |
| REQ-ECON-009 | Opponent purchasing tendencies | 5B | PLANNED |
| REQ-ECON-010 | Evidence-based purchase predictions | 7C | PLANNED |
| REQ-RESOURCE-008 | Budget-constrained individual recommendations | 5C | PLANNED |
| REQ-UI-012 | Team-wide equipment optimization | 5C | PLANNED |
| REQ-PLAYER-006 | Player profiles and comparison | 5D | PLANNED |
| REQ-PLAYER-007 | Radar charts and professional benchmarks | 5D, 7A | PLANNED |
| REQ-DATA-053 | Attack and defense performance | 5E | PLANNED |
| REQ-TEAM-004 | Clutch, teamwork, consistency and survival | 5D–5E | PLANNED |
| REQ-TEAM-005 | Independent team strengths and weaknesses | 5E | PLANNED |
| REQ-PLAYER-008 | Independent individual player findings | 5E | PLANNED |
| REQ-UTILITY-009 | Tactical diversity and predictability | 5E–5F | PLANNED |
| REQ-OPPONENT-002 | Opponent scouting and self-scouting | 5F | PLANNED |
| REQ-OPPONENT-003 | Head-to-head comparison | 5F | PLANNED |
| REQ-MAP-011 | Agent composition analysis | 5G | PLANNED |
| REQ-MAP-012 | Composition recommendations | 5G, 7D | PLANNED |
| REQ-AI-011 | Owner-managed OpenAI integration | 6A | PLANNED |
| REQ-DATA-054 | Dynamic model discovery | 6A | PLANNED |
| REQ-AI-012 | Manual Model ID | 6A | PLANNED |
| REQ-TEST-007 | Backend connection testing | 6A | PLANNED |
| REQ-AI-013 | Usage and spending controls | 6B | PLANNED |
| REQ-RESOURCE-009 | Global and per-code budgets | 6B | PLANNED |
| REQ-AI-014 | Atomic AI reservations | 6B | PLANNED |
| REQ-AI-015 | Explicit AI generation | 6C–6D | PLANNED |
| REQ-SEC-012 | Optional administrator-authorized automation | 6B | PLANNED |
| REQ-CACHE-009 | Cached reports and explanations | 6C | PLANNED |
| REQ-PLAYER-009 | Team and player style summaries | 6C | PLANNED |
| REQ-DATA-055 | Evidence-based mistake explanations | 6C–6D | PLANNED |
| REQ-TEAM-006 | Opponent strengths and weaknesses | 6D | PLANNED |
| REQ-OPPONENT-004 | Individual opponent vulnerabilities | 6D | PLANNED |
| REQ-TEAM-007 | Own-team countering advantages | 6D | PLANNED |
| REQ-MAP-013 | Map-specific attack and defense strategies | 6D | PLANNED |
| REQ-ECON-011 | Economic recommendations | 6D | PLANNED |
| REQ-DATA-056 | Recommendation risks and limitations | 6D | PLANNED |
| REQ-UI-013 | AI-to-evidence navigation | 6C–6D | PLANNED |
| REQ-REPLAY-011 | No paid hover, click or replay requests | 4F, 6D, 8B | PLANNED |
| REQ-DATA-057 | Backend-controlled numerical calculation | 5A–7E | PLANNED |
| REQ-UTILITY-010 | Round Win Probability | 7B | PLANNED |
| REQ-ML-001 | Round Swing | 7B | PLANNED |
| REQ-ECON-012 | Economy forecasting | 7C | PLANNED |
| REQ-MAP-014 | Match and map forecasting | 7D | PLANNED |
| REQ-ML-002 | Tactical style clustering and evolution | 7D | PLANNED |
| REQ-DATA-058 | Advanced pattern detection | 7E | PLANNED |
| REQ-AI-016 | Statistical training and validation | 7A–7E | PLANNED |
| REQ-ML-003 | No fabricated ratings or probabilities | 5D, 7A–7E, 8D | PLANNED |
| REQ-VOD-003 | Independent automatic VOD discovery | 3E | COMPLETED |
| REQ-VOD-004 | Official YouTube integration | 3E | COMPLETED |
| REQ-DATA-059 | Embedded playback | 3E | COMPLETED |
| REQ-DATA-060 | Verified match association | 3E | COMPLETED |
| REQ-KILL-008 | Existing round and kill timestamps | 3E | COMPLETED |
| REQ-DATA-061 | Highlight collections | 3E, 7E | PARTIALLY_COMPLETED |
| REQ-VOD-005 | Optional corrective video link | 3E | COMPLETED |
| REQ-VOD-006 | Missing video does not block structured analysis | 3E | COMPLETED |
| REQ-CACHE-010 | No video recognition or fabricated synchronization | 3E, 8D | PARTIALLY_COMPLETED |
| REQ-DEPLOY-007 | Shared local and serverless engine | 0C, 2C | COMPLETED |
| REQ-JOB-012 | PostgreSQL job queue | 0D, 2C | COMPLETED |
| REQ-DATA-062 | Independent resumable processing steps | 2C | COMPLETED |
| REQ-JOB-013 | Transactional claiming | 2C | COMPLETED |
| REQ-JOB-014 | Checkpoints and expiring leases | 2C | COMPLETED |
| REQ-DATA-063 | Idempotent writes | 2C | COMPLETED |
| REQ-DATA-064 | Cancellation and automatic recovery | 2C–2D | COMPLETED |
| REQ-RESOURCE-010 | Per-code and global concurrency | 2C | COMPLETED |
| REQ-JOB-015 | Immediate dispatch | 0D, 2D | COMPLETED |
| REQ-JOB-016 | Supabase Cron every minute | 2D | COMPLETED |
| REQ-SEC-013 | `pg_net` authenticated dispatch | 2D | COMPLETED |
| REQ-DEPLOY-008 | No unnecessary idle Vercel invocation | 2D | COMPLETED |
| REQ-DATA-065 | Browser-independent completion | 2C–2F | COMPLETED |
| REQ-DATA-066 | Partial completion | 2C | COMPLETED |
| REQ-FILTER-014 | Locked analysis scope | 1F, 2C | COMPLETED |
| REQ-SEC-014 | Authenticated polling | 2F | COMPLETED |
| REQ-DATA-067 | Completion popup and persistent history | 2F | COMPLETED |
| REQ-JOB-017 | Optional secure Realtime | 7F | PLANNED |
| REQ-RESOURCE-011 | Monthly Active CPU accounting | 0E, 2E | COMPLETED |
| REQ-DATA-068 | Resource reservation and reconciliation | 2E | COMPLETED |
| REQ-TEST-008 | Early hosted benchmark | 0D–0E | COMPLETED |
| REQ-TEST-009 | Final full application benchmark | 8C | PLANNED |
| REQ-DATA-069 | Independent 1/3/5/10 workload acceptance | 0E, 8C | PARTIALLY_COMPLETED |
| REQ-DATA-070 | 100 mandatory, 500 optimization and 1,000 stretch | 0E, 8C | PARTIALLY_COMPLETED |
| REQ-CRED-005 | Owner-managed Vercel third-party credentials | 0A, 2B | COMPLETED |
| REQ-CRED-006 | Private local environment support | 0A | COMPLETED |
| REQ-CRED-007 | `.env.example` | 0A, 9A | PARTIALLY_COMPLETED |
| REQ-CRED-008 | No API key input fields | 2B, 6A | PARTIALLY_COMPLETED |
| REQ-CRED-009 | No credential-management page | 2B, 6A | PARTIALLY_COMPLETED |
| REQ-CRED-010 | No BYOK | 2B, 6A | PARTIALLY_COMPLETED |
| REQ-SEC-015 | Backend-only authenticated provider requests | 1B, 2B | COMPLETED |
| REQ-CRED-011 | No credentials exposed through browser, database or logs | 2B, 8B | PARTIALLY_COMPLETED |
| REQ-DATA-071 | Graceful missing-key behavior | 1B, 2B, 8B | PARTIALLY_COMPLETED |
| REQ-SEC-016 | Access-code-only judge experience | 2A, 9C | PARTIALLY_COMPLETED |
| REQ-SEC-017 | Separate administrator authentication | 2A | COMPLETED |
| REQ-SEC-018 | PostgreSQL RLS | 2B | COMPLETED |
| REQ-JOB-018 | Internal dispatch protection | 2D | COMPLETED |
| REQ-DEPLOY-009 | English installation and deployment documentation | 9A | PLANNED |
| REQ-JOB-019 | Database migrations and Cron setup | 0D, 2D, 9A | PARTIALLY_COMPLETED |
| REQ-AI-017 | JetBrains development records | 0A, 9B | PARTIALLY_COMPLETED |
| REQ-HACK-005 | Hackathon methodology | 9B | PLANNED |
| REQ-DEPLOY-010 | Approved production deployment | 9C | PLANNED |
| REQ-HACK-006 | Public source repository | 9C | PLANNED |
| REQ-VOD-007 | Demonstration video under three minutes | 9D | PLANNED |
| REQ-HACK-007 | Judge-accessible application | 9C–9E | PLANNED |
| REQ-HACK-008 | Post-hackathon migration | 9F | PLANNED |
| REQ-ECON-013 | No additional hosting or purchases | 0A–9F | PARTIALLY_COMPLETED |
| REQ-DATA-072 | No special GRID permission requests | 0A–9F | PARTIALLY_COMPLETED |
| REQ-UI-014 | No manual historical data acquisition | 0A–9F | PARTIALLY_COMPLETED |
| REQ-MGMT-002 | Persistent MASTER_PLAN.md | 0A–9F | PARTIALLY_COMPLETED |
| REQ-MGMT-003 | Persistent AGENTS.md | 0A–9F | PARTIALLY_COMPLETED |
| REQ-MGMT-004 | Persistent PROGRESS.md | 0A–9F | PARTIALLY_COMPLETED |
| REQ-MGMT-005 | Persistent DECISIONS.md | 0A–9F | PARTIALLY_COMPLETED |
| REQ-MGMT-006 | Persistent KNOWN_ISSUES.md | 0A–9F | PARTIALLY_COMPLETED |
| REQ-MGMT-007 | Persistent BENCHMARKS.md | 0A–9F | PARTIALLY_COMPLETED |
| REQ-MGMT-008 | Mandatory six-file completion workflow | 0A–9F | PARTIALLY_COMPLETED |
| REQ-MGMT-009 | Automated documentation consistency validation | 0A, 8F | PARTIALLY_COMPLETED |
| REQ-MGMT-010 | Cross-session development recovery | 0A–9F | PARTIALLY_COMPLETED |
| REQ-MGMT-011 | Requirement traceability and regression reopening | 0A–9F | PARTIALLY_COMPLETED |
| REQ-TEST-010 | E2E-01 / Judge access through access code only / | 8A | PLANNED |
| REQ-TEST-011 | E2E-02 / Independent Cloud9 and Sentinels samples / | 8A | PLANNED |
| REQ-TEST-012 | E2E-03 / Honest Cloud9 GC nine-of-ten coverage / | 8A | PLANNED |
| REQ-TEST-013 | E2E-04 / Latest Actual and Latest Complete differences / | 8A | PLANNED |
| REQ-TEST-014 | E2E-05 / Incremental three-to-five expansion / | 8A | PLANNED |
| REQ-TEST-015 | E2E-06 / Utility evidence navigation / | 8A | PLANNED |
| REQ-TEST-016 | E2E-07 / Operator history inspection / | 8A | PLANNED |
| REQ-TEST-017 | E2E-08 / Kill navigation to match, map, round and timestamp / | 8A | PLANNED |
| REQ-TEST-018 | E2E-09 / Ten-player inspection / | 8A | PLANNED |
| REQ-TEST-019 | E2E-10 / Synchronized before-and-after replay / | 8A | PLANNED |
| REQ-TEST-020 | E2E-11 / Zero paid hover and click requests / | 8A | PLANNED |
| REQ-TEST-021 | E2E-12 / Individual death analysis / | 8A | PLANNED |
| REQ-TEST-022 | E2E-13 / Recurring death patterns / | 8A | PLANNED |
| REQ-TEST-023 | E2E-14 / Weighted economy statistics / | 8A | PLANNED |
| REQ-TEST-024 | E2E-15 / Budget-constrained equipment alternatives / | 8A | PLANNED |
| REQ-TEST-025 | E2E-16 / Browser-independent advanced processing / | 8A | PLANNED |
| REQ-TEST-026 | E2E-17 / Worker interruption recovery / | 8A | PLANNED |
| REQ-TEST-027 | E2E-18 / Shared eligible cache across codes / | 8A | PLANNED |
| REQ-TEST-028 | E2E-19 / Immutable active-job selection / | 8A | PLANNED |
| REQ-TEST-029 | E2E-20 / Cached AI report reuse / | 8A | PLANNED |
| REQ-TEST-030 | E2E-21 / AI budget exhaustion / | 8A | PLANNED |
| REQ-TEST-031 | E2E-22 / Missing individual provider key / | 8A | PLANNED |
| REQ-TEST-032 | E2E-23 / Immediate access-code revocation / | 8A | PLANNED |
| REQ-TEST-033 | E2E-24 / Provider credential isolation / | 8A | PLANNED |
| REQ-TEST-034 | E2E-25 / Interrupted synchronization recovery / | 8A | PLANNED |
| REQ-TEST-035 | E2E-26 / VOD playback without telemetry / | 8A | PLANNED |
| REQ-TEST-036 | E2E-27 / Structured analytics without a VOD / | 8A | PLANNED |
| REQ-TEST-037 | E2E-28 / Expired source invalidation / | 8A | PLANNED |
| REQ-TEST-038 | E2E-29 / Independent four-size capacity validation / | 8A | PLANNED |
| REQ-TEST-039 | E2E-30 / Hosted and local feature parity / | 8A | PLANNED |
| REQ-TEST-040 | E2E-31 / New Codex session resumes from documented progress / | 0A, 8F | PARTIALLY_COMPLETED |
| REQ-TEST-041 | E2E-32 / Interrupted six-file handoff is detected / | 0A, 8F | PARTIALLY_COMPLETED |
| REQ-TEST-042 | E2E-33 / Incorrect completion totals are rejected / | 0A, 8F | PARTIALLY_COMPLETED |
| REQ-TEST-043 | E2E-34 / Missing requirement references are identified / | 0A, 8F | PARTIALLY_COMPLETED |
| REQ-TEST-044 | E2E-35 / Previously completed functionality is correctly reopened after regression / | 0A, 8F | PARTIALLY_COMPLETED |
| REQ-UI-015 | Flat visual direction | 2A, 3A–7E | PARTIALLY_COMPLETED |
| REQ-UI-016 | Shared components and semantic theme tokens | 2A, 2F, 3A–7E | PARTIALLY_COMPLETED |
| REQ-UI-017 | Appearance, persistence and live updates | 2A–2B, 3A, 8B | PARTIALLY_COMPLETED |
| REQ-UI-018 | Responsive and accessible interaction | 2A, 2F, 3A–7E | PARTIALLY_COMPLETED |
| REQ-UI-019 | Feature-by-feature delivery and parity | 1A–1F, 2A–2C, 2E–2F, 3A–7E, optional 7F | PARTIALLY_COMPLETED |
| REQ-UI-020 | UI verification and continuity | Each affected sub-phase, 8A–8F, 9A–9F | PARTIALLY_COMPLETED |
| REQ-TEST-045 | E2E-36 / Appearance before paint | 8A–8F | PLANNED |
| REQ-TEST-046 | E2E-37 / Live appearance and preserved state | 8A–8F | PLANNED |
| REQ-TEST-047 | E2E-38 / Keyboard operation | 8A–8F | PLANNED |
| REQ-TEST-048 | E2E-39 / Contrast and responsive states | 8A–8F | PLANNED |
| REQ-TEST-049 | E2E-40 / Local and hosted parity | 8A–8F | PLANNED |

## Q · Owner requirement index

REQ-VISION numbers below distinguish the owner submission from the inherited REQ register. Read each numbered item together with its group, destination, assigned work cards and their tests. Every item is mandatory within the applicable data, authorization and validation gates. Review means a planning obligation checked in this revision and awaiting owner review, with no implementation package or completion credit. All other items are planned obligations applying to Phase 4 or later, including preservation tests for existing safeguards. See the matrix for each individual ID. No item in this index changes a frozen acceptance criterion.

### Q1 · Plan mandate · owner §1

Apply A · planning review only.

- REQ-VISION-01-001 · Merge approved 4.0
- REQ-VISION-01-002 · Merge approved 4.1
- REQ-VISION-01-003 · Merge approved 4.2
- REQ-VISION-01-004 · Use the exact Revision 5.0 title
- REQ-VISION-01-005 · One authoritative self-contained MASTER_PLAN.md
- REQ-VISION-01-006 · Complete detailed implementation specification
- REQ-VISION-01-007 · Preserve every existing requirement
- REQ-VISION-01-008 · Include all expansions
- REQ-VISION-01-009 · Planning only

### Q2 · Review inputs before rewriting · owner §2

Apply A1 · planning review only.

- REQ-VISION-02-001 · Full 4.0
- REQ-VISION-02-002 · Full 4.1
- REQ-VISION-02-003 · Full 4.2
- REQ-VISION-02-004 · MASTER_PLAN
- REQ-VISION-02-005 · AGENTS
- REQ-VISION-02-006 · PROGRESS
- REQ-VISION-02-007 · DECISIONS
- REQ-VISION-02-008 · KNOWN_ISSUES
- REQ-VISION-02-009 · BENCHMARKS
- REQ-VISION-02-010 · All relevant implementation reports
- REQ-VISION-02-011 · Provider-validation reports
- REQ-VISION-02-012 · Acceptance evidence
- REQ-VISION-02-013 · Recovery checkpoints
- REQ-VISION-02-014 · Architectural decisions
- REQ-VISION-02-015 · Relevant source
- REQ-VISION-02-016 · Tests
- REQ-VISION-02-017 · Migrations
- REQ-VISION-02-018 · API contracts
- REQ-VISION-02-019 · Frontend components
- REQ-VISION-02-020 · Review complete documents
- REQ-VISION-02-021 · Reconcile actual state with current files
- REQ-VISION-02-022 · Identify latest verified checkpoint
- REQ-VISION-02-023 · Separate verified implementation
- REQ-VISION-02-024 · Separate implementation awaiting verification
- REQ-VISION-02-025 · Separate partial implementation
- REQ-VISION-02-026 · Separate planned work
- REQ-VISION-02-027 · Separate data or rights blocks
- REQ-VISION-02-028 · Separate new scope
- REQ-VISION-02-029 · Identify required expansion or correction

### Q3 · Lossless retention · owner §3

Apply A · planning review only.

- REQ-VISION-03-001 · Objectives
- REQ-VISION-03-002 · Functional requirements
- REQ-VISION-03-003 · Analytical modules
- REQ-VISION-03-004 · Architecture decisions
- REQ-VISION-03-005 · Provider integrations
- REQ-VISION-03-006 · Acquisition procedures
- REQ-VISION-03-007 · Normalization
- REQ-VISION-03-008 · Identity resolution
- REQ-VISION-03-009 · Historical data
- REQ-VISION-03-010 · Formulas
- REQ-VISION-03-011 · Classification thresholds
- REQ-VISION-03-012 · Definitions
- REQ-VISION-03-013 · Model validation
- REQ-VISION-03-014 · Evidence
- REQ-VISION-03-015 · Provenance
- REQ-VISION-03-016 · Coverage
- REQ-VISION-03-017 · Uncertainty
- REQ-VISION-03-018 · UI
- REQ-VISION-03-019 · UX
- REQ-VISION-03-020 · Design system
- REQ-VISION-03-021 · Accessibility
- REQ-VISION-03-022 · Pages
- REQ-VISION-03-023 · Components
- REQ-VISION-03-024 · Backend services
- REQ-VISION-03-025 · Database entities
- REQ-VISION-03-026 · Schemas
- REQ-VISION-03-027 · API contracts
- REQ-VISION-03-028 · Security
- REQ-VISION-03-029 · Authentication
- REQ-VISION-03-030 · Credentials
- REQ-VISION-03-031 · Administration
- REQ-VISION-03-032 · Resource policies
- REQ-VISION-03-033 · CPU
- REQ-VISION-03-034 · Memory
- REQ-VISION-03-035 · Bandwidth
- REQ-VISION-03-036 · Storage
- REQ-VISION-03-037 · Spending
- REQ-VISION-03-038 · Caching
- REQ-VISION-03-039 · Synchronization
- REQ-VISION-03-040 · Background processing
- REQ-VISION-03-041 · Job recovery
- REQ-VISION-03-042 · Checkpointing
- REQ-VISION-03-043 · Notifications
- REQ-VISION-03-044 · Testing
- REQ-VISION-03-045 · Acceptance
- REQ-VISION-03-046 · Regression
- REQ-VISION-03-047 · Benchmarks
- REQ-VISION-03-048 · Deployment
- REQ-VISION-03-049 · Hackathon submission
- REQ-VISION-03-050 · Judging
- REQ-VISION-03-051 · Migration
- REQ-VISION-03-052 · Persistent management
- REQ-VISION-03-053 · Requirement IDs
- REQ-VISION-03-054 · Decision IDs
- REQ-VISION-03-055 · Consolidate only proven equivalents
- REQ-VISION-03-056 · Preserve distinct same-feature details
- REQ-VISION-03-057 · Use approved precedence
- REQ-VISION-03-058 · Use verified evidence
- REQ-VISION-03-059 · Apply latest owner direction
- REQ-VISION-03-060 · Log conflicts
- REQ-VISION-03-061 · Log resolutions
- REQ-VISION-03-062 · Log supersessions
- REQ-VISION-03-063 · Log justification
- REQ-VISION-03-064 · Avoid architecture replacement
- REQ-VISION-03-065 · Keep difficult features

### Q4 · Extend historical reconstruction · owner §4

Apply T1 · PLANNED in 4J 4B 4C 4D 4E 4F 4G 5A.

- REQ-VISION-04-001 · State engine
- REQ-VISION-04-002 · Utility
- REQ-VISION-04-003 · Operator
- REQ-VISION-04-004 · Maps
- REQ-VISION-04-005 · Economy
- REQ-VISION-04-006 · Kill moment
- REQ-VISION-04-007 · Death
- REQ-VISION-04-008 · Interactive replay

### Q5 · Historical player evidence · owner §4.1

Apply T1 · PLANNED in 4J 4B 4E.

- REQ-VISION-05-001 · All ten participants
- REQ-VISION-05-002 · Timestamped positions
- REQ-VISION-05-003 · Trajectories
- REQ-VISION-05-004 · Facing directions
- REQ-VISION-05-005 · Orientation
- REQ-VISION-05-006 · Openings
- REQ-VISION-05-007 · Round position changes
- REQ-VISION-05-008 · Region transitions
- REQ-VISION-05-009 · Attack routes
- REQ-VISION-05-010 · Defense positioning
- REQ-VISION-05-011 · Rotations
- REQ-VISION-05-012 · Health
- REQ-VISION-05-013 · Armor
- REQ-VISION-05-014 · Alive
- REQ-VISION-05-015 · Eliminated
- REQ-VISION-05-016 · Equipment
- REQ-VISION-05-017 · Inventory
- REQ-VISION-05-018 · Available abilities
- REQ-VISION-05-019 · Charges
- REQ-VISION-05-020 · Observable status changes
- REQ-VISION-05-021 · Before major events
- REQ-VISION-05-022 · During major events
- REQ-VISION-05-023 · After major events
- REQ-VISION-05-024 · Phase-specific movement
- REQ-VISION-05-025 · Discontinuities
- REQ-VISION-05-026 · Source sampling frequency
- REQ-VISION-05-027 · Position coverage
- REQ-VISION-05-028 · Temporal precision
- REQ-VISION-05-029 · Highest actual temporal resolution
- REQ-VISION-05-030 · Highest actual spatial resolution
- REQ-VISION-05-031 · High-frequency input if verified
- REQ-VISION-05-032 · Event-level input
- REQ-VISION-05-033 · No assumed continuous or frame feed
- REQ-VISION-05-034 · Exact observations
- REQ-VISION-05-035 · Nearby observations
- REQ-VISION-05-036 · Faded uncertainty
- REQ-VISION-05-037 · Unknown positions
- REQ-VISION-05-038 · Dashed trajectories
- REQ-VISION-05-039 · No fabricated movement

### Q6 · Combat · owner §4.2

Apply T2 · PLANNED in 4K 4F 4G.

- REQ-VISION-06-001 · Kills
- REQ-VISION-06-002 · Deaths
- REQ-VISION-06-003 · Assists
- REQ-VISION-06-004 · Damage
- REQ-VISION-06-005 · Damage sources
- REQ-VISION-06-006 · Damage timestamps
- REQ-VISION-06-007 · Dealing player
- REQ-VISION-06-008 · Receiving player
- REQ-VISION-06-009 · Weapon attribution
- REQ-VISION-06-010 · Ability attribution
- REQ-VISION-06-011 · Health changes
- REQ-VISION-06-012 · Armor changes
- REQ-VISION-06-013 · Opening engagements
- REQ-VISION-06-014 · Actual trades
- REQ-VISION-06-015 · Attempted trades
- REQ-VISION-06-016 · Multi-kills
- REQ-VISION-06-017 · Clutch situations
- REQ-VISION-06-018 · State transitions
- REQ-VISION-06-019 · Separate observed and inferred factors

### Q7 · Spike · owner §4.3

Apply T2 · PLANNED in 4K 4E.

- REQ-VISION-07-001 · Possession
- REQ-VISION-07-002 · Carrier
- REQ-VISION-07-003 · Pickup
- REQ-VISION-07-004 · Drop
- REQ-VISION-07-005 · Observable transfer
- REQ-VISION-07-006 · Location
- REQ-VISION-07-007 · Plant initiation
- REQ-VISION-07-008 · Plant completion
- REQ-VISION-07-009 · Plant cancellation
- REQ-VISION-07-010 · Site
- REQ-VISION-07-011 · Timestamp
- REQ-VISION-07-012 · Defuse initiation
- REQ-VISION-07-013 · Defuse progress
- REQ-VISION-07-014 · Defuse cancellation
- REQ-VISION-07-015 · Defuse completion
- REQ-VISION-07-016 · Detonation
- REQ-VISION-07-017 · Post-plant clock
- REQ-VISION-07-018 · Retakes
- REQ-VISION-07-019 · Surrounding positions
- REQ-VISION-07-020 · Related movement
- REQ-VISION-07-021 · Timeline
- REQ-VISION-07-022 · Replay overlays
- REQ-VISION-07-023 · Separate actual from inferred and missing intermediate states

### Q8 · Game equipment · owner §4.4

Apply T2 · PLANNED in 4D 5A.

- REQ-VISION-08-001 · Purchase
- REQ-VISION-08-002 · Sale
- REQ-VISION-08-003 · Pickup
- REQ-VISION-08-004 · Drop
- REQ-VISION-08-005 · Transfer
- REQ-VISION-08-006 · Retention
- REQ-VISION-08-007 · Inventory change
- REQ-VISION-08-008 · Active selection
- REQ-VISION-08-009 · Switch
- REQ-VISION-08-010 · Timestamped active intervals
- REQ-VISION-08-011 · Engagement use
- REQ-VISION-08-012 · Specific damage
- REQ-VISION-08-013 · Specific kills
- REQ-VISION-08-014 · Specific positions
- REQ-VISION-08-015 · Specific movement
- REQ-VISION-08-016 · Round transitions
- REQ-VISION-08-017 · No selection from inventory
- REQ-VISION-08-018 · Distinguish ownership
- REQ-VISION-08-019 · Distinguish possession
- REQ-VISION-08-020 · Distinguish selection
- REQ-VISION-08-021 · Distinguish observed use

### Q9 · Ability lifecycle · owner §4.5

Apply T3 · PLANNED in 4C 4L.

- REQ-VISION-09-001 · Ability ID
- REQ-VISION-09-002 · Agent ID
- REQ-VISION-09-003 · Caster
- REQ-VISION-09-004 · Cast time
- REQ-VISION-09-005 · Cast position
- REQ-VISION-09-006 · Direction
- REQ-VISION-09-007 · Target position
- REQ-VISION-09-008 · Projectile trajectory
- REQ-VISION-09-009 · Deployment position
- REQ-VISION-09-010 · Final landing
- REQ-VISION-09-011 · Activation timestamp
- REQ-VISION-09-012 · Delay
- REQ-VISION-09-013 · Effective duration
- REQ-VISION-09-014 · Expiration
- REQ-VISION-09-015 · Charges
- REQ-VISION-09-016 · Cooldown
- REQ-VISION-09-017 · Availability
- REQ-VISION-09-018 · Destruction
- REQ-VISION-09-019 · Cancellation
- REQ-VISION-09-020 · Activation
- REQ-VISION-09-021 · Deactivation
- REQ-VISION-09-022 · Geometry
- REQ-VISION-09-023 · Area of effect
- REQ-VISION-09-024 · Dynamic geometry
- REQ-VISION-09-025 · Affected players
- REQ-VISION-09-026 · Damage
- REQ-VISION-09-027 · Statuses
- REQ-VISION-09-028 · Player interaction
- REQ-VISION-09-029 · Ability interaction
- REQ-VISION-09-030 · Smokes
- REQ-VISION-09-031 · Flashes
- REQ-VISION-09-032 · Recon
- REQ-VISION-09-033 · Placeables
- REQ-VISION-09-034 · Traps
- REQ-VISION-09-035 · Defensive
- REQ-VISION-09-036 · Movement
- REQ-VISION-09-037 · Damage abilities
- REQ-VISION-09-038 · Ultimate
- REQ-VISION-09-039 · Reactive stall
- REQ-VISION-09-040 · Patch mechanics
- REQ-VISION-09-041 · Separate all coordinate roles

### Q10 · Area visualization · owner §4.6

Apply T3 · PLANNED in 4L 4E.

- REQ-VISION-10-001 · Smoke boundaries
- REQ-VISION-10-002 · Recon coverage
- REQ-VISION-10-003 · Detection range
- REQ-VISION-10-004 · Damage zone
- REQ-VISION-10-005 · Slow zone
- REQ-VISION-10-006 · Suppression zone
- REQ-VISION-10-007 · Stun or concuss area
- REQ-VISION-10-008 · Flash effects
- REQ-VISION-10-009 · Trap range
- REQ-VISION-10-010 · Walls
- REQ-VISION-10-011 · Barriers
- REQ-VISION-10-012 · Persistent regions
- REQ-VISION-10-013 · Additional supported geometries
- REQ-VISION-10-014 · Directly observed
- REQ-VISION-10-015 · Verified mechanics
- REQ-VISION-10-016 · Estimated geometry
- REQ-VISION-10-017 · Unavailable geometry
- REQ-VISION-10-018 · No exact coverage without position
- REQ-VISION-10-019 · Direction uncertainty
- REQ-VISION-10-020 · Geometry uncertainty
- REQ-VISION-10-021 · Duration uncertainty
- REQ-VISION-10-022 · Environmental uncertainty

### Q11 · Status · owner §4.7

Apply T3 · PLANNED in 4L.

- REQ-VISION-11-001 · Blind
- REQ-VISION-11-002 · Nearsight
- REQ-VISION-11-003 · Concuss or stun
- REQ-VISION-11-004 · Slow
- REQ-VISION-11-005 · Suppression
- REQ-VISION-11-006 · Reveal or detection
- REQ-VISION-11-007 · Vulnerability
- REQ-VISION-11-008 · Decay
- REQ-VISION-11-009 · Detainment
- REQ-VISION-11-010 · Healing
- REQ-VISION-11-011 · Damage over time
- REQ-VISION-11-012 · Other patch-specific effects
- REQ-VISION-11-013 · Subjects
- REQ-VISION-11-014 · Sources
- REQ-VISION-11-015 · Time
- REQ-VISION-11-016 · Duration
- REQ-VISION-11-017 · Location
- REQ-VISION-11-018 · No proximity-only status

### Q12 · Ability interaction · owner §4.8

Apply T3 · PLANNED in 4L.

- REQ-VISION-12-001 · Activation coordinates
- REQ-VISION-12-002 · Affected player coordinates
- REQ-VISION-12-003 · Interaction time
- REQ-VISION-12-004 · Distance
- REQ-VISION-12-005 · Position at effect
- REQ-VISION-12-006 · Observed state change
- REQ-VISION-12-007 · Damage attribution
- REQ-VISION-12-008 · Status attribution
- REQ-VISION-12-009 · Nearby teammates
- REQ-VISION-12-010 · Nearby opponents
- REQ-VISION-12-011 · Spatial uncertainty
- REQ-VISION-12-012 · Temporal uncertainty
- REQ-VISION-12-013 · Original links
- REQ-VISION-12-014 · Actual interaction
- REQ-VISION-12-015 · Geometrically possible
- REQ-VISION-12-016 · Statistically inferred

### Q13 · Telemetry quality · owner §4.9

Apply T4 · PLANNED in 4I 4J.

- REQ-VISION-13-001 · Dedicated system
- REQ-VISION-13-002 · Available categories
- REQ-VISION-13-003 · Missing categories
- REQ-VISION-13-004 · Source field completeness
- REQ-VISION-13-005 · Player positions
- REQ-VISION-13-006 · Ability events
- REQ-VISION-13-007 · Damage events
- REQ-VISION-13-008 · Economy events
- REQ-VISION-13-009 · Spike events
- REQ-VISION-13-010 · Switches
- REQ-VISION-13-011 · Statuses
- REQ-VISION-13-012 · Interactions
- REQ-VISION-13-013 · Sampling frequency
- REQ-VISION-13-014 · Temporal gaps
- REQ-VISION-13-015 · Spatial precision
- REQ-VISION-13-016 · Ordering confidence
- REQ-VISION-13-017 · Conflicts
- REQ-VISION-13-018 · Match
- REQ-VISION-13-019 · Map
- REQ-VISION-13-020 · Round
- REQ-VISION-13-021 · Player
- REQ-VISION-13-022 · Ability
- REQ-VISION-13-023 · Feature eligibility
- REQ-VISION-13-024 · Fallback
- REQ-VISION-13-025 · Isolate missing dependencies

### Q14 · Utility Effectiveness · owner §5

Apply U3 · PLANNED in 4C 4L 5H.

- REQ-VISION-14-001 · Frequency
- REQ-VISION-14-002 · Timing
- REQ-VISION-14-003 · Placement
- REQ-VISION-14-004 · Player
- REQ-VISION-14-005 · Agent
- REQ-VISION-14-006 · Map
- REQ-VISION-14-007 · Side
- REQ-VISION-14-008 · Round phase
- REQ-VISION-14-009 · Economy class
- REQ-VISION-14-010 · Conversion
- REQ-VISION-14-011 · Damage
- REQ-VISION-14-012 · Assists
- REQ-VISION-14-013 · Observed status
- REQ-VISION-14-014 · Information gained
- REQ-VISION-14-015 · Engagements
- REQ-VISION-14-016 · Opening kills
- REQ-VISION-14-017 · Trades
- REQ-VISION-14-018 · Entry
- REQ-VISION-14-019 · Defense
- REQ-VISION-14-020 · Plant
- REQ-VISION-14-021 · Post-plant
- REQ-VISION-14-022 · Retake
- REQ-VISION-14-023 · Round result
- REQ-VISION-14-024 · Short windows
- REQ-VISION-14-025 · Won versus lost
- REQ-VISION-14-026 · Successful sequences
- REQ-VISION-14-027 · Unsuccessful sequences
- REQ-VISION-14-028 · Repeated ineffective patterns
- REQ-VISION-14-029 · Timing efficiency
- REQ-VISION-14-030 · Resource efficiency
- REQ-VISION-14-031 · Observable waste
- REQ-VISION-14-032 · Team coordination
- REQ-VISION-14-033 · Multi-ability combos
- REQ-VISION-14-034 · Multi-agent combos
- REQ-VISION-14-035 · Sequencing
- REQ-VISION-14-036 · Timing relationships
- REQ-VISION-14-037 · Strategy dependency
- REQ-VISION-14-038 · Opposing compositions
- REQ-VISION-14-039 · Reproducible formulas
- REQ-VISION-14-040 · Denominators
- REQ-VISION-14-041 · Windows
- REQ-VISION-14-042 · Sample thresholds
- REQ-VISION-14-043 · Coverage
- REQ-VISION-14-044 · Uncertainty
- REQ-VISION-14-045 · Evidence attribution
- REQ-VISION-14-046 · Context-matched baselines
- REQ-VISION-14-047 · Control map
- REQ-VISION-14-048 · Control side
- REQ-VISION-14-049 · Control patch
- REQ-VISION-14-050 · Control roster
- REQ-VISION-14-051 · Control economy
- REQ-VISION-14-052 · Control numerical advantage
- REQ-VISION-14-053 · Control phase
- REQ-VISION-14-054 · Residual confounders
- REQ-VISION-14-055 · No causation from time
- REQ-VISION-14-056 · Require attribution evidence
- REQ-VISION-14-057 · Dashboards
- REQ-VISION-14-058 · Heatmaps
- REQ-VISION-14-059 · Timelines
- REQ-VISION-14-060 · Tables
- REQ-VISION-14-061 · Evidence navigation
- REQ-VISION-14-062 · Coaching recommendations

### Q15 · Operator intelligence · owner §6

Apply U4 · PLANNED in 4D 5H.

- REQ-VISION-15-001 · Possession
- REQ-VISION-15-002 · Purchase
- REQ-VISION-15-003 · Transfer
- REQ-VISION-15-004 · Retention
- REQ-VISION-15-005 · Historical tendencies
- REQ-VISION-15-006 · Openings
- REQ-VISION-15-007 · Frequent locations
- REQ-VISION-15-008 · Trajectories
- REQ-VISION-15-009 · Player
- REQ-VISION-15-010 · Agent
- REQ-VISION-15-011 · Map
- REQ-VISION-15-012 · Side
- REQ-VISION-15-013 · Phase
- REQ-VISION-15-014 · Attack
- REQ-VISION-15-015 · Defense
- REQ-VISION-15-016 · Relocation
- REQ-VISION-15-017 · Rotation
- REQ-VISION-15-018 · Economy
- REQ-VISION-15-019 · Acquisition time
- REQ-VISION-15-020 · Possession duration
- REQ-VISION-15-021 · Active intervals
- REQ-VISION-15-022 · Kills
- REQ-VISION-15-023 · Damage
- REQ-VISION-15-024 · Opening kills
- REQ-VISION-15-025 · Opening participation
- REQ-VISION-15-026 · Opening success
- REQ-VISION-15-027 · Survival
- REQ-VISION-15-028 · Round wins
- REQ-VISION-15-029 · Saving
- REQ-VISION-15-030 · Economic risk
- REQ-VISION-15-031 · Post-change performance
- REQ-VISION-15-032 · Repeated positions
- REQ-VISION-15-033 · Predictability
- REQ-VISION-15-034 · Team coordination
- REQ-VISION-15-035 · Evidence-based counter-strategy
- REQ-VISION-15-036 · Separate confirmed use
- REQ-VISION-15-037 · No inferred aim
- REQ-VISION-15-038 · No inferred line of sight
- REQ-VISION-15-039 · No inferred responsibility
- REQ-VISION-15-040 · No unsupported exact use

### Q16 · Evidence linking · owner §7

Apply U1 · PLANNED in 4I 4F 5I 6C 7O.

- REQ-VISION-16-001 · Statistics
- REQ-VISION-16-002 · Conclusions
- REQ-VISION-16-003 · Predictions
- REQ-VISION-16-004 · Recommendations
- REQ-VISION-16-005 · Simulation
- REQ-VISION-16-006 · AI
- REQ-VISION-16-007 · Historical series
- REQ-VISION-16-008 · Match
- REQ-VISION-16-009 · Map
- REQ-VISION-16-010 · Round
- REQ-VISION-16-011 · Player
- REQ-VISION-16-012 · Agent
- REQ-VISION-16-013 · Event
- REQ-VISION-16-014 · Timestamp
- REQ-VISION-16-015 · Provider
- REQ-VISION-16-016 · Source record
- REQ-VISION-16-017 · Version
- REQ-VISION-16-018 · Historical roster
- REQ-VISION-16-019 · Game patch
- REQ-VISION-16-020 · Calculation
- REQ-VISION-16-021 · Heatmap
- REQ-VISION-16-022 · Movement
- REQ-VISION-16-023 · Ability
- REQ-VISION-16-024 · Weapon
- REQ-VISION-16-025 · Spike
- REQ-VISION-16-026 · Kill
- REQ-VISION-16-027 · Death
- REQ-VISION-16-028 · Replay window
- REQ-VISION-16-029 · Verified VOD offset
- REQ-VISION-16-030 · Model version
- REQ-VISION-16-031 · Validation report
- REQ-VISION-16-032 · Sample size
- REQ-VISION-16-033 · Coverage
- REQ-VISION-16-034 · Confidence
- REQ-VISION-16-035 · Uncertainty
- REQ-VISION-16-036 · Limitations
- REQ-VISION-16-037 · Verified observation
- REQ-VISION-16-038 · Derived statistic
- REQ-VISION-16-039 · Reconstructed state
- REQ-VISION-16-040 · Statistical estimate
- REQ-VISION-16-041 · Model prediction
- REQ-VISION-16-042 · Simulated future
- REQ-VISION-16-043 · AI interpretation
- REQ-VISION-16-044 · Tactical recommendation
- REQ-VISION-16-045 · Conflicting evidence
- REQ-VISION-16-046 · Insufficient data
- REQ-VISION-16-047 · Never relabel hypotheses as history

### Q17 · Cross-match discovery · owner §8

Apply U5 · PLANNED in 5I 5E 5F 7D 7E.

- REQ-VISION-17-001 · Recent selection
- REQ-VISION-17-002 · Custom samples
- REQ-VISION-17-003 · Historical filters
- REQ-VISION-17-004 · Recurring patterns
- REQ-VISION-17-005 · Team style
- REQ-VISION-17-006 · Statistical models
- REQ-VISION-17-007 · Opening formations
- REQ-VISION-17-008 · Attack routes
- REQ-VISION-17-009 · Defense setups
- REQ-VISION-17-010 · Site preferences
- REQ-VISION-17-011 · Rotations
- REQ-VISION-17-012 · Utility sequences
- REQ-VISION-17-013 · Utility combinations
- REQ-VISION-17-014 · Operator positions
- REQ-VISION-17-015 · Economic decisions
- REQ-VISION-17-016 · Equipment tendencies
- REQ-VISION-17-017 · Spike behavior
- REQ-VISION-17-018 · Post-plant
- REQ-VISION-17-019 · Retakes
- REQ-VISION-17-020 · Tactical mistakes
- REQ-VISION-17-021 · Player vulnerabilities
- REQ-VISION-17-022 · Multi-player coordination
- REQ-VISION-17-023 · Advantage response
- REQ-VISION-17-024 · Disadvantage response
- REQ-VISION-17-025 · Opponent action response
- REQ-VISION-17-026 · Recent versus long term
- REQ-VISION-17-027 · Roster shifts
- REQ-VISION-17-028 · Patch shifts
- REQ-VISION-17-029 · Map shifts
- REQ-VISION-17-030 · Economy shifts
- REQ-VISION-17-031 · Latest 1
- REQ-VISION-17-032 · Latest 3
- REQ-VISION-17-033 · Latest 5
- REQ-VISION-17-034 · Latest 10
- REQ-VISION-17-035 · Custom N
- REQ-VISION-17-036 · Exact matches
- REQ-VISION-17-037 · Date range
- REQ-VISION-17-038 · All existing filters
- REQ-VISION-17-039 · Independent teams
- REQ-VISION-17-040 · Module coverage
- REQ-VISION-17-041 · Retain recurrence minimum
- REQ-VISION-17-042 · Keep approved conventions and justify extensions

### Q18 · AI Tactical Prediction & What-If Simulation · owner §9

Apply P1 · PLANNED in 7G 7N.

- REQ-VISION-18-001 · Dedicated new module
- REQ-VISION-18-002 · Evidence-based possible future actions
- REQ-VISION-18-003 · Explicit hypothetical conditions
- REQ-VISION-18-004 · Offline professional research
- REQ-VISION-18-005 · Historical analysis
- REQ-VISION-18-006 · Pre-match coaching
- REQ-VISION-18-007 · Exclude live competitive assistance

### Q19 · Historical retrieval · owner §9.1

Apply P1 · PLANNED in 7G.

- REQ-VISION-19-001 · Team
- REQ-VISION-19-002 · Opponent
- REQ-VISION-19-003 · Map
- REQ-VISION-19-004 · Historical map version
- REQ-VISION-19-005 · Patch
- REQ-VISION-19-006 · Composition
- REQ-VISION-19-007 · Players
- REQ-VISION-19-008 · Historical roster
- REQ-VISION-19-009 · Side
- REQ-VISION-19-010 · Economy
- REQ-VISION-19-011 · Credits
- REQ-VISION-19-012 · Equipment
- REQ-VISION-19-013 · Remaining players
- REQ-VISION-19-014 · Health
- REQ-VISION-19-015 · Armor
- REQ-VISION-19-016 · Utility
- REQ-VISION-19-017 · Initial positions
- REQ-VISION-19-018 · Current hypothetical positions
- REQ-VISION-19-019 · Phase
- REQ-VISION-19-020 · Time remaining
- REQ-VISION-19-021 · Score
- REQ-VISION-19-022 · Differential
- REQ-VISION-19-023 · Previous outcomes
- REQ-VISION-19-024 · Spike
- REQ-VISION-19-025 · Observed context
- REQ-VISION-19-026 · Similarity
- REQ-VISION-19-027 · Ranking
- REQ-VISION-19-028 · Eligibility
- REQ-VISION-19-029 · Missing features
- REQ-VISION-19-030 · Evidence retrieval
- REQ-VISION-19-031 · Fallback hierarchy
- REQ-VISION-19-032 · Separate team and broader professional evidence

### Q20 · Tactical classes · owner §9.2

Apply P2 · PLANNED in 7H.

- REQ-VISION-20-001 · A execute
- REQ-VISION-20-002 · B execute
- REQ-VISION-20-003 · Other site executes
- REQ-VISION-20-004 · Split
- REQ-VISION-20-005 · Mid control
- REQ-VISION-20-006 · Default
- REQ-VISION-20-007 · Rush
- REQ-VISION-20-008 · Slow execute
- REQ-VISION-20-009 · Fake
- REQ-VISION-20-010 · Flank
- REQ-VISION-20-011 · Lurk
- REQ-VISION-20-012 · Pincer
- REQ-VISION-20-013 · Defensive hold
- REQ-VISION-20-014 · Aggressive defense
- REQ-VISION-20-015 · Passive defense
- REQ-VISION-20-016 · Rotation
- REQ-VISION-20-017 · Repositioning
- REQ-VISION-20-018 · Retake
- REQ-VISION-20-019 · Post-plant setup
- REQ-VISION-20-020 · Saving
- REQ-VISION-20-021 · Disengagement
- REQ-VISION-20-022 · Map-specific extras
- REQ-VISION-20-023 · Explicit criteria
- REQ-VISION-20-024 · Uncertain
- REQ-VISION-20-025 · Unknown
- REQ-VISION-20-026 · No invented intent

### Q21 · Trajectory forecast · owner §9.3

Apply P3 · PLANNED in 7K.

- REQ-VISION-21-001 · Next region
- REQ-VISION-21-002 · Destination probability
- REQ-VISION-21-003 · Movement direction
- REQ-VISION-21-004 · Transition probabilities
- REQ-VISION-21-005 · Route probability
- REQ-VISION-21-006 · Time-dependent position
- REQ-VISION-21-007 · Short horizon
- REQ-VISION-21-008 · Longer scenarios
- REQ-VISION-21-009 · Player
- REQ-VISION-21-010 · Agent
- REQ-VISION-21-011 · Team
- REQ-VISION-21-012 · Side differences
- REQ-VISION-21-013 · Economy
- REQ-VISION-21-014 · After engagement
- REQ-VISION-21-015 · After utility
- REQ-VISION-21-016 · Coordination
- REQ-VISION-21-017 · Joint five players
- REQ-VISION-21-018 · Defensive reposition
- REQ-VISION-21-019 · Rotation
- REQ-VISION-21-020 · Retake
- REQ-VISION-21-021 · Post-plant
- REQ-VISION-21-022 · Quality and validation for coordinates
- REQ-VISION-21-023 · Region fallback
- REQ-VISION-21-024 · Waypoint fallback
- REQ-VISION-21-025 · Distribution fallback
- REQ-VISION-21-026 · Separate observations
- REQ-VISION-21-027 · No interpolated historical truth

### Q22 · Utility forecast · owner §9.4

Apply P3 · PLANNED in 7L.

- REQ-VISION-22-001 · Ability
- REQ-VISION-22-002 · Player
- REQ-VISION-22-003 · Casting region
- REQ-VISION-22-004 · Casting coordinates
- REQ-VISION-22-005 · Deployment region
- REQ-VISION-22-006 · Landing region
- REQ-VISION-22-007 · Deployment coordinates
- REQ-VISION-22-008 · Casting time
- REQ-VISION-22-009 · Time interval
- REQ-VISION-22-010 · Order
- REQ-VISION-22-011 · Combinations
- REQ-VISION-22-012 · Multi-player coordination
- REQ-VISION-22-013 · Movement
- REQ-VISION-22-014 · Phase
- REQ-VISION-22-015 · Economy
- REQ-VISION-22-016 · Charges
- REQ-VISION-22-017 · Composition
- REQ-VISION-22-018 · Potential statuses
- REQ-VISION-22-019 · Simulated interactions
- REQ-VISION-22-020 · Category fallback
- REQ-VISION-22-021 · Region fallback
- REQ-VISION-22-022 · No hypothetical history

### Q23 · Tactical probabilities · owner §9.5

Apply P3 · PLANNED in 7I 7M.

- REQ-VISION-23-001 · Attack sites
- REQ-VISION-23-002 · Routes
- REQ-VISION-23-003 · Defense positioning
- REQ-VISION-23-004 · Rotation
- REQ-VISION-23-005 · Rush
- REQ-VISION-23-006 · Fake
- REQ-VISION-23-007 · Split
- REQ-VISION-23-008 · Retake
- REQ-VISION-23-009 · Utility sequences
- REQ-VISION-23-010 · Position distributions
- REQ-VISION-23-011 · Equipment
- REQ-VISION-23-012 · Economy
- REQ-VISION-23-013 · Conditional changes
- REQ-VISION-23-014 · Calibration
- REQ-VISION-23-015 · Uncertainty
- REQ-VISION-23-016 · Sample sizes
- REQ-VISION-23-017 · Versions
- REQ-VISION-23-018 · Evidence
- REQ-VISION-23-019 · Validation
- REQ-VISION-23-020 · Valid distributions
- REQ-VISION-23-021 · Defined categories
- REQ-VISION-23-022 · Exclusive events
- REQ-VISION-23-023 · Overlapping events
- REQ-VISION-23-024 · Unknown
- REQ-VISION-23-025 · No OpenAI probabilities

### Q24 · Hybrid methods · owner §9.6

Apply P3 · PLANNED in 7A 7I 7P.

- REQ-VISION-24-001 · Deterministic Python
- REQ-VISION-24-002 · Retrieval
- REQ-VISION-24-003 · Statistical estimation
- REQ-VISION-24-004 · Lightweight ML
- REQ-VISION-24-005 · Constrained simulation
- REQ-VISION-24-006 · OpenAI interpretation
- REQ-VISION-24-007 · Conditional frequencies
- REQ-VISION-24-008 · Markov chains
- REQ-VISION-24-009 · Higher order
- REQ-VISION-24-010 · Logistic regression
- REQ-VISION-24-011 · K-Means
- REQ-VISION-24-012 · DBSCAN
- REQ-VISION-24-013 · Gradient boosting
- REQ-VISION-24-014 · LightGBM
- REQ-VISION-24-015 · Resource-compatible XGBoost
- REQ-VISION-24-016 · Monte Carlo
- REQ-VISION-24-017 · Nearest neighbors
- REQ-VISION-24-018 · Other measured lightweight methods
- REQ-VISION-24-019 · Prioritize hybrid baseline
- REQ-VISION-24-020 · Validated classifier
- REQ-VISION-24-021 · Measured benefit before complexity
- REQ-VISION-24-022 · Evaluate LSTM
- REQ-VISION-24-023 · Evaluate Transformers
- REQ-VISION-24-024 · Evaluate joint multi-agent models
- REQ-VISION-24-025 · Optional advanced adoption
- REQ-VISION-24-026 · Model registry
- REQ-VISION-24-027 · Training manifests
- REQ-VISION-24-028 · Reproducibility
- REQ-VISION-24-029 · Validation standards
- REQ-VISION-24-030 · No unapproved GPU
- REQ-VISION-24-031 · No paid hosting

### Q25 · Navigation · owner §9.7

Apply P4 · PLANNED in 7J.

- REQ-VISION-25-001 · Patch map
- REQ-VISION-25-002 · Regions
- REQ-VISION-25-003 · Nodes
- REQ-VISION-25-004 · Connections
- REQ-VISION-25-005 · Walkable areas
- REQ-VISION-25-006 · Walls
- REQ-VISION-25-007 · Barriers
- REQ-VISION-25-008 · Corridors
- REQ-VISION-25-009 · Chokes
- REQ-VISION-25-010 · Sites
- REQ-VISION-25-011 · Restrictions
- REQ-VISION-25-012 · Map mechanics
- REQ-VISION-25-013 · Agent constraints
- REQ-VISION-25-014 · Speed
- REQ-VISION-25-015 · Ability range
- REQ-VISION-25-016 · Availability
- REQ-VISION-25-017 · Duration
- REQ-VISION-25-018 · Equipment
- REQ-VISION-25-019 · Economy
- REQ-VISION-25-020 · Time
- REQ-VISION-25-021 · Alive
- REQ-VISION-25-022 · Spike
- REQ-VISION-25-023 · Other gameplay rules
- REQ-VISION-25-024 · Verified geometry
- REQ-VISION-25-025 · Documented mechanics
- REQ-VISION-25-026 · Label approximation
- REQ-VISION-25-027 · Prevent impossible paths
- REQ-VISION-25-028 · Prevent impossible sequences
- REQ-VISION-25-029 · No game-engine accuracy claim

### Q26 · Monte Carlo · owner §9.8

Apply P4 · PLANNED in 7M.

- REQ-VISION-26-001 · Bounded
- REQ-VISION-26-002 · Reproducible
- REQ-VISION-26-003 · Outcomes
- REQ-VISION-26-004 · Routes
- REQ-VISION-26-005 · Utility sequences
- REQ-VISION-26-006 · Coordinated actions
- REQ-VISION-26-007 · Conditional scenarios
- REQ-VISION-26-008 · Seeds
- REQ-VISION-26-009 · Configurable budgets
- REQ-VISION-26-010 · Ranking
- REQ-VISION-26-011 · Confidence
- REQ-VISION-26-012 · Uncertainty
- REQ-VISION-26-013 · Probability aggregation
- REQ-VISION-26-014 · Sensitivity
- REQ-VISION-26-015 · Scenario comparisons
- REQ-VISION-26-016 · No per-iteration AI
- REQ-VISION-26-017 · Backend numerical methods
- REQ-VISION-26-018 · Existing resource budget
- REQ-VISION-26-019 · Cancellation
- REQ-VISION-26-020 · Durable execution
- REQ-VISION-26-021 · Caching
- REQ-VISION-26-022 · Recovery
- REQ-VISION-26-023 · Concurrency

### Q27 · OpenAI reasoning · owner §9.9

Apply D3 · PLANNED in 7O.

- REQ-VISION-27-001 · Compact authorized packages
- REQ-VISION-27-002 · Historical findings
- REQ-VISION-27-003 · Comparable scenarios
- REQ-VISION-27-004 · Probabilities
- REQ-VISION-27-005 · Movement
- REQ-VISION-27-006 · Utility sequences
- REQ-VISION-27-007 · Economy
- REQ-VISION-27-008 · Model confidence
- REQ-VISION-27-009 · Uncertainty
- REQ-VISION-27-010 · Limitations
- REQ-VISION-27-011 · Simulation outcomes
- REQ-VISION-27-012 · Evidence IDs
- REQ-VISION-27-013 · Opponent explanation
- REQ-VISION-27-014 · Tactical interpretation
- REQ-VISION-27-015 · Possible reasons labeled
- REQ-VISION-27-016 · Alternatives
- REQ-VISION-27-017 · Comparisons
- REQ-VISION-27-018 · Risks
- REQ-VISION-27-019 · Counter-strategies
- REQ-VISION-27-020 · Responses
- REQ-VISION-27-021 · Contingencies
- REQ-VISION-27-022 · Own-team preparation
- REQ-VISION-27-023 · Validated structured outputs
- REQ-VISION-27-024 · Constrained schema
- REQ-VISION-27-025 · Server credentials
- REQ-VISION-27-026 · Explicit action
- REQ-VISION-27-027 · Model selection
- REQ-VISION-27-028 · Spending
- REQ-VISION-27-029 · Deduplication
- REQ-VISION-27-030 · Cache
- REQ-VISION-27-031 · Shutdown
- REQ-VISION-27-032 · No invented history
- REQ-VISION-27-033 · No invented coordinates
- REQ-VISION-27-034 · No invented model results
- REQ-VISION-27-035 · No invented statistics
- REQ-VISION-27-036 · No invented probabilities
- REQ-VISION-27-037 · No invented IDs
- REQ-VISION-27-038 · No invented validation

### Q28 · Interactive simulator · owner §9.10

Apply D1 · PLANNED in 7N 7O.

- REQ-VISION-28-001 · Dedicated workspace
- REQ-VISION-28-002 · Target
- REQ-VISION-28-003 · Opponent
- REQ-VISION-28-004 · Map
- REQ-VISION-28-005 · Patch
- REQ-VISION-28-006 · Side
- REQ-VISION-28-007 · Composition
- REQ-VISION-28-008 · Individuals
- REQ-VISION-28-009 · Reference scope
- REQ-VISION-28-010 · Economy
- REQ-VISION-28-011 · Credits
- REQ-VISION-28-012 · Weapons
- REQ-VISION-28-013 · Equipment
- REQ-VISION-28-014 · Abilities
- REQ-VISION-28-015 · Health
- REQ-VISION-28-016 · Armor
- REQ-VISION-28-017 · Remaining count
- REQ-VISION-28-018 · Initial positions
- REQ-VISION-28-019 · Hypothetical positions
- REQ-VISION-28-020 · Phase
- REQ-VISION-28-021 · Time
- REQ-VISION-28-022 · Score
- REQ-VISION-28-023 · Spike
- REQ-VISION-28-024 · Other supported conditions
- REQ-VISION-28-025 · Baseline versus edits
- REQ-VISION-28-026 · Dynamic 2D
- REQ-VISION-28-027 · Animated players
- REQ-VISION-28-028 · Trajectories
- REQ-VISION-28-029 · Alternative routes
- REQ-VISION-28-030 · Ability releases
- REQ-VISION-28-031 · Timing
- REQ-VISION-28-032 · Utility animation
- REQ-VISION-28-033 · Predicted areas
- REQ-VISION-28-034 · Tactical distributions
- REQ-VISION-28-035 · Position probability overlay
- REQ-VISION-28-036 · Play
- REQ-VISION-28-037 · Pause
- REQ-VISION-28-038 · Speed
- REQ-VISION-28-039 · Seek
- REQ-VISION-28-040 · Timeline
- REQ-VISION-28-041 · Alternative scenarios
- REQ-VISION-28-042 · Side-by-side
- REQ-VISION-28-043 · Confidence
- REQ-VISION-28-044 · Uncertainty
- REQ-VISION-28-045 · History
- REQ-VISION-28-046 · Validation
- REQ-VISION-28-047 · Explicit interpretation
- REQ-VISION-28-048 · Explicit counter-strategy generation
- REQ-VISION-28-049 · Insufficient data
- REQ-VISION-28-050 · Reuse Canvas
- REQ-VISION-28-051 · Calibration
- REQ-VISION-28-052 · Replay controls
- REQ-VISION-28-053 · Design system
- REQ-VISION-28-054 · Responsive
- REQ-VISION-28-055 · Accessibility
- REQ-VISION-28-056 · Themes
- REQ-VISION-28-057 · Visual mode separation
- REQ-VISION-28-058 · No paid ordinary controls
- REQ-VISION-28-059 · No paid hover
- REQ-VISION-28-060 · No paid playback
- REQ-VISION-28-061 · No paid seeking

### Q29 · Validation · owner §10

Apply V · PLANNED in 7A 7K 7L 7M 8G.

- REQ-VISION-29-001 · All original requirements
- REQ-VISION-29-002 · Chronological backtests
- REQ-VISION-29-003 · Series grouping
- REQ-VISION-29-004 · 70/15/15
- REQ-VISION-29-005 · Original minimum series
- REQ-VISION-29-006 · Original minimum observations
- REQ-VISION-29-007 · Baselines
- REQ-VISION-29-008 · Log loss
- REQ-VISION-29-009 · Brier
- REQ-VISION-29-010 · Calibration
- REQ-VISION-29-011 · Leakage prevention
- REQ-VISION-29-012 · Reproducibility
- REQ-VISION-29-013 · Top-1
- REQ-VISION-29-014 · Top-3
- REQ-VISION-29-015 · Tactical precision
- REQ-VISION-29-016 · Recall
- REQ-VISION-29-017 · Macro F1
- REQ-VISION-29-018 · Micro F1
- REQ-VISION-29-019 · Region transition accuracy
- REQ-VISION-29-020 · Destination accuracy
- REQ-VISION-29-021 · ADE
- REQ-VISION-29-022 · FDE
- REQ-VISION-29-023 · Temporal error
- REQ-VISION-29-024 · Multimodal evaluation
- REQ-VISION-29-025 · Ability precision
- REQ-VISION-29-026 · Ability recall
- REQ-VISION-29-027 · Ability F1
- REQ-VISION-29-028 · Timing error
- REQ-VISION-29-029 · Placement error
- REQ-VISION-29-030 · Utility sequence accuracy
- REQ-VISION-29-031 · Tactical sequences
- REQ-VISION-29-032 · Navigation validity
- REQ-VISION-29-033 · Impossible actions
- REQ-VISION-29-034 · Simulation reproducibility
- REQ-VISION-29-035 · Probability calibration
- REQ-VISION-29-036 · Subgroups
- REQ-VISION-29-037 · Missing-data sensitivity
- REQ-VISION-29-038 · Roster sensitivity
- REQ-VISION-29-039 · Patch sensitivity
- REQ-VISION-29-040 · Verified timestamp ground truth only
- REQ-VISION-29-041 · No artificial continuous truth
- REQ-VISION-29-042 · Distinct retrieval policy
- REQ-VISION-29-043 · Classification policy
- REQ-VISION-29-044 · Trajectory policy
- REQ-VISION-29-045 · Sequence policy
- REQ-VISION-29-046 · Probability policy
- REQ-VISION-29-047 · Simulation policy
- REQ-VISION-29-048 · Separate software and model success
- REQ-VISION-29-049 · No unsupported publication
- REQ-VISION-29-050 · Retain failed capability
- REQ-VISION-29-051 · Record limitations
- REQ-VISION-29-052 · Insufficient data
- REQ-VISION-29-053 · Experimental state
- REQ-VISION-29-054 · Unavailable state

### Q30 · Scouting · owner §11

Apply D2 · PLANNED in 6C 6D 6E 7O.

- REQ-VISION-30-001 · Preserve AI reports
- REQ-VISION-30-002 · Team intelligence
- REQ-VISION-30-003 · Player intelligence
- REQ-VISION-30-004 · Opponent intelligence
- REQ-VISION-30-005 · Counter-strategy
- REQ-VISION-30-006 · Economy
- REQ-VISION-30-007 · Composition
- REQ-VISION-30-008 · Evidence navigation
- REQ-VISION-30-009 · Team scouting
- REQ-VISION-30-010 · Player scouting
- REQ-VISION-30-011 · Map report
- REQ-VISION-30-012 · Utility effectiveness
- REQ-VISION-30-013 · Operator tendency
- REQ-VISION-30-014 · Economy report
- REQ-VISION-30-015 · Equipment report
- REQ-VISION-30-016 · Patterns
- REQ-VISION-30-017 · Predicted opponent tactics
- REQ-VISION-30-018 · Predicted movement
- REQ-VISION-30-019 · Predicted utility
- REQ-VISION-30-020 · What-If comparisons
- REQ-VISION-30-021 · Evidence-based counters
- REQ-VISION-30-022 · Contingencies
- REQ-VISION-30-023 · Own strengths
- REQ-VISION-30-024 · Own weaknesses
- REQ-VISION-30-025 · Opponent strengths
- REQ-VISION-30-026 · Opponent weaknesses
- REQ-VISION-30-027 · Preparation priorities
- REQ-VISION-30-028 · Supporting statistics
- REQ-VISION-30-029 · Risks
- REQ-VISION-30-030 · Uncertainty
- REQ-VISION-30-031 · Limitations
- REQ-VISION-30-032 · Validation status
- REQ-VISION-30-033 · Coach Briefing Mode
- REQ-VISION-30-034 · Concise actionable summaries
- REQ-VISION-30-035 · Detailed reports

### Q31 · Professional printable PDF · owner §11

Apply D2 · PLANNED in 6F 7O.

- REQ-VISION-31-001 · Metadata
- REQ-VISION-31-002 · Match selection
- REQ-VISION-31-003 · Team selection
- REQ-VISION-31-004 · Executive summary
- REQ-VISION-31-005 · Findings
- REQ-VISION-31-006 · Statistical tables
- REQ-VISION-31-007 · Charts
- REQ-VISION-31-008 · Heatmaps
- REQ-VISION-31-009 · Tactical diagrams
- REQ-VISION-31-010 · Historical references
- REQ-VISION-31-011 · Predicted scenarios
- REQ-VISION-31-012 · Counter-strategies
- REQ-VISION-31-013 · Sample coverage
- REQ-VISION-31-014 · Confidence
- REQ-VISION-31-015 · Uncertainty
- REQ-VISION-31-016 · Model versions
- REQ-VISION-31-017 · Attribution
- REQ-VISION-31-018 · Data limitations
- REQ-VISION-31-019 · License restrictions
- REQ-VISION-31-020 · Redistribution gate
- REQ-VISION-31-021 · No AI regeneration on existing report export

### Q32 · Provider expansion · owner §12

Apply S · PLANNED in 4I 8E.

- REQ-VISION-32-001 · Preserve verified capabilities
- REQ-VISION-32-002 · GRID Starter
- REQ-VISION-32-003 · Open Access
- REQ-VISION-32-004 · Ability supplements
- REQ-VISION-32-005 · File Download
- REQ-VISION-32-006 · Chiro
- REQ-VISION-32-007 · Cito
- REQ-VISION-32-008 · YouTube
- REQ-VISION-32-009 · GitHub
- REQ-VISION-32-010 · Valorant-API
- REQ-VISION-32-011 · VCT Reference
- REQ-VISION-32-012 · OpenAI
- REQ-VISION-32-013 · All supplementary providers
- REQ-VISION-32-014 · Per-feature mandatory fields
- REQ-VISION-32-015 · Optional fields
- REQ-VISION-32-016 · Applicable sources
- REQ-VISION-32-017 · Priority
- REQ-VISION-32-018 · Verified availability
- REQ-VISION-32-019 · Historical coverage
- REQ-VISION-32-020 · Sampling limits
- REQ-VISION-32-021 · Reliability
- REQ-VISION-32-022 · Authentication
- REQ-VISION-32-023 · Processing rights
- REQ-VISION-32-024 · Cache rights
- REQ-VISION-32-025 · Training rights
- REQ-VISION-32-026 · External AI rights
- REQ-VISION-32-027 · Display rights
- REQ-VISION-32-028 · Redistribution rights
- REQ-VISION-32-029 · Identity resolution
- REQ-VISION-32-030 · Fallback
- REQ-VISION-32-031 · No commercial live assumption
- REQ-VISION-32-032 · No historical real-time assumption
- REQ-VISION-32-033 · Isolate partial access
- REQ-VISION-32-034 · Reuse validation evidence
- REQ-VISION-32-035 · Avoid repeat probes
- REQ-VISION-32-036 · No unapproved purchases
- REQ-VISION-32-037 · No unapproved commercial access
- REQ-VISION-32-038 · No automated video recognition
- REQ-VISION-32-039 · No OCR
- REQ-VISION-32-040 · No computer vision
- REQ-VISION-32-041 · Independent playback
- REQ-VISION-32-042 · Verified timestamp navigation
- REQ-VISION-32-043 · Manual validation
- REQ-VISION-32-044 · No video telemetry extraction

### Q33 · Infrastructure obligations · owner §13

Apply O · PLANNED in 4H 4J 7M 8C.

- REQ-VISION-33-001 · Vercel Hobby
- REQ-VISION-33-002 · Supabase Free
- REQ-VISION-33-003 · Native local PostgreSQL
- REQ-VISION-33-004 · Python
- REQ-VISION-33-005 · FastAPI
- REQ-VISION-33-006 · React
- REQ-VISION-33-007 · TypeScript
- REQ-VISION-33-008 · Vite
- REQ-VISION-33-009 · Shared Python engine
- REQ-VISION-33-010 · Streaming decompression
- REQ-VISION-33-011 · Durable PostgreSQL queue
- REQ-VISION-33-012 · Supabase Cron
- REQ-VISION-33-013 · pg_net
- REQ-VISION-33-014 · Authenticated dispatch
- REQ-VISION-33-015 · Automatic sync
- REQ-VISION-33-016 · Caching
- REQ-VISION-33-017 · Budget manager
- REQ-VISION-33-018 · Owner OpenAI API
- REQ-VISION-33-019 · Integrate existing architecture
- REQ-VISION-33-020 · Local training
- REQ-VISION-33-021 · Compact validated inference
- REQ-VISION-33-022 · Separate heavy dependencies
- REQ-VISION-33-023 · CPU
- REQ-VISION-33-024 · Memory
- REQ-VISION-33-025 · Duration
- REQ-VISION-33-026 · Storage
- REQ-VISION-33-027 · Bandwidth
- REQ-VISION-33-028 · Concurrency
- REQ-VISION-33-029 · Provider quotas
- REQ-VISION-33-030 · Monetary safeguards
- REQ-VISION-33-031 · Bound simulation
- REQ-VISION-33-032 · Incremental processing
- REQ-VISION-33-033 · Reusable features
- REQ-VISION-33-034 · Compact prediction artifacts
- REQ-VISION-33-035 · Deterministic cache keys
- REQ-VISION-33-036 · Cancellation
- REQ-VISION-33-037 · No unlimited free usage
- REQ-VISION-33-038 · Real benchmarks
- REQ-VISION-33-039 · Analytical parity subject to permissions and limits

### Q34 · Frontend integration · owner §14

Apply D · PLANNED in 4I 6F 7N 8A.

- REQ-VISION-34-001 · New pages
- REQ-VISION-34-002 · Navigation
- REQ-VISION-34-003 · Expand analytical views
- REQ-VISION-34-004 · Components
- REQ-VISION-34-005 · Controls
- REQ-VISION-34-006 · Tactical layers
- REQ-VISION-34-007 · Export UI
- REQ-VISION-34-008 · Loading
- REQ-VISION-34-009 · Partial data
- REQ-VISION-34-010 · Insufficiency
- REQ-VISION-34-011 · Failed validation
- REQ-VISION-34-012 · Budget states
- REQ-VISION-34-013 · English only
- REQ-VISION-34-014 · Flat Design
- REQ-VISION-34-015 · VALORANT-inspired professional SaaS
- REQ-VISION-34-016 · Central tokens
- REQ-VISION-34-017 · Dark
- REQ-VISION-34-018 · Light
- REQ-VISION-34-019 · System
- REQ-VISION-34-020 · Dark default
- REQ-VISION-34-021 · Responsive
- REQ-VISION-34-022 · Accessibility
- REQ-VISION-34-023 · Keyboard
- REQ-VISION-34-024 · Accessible charts
- REQ-VISION-34-025 · Accessible maps
- REQ-VISION-34-026 · Consistency
- REQ-VISION-34-027 · Reduced motion
- REQ-VISION-34-028 · Uncertainty
- REQ-VISION-34-029 · No unnecessary paid action
- REQ-VISION-34-030 · Preserve existing UI

### Q35 · Service integration · owner §14

Apply I · PLANNED in 4H 4I 7M 8A.

- REQ-VISION-35-001 · Entities
- REQ-VISION-35-002 · Relationships
- REQ-VISION-35-003 · Retention
- REQ-VISION-35-004 · Model artifacts
- REQ-VISION-35-005 · Predictions
- REQ-VISION-35-006 · Simulation records
- REQ-VISION-35-007 · Scenario definitions
- REQ-VISION-35-008 · Historical evidence links
- REQ-VISION-35-009 · Endpoints
- REQ-VISION-35-010 · Requests
- REQ-VISION-35-011 · Responses
- REQ-VISION-35-012 · Pagination
- REQ-VISION-35-013 · Jobs
- REQ-VISION-35-014 · Cache dependencies
- REQ-VISION-35-015 · Permissions
- REQ-VISION-35-016 · Error handling

### Q36 · Roadmap design · owner §15

Apply B · planning review only.

- REQ-VISION-36-001 · Beginning to end
- REQ-VISION-36-002 · Preserve all phases
- REQ-VISION-36-003 · Retain phase IDs
- REQ-VISION-36-004 · Retain sub-phase IDs
- REQ-VISION-36-005 · Expand existing sub-phases
- REQ-VISION-36-006 · New independently testable packages
- REQ-VISION-36-007 · Recoverable packages
- REQ-VISION-36-008 · Expand 4C
- REQ-VISION-36-009 · Expand 4D
- REQ-VISION-36-010 · Expand 4E
- REQ-VISION-36-011 · Expand 5E–5F
- REQ-VISION-36-012 · Expand 6C–6D
- REQ-VISION-36-013 · Add Phase 7 work
- REQ-VISION-36-014 · Expand Phase 8
- REQ-VISION-36-015 · Expand Phase 9
- REQ-VISION-36-016 · Dependency-led split
- REQ-VISION-36-017 · Avoid oversized phase
- REQ-VISION-36-018 · Recalculate phase count
- REQ-VISION-36-019 · Recalculate sub-phase count
- REQ-VISION-36-020 · Dependency graph
- REQ-VISION-36-021 · Progress
- REQ-VISION-36-022 · Coverage matrix
- REQ-VISION-36-023 · Schedule
- REQ-VISION-36-024 · No fixed total
- REQ-VISION-36-025 · Deadline
- REQ-VISION-36-026 · Critical path
- REQ-VISION-36-027 · Preserve lower priorities
- REQ-VISION-36-028 · Represent conditional capabilities

### Q37 · Each phase and sub-phase · owner §15

Apply W · planning review only.

- REQ-VISION-37-001 · Stable identifier
- REQ-VISION-37-002 · Priority
- REQ-VISION-37-003 · Objective
- REQ-VISION-37-004 · Requirements
- REQ-VISION-37-005 · Tasks
- REQ-VISION-37-006 · Dependencies
- REQ-VISION-37-007 · Reuse
- REQ-VISION-37-008 · APIs
- REQ-VISION-37-009 · Fields
- REQ-VISION-37-010 · External configuration
- REQ-VISION-37-011 · Frontend
- REQ-VISION-37-012 · Backend
- REQ-VISION-37-013 · Database
- REQ-VISION-37-014 · Analytical method
- REQ-VISION-37-015 · Statistical method
- REQ-VISION-37-016 · Resource needs
- REQ-VISION-37-017 · Security
- REQ-VISION-37-018 · Permissions
- REQ-VISION-37-019 · Testing
- REQ-VISION-37-020 · Real-data checks
- REQ-VISION-37-021 · Acceptance
- REQ-VISION-37-022 · Failure
- REQ-VISION-37-023 · Fallback
- REQ-VISION-37-024 · Manual actions
- REQ-VISION-37-025 · Risks
- REQ-VISION-37-026 · Recovery checkpoint
- REQ-VISION-37-027 · Documentation
- REQ-VISION-37-028 · Six-file management

### Q38 · Baseline preservation · owner §16

Apply A1 · planning review only.

- REQ-VISION-38-001 · No Phase 0 restart
- REQ-VISION-38-002 · No repeat of verified implementation
- REQ-VISION-38-003 · No automatic invalidation
- REQ-VISION-38-004 · Preserve code
- REQ-VISION-38-005 · Tests
- REQ-VISION-38-006 · Builds
- REQ-VISION-38-007 · Databases
- REQ-VISION-38-008 · Migrations
- REQ-VISION-38-009 · Provider evidence
- REQ-VISION-38-010 · Benchmarks
- REQ-VISION-38-011 · Decisions
- REQ-VISION-38-012 · Recovery
- REQ-VISION-38-013 · History
- REQ-VISION-38-014 · Create incremental tasks
- REQ-VISION-38-015 · Separate old and new acceptance
- REQ-VISION-38-016 · Limit reopening subject to freeze
- REQ-VISION-38-017 · No planned completion
- REQ-VISION-38-018 · No partial promotion
- REQ-VISION-38-019 · Preserve latest verified recovery

### Q39 · Management · owner §17

Apply A2 · planning review only.

- REQ-VISION-39-001 · Full 4.2 obligations
- REQ-VISION-39-002 · Authoritative master
- REQ-VISION-39-003 · Update AGENTS
- REQ-VISION-39-004 · Update PROGRESS
- REQ-VISION-39-005 · Update DECISIONS
- REQ-VISION-39-006 · Update KNOWN_ISSUES
- REQ-VISION-39-007 · Update BENCHMARKS
- REQ-VISION-39-008 · Revised roadmap
- REQ-VISION-39-009 · Dependencies
- REQ-VISION-39-010 · IDs
- REQ-VISION-39-011 · New requirements
- REQ-VISION-39-012 · Verified state
- REQ-VISION-39-013 · No invented progress
- REQ-VISION-39-014 · No invented tests
- REQ-VISION-39-015 · No invented measurements
- REQ-VISION-39-016 · No invented checkpoints
- REQ-VISION-39-017 · Preserve history
- REQ-VISION-39-018 · Original 4.0 unchanged
- REQ-VISION-39-019 · Original 4.1 unchanged
- REQ-VISION-39-020 · Original 4.2 unchanged
- REQ-VISION-39-021 · No competing plans
- REQ-VISION-39-022 · No original deletion
- REQ-VISION-39-023 · Self-contained specification

### Q40 · Traceability · owner §18

Apply Q · planning review only.

- REQ-VISION-40-001 · Every original requirement
- REQ-VISION-40-002 · Original document
- REQ-VISION-40-003 · Section or ID
- REQ-VISION-40-004 · Canonical ID
- REQ-VISION-40-005 · Destination
- REQ-VISION-40-006 · Phase
- REQ-VISION-40-007 · Sub-phase
- REQ-VISION-40-008 · Implementation
- REQ-VISION-40-009 · Verification
- REQ-VISION-40-010 · Dependencies
- REQ-VISION-40-011 · Acceptance
- REQ-VISION-40-012 · Disposition
- REQ-VISION-40-013 · Every new instruction
- REQ-VISION-40-014 · Compare entire 4.0
- REQ-VISION-40-015 · Entire 4.1
- REQ-VISION-40-016 · Entire 4.2
- REQ-VISION-40-017 · Approved directions
- REQ-VISION-40-018 · Permanent requirements
- REQ-VISION-40-019 · Every addition
- REQ-VISION-40-020 · Verified implementation
- REQ-VISION-40-021 · Sections
- REQ-VISION-40-022 · Tables
- REQ-VISION-40-023 · Formulas
- REQ-VISION-40-024 · Lists
- REQ-VISION-40-025 · Architecture diagrams
- REQ-VISION-40-026 · APIs
- REQ-VISION-40-027 · Database contracts
- REQ-VISION-40-028 · Testing matrices
- REQ-VISION-40-029 · Acceptance criteria
- REQ-VISION-40-030 · Identify missing
- REQ-VISION-40-031 · Partial transfers
- REQ-VISION-40-032 · Lost details
- REQ-VISION-40-033 · Unassigned
- REQ-VISION-40-034 · Missing dependencies
- REQ-VISION-40-035 · Missing inputs
- REQ-VISION-40-036 · Missing frontend
- REQ-VISION-40-037 · Missing backend
- REQ-VISION-40-038 · Missing APIs
- REQ-VISION-40-039 · Missing schemas
- REQ-VISION-40-040 · Missing acceptance
- REQ-VISION-40-041 · Missing validation
- REQ-VISION-40-042 · Missing security
- REQ-VISION-40-043 · Missing resource protection
- REQ-VISION-40-044 · Conflicts
- REQ-VISION-40-045 · Incorrect progress
- REQ-VISION-40-046 · Untracked additions
- REQ-VISION-40-047 · Correct gaps
- REQ-VISION-40-048 · Repeat audit
- REQ-VISION-40-049 · Individual dispositions

### Q41 · Deliverables and counts · owner §19

Apply Q · planning review only.

- REQ-VISION-41-001 · Unified plan
- REQ-VISION-41-002 · Five other updated documents
- REQ-VISION-41-003 · Traceability
- REQ-VISION-41-004 · Change report
- REQ-VISION-41-005 · Completeness audit
- REQ-VISION-41-006 · New features
- REQ-VISION-41-007 · Expanded functions
- REQ-VISION-41-008 · Duplicate consolidation
- REQ-VISION-41-009 · Resolutions
- REQ-VISION-41-010 · New packages
- REQ-VISION-41-011 · Affected phases
- REQ-VISION-41-012 · Dependency changes
- REQ-VISION-41-013 · Acceptance changes
- REQ-VISION-41-014 · Data needs
- REQ-VISION-41-015 · Validation needs
- REQ-VISION-41-016 · Resource changes
- REQ-VISION-41-017 · Risks
- REQ-VISION-41-018 · Remaining limitations
- REQ-VISION-41-019 · Original count
- REQ-VISION-41-020 · Preserved count
- REQ-VISION-41-021 · Expanded count
- REQ-VISION-41-022 · Duplicate count
- REQ-VISION-41-023 · Superseded count
- REQ-VISION-41-024 · New count
- REQ-VISION-41-025 · Unresolved count
- REQ-VISION-41-026 · Missing or unassigned count
- REQ-VISION-41-027 · Coverage per original
- REQ-VISION-41-028 · New coverage
- REQ-VISION-41-029 · Revised totals
- REQ-VISION-41-030 · Actual progress
- REQ-VISION-41-031 · Recovery checkpoint
- REQ-VISION-41-032 · Next action
- REQ-VISION-41-033 · Explain and correct nonzero gaps
- REQ-VISION-41-034 · No unsupported coverage claim

### Q42 · Execution boundary · owner §20

Apply A · planning review only.

- REQ-VISION-42-001 · Plan only
- REQ-VISION-42-002 · No implementation
- REQ-VISION-42-003 · No restarting completed work
- REQ-VISION-42-004 · No unnecessary provider verification
- REQ-VISION-42-005 · No behavior change
- REQ-VISION-42-006 · No unrelated refactor
- REQ-VISION-42-007 · No destructive migrations
- REQ-VISION-42-008 · No secret retrieval
- REQ-VISION-42-009 · No secret disclosure
- REQ-VISION-42-010 · No normal paid generation
- REQ-VISION-42-011 · No purchases
- REQ-VISION-42-012 · No paid infrastructure
- REQ-VISION-42-013 · No GitHub push
- REQ-VISION-42-014 · No production deployment
- REQ-VISION-42-015 · No automatic continuation
- REQ-VISION-42-016 · Preserve security
- REQ-VISION-42-017 · Licensing
- REQ-VISION-42-018 · Quota
- REQ-VISION-42-019 · Budget
- REQ-VISION-42-020 · Resources
- REQ-VISION-42-021 · Data handling
- REQ-VISION-42-022 · Complete documents in this task
- REQ-VISION-42-023 · No outline-only response
- REQ-VISION-42-024 · No deferred planning
- REQ-VISION-42-025 · Stop and present deliverables
- REQ-VISION-42-026 · Remaining limitations
- REQ-VISION-42-027 · Recommended checkpoint
- REQ-VISION-42-028 · Explicit approval

### Q43 · Final controlling instruction · owner §Freeze

Apply A1 · planning review only.

- REQ-VISION-43-001 · Confirm Phase 3 complete before consolidation
- REQ-VISION-43-002 · Confirm 3A
- REQ-VISION-43-003 · Confirm 3B
- REQ-VISION-43-004 · Confirm 3C
- REQ-VISION-43-005 · Confirm 3D
- REQ-VISION-43-006 · Confirm 3E
- REQ-VISION-43-007 · Identify latest checkpoint
- REQ-VISION-43-008 · Preserve checkpoint
- REQ-VISION-43-009 · Freeze Phase 0
- REQ-VISION-43-010 · Freeze Phase 1
- REQ-VISION-43-011 · Freeze Phase 2
- REQ-VISION-43-012 · Freeze Phase 3
- REQ-VISION-43-013 · All baseline requirements
- REQ-VISION-43-014 · Objectives
- REQ-VISION-43-015 · IDs
- REQ-VISION-43-016 · Tasks
- REQ-VISION-43-017 · Acceptance
- REQ-VISION-43-018 · Results
- REQ-VISION-43-019 · Source code
- REQ-VISION-43-020 · Behavior
- REQ-VISION-43-021 · Migrations
- REQ-VISION-43-022 · Existing APIs
- REQ-VISION-43-023 · Frontend
- REQ-VISION-43-024 · Verified providers
- REQ-VISION-43-025 · Tests
- REQ-VISION-43-026 · Test results
- REQ-VISION-43-027 · Benchmarks
- REQ-VISION-43-028 · Security
- REQ-VISION-43-029 · Resources
- REQ-VISION-43-030 · History
- REQ-VISION-43-031 · All checkpoints
- REQ-VISION-43-032 · Transfer baseline in full
- REQ-VISION-43-033 · Only necessary formatting or numbering
- REQ-VISION-43-034 · No reopening
- REQ-VISION-43-035 · No restart
- REQ-VISION-43-036 · No redesign
- REQ-VISION-43-037 · No reimplementation
- REQ-VISION-43-038 · No unnecessary revalidation
- REQ-VISION-43-039 · All functional changes 4+
- REQ-VISION-43-040 · Document extensions
- REQ-VISION-43-041 · Justify changes
- REQ-VISION-43-042 · Require compatibility
- REQ-VISION-43-043 · Require regression
- REQ-VISION-43-044 · Keep 0A–0E complete
- REQ-VISION-43-045 · Keep 1A–1F complete
- REQ-VISION-43-046 · Keep 2A–2F complete
- REQ-VISION-43-047 · Keep 3A–3E complete
- REQ-VISION-43-048 · Keep 22 completions
- REQ-VISION-43-049 · Recalculate denominator
- REQ-VISION-43-050 · Update six documents
- REQ-VISION-43-051 · Start next development with Phase 4 after approval only
- REQ-VISION-43-052 · Latest instruction prevails
- REQ-VISION-43-053 · Stop before 4
- REQ-VISION-43-054 · Present for explicit owner review

### Q44 · Future extensions only · owner §Freeze

Apply I · PLANNED in 4H 4I 4J 7M 8A.

- REQ-VISION-44-001 · Forward-compatible telemetry
- REQ-VISION-44-002 · Incremental migrations
- REQ-VISION-44-003 · Backward-compatible APIs
- REQ-VISION-44-004 · Reuse shell
- REQ-VISION-44-005 · Reuse durable processing
- REQ-VISION-44-006 · Reuse provider architecture
- REQ-VISION-44-007 · Reuse caching
- REQ-VISION-44-008 · Reuse security
- REQ-VISION-44-009 · Reuse resource management
- REQ-VISION-44-010 · Regression for every changed component

<a id="review"></a>
## Q · Review amendments to Revision 5.0

These nine requirements extend Q1–Q44 without changing the original IDs or completion ledger. The numbering follows the supplied review, which skips item 4. The linked clauses and tests are mandatory within their stated scope. All are PLANNED. The two nested tasks have separate evidence and no additional package credit.

| ID | Contract | Packages | Acceptance | Register |
|---|---|---|---|---|
| REQ-REVIEW-001 | [P5 · Optional Combat Outcome Model](#review-1) | 7P 7M 8G | E2E-59 | VERIFY-029 |
| REQ-REVIEW-002 | [V1 · Task and domain separation](#review-2) | 7A 7I 7K 7L 8G | E2E-60 | VERIFY-030 |
| REQ-REVIEW-003 | [T5 · Predictive Data Feasibility Report](#review-3) | 4I 7A | E2E-61 | VERIFY-031 |
| REQ-REVIEW-005 | [U3a · Utility comparison tiers](#review-5) | 5H 8D | E2E-62 | VERIFY-032 |
| REQ-REVIEW-006 | [O1 · Early hosted evidence](#review-6) | 4I 4A 4J 4B 4K 4C 4D 4L 4E 4F 4G 7M 8C | E2E-63 | VERIFY-033 |
| REQ-REVIEW-007 | [A3 · Completion and current health](#review-7) | 4H 8F 9E | E2E-64 | VERIFY-034 |
| REQ-REVIEW-008 | [D2a · Print-first coaching reports](#review-8) | 6E 6F 7O 8C | E2E-65 | VERIFY-035 |
| REQ-REVIEW-009 | [V2 · Coach evaluation](#review-9) | 6E 8D 8G 9B | E2E-66 | VERIFY-036 |
| REQ-REVIEW-010 | [O2 · Independent judge access](#review-10) | 4I 4E 8F 9C 9D 9E | E2E-67 | VERIFY-037 |

<a id="contracts"></a>

## Integrated standing contracts

All scoped clauses below have force under A. Follow the shared chapter for identical UI provisions. Read the source line ranges as stable provenance, including original terminology and control IDs. The historical schedule and reporting examples cannot set current dates or status. Review log entries and past approvals apply only at their named handoff.

<a id="r41-19"></a>

### Product and retained requirements · R41 / 19–83

## 1. Product objectives and audience

<a id="product-review-01"></a>
### Product focus and users · Review 01

Help professional VALORANT and Game Changers coaching staff reduce manual video review before a match. Start with one question on one map, identify a recurring opponent or own-team tendency, and let the coach check the original rounds before choosing what to discuss with players.

| User | Question | Useful outcome |
|---|---|---|
| Head coach | What deserves time in our next team meeting? | Up to three preparation priorities per map, each with a reason, a limitation and a link to the evidence. |
| Analyst or assistant coach | Does the pattern persist across series, patches and roster changes? | A reproducible sample, supporting rounds and any counterexamples, with exclusions visible. |
| Player | Which part of the review applies to my role? | A selected historical example with the relevant player, event and round context. |

Judges follow the same coach workflow using an authorized, reproducible sample. Administrative setup stays outside that walkthrough.

### The first scouting task

1. **Discover.** Select an opponent or the team itself, a map, side and date range. Show the resolved sample. Start with a question about placeable utility or in-game Operator possession, whichever has stronger eligible evidence.
2. **Verify.** Show the count of qualifying rounds over eligible rounds, the number of distinct series and relevant exclusions. Open the supporting event in context and inspect a counterexample when available. Preserve the selection on return.
3. **Prepare.** Carry the verified finding and its limitations into the permitted review view. Use the on-device notebook for restricted history. Use the briefing only for eligible evidence under D2. A coach can finish this task with external AI disabled.

For example, an analyst checking repeated Cypher casts on one map should see where the player stood at cast time. When placement evidence is missing, label that point as a cast and leave the final trap location unknown. Count repeated casts in one round once for round frequency. Show total casts separately.

The same review can reveal whether the team's own habits recur across series. Keep historical comparisons available independently of Phase 7. Show hypothetical outcomes only when the applicable validation and permission checks pass.

### Proposed usability checks for Phase 8D

Use a prepared, authorized sample. Measure data preparation separately. These are proposed test targets to review with the team.

| Task | Proposed measure |
|---|---|
| Identify a tendency | Within 60 seconds of the sample becoming ready, a first-time reviewer can state the finding, its denominator and one limitation. |
| Check the evidence | Reach a supporting round in at most two actions from the finding and return without reselecting the map or team. |
| Explain missing evidence | With cast-only data, the reviewer correctly identifies what the marker represents. With insufficient data, the view explains the gap and omits the unsupported claim. |
| Prepare without AI | With generation disabled, the reviewer can locate a supported item for discussion and reopen its evidence in the permitted view. |

Record task time, errors and assistance needed alongside E2E-66. Compare with manual review of the same question before claiming time savings.

### Existing product scope

This roadmap consolidates Revision 4.0, retained Revision 3.0 requirements, subsequent analytical expansions, serverless resource constraints and the latest owner-managed API credential requirements.

The completed platform will provide professional VALORANT coaches, analysts, players and hackathon judges with automated, evidence-based tactical intelligence.

Its primary capabilities will include:

- Automatic current and historical match discovery.
- Selective historical data acquisition and incremental caching.
- Independent analysis of two selected teams.
- Interactive tactical maps and complete structured-data-based 2D replay.
- Utility Analysis and Operator Profiler.
- Kill Moment Analysis and Death Analysis.
- Team and individual economy intelligence.
- Player profiles, comparisons and performance benchmarks.
- Team and player strengths and weaknesses.
- Independent VOD search and playback.
- Evidence-based OpenAI counter-strategies.
- Validated statistical predictions.
- Durable serverless background processing.
- Secure access-code authentication.
- Owner-managed third-party API credentials.
- Automatic synchronization of eligible analytical results.

The implementation order establishes a working end-to-end application during Phase 0, resolves infrastructure uncertainties early and progressively expands the analytical capabilities.

Local and hosted environments will support the same application features. Storage, scheduling and data-access adapters will accommodate their respective execution environments.

No new hosting providers, paid infrastructure, special GRID permissions or production deployments are included without explicit owner authorization.

---

## 2. Planning Baseline

### 2.1 Requirement precedence

The following precedence applies when historical requirements conflict.

| Priority | Requirement source |
|---|---|
| 1 | Latest explicit owner instructions |
| 2 | Revision 4.0 architecture and resource requirements |
| 3 | Retained Revision 3.0 functionality and analytical specifications |
| 4 | Earlier feature expansions that remain applicable |
| 5 | Implementation recommendations introduced in this roadmap |

The following decisions are locked.

- All application interfaces, source code, documentation, reports and demonstration materials use English.
- All third-party API credentials are owner-managed.
- Hosted credentials reside exclusively in Vercel server-side environment variables.
- Private local environment variables support development.
- Users and judges authenticate using access codes.
- No BYOK functionality or provider credential management interface exists.
- All authenticated third-party API requests originate from the backend.
- No full GRID Starter Dataset acquisition occurs.
- Historical acquisition, matching, processing and caching are automatic.
- Advanced analysis runs through durable background jobs.
- VOD discovery and playback remain independent of structured analytical processing.
- Video recognition, OCR and computer-vision processing remain excluded under the subsequent structured-data requirements.
- Existing analytical functionality remains scheduled for both local and hosted environments.
- Confirmed source restrictions are handled separately from technical feature development.
- No additional licensing administration dashboard or manual data-transfer approval process is introduced.


<a id="r41-142"></a>

### Priority and delivery obligations · R41 / 142–205

## 3. Feature Priority and Delivery Strategy

### 3.1 Priority definitions

| Priority | Meaning |
|---|---|
| **P0** | Essential product functionality, infrastructure, security and hackathon delivery |
| **P1** | Advanced analytical capability, professional benchmarks and deeper automation |
| **P2** | Additional coverage, optimization, supplementary integrations and advanced modeling |

All three priority levels remain in the implementation roadmap. Priority determines sequencing and dependency management.

### 3.2 Feature allocation

| Feature | Priority | Implementation phases |
|---|---|---|
| Local development environment | P0 | 0A |
| Automatic GRID acquisition | P0 | 0B, 1A |
| Shared streaming analytics | P0 | 0C, 1D |
| Early serverless validation | P0 | 0D–0E |
| GRID Open Access | P0 | 1B |
| Valorant-API | P0 | 1B |
| Data fusion and provenance | P0 | 1C |
| Local caching and automatic synchronization | P0 | 1D–1E |
| Latest Actual and Latest Complete | P0 | 1F, 3B |
| Access-code authentication | P0 | 2A |
| Owner-managed API credentials | P0 | 0A, 2B, 6A, 8B |
| Durable PostgreSQL jobs | P0 | 2C–2D |
| CPU and resource management | P0 | 0E, 2E |
| Authenticated notifications | P0 | 2F |
| Dashboard and dual-team comparison | P0 | 3A–3C |
| Data Center and Analysis Manager | P0 | 3D |
| YouTube VOD search and playback | P0 | 3E |
| Tactical maps and trajectories | P0 | 4A–4B |
| Utility Analysis | P0 | 4C |
| Operator Profiler | P0 | 4D |
| Interactive 2D replay | P0 | 4E |
| Kill Moment Analysis | P0 | 4F |
| Death Analysis | P0 | 4G |
| Economy Analysis | P0 | 5A–5B |
| Equipment recommendations | P0 | 5C |
| Player statistics and radar charts | P0 | 5D |
| Team and player strengths and weaknesses | P0 | 5E |
| Opponent Intelligence | P0 | 5F |
| OpenAI Settings and cost controls | P0 | 6A–6B |
| AI counter-strategy and evidence reports | P0 | 6C–6D |
| Chiro and VCT Reference | P1 | 1B, 7A |
| Professional historical benchmarks | P1 | 5D, 7A |
| Agent composition recommendations | P1 | 5G, 7D |
| Round Win Probability and Round Swing | P1 | 7B |
| Economy forecasting | P1 | 7C |
| Style evolution and clustering | P1 | 7D |
| Automatic evidence-based highlight ranking | P1 | 3E, 7E |
| Secure Supabase Realtime enhancement | P1 | 7F |
| Cito API supplementary coverage | P2 | 1B, 7A |
| RIB.GG, THESPIKE.GG and vods.space coverage | P2 | 1B, 3E, 7A |
| Match and map outcome forecasting | P2 | 7D |
| Advanced behavioral and mistake detection | P2 | 7E |
| Full integration and optimization | P0 | 8A–8F |
| Submission and deployment | P0 | 9A–9D |
| Judging operations and data migration | P0 | 9E–9F |

---


<a id="r40-18"></a>

### Architecture and resource responsibilities · R40 / 18–75

## 1. Critical Architecture Updates

| Component | Final implementation |
|---|---|
| Historical acquisition | Automatic selective downloads |
| Metadata | Lightweight, versioned official repository index |
| Local caching | Compressed sources and permitted processing artifacts |
| Cloud caching | Authorized compact analytical results exclusively |
| Data synchronization | Automatic incremental synchronization |
| Processing | Shared streaming extraction engine |
| Replay | Paginated, time-window-based loading |
| Background execution | PostgreSQL queue, Supabase Cron, `pg_net`, Vercel Functions |
| Notifications | Authenticated polling initially |
| Realtime | Optional secure enhancement |
| Authentication | Access codes and separate administrator sessions |
| AI | Owner-managed OpenAI API |
| CPU protection | Monthly resource accounting and adaptive scheduling |
| Cloud compatibility | Tested during Phase 0 |
| Infrastructure expansion | Requires demonstrated necessity and owner approval |

### 1.1 System architecture

```text
                     React Dashboard
                            |
                  Access-Code Authentication
                            |
                     FastAPI Backend
                            |
             +--------------+--------------+
             |                             |
       Match Selection              Analysis Requests
             |                             |
       Coverage Engine              Durable Job Queue
             |                             |
       Dependency Planner           Supabase Cron
             |                             |
       Shared Processing            Authenticated Dispatch
             |                             |
     +-------+--------+             Vercel Functions
     |                |                    |
Local Execution   Cloud Execution          |
     |                |                    |
Compressed Cache  Authorized APIs          |
     |                |                    |
     +-------+--------+--------------------+
             |
      Analytical Results
             |
    Automatic Permitted Sync
             |
      Supabase PostgreSQL
             |
    Authenticated Polling
```

Use one shared Python analytical engine with environment-specific storage, source access and scheduling adapters.


<a id="r41-206"></a>

### Application architecture and technology · R41 / 206–306

## 4. Target Architecture

### 4.1 Application architecture

```text
                    React + TypeScript + Vite
                              |
                     Access-Code Session
                              |
                         FastAPI API
                              |
       +----------------------+----------------------+
       |                      |                      |
 Match Discovery       Analytical Services     Administrator
       |                      |                      |
 Source Adapters         Dependency Planner      Settings
       |                      |                      |
 Identity Resolution    PostgreSQL Job Queue     Resource Manager
       |                      |
 Coverage Engine        Durable Dispatch
       |                      |
       +------------ Shared Python Engine -----------+
                              |
                Streaming Event Normalization
                              |
       +----------+-----------+-----------+----------+
       |          |           |           |          |
    Economy    Utility     Positions    Players    Events
       |          |           |           |          |
       +----------+-----------+-----------+----------+
                              |
                  Deterministic Analytics
                              |
                Eligible Analytical Results
                              |
          +-------------------+-------------------+
          |                                       |
   Local Processing Cache                  Supabase PostgreSQL
          |                                       |
          +-------- Automatic Synchronization ----+
                                                  |
                                   Reports and Notifications
                                                  |
                                      OpenAI Interpretation
```

### 4.2 Technology stack

| Layer | Selected technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Charts | Apache ECharts |
| Tactical map | HTML Canvas |
| Backend | Python 3.12, FastAPI |
| Validation | Pydantic |
| Database | PostgreSQL |
| Database integration | SQLAlchemy, Psycopg |
| Local dependency management | `uv`, npm |
| Streaming decompression | Zstandard |
| Analytical processing | Python, Polars, DuckDB |
| Statistical modeling | Scikit-learn, LightGBM |
| Equipment optimization | Deterministic constrained search |
| AI | Owner-managed OpenAI API |
| Video playback | YouTube IFrame Player API |
| Hosted frontend and backend | Vercel Hobby |
| Hosted database | Supabase Free |
| Background queue | PostgreSQL |
| Scheduled recovery | Supabase Cron |
| Database dispatch | `pg_net` |
| Internal dispatch secret | Supabase Vault and Vercel server environment |
| Testing | Pytest, Vitest, Playwright |
| Development records | JetBrains PyCharm, WebStorm or other actually used JetBrains tools |

The local environment uses native PostgreSQL. Docker, Redis, Celery and additional worker hosting are unnecessary for the selected architecture.

Heavy training dependencies remain separated from the deployed inference package.

### 4.3 Local and hosted feature parity

| Capability | Local | Hosted |
|---|---|---|
| Current match discovery | Yes | Yes |
| Automatic selective acquisition | Yes | Yes |
| Structured event processing | Yes | Yes |
| Interactive 2D replay | Yes | Yes |
| Ten-player kill snapshots | Yes | Yes |
| Detailed player inspection | Yes | Yes |
| Death analysis | Yes | Yes |
| Economy and recommendations | Yes | Yes |
| Utility and Operator analysis | Yes | Yes |
| AI counter-strategies | Yes | Yes |
| Shared design system, appearance options and accessible layouts | Yes | Yes |
| Persistent compressed source cache | Yes | No |
| Eligible analytical-result cache | Yes | Yes |
| Durable background jobs | Local PostgreSQL scheduler | Supabase Cron and Vercel |
| Automatic result synchronization | Sender | Receiver |

The hosted application must implement the complete analytical and replay interfaces. Availability of an individual match's observations depends on its actual fields and permitted processing route.

A missing field affects only the dependent calculation or visualization. It does not remove the implementation of the broader feature.


<a id="r42-930"></a>

### Locked stack and integrations · R42 / 930–979

## 11. Locked Product Architecture

The following architecture remains required throughout development.

### 11.1 Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Charts | Apache ECharts |
| Tactical map | HTML Canvas |
| Backend | Python 3.12, FastAPI |
| Validation | Pydantic |
| Database | PostgreSQL |
| Database integration | SQLAlchemy, Psycopg |
| Analytics | Python, Polars, DuckDB |
| Compression | Streaming Zstandard |
| Machine learning | Scikit-learn, LightGBM |
| AI | Owner-managed OpenAI API |
| Hosting | Vercel Hobby |
| Hosted database | Supabase Free |
| Background processing | PostgreSQL Job Queue |
| Recovery | Supabase Cron and `pg_net` |
| Internal dispatch protection | Vercel server configuration and Supabase Vault |
| Notifications | Authenticated polling |
| Optional notifications | Secure Supabase Realtime |
| Testing | Pytest, Vitest, Playwright |
| Development | JetBrains development tools |

### 11.2 Data integrations

Preserve:

- Official GRID Starter GitHub repository.
- GRID ability supplements.
- GRID Open Access.
- Valorant-API.
- VCT Reference.
- Chiro.
- Cito API.
- Authorized supplementary RIB.GG and THESPIKE.GG interfaces.
- Available vods.space information.
- YouTube Data API.
- YouTube IFrame Player API.
- OpenAI API.

Adapters must remain scheduled even when ordinary credentials are temporarily unavailable.

Existing restrictions concerning unauthorized acquisition and video recognition remain active.


<a id="r40-76"></a>

### Visual contract alias · R40 / 76–76

### 1.2 Shared UI design system

<a id="r41-307"></a>

### Design system alias · R41 / 307–307

### 4.4 Shared UI design system

Both aliases resolve to the following common text.

<a id="r42-1426"></a>

### Shared design system for every feature · R42 / 1426–1475

### 14.4 Shared UI design system

**REQ-UI-015 · Visual direction**

Combine Flat Design, VALORANT-inspired esports aesthetics and modern professional SaaS design. Keep the interface minimal, tactical and data-focused. Use a structured dashboard grid, a clear typographic hierarchy, aligned numeric columns and consistent spacing. Reserve red for emphasis and primary actions.

- Use solid colors, clean geometric shapes, subtle borders, approximately 4–8px corner radii, minimal or no shadows and consistent lightweight line icons.
- Use flat charts, tables, heatmaps and tactical visualizations. Use discrete, labeled color bands for density. Keep animation minimal and purposeful, respect reduced motion and preserve user-controlled replay.
- Exclude gradients, glassmorphism, neumorphism, skeuomorphism, excessive neon effects and unnecessary decoration.

**REQ-UI-016 · Centralized design system**

Use one shared React and TypeScript component library and semantic design tokens exposed as CSS variables. Define both complete themes centrally. Keep palette literals in the theme definitions and reference their semantic roles from components. Apache ECharts and HTML Canvas read the same resolved tokens for axes, legends, labels, tooltips, markers and overlays.

| Semantic role | CSS variable | Dark Mode — Black and Red | Light Mode — White and Red |
|---|---|---|---|
| Page background | `--color-page` | `#101216` | `#F4F5F7` |
| Surface background | `--color-surface` | `#1C2028` | `#FFFFFF` |
| Primary accent | `--color-accent` | `#FF4655` | `#C92F42` |
| Primary text | `--color-text-primary` | `#F4F5F7` | `#20232B` |
| Secondary text | `--color-text-secondary` | `#A0A6B2` | `#626875` |
| Borders | `--color-border` | `#2D333D` | `#E0E3E8` |

Share tokens for typography, spacing, radii, motion, focus, interaction states, status and data series. Reuse form controls, navigation, panels, tables, chart containers, map legends, tooltips, dialogs, progress indicators and notifications. Cover loading, empty, partial, unavailable, error and success states in each theme.

**REQ-UI-017 · Appearance**

- Default to **Dark** on first visit, even on a light system. Offer **Light**, **Dark** and **System** in a keyboard-accessible Appearance control on login and in the signed-in interface for every role.
- Persist only the selected appearance value (`light`, `dark` or `system`) in `localStorage` for that browser origin. Restore it before first paint. Keep authentication, credentials and analytical data out of this preference. If the value is missing or invalid, start in Dark. If storage is blocked, start in Dark and allow changes in memory for the current visit.
- System follows `prefers-color-scheme` and responds to live changes. Keep System selected when the resolved palette changes. Explicit Light and Dark choices ignore system changes. Use Dark if system detection is unavailable.
- Update the entire interface, including open overlays, charts and maps, without a reload. Preserve focus, selections, active jobs and replay position. Changing appearance must generate no analytical work, extra polling or paid requests.

**REQ-UI-018 · Responsive and accessible interaction**

Use responsive, desktop-first layouts and English-only interface text, including accessible names, validation, tooltips and status messages. Reflow panels at narrower widths. Keep controls reachable, labels readable and wide tables scrollable within their own region.

- Provide logical keyboard order, visible focus, labeled controls, keyboard equivalents for pointer and hover actions, and focus return when panels close. Provide text or tabular equivalents for chart and map evidence. Announce meaningful progress changes without moving focus.
- Require contrast of at least 4.5:1 for normal text and 3:1 for large text, essential controls, focus indicators and informative graphics against adjacent colors. On solid red buttons, use the page color for text in Dark and the surface color in Light. Keep subtle border tokens decorative and use stronger cues where boundaries convey meaning.
- Pair color with labels, icons, shapes or line styles for teams, states, uncertainty and selection. Keep unknown values visibly distinct from zero.

**REQ-UI-019 · Progressive delivery**

Apply the system to every existing and future page in both local and hosted environments, including authentication, dashboards, team comparisons, player profiles, tactical maps, match replays, analytical reports, background job progress, settings and notifications. Define display data with the corresponding services in Phase 1. Introduce shared controls with authentication in 2A, expand them into the shell in 3A and migrate existing screens as their features are integrated. Deliver and test each view with its analytical feature. Phase 8 verifies the integrated experience and Phase 9 documents and maintains it.

**REQ-UI-020 · Acceptance evidence**

For each affected sub-phase, verify the assigned display data or exercise the delivered UI in both themes at desktop and narrow widths. Record the tested states and results with that feature. Verify keyboard operation, contrast, English text and unchanged evidence, permissions and resource limits. These checks supplement every existing acceptance criterion.

---


<a id="r40-944"></a>

### UI acceptance by phase · R40 / 944–961

### 15.1 UI deliverables and acceptance by phase

The sub-phase IDs follow the unified roadmaps. These checks add to the completion gates above. Phase 1 defines the data used by later views. The first shared controls arrive in 2A.

| Phase and sub-phases | UI tasks and deliverables | Tests and acceptance |
|---|---|---|
| 1A–1F · Data infrastructure | Define historical identity, provider status, provenance, cache reuse, synchronization and per-team coverage fields for display. | Check conflicting identities, interrupted sync and 9/10 coverage. Actual dates, exclusions and independent states remain available. |
| 2A–2C, 2E–2F · Security and jobs | Introduce shared tokens, appearance controls and login forms. Provide safe integration messages, job and budget states, per-match progress and notifications. | Test both login paths, expiry, retries, pauses and reconnection. Feedback is keyboard-accessible, preserves focus and exposes no secrets. |
| 3A–3E · Dashboard and filters | Extend the library to the shell and settings, Team Explorer, comparison dashboards, Data Center, Analysis Manager and VOD controls. | Test reflow, filter changes, partial jobs and absent video. Counts, dates, actions and evidence remain visible for each team. |
| 4A–4G · Tactical replay | Theme calibrated Canvas layers, discrete heatmaps, utility markers, possession histories, replay controls, participant inspection and death reports. | Seek, resize and change themes. Keyboard and pointer inspection agree on position, timing and uncertainty within existing replay limits. |
| 5A–5G · Economy and performance | Pair economy, player profile and trend charts with tables. Align recommendations, findings, scouting and composition views. | Test unequal cohorts, missing values and budget changes. Labels retain each sample, unit, cost and evidence link. |
| 6A–6D · AI reports and settings | Apply shared forms to administrator controls and budgets. Separate evidence, interpretation, uncertainty and generation actions in reports. | Check permissions, disabled actions, citations and cached reports. Appearance changes and ordinary navigation incur no paid requests. |
| 7A–7E, optional 7F · Advanced analytics | Label cohorts, timeline estimates, forecasts, styles, patterns and ranked highlights. If approved, reuse notification components for Realtime. | Check sparse and unvalidated results, absent timestamps and any polling fallback. No unsupported estimate or duplicate notice appears. |
| 8A–8F · Verification | Audit the integrated interface, storage, performance, evidence, source restrictions and recovery in both themes. | Repeat the UI scenarios below locally and on authorized preview resources. All security, resource and analytical gates still apply. |
| 9A–9F · Delivery and transition | Document themes and keyboard use, review sanitized captures and check the judge journey through approved release, judging and migration. | Verify legibility, access-code entry, progress feedback and unavailable states. Eligible evidence remains reachable after source expiration. |

---


<a id="r41-357"></a>

### Credentials and administration · R41 / 357–461

## 5. Owner-Managed Credentials and Security Architecture

### 5.1 Mandatory credential policy

All third-party authentication follows one path.

```text
Owner
  |
  +-- Vercel Server-Side Environment Variables
  |                      |
  |                FastAPI Backend
  |                      |
  |              Third-Party APIs
  |
  +-- Private Local Environment Variables
                         |
                  Local Python Backend
```

The following are prohibited throughout implementation.

- API key entry fields.
- Provider credential management pages.
- BYOK features.
- Provider keys returned by backend endpoints.
- Provider keys stored in PostgreSQL or Supabase Vault.
- Browser-side authenticated third-party requests.
- Secrets embedded in frontend builds.
- Credentials committed to Git.
- Raw credentials in logs, exception traces or analytics.
- Provider keys inside public-prefixed environment variables.
- Environment dumps exposed through diagnostics.

This policy applies equally to owners, administrators, visitors and judges.

### 5.2 Planned environment inventory

Phase 0A will provide a `.env.example` containing variable names, purpose descriptions and empty credential placeholders.

| Environment variable | Purpose | Required condition |
|---|---|---|
| `DATABASE_URL` | Backend PostgreSQL connection | Application operation |
| `DIRECT_DATABASE_URL` | Migration and administrative database connection | Database deployment |
| `GRID_API_KEY` | GRID Open Access | Current GRID integration |
| `YOUTUBE_API_KEY` | YouTube Data API | Automatic authenticated video search |
| `OPENAI_API_KEY` | Owner-managed OpenAI project | AI generation |
| `CITO_API_KEY` | Cito supplementary API | Cito integration |
| `GITHUB_TOKEN` | Optional authenticated GitHub requests | Increased API capacity |
| `CHIRO_API_KEY` | Reserved for documented authenticated access | Only if the selected interface requires it |
| `SESSION_SECRET` | Application session protection | Authentication |
| `ACCESS_CODE_PEPPER` | Keyed access-code hashing | Authentication |
| `ADMIN_ACCESS_HASH` | Separate administrator authentication | Administrator access |
| `DISPATCH_SIGNING_SECRET` | Internal job dispatch authentication | Hosted processing |
| `SYNC_SIGNING_SECRET` | Internal result synchronization | Automatic synchronization |
| `APP_BASE_URL` | Trusted application origin | Hosted operation |
| `APP_ENV` | Local, preview or production | All environments |
| `LOCAL_DATA_DIR` | External compressed and analytical cache location | Local execution |
| `OPENAI_DEFAULT_MODEL` | Initial model selection | AI operation |
| `OPENAI_GLOBAL_DAILY_BUDGET_USD` | Initial global spending ceiling | Paid AI generation |
| `OPENAI_PER_CODE_DAILY_BUDGET_USD` | Initial per-code spending ceiling | Paid AI generation |

Additional ordinary provider variables will be documented if their verified interfaces require them.

Public, unauthenticated services will remain usable without unnecessary keys.

Internal dispatch signing material is application infrastructure authentication. Supabase Vault stores only the internal signing material needed by the database dispatcher. Third-party API credentials remain exclusively in the owner-managed backend environments.

Vercel deployment configuration will follow its [server-side environment variable guidance](https://vercel.com/docs/environment-variables).

### 5.3 Administrator Settings

The administrator interface retains the following controls.

| Section | Controls |
|---|---|
| OpenAI | Model discovery, manual Model ID, connection test, generation settings |
| AI Usage | Token usage, monetary cost, daily history, cached generation counts |
| Spending Limits | Global limits, per-code limits, request limits |
| Access Codes | Generate, label, expire, revoke and review usage |
| Data Sources | Connection health, available capabilities, freshness and errors |
| Resources | Monthly CPU, memory, bandwidth, invocation and database usage |
| Cache | Capacity, occupancy, eviction thresholds and safe cleanup |
| Jobs | Running jobs, failures, retries, cancellation and recovery |
| Security | Session and sanitized audit information |
| Emergency Controls | Disable AI generation and suspend optional expensive processing |

Administrators can test installed integrations without viewing or changing their credentials.

### 5.4 Missing-credential behavior

| Missing configuration | Expected behavior |
|---|---|
| GRID API key | Disable authenticated GRID requests and retain historical and other available coverage |
| YouTube API key | Disable authenticated discovery and retain existing verified playback links |
| OpenAI API key | Disable new AI generation and retain deterministic analytics |
| Cito API key | Skip the Cito fallback |
| GitHub token | Continue permitted anonymous requests within their limits |
| Administrator authentication configuration | Disable administrator login |
| Database or session security configuration | Fail secure application startup with sanitized diagnostics |

Visitors and judges will never receive instructions to provide API credentials.

---


<a id="r42-980"></a>

### Owner-managed integrations · R42 / 980–1017

### 11.3 Credential architecture

All hosted third-party credentials reside exclusively in Vercel server-side environment variables.

Private local environment variables support development.

The planned `.env.example` includes:

```text
DATABASE_URL
DIRECT_DATABASE_URL
GRID_API_KEY
YOUTUBE_API_KEY
OPENAI_API_KEY
CITO_API_KEY
GITHUB_TOKEN
CHIRO_API_KEY
SESSION_SECRET
ACCESS_CODE_PEPPER
ADMIN_ACCESS_HASH
DISPATCH_SIGNING_SECRET
SYNC_SIGNING_SECRET
APP_BASE_URL
APP_ENV
LOCAL_DATA_DIR
OPENAI_DEFAULT_MODEL
OPENAI_GLOBAL_DAILY_BUDGET_USD
OPENAI_PER_CODE_DAILY_BUDGET_USD
```

Provider-specific optional variables are included when required by their documented interfaces.

Supabase Vault stores the internal database-dispatch signing material only.

No third-party credentials are stored in the application database.

Administrator Settings retain model selection, manual Model ID, connection tests, usage monitoring, spending limits, access-code management, cache configuration and resource management.


<a id="r40-747"></a>

### Authentication and interpretation safeguards · R40 / 747–784

## 12. OpenAI and Security Architecture

Retain the owner-managed OpenAI account and secure access-code system.

### Authentication

- Cryptographically generated access codes stored as keyed hashes.
- Independent administrator authentication.
- Expiring `HttpOnly`, `Secure`, `SameSite=Strict` sessions.
- Immediate access revocation.
- Server-side permission checks.
- Login rate limiting and CSRF protection.
- Private database schemas and PostgreSQL Row Level Security.
- No Supabase Auth or account registration.

### OpenAI

- Server-side project-specific API key.
- Administrator-controlled model selection.
- Dynamic model discovery and manual Model ID.
- Connection testing.
- Explicit generation actions.
- Optional administrator-enabled automatic generation.
- Global and per-code spending limits.
- Atomic budget reservations.
- Request deduplication.
- Input and output token limits.
- Evidence-versioned report caching.
- Emergency AI shutdown.

Use the OpenAI API exclusively for interpretation and recommendations.

Retain all authorized ordinary integrations, including GRID Open Access, Valorant-API, licensed statistical exports, YouTube and eligible supplementary APIs.

No additional or special GRID permission requests will be introduced.

---


<a id="r41-462"></a>

### Source priority, identity and acquisition · R41 / 462–697

## 6. Data Acquisition, Processing and Analytical Contracts

These contracts apply across every implementation phase.

### 6.1 Source integration matrix

| Source | Primary responsibility | Phase |
|---|---|---|
| [GRID Starter Dataset](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter) | Historical match events, structured states and detailed analysis | 0B–1A |
| [GRID ability supplements](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/main/val-ability-supplements/README.md) | Supplementary ability observations | 0B, 4C |
| [GRID Open Access](https://grid.gg/riot-open-access/) | Current match discovery and available ordinary API statistics | 1B |
| [Valorant-API](https://valorant-api.com/) | Maps, agents, abilities, equipment, icons and patch-specific assets | 1B |
| [VCT Reference](https://vct-reference.com/dataset) | Historical statistics, benchmark datasets and eligible modeling data | 0D, 1B, 7A |
| [Chiro](https://chiro.gg/data/query) | Historical statistical exports and benchmark coverage | 1B, 7A |
| [Cito API](https://citoapi.com/pricing/) | Supplementary match, player, economy and round statistics | 1B |
| RIB.GG | Available authorized supplementary verification | 1B, 7A |
| THESPIKE.GG | Available authorized event and identity verification | 1B, 7A |
| vods.space | Available video and round-index references | 3E |
| [YouTube Data API](https://developers.google.com/youtube/data/getting-started) | Automatic official VOD discovery | 3E |
| [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference) | Embedded playback and verified navigation | 3E |
| OpenAI API | Evidence-based interpretation and recommendations | 6A–6D |

GRID Open Access integration will cover its available ordinary services, including Central Data Feed, Series State and Loopfeed where accessible.

Supplementary providers remain part of the plan when credentials are unavailable. Their adapters will be developed and contract-tested, with live integration status recorded separately.

Previously superseded scraping and video-recognition approaches will not be restored.

### 6.2 Automatic Data Indexer

The indexer will automatically:

1. Resolve the latest official repository revision.
2. Retrieve repository manifests and lightweight match metadata.
3. Discover every available event file and ability supplement.
4. Establish stable team, player, event and tournament identities.
5. Associate series, maps, dates, file locations and source versions.
6. Detect added, changed and removed files.
7. Record known coverage without downloading every event stream.
8. Resolve additional roster and character metadata when needed.
9. Inspect relevant historical files only when requested by a module.
10. Persist discovered coverage for future requests.

Initial indexing must never trigger complete historical advanced analysis.

Coverage remains `Unknown` until sufficient evidence establishes availability or absence.

### 6.3 Source conflict resolution

| Data field | Preferred evidence | Secondary evidence |
|---|---|---|
| Current match identity and status | Official current source | Authorized supplementary match directory |
| Historical advanced events | Verified GRID event records | Authorized structured alternatives |
| Final scores | Verified final match state | Consistent published results |
| Player identity | Stable source identifier and roster evidence | Verified alias mapping |
| Ability events | Verified structured events and matched supplements | Other documented structured observations |
| Positions | Timestamped structured coordinates | Verified alternative structured samples |
| Equipment history | Explicit purchase, inventory and transfer events | Documented round states |
| Historical equipment prices | Patch-matched reference data | Verified historical price records |
| VOD identity | Official broadcaster and correct match association | Verified supplementary index |
| Statistical benchmarks | Versioned eligible historical datasets | Separately identified comparison cohorts |

Conflicts preserve both original values and provenance.

The resolver must:

- Deduplicate shared upstream observations.
- Avoid counting correlated sources as independent confirmation.
- Resolve aliases using stable identities, roster context and match evidence.
- Preserve historical team names.
- Separate official values, third-party observations, derived results and estimates.
- Exclude unresolved conflicting values from affected calculations.
- Avoid averaging contradictory observations.

### 6.4 API reliability and refresh policy

| Request category | Timeout | Maximum additional retries | Initial refresh policy |
|---|---:|---:|---|
| Metadata and directory requests | 10 s | 2 | Recent data every 15 minutes |
| Completed match details | 20 s | 2 | 24 hours |
| Roster and identity records | 20 s | 2 | 24 hours |
| Compressed downloads | 60 s inactivity | 3 | Content-version driven |
| Game reference data | 10 s | 2 | Daily and on patch change |
| VOD metadata | 10 s | 1 | 24 hours |
| OpenAI generation | 60 s | Controlled | Evidence-version driven |
| Historical model artifacts | Local verification | Controlled | Source and model-version driven |

Implement:

- Exponential backoff with jitter.
- `Retry-After` support.
- Provider-specific request quotas.
- Request coalescing.
- Conditional HTTP requests.
- Circuit breakers.
- Sanitized provider errors.
- Immediate handling of invalid credentials.
- No automatic repeated billing when an AI request has an unknown outcome.

Provider-specific limits take precedence over general application defaults, including applicable [YouTube quotas](https://developers.google.com/youtube/data/determine_quota_cost) and [metadata retention policies](https://developers.google.com/youtube/terms/developer-policies).

### 6.5 Local cache

```text
ValorantIntelligenceData/
    metadata/
    manifests/
    compressed/
        grid/
        ability-supplements/
    processed/
    checkpoints/
    temporary/
    models/
```

The directory resides outside the Git repository.

| Setting | Initial value |
|---|---:|
| Compressed source capacity | 1 GiB |
| Processed analytical capacity | 2 GiB |
| Temporary capacity | 256 MiB |
| Concurrent downloads | 3 |
| Concurrent processing operations | 2 |
| Eviction trigger | 90% |
| Eviction target | 75% |
| Incomplete download retention | 24 hours |

Every download checks the cache first.

Downloads support:

- HTTP Range requests.
- ETag and `If-Range`.
- Partial `.part` files.
- Size and content verification.
- Git blob identity verification where available.
- SHA-256 integrity tracking.
- Zstandard validation.
- Atomic promotion of completed files.
- Automatic restart when the remote object changes.
- Protection of files currently in use.

Fully decompressed source files are never permanently stored.

### 6.6 Cloud analytical-result cache

Supabase stores eligible compact analytical results and operational records.

Original compressed Starter files remain outside the cloud analytical cache.

Shared cache keys include:

```text
Source Content Version
+ Match ID
+ Map ID
+ Analytical Component
+ Algorithm Version
+ Relevant Filters
+ Model Version
+ Data Handling Version
+ Compatible Audience
```

The application will reuse compatible results across access codes while keeping the following records isolated.

- Personal job ownership.
- Notifications.
- Usage quotas.
- Administrator configuration.
- Private session information.

A change from three matches to five matches processes only outstanding dependencies.

### 6.7 Shared streaming processing

A compatible analytical batch opens each required compressed stream once.

Independent accumulators receive normalized events for:

- Match and round state.
- Player performance.
- Economy.
- Equipment possession.
- Utility.
- Position samples.
- Kills and deaths.
- Trades.
- Team coordination.
- Tactical event analysis.

The state reconstruction engine handles:

- Full state replacements.
- Partial state updates.
- Explicit deletions.
- Feed-session boundaries.
- Duplicate event suppression.
- Sequence changes.
- Reversed or abandoned states.
- Missing and malformed observations.

Logical checkpoints use source version, feed session, map, round, sequence and event ordinal.

If a compressed stream must be reopened, processing resumes by streaming forward to the committed boundary. The benchmark suite records the repeated decompression cost.

### 6.8 Automatic synchronization

```text
Local Analysis Completed
           |
Classify Analytical Output
           |
Validate Eligible Output Schema
           |
Check Retention and Reconstruction Constraints
           |
Compare Cloud Content Hash
           |
Authenticated Incremental Transfer
           |
Transactional Supabase Upsert
           |
Persist Synchronization Result
```

Synchronization supports automatic retries, version invalidation, interrupted transfers, compact logs and deduplication.

There are no manual export, historical file selection or upload confirmation requirements.

The local executor must be running for new locally produced results to synchronize. Existing synchronized results remain independently accessible within their applicable retention period.

---


<a id="r42-1018"></a>

### Indexing and reliability constraints · R42 / 1018–1067

### 11.4 Automatic acquisition and caching

The indexer automatically discovers every available match and supplement through lightweight repository metadata.

Detailed processing occurs when relevant matches or analytical modules are selected.

| Configuration | Initial setting |
|---|---:|
| Compressed local cache | 1 GiB |
| Processed local cache | 2 GiB |
| Temporary cache | 256 MiB |
| Concurrent downloads | 3 |
| Processing concurrency | 2 |
| Eviction trigger | 90% |
| Eviction target | 75% |
| Partial download retention | 24 hours |

Downloads support Range resumption, ETags, size checks, content hashes, corruption recovery and source-version invalidation.

Compatible analytical components share a streaming extraction pass.

Supabase persists eligible compact results. Local execution automatically synchronizes changed eligible results through authenticated, schema-validated, incremental transfers.

### 11.5 Source reliability

| Request | Timeout | Additional retries |
|---|---:|---:|
| Metadata | 10 s | 2 |
| Match details | 20 s | 2 |
| Downloads | 60 s inactivity | 3 |
| Game reference data | 10 s | 2 |
| VOD metadata | 10 s | 1 |
| OpenAI generation | 60 s | Controlled |

Preserve exponential backoff, jitter, `Retry-After`, rate limiting, circuit breakers, request coalescing and sanitized failures.

Initial refresh policy remains:

- Current match information every 15 minutes.
- Completed matches and rosters every 24 hours.
- Game catalogs daily and on version changes.
- VOD metadata every 24 hours within provider restrictions.
- Historical analytical artifacts through source and algorithm versions.

Official stable identities, verified structured events and patch-matched reference information take precedence for their respective fields.

Unresolved conflicts preserve provenance and remain excluded from affected calculations.

---


<a id="r40-270"></a>

### Storage, shared processing and synchronization · R40 / 270–494

## 4. Local and Cloud Cache Separation

### 4.1 Local file cache

The local environment stores authorized compressed files and processing artifacts outside Git.

```text
ValorantIntelligenceData/
    metadata/
    compressed/
        grid/
        ability-supplements/
    processed/
    checkpoints/
    temporary/
    manifests/
    models/
```

| Setting | Initial default |
|---|---:|
| Compressed source capacity | 1 GiB |
| Processed artifact capacity | 2 GiB |
| Temporary capacity | 256 MiB |
| Concurrent downloads | 3 |
| Eviction trigger | 90% |
| Eviction target | 75% |
| Incomplete download retention | 24 hours |

Support configurable capacity, LRU eviction, active-file protection, resumable transfers, integrity checks and version invalidation.

Never permanently store fully decompressed event streams.

### 4.2 Cloud analytical-result cache

Supabase stores authorized, compact analytical outputs.

| Data type | Default cloud policy |
|---|---|
| Original compressed Starter files | Local only |
| Fully decompressed streams | Excluded |
| Reconstructable restricted telemetry | Local only |
| Authorized match summaries | Cacheable |
| Authorized aggregated statistics | Cacheable |
| Authorized heatmap aggregates | Cacheable after reconstruction checks |
| Authorized analytical findings | Cacheable |
| Authorized AI reports | Cacheable |
| Job states and resource counters | Persistent |
| Notifications | Persistent |

Keep private and source-restricted data within the applicable permission boundary.

Cloud functions must remain stateless between invocations.

### 4.3 Shared caching across access codes

Use deterministic analytical cache keys containing:

```text
Source Content Version
+ Match ID
+ Map ID
+ Analytical Component
+ Algorithm Version
+ Relevant Filter Parameters
+ Model Version
+ Permission Version
```

Share identical analytical results between access-code sessions when their permissions and audiences are compatible.

Keep personal job ownership, access-code quotas, notifications and administrative settings isolated.

A new visitor requesting an already processed match should reuse eligible results without repeating the underlying analysis.

---

## 5. Shared Streaming Analysis Engine

### 5.1 Single-pass extraction

Create an analytical dependency planner that combines compatible processing requests.

```text
Requested Analytical Modules
            |
            v
Resolve Required Event Fields
            |
            v
Remove Already Cached Components
            |
            v
Open Verified Compressed Source
            |
            v
Streaming Zstandard Decompression
            |
            v
Shared Event Normalization
            |
    +-------+--------+--------+
    |       |        |        |
 Economy Utility  Positions  Player Stats
    |       |        |        |
    +-------+--------+--------+
            |
     State Reconstruction
            |
    +-------+--------+
    |                |
Kill Moments    Death Analysis
    |                |
    +-------+--------+
            |
   Persist Eligible Results
```

Decompress each required event stream once per compatible processing batch.

A shared event dispatcher distributes normalized observations to independent analytical accumulators.

### 5.2 Compatible processing groups

| Processing group | Outputs |
|---|---|
| Match state | Maps, rounds, scores and roster participation |
| Player performance | Kills, deaths, assists, damage and survival |
| Economy | Credits, equipment, purchases and transfers |
| Utility | Ability use and matching supplement references |
| Spatial analysis | Position samples and spatial aggregates |
| Event analysis | Major events, kill moments and death observations |
| Team analysis | Side performance, trades and conversion rates |

Compute dependent aggregate metrics after the extraction pass.

Avoid creating a separate decompression task for every module.

### 5.3 Checkpoint recovery

Preserve logical checkpoints at safe session, map, round or event-batch boundaries.

If a compressed stream must be reopened, stream forward to the committed boundary and skip previously committed processing.

Record the cost of repeated decompression explicitly during interruption benchmarks.

Persist compact reusable checkpoints only when their storage is permitted.

---

## 6. Automatic Local-to-Supabase Synchronization

### 6.1 Permission configuration

Define source-specific data categories once in version-controlled application configuration.

Each category establishes whether it supports:

- Local storage.
- Cloud processing.
- Cloud persistence.
- Display to judges.
- Display to approved visitors.
- External AI processing.
- Statistical model training.
- Retention and expiration.

No dedicated licensing management dashboard or manual approval workflow is required.

The [GRID Starter license](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/main/LICENSE.md) governs restricted files, indexes and reconstructable derivatives.

### 6.2 Automatic synchronization workflow

```text
Local Analysis Completed
          |
          v
Classify Result and Source
          |
          v
Validate Cloud Eligibility
          |
          v
Check Reconstruction and Retention Rules
          |
          v
Generate Compact Authorized Payload
          |
          v
Compare Existing Cloud Content Hash
          |
     Changed Results
          |
          v
Authenticated Incremental Upload
          |
          v
Transactional Supabase Upsert
          |
          v
Persist Synchronization Status
```

The local application automatically transfers eligible analytical outputs when the configured destination is available.

No manual exports, file handling or upload confirmation.

### 6.3 Synchronization requirements

- Use an authenticated, server-only synchronization endpoint.
- Restrict accepted payloads to predefined output schemas.
- Reject unknown fields and restricted source content.
- Prevent reconstruction through excessively granular combinations of otherwise aggregated results.
- Preserve permitted provenance and sample coverage.
- Deduplicate uploads through content hashes and unique constraints.
- Support interrupted synchronization, retry backoff and incremental updates.
- Expire or invalidate dependent results when source permissions change.
- Maintain compact synchronization logs.

The cloud interface must show `Insufficient Data` when the required detail cannot be transferred or processed legally.

Automatic synchronization requires the local executor to be running. Existing synchronized results remain accessible independently of the local machine, subject to retention rules.

---


<a id="r40-495"></a>

### Candidate budget and continuation · R40 / 495–536

## 7. Match Discovery and Automatic Search

Retain the official metadata index, GRID Open Access and other ordinary authorized API integrations.

Continue supporting:

- Latest Actual.
- Latest Complete.
- Independent module scopes by default.
- Optional Shared Feature Presets.
- Exact match selection.
- Latest 1, 3, 5, 10 and custom N.
- Date, tournament, map, player, agent, patch and side filters.

### Bounded Automatic Search

Inspect candidates in reverse chronological order.

Reuse coverage records and cached files first.

Initially evaluate up to `2 × N` uncached series per team and module. Share every eligible download and discovered capability across modules.

Stop when sufficient matches are found.

### Expand Search

Resume the previous search cursor automatically within the configured limits.

| Initial expansion budget | Value |
|---|---:|
| Additional candidate allowance | 2 × N |
| Download allowance | 64 MiB |
| Processing time | 180 seconds |
| Elapsed search time | 10 minutes |
| Additional local storage | 128 MiB |

Display selected matches, dates, exclusions, coverage, limits and stopping reasons.

Never represent available historical records as verified current matches.

---


<a id="r41-698"></a>

### Selection, eligibility and search · R41 / 698–805

## 7. Match Selection and Data Coverage

### 7.1 Global filters

Every analytical module must support applicable combinations of:

- Own team.
- Opponent team.
- Exact match.
- Exact map.
- Latest 1, 3, 5, 10 or custom N series.
- Date range.
- Season.
- Tournament.
- Region.
- Game patch.
- Player.
- Agent.
- Player role.
- Attack or defense.
- Ability.
- Equipment.
- Team composition.

The two selected teams maintain independent historical samples.

Changing the current dashboard filters must never alter an already submitted job.

### 7.2 Selection modes

### Latest Actual

Select the newest verified completed matches within the requested filters.

Individual matches may have incomplete analytical coverage.

When current coverage cannot be verified, display the newest known record date and its source.

### Latest Complete

Select the newest matches satisfying the requested analytical requirements.

The default completeness preset requires available match results, participating-player statistics, round outcomes, kill records and economic coverage for the included maps.

Additional presets include:

- Tactical Map.
- Utility Analysis.
- Operator Analysis.
- Economy.
- Kill Moment Analysis.
- Death Analysis.
- Replay.
- VOD Playback.
- Verified VOD Index.
- Custom Feature Preset.

### Independent module coverage

The default behavior preserves the requested global scope while allowing each module to identify its own eligible analytical sample.

The interface must always display the actual sample used.

### Shared Feature Preset

Users can request a common intersection of the required feature capabilities so multiple modules analyze exactly the same matches.

### 7.3 Bounded automatic search

Initial historical coverage discovery examines up to `2 × N` uncached series per team and module.

Cached coverage is evaluated first.

The system stops when:

- Sufficient eligible matches are found.
- The candidate source is exhausted.
- A configured resource allowance is reached.
- The user cancels the search.

The **Expand Search** action resumes the persisted cursor.

| Expansion allowance | Initial value |
|---|---:|
| Additional candidates | `2 × N` |
| Additional downloads | 64 MiB |
| Processing time | 180 seconds |
| Elapsed search time | 10 minutes |
| Additional local storage | 128 MiB |

The UI shows the selected matches, dates, exclusions, unverified candidates, search limits and stopping reason.

### 7.4 Independent status dimensions

| Dimension | Example statuses |
|---|---|
| Source availability | Unknown, Available, Partial, Missing, Conflicting |
| Processing | Pending, Processing, Complete, Partial, Failed |
| VOD availability | Available, Missing, Unverified |
| VOD timestamp indexing | Available, Partial, Pending, Unavailable |
| Synchronization | Pending, Synchronized, Failed, Expired |
| Analytical eligibility | Eligible, Limited, Insufficient Data |
| Provider health | Available, Unconfigured, Rate Limited, Unavailable |

A complete source record does not automatically imply completed advanced processing or available video indexing.

---


<a id="r42-1142"></a>

### Global selection · R42 / 1142–1167

## 13. Functional and Analytical Requirements

### 13.1 Global match selection

Preserve:

- Own-team and opponent-team selection.
- Independent historical match samples.
- Exact match and map selection.
- Latest 1, 3, 5, 10 and custom N.
- Latest Actual.
- Latest Complete.
- Independent module coverage.
- Optional Shared Feature Presets.
- Date, tournament, region, season and patch filters.
- Map, player, agent, role and side filters.
- Ability, equipment and composition filters.

Default completeness requires eligible results, player statistics, round outcomes, kills and economic coverage.

Specialized presets cover tactical maps, utility, Operator, economy, replay, kill moments, death analysis and VOD indexing.

Initial search examines up to `2 × N` uncached candidates per team and module.

Expand Search resumes the previous cursor with an additional `2 × N` candidates, 64 MiB download allowance, 180 seconds processing, ten minutes elapsed and 128 MiB additional local storage.


<a id="r40-184"></a>

### Resource ceilings and reservation policy · R40 / 184–269

## 3. Monthly Active CPU and Resource Management

### 3.1 Free-tier limits

Current published allocations from [Vercel Hobby](https://vercel.com/docs/plans/hobby), [Vercel Functions](https://vercel.com/docs/functions/limitations) and [Supabase Free](https://supabase.com/pricing) establish the initial operating constraints.

| Resource | Available allocation |
|---|---:|
| Monthly Active CPU | 4 hours |
| Active CPU seconds | 14,400 seconds |
| Provisioned memory | 360 GB-hours/month |
| Function invocations | 1,000,000/month |
| Function memory | 2 GB |
| Maximum function duration | 300 seconds |
| Python deployment bundle | 500 MB uncompressed |
| Fast data transfer | 100 GB/month |
| Supabase database | 500 MB |
| Supabase egress | 5 GB |
| Supabase cached egress | 5 GB |

Vercel measures [Active CPU separately from execution duration](https://vercel.com/docs/functions/usage-and-pricing). Database and external API waiting time can increase wall-clock duration without consuming equivalent CPU time.

Both measurements must be recorded.

### 3.2 Initial CPU allocation

Reserve 30% of the monthly Active CPU allowance for dashboard requests, authentication, polling, API operations, maintenance, retries and operational headroom.

| Category | Allocation |
|---|---:|
| Total monthly CPU | 14,400 seconds |
| Initial operational reserve | 4,320 seconds |
| Advanced analysis allocation | 10,080 seconds |

### Capacity scenarios

| Scenario | Monthly uncached analyses | Available average CPU per analysis |
|---|---:|---:|
| Mandatory baseline | 100 | 100.80 seconds |
| Optimization target | 500 | 20.16 seconds |
| Stretch target | 1,000 | 10.08 seconds |

These figures are planning budgets. Actual supported capacity must be calculated from measured usage.

\[
\text{Estimated Capacity}
=
\left\lfloor
\frac{\text{Remaining CPU Budget}}
{\text{Measured CPU per Uncached Analysis}}
\right\rfloor
\]

Do not impose a fixed monthly limit of 100 analyses.

Use observed workload costs, remaining resources, cached dependencies and competing account usage to decide whether additional processing can begin.

### 3.3 Resource-aware scheduling

Introduce a `Resource Budget Manager` that tracks:

- Active CPU estimates and measured consumption.
- Function duration.
- Peak resident memory.
- Database growth.
- Database egress.
- Source download bandwidth.
- Cache effectiveness.
- Background invocation count.
- OpenAI token usage and monetary cost.

Reserve estimated processing capacity transactionally before accepting expensive work. Reconcile completed work using runtime instrumentation and periodically compare application measurements with Vercel's reported usage.

### Protection levels

| Consumption | Behavior |
|---|---|
| Under 70% | Normal operation |
| 70–85% | Increased cache preference and reduced speculative processing |
| 85–95% | Prioritize existing jobs, cached results and lightweight requests |
| Above 95% | Suspend optional expensive computation until sufficient capacity returns |

Keep basic functionality available whenever infrastructure permits.

---


<a id="r40-537"></a>

### Background execution · R40 / 537–617

## 8. Serverless Durable Background Processing

### 8.1 Processing architecture

Retain PostgreSQL-backed job execution, Supabase Cron, Supabase Vault, `pg_net` and authenticated Vercel FastAPI dispatch.

```text
User Starts Advanced Analysis
            |
            v
Validate Session and Available Resources
            |
            v
Create Persistent Job and Dependencies
            |
            v
Immediate Database Dispatch Request
            |
            v
       Vercel Function
            |
    Claim Eligible Work
            |
    Execute Bounded Step
            |
    Persist Checkpoint
            |
    Complete or Continue
```

Supabase Cron independently checks the queue every minute using `* * * * *`.

Invoke Vercel only when eligible processing or recovery work exists.

Use [Supabase Cron](https://supabase.com/docs/guides/cron), [pg_net](https://supabase.com/docs/guides/database/extensions/pg_net) and [Supabase Vault](https://supabase.com/docs/guides/database/vault).

### 8.2 Execution policy

| Setting | Initial target |
|---|---:|
| Step duration | Under 60 seconds |
| Checkpoint deadline | 45 seconds |
| Dispatch function duration | 90 seconds |
| Peak memory | Below 1 GB |
| Memory-pressure threshold | 850 MiB |
| Lease duration | 150 seconds |
| Heartbeat interval | 15 seconds |
| Global concurrency | 2 |
| Per-code concurrency | 1 |
| Maximum attempts | 3 |

Claim steps transactionally using `FOR UPDATE SKIP LOCKED`.

Use unique lease tokens, idempotent writes, expiring leases and conditional completion updates.

Authenticate internal requests using timestamped signatures and single-use dispatch identifiers. Store dispatch credentials in Vercel secrets and Supabase Vault.

Preserve cancellation, retry, partial completion, scope locking, automatic recovery and persistent results.

### 8.3 Job states

```text
QUEUED
FETCHING
VERIFYING
PROCESSING
ANALYZING
WAITING_RETRY
PAUSED_BUDGET
COMPLETED
PARTIALLY_COMPLETED
FAILED
CANCELLED
```

Processing continues when the browser closes.

Local jobs use the same execution engine with a local PostgreSQL scheduler.

---


<a id="r40-676"></a>

### Polling · R40 / 676–708

## 10. Authenticated Polling and Notifications

Use authenticated polling for the initial release.

| Application state | Initial polling interval |
|---|---:|
| Visible active analysis | 5 seconds |
| Long-running analysis | 15 seconds |
| Background browser tab | 60 seconds |
| No active analysis | Refresh on navigation, focus or notification-center access |
| Browser closed | No polling |

Use a single consolidated polling request for active jobs and notifications.

Return only changed records using update cursors and conditional responses.

When processing completes:

1. Persist the job result.
2. Persist a completion notification.
3. Return the notification through the next authenticated poll.
4. Show a completion popup.
5. Refresh affected analytical components.
6. Preserve notification history across sessions.

Track polling invocations and CPU consumption separately.

Use shared progress and notification components for every delivery path. Pair status icons with English text, preserve keyboard focus during updates and retain the polling intervals above when appearance changes.

Secure Supabase Realtime remains an optional P1 enhancement after authorization and resource benchmarks demonstrate sufficient benefit.

---


<a id="r41-806"></a>

### Serverless execution and capacity · R41 / 806–994

## 8. Serverless Resource and Background Processing Contracts

### 8.1 Free-tier planning limits

The current published [Vercel Hobby allocations](https://vercel.com/docs/plans/hobby), [Vercel Function limits](https://vercel.com/docs/functions/limitations) and [Supabase Free plan](https://supabase.com/pricing) establish the initial planning baseline.

| Resource | Planning allocation |
|---|---:|
| Vercel monthly Active CPU | 4 hours |
| Active CPU seconds | 14,400 |
| Provisioned memory | 360 GB-hours/month |
| Function invocations | 1,000,000/month |
| Function memory | 2 GB |
| Maximum function duration | 300 seconds |
| Python uncompressed bundle | 500 MB |
| Fast data transfer | 100 GB |
| Fast origin transfer | 10 GB |
| Supabase database | 500 MB |
| Supabase egress | 5 GB |
| Supabase cached egress | 5 GB |

Actual available account resources will be rechecked during Phase 0D and Phase 8.

### 8.2 Monthly CPU budget

| Allocation | CPU seconds |
|---|---:|
| Total monthly allowance | 14,400 |
| Operational reserve — 30% | 4,320 |
| Advanced analysis allowance | 10,080 |

Active CPU and elapsed execution duration are measured separately in accordance with [Vercel's function usage model](https://vercel.com/docs/functions/usage-and-pricing).

| Capacity target | Monthly uncached analyses | Maximum average CPU per analysis |
|---|---:|---:|
| Mandatory baseline | 100 | 100.80 s |
| Optimization target | 500 | 20.16 s |
| Stretch target | 1,000 | 10.08 s |

The mandatory baseline applies independently to every required workload size.

- 1 match per team.
- 3 matches per team.
- 5 matches per team.
- 10 matches per team.

The system must demonstrate sufficient capacity for 100 uncached dual-team analyses at each size independently.

A blended average cannot conceal a failing ten-match workload.

The capacity calculation is:

\[
C_N =
\left\lfloor
\frac{\text{Remaining advanced CPU budget}}
{\text{Measured CPU per uncached analysis at size }N}
\right\rfloor
\]

The final supported monthly capacity also considers memory, invocations, database growth, bandwidth and competing account usage.

No arbitrary monthly limit of 100 analyses will be imposed.

### 8.3 Resource protection

| Consumption | Behavior |
|---|---|
| Under 70% | Normal operation |
| 70–85% | Prefer cached work and reduce speculative processing |
| 85–95% | Prioritize active jobs, lightweight operations and cached results |
| Above 95% | Suspend optional expensive processing until sufficient capacity returns |

Initial Supabase database thresholds:

| Database use | Action |
|---|---|
| 300 MB | Administrator warning |
| 350 MB | Begin eligible cache eviction |
| 400 MB | Suspend optional database growth |
| 500 MB | Published planning ceiling |

Every expensive operation reserves estimated resources transactionally before execution and reconciles the reservation afterward.

### 8.4 Durable job execution

```text
Submit Advanced Analysis
           |
Validate Access and Freeze Scope
           |
Resolve Missing Dependencies
           |
Reserve Resources
           |
Create PostgreSQL Job and Steps
           |
Immediate Database Dispatch
           |
Authenticated Vercel FastAPI Function
           |
Transactional Step Claim
           |
Bounded Processing
           |
Checkpoint and Persist Results
           |
Continue or Finalize
```

Independent recovery uses [Supabase Cron](https://supabase.com/docs/guides/cron), [`pg_net`](https://supabase.com/docs/guides/database/extensions/pg_net) and [Supabase Vault](https://supabase.com/docs/guides/database/vault).

| Parameter | Initial configuration |
|---|---:|
| Processing step target | Under 60 seconds |
| Checkpoint deadline | 45 seconds |
| Dispatch function duration | 90 seconds |
| Dispatch HTTP timeout | 75 seconds |
| Peak memory target | Below 1 GB |
| Memory-pressure threshold | 850 MiB |
| Lease duration | 150 seconds |
| Heartbeat | Every 15 seconds |
| Global concurrency | 2 |
| Per-code concurrency | 1 |
| Maximum attempts | 3 |
| Recovery schedule | Every minute |

Cron configuration:

- Job name `dispatch-pending-analysis`.
- Schedule `* * * * *`.
- Database function `private.dispatch_pending_jobs()`.
- Invoke Vercel only when eligible processing or recovery exists.
- Commit job creation before asynchronous dispatch.
- Retain independent recovery when immediate dispatch fails.

Job claiming uses transactional row locking with `FOR UPDATE SKIP LOCKED`, expiring leases, unique fencing tokens and conditional completion.

### 8.5 Job states

```text
QUEUED
FETCHING
VERIFYING
PROCESSING
ANALYZING
WAITING_RETRY
PAUSED_BUDGET
COMPLETED
PARTIALLY_COMPLETED
FAILED
CANCELLED
```

Each job records:

- Frozen team and match scope.
- Requested analytical components.
- Per-match and per-map progress.
- Dependency status.
- Checkpoints.
- Retry history.
- Lease ownership.
- Resource reservations.
- Result references.
- Errors and completion notifications.

Individual match results become available as soon as their processing completes.

### 8.6 Notifications

| Browser state | Polling behavior |
|---|---|
| Visible active analysis | Every 5 seconds |
| Long-running analysis | Every 15 seconds |
| Background browser tab | Every 60 seconds |
| No active analysis | Navigation, focus or notification-center access |
| Browser closed | No browser polling |

A single authenticated request returns changed jobs and notifications.

Completion persists the analytical result and notification transactionally.

The frontend displays a popup, updates affected components and retains notification history.

Optional secure Realtime enhancement is scheduled for Phase 7F.

---


<a id="r42-1068"></a>

### Operational acceptance · R42 / 1068–1141

## 12. Resource and Background Processing Requirements

### 12.1 Monthly resource allocation

| Resource | Planning allowance |
|---|---:|
| Monthly Active CPU | 14,400 seconds |
| Operational CPU reserve | 4,320 seconds |
| Advanced analysis CPU | 10,080 seconds |
| Provisioned memory | 360 GB-hours |
| Function invocations | 1,000,000 |
| Vercel function memory | 2 GB |
| Maximum Python bundle | 500 MB |
| Fast data transfer | 100 GB |
| Fast origin transfer | 10 GB |
| Supabase database | 500 MB |
| Supabase egress | 5 GB |
| Supabase cached egress | 5 GB |

Verify actual remaining account allocations during hosted testing against the published [Vercel Hobby](https://vercel.com/docs/plans/hobby), [Function limits](https://vercel.com/docs/functions/limitations) and [Supabase Free](https://supabase.com/pricing) information.

### 12.2 Capacity acceptance

| Target | Uncached analyses/month | Average CPU allowance |
|---|---:|---:|
| Mandatory | 100 | 100.80 s |
| Optimization | 500 | 20.16 s |
| Stretch | 1,000 | 10.08 s |

The mandatory target applies independently to 1, 3, 5 and 10 matches per team.

Every workload must have its own benchmark record and capacity projection.

The Resource Budget Manager tracks CPU, memory, execution duration, bandwidth, database growth, cache effectiveness, invocations and OpenAI expenditure.

Resource protection levels remain 70%, 85% and 95%.

Database warnings begin at 300 MB, eligible eviction begins at 350 MB and optional growth pauses at 400 MB.

### 12.3 Durable execution requirements

| Setting | Initial target |
|---|---:|
| Processing step | Under 60 seconds |
| Checkpoint deadline | 45 seconds |
| Dispatch function duration | 90 seconds |
| Dispatch HTTP timeout | 75 seconds |
| Peak memory | Below 1 GB |
| Memory pressure | 850 MiB |
| Lease duration | 150 seconds |
| Heartbeat | 15 seconds |
| Global concurrency | 2 |
| Per-code concurrency | 1 |
| Maximum attempts | 3 |
| Cron recovery | Every minute |

Preserve transactional claiming, expiring leases, fencing tokens, idempotent writes, retry backoff, cancellation, partial completion and automatic recovery.

The database dispatcher invokes Vercel immediately for submitted work and uses independent Cron recovery only when eligible work exists.

### 12.4 Notifications

| Application state | Polling interval |
|---|---:|
| Visible active job | 5 seconds |
| Long-running job | 15 seconds |
| Background browser tab | 60 seconds |
| No active job | Navigation, focus or notification access |
| Browser closed | No polling |

Persistent notifications and per-match updates remain available after reopening the application.

---


<a id="r40-785"></a>

### Operational tables and routes · R40 / 785–828

## 13. Database and API Updates

### 13.1 Database domains

Retain the previously specified PostgreSQL schemas and add the following operational tables.

| Table | Purpose |
|---|---|
| `resource_usage` | CPU, memory, bandwidth and execution measurements |
| `resource_reservations` | Concurrent processing budget protection |
| `monthly_resource_budgets` | Monthly allowance and consumption tracking |
| `processing_batches` | Shared streaming-pass execution |
| `component_dependencies` | Analytical dependency resolution |
| `local_cache_entries` | Local compressed source metadata |
| `analysis_cache_entries` | Eligible shared analytical results |
| `sync_outbox` | Pending local-to-cloud synchronization |
| `sync_records` | Content versions and synchronization outcomes |
| `sync_errors` | Retryable synchronization failures |
| `replay_window_indexes` | Efficient time-based observation retrieval |
| `notification_cursors` | Incremental authenticated polling |

Keep local-only records outside the cloud schema.

### 13.2 API additions

Preserve all existing analytical, authentication, administration and job endpoints.

| Endpoint | Function |
|---|---|
| `GET /api/v1/matches/{id}/events` | Cursor-paginated event retrieval |
| `GET /api/v1/matches/{id}/replay` | Windowed replay retrieval |
| `GET /api/v1/kills/{id}/snapshot` | Selected kill-moment observations |
| `GET /api/v1/jobs/updates` | Consolidated authenticated progress polling |
| `GET /api/v1/notifications` | Incremental notification history |
| `POST /api/v1/internal/jobs/dispatch` | Authenticated processing dispatch |
| `POST /api/v1/internal/sync/results` | Automatic permitted-result synchronization |
| `GET /api/v1/admin/resources` | CPU and infrastructure usage |
| `GET /api/v1/admin/cache` | Cache measurements |
| `PATCH /api/v1/admin/cache` | Cache capacity configuration |

All data retrieval endpoints enforce applicable source and session permissions.

---


<a id="r41-995"></a>

### Logical data and service contracts · R41 / 995–1143

## 9. Database and API Architecture

### 9.1 Database domains

All database identifiers use English.

| Domain | Principal tables | Phase |
|---|---|---|
| Identity | `teams`, `players`, `team_aliases`, `player_aliases`, `rosters` | 1A–1C |
| Competitions | `tournaments`, `series`, `maps`, `rounds`, `participants` | 1A–1C |
| Sources | `data_sources`, `source_records`, `source_versions`, `source_conflicts` | 1B–1C |
| Indexing | `source_manifests`, `file_candidates`, `coverage_records`, `search_cursors` | 0B–1F |
| Caching | `local_cache_entries`, `analysis_cache_entries`, `cache_dependencies` | 0B–1D |
| Synchronization | `sync_outbox`, `sync_records`, `sync_errors` | 1E |
| Authentication | `access_codes`, `sessions`, `admin_sessions`, `audit_events` | 2A |
| Jobs | `jobs`, `job_steps`, `job_checkpoints`, `job_attempts`, `job_leases` | 0D–2D |
| Processing | `processing_batches`, `component_dependencies`, `dispatch_requests` | 0C–2D |
| Resources | `resource_usage`, `resource_reservations`, `monthly_resource_budgets` | 0E–2E |
| Notifications | `notifications`, `notification_cursors` | 2F |
| Filters | `analysis_scopes`, `scope_matches`, `scope_exclusions` | 1F–3B |
| Statistics | `team_statistics`, `player_statistics`, `map_statistics`, `round_statistics` | 3C–5F |
| Tactical analysis | `spatial_aggregates`, `utility_events`, `utility_patterns`, `equipment_possessions` | 4A–4D |
| Replay | `major_events`, `replay_window_indexes`, `player_observations`, `kill_moments` | 4E–4F |
| Death analysis | `death_observations`, `trade_outcomes`, `death_patterns` | 4G |
| Economy | `economy_snapshots`, `purchases`, `equipment_transfers`, `buy_strategies` | 5A–5C |
| Performance | `player_profiles`, `radar_metrics`, `performance_trends`, `analytical_findings` | 5D–5F |
| Composition | `agent_compositions`, `agent_statistics`, `composition_recommendations` | 5G |
| VOD | `vod_records`, `vod_matches`, `vod_time_indexes`, `highlights` | 3E, 7E |
| AI | `ai_settings`, `ai_requests`, `ai_reservations`, `ai_usage`, `ai_reports` | 6A–6D |
| Evidence | `evidence_records`, `evidence_links`, `metric_definitions` | 1C–6D |
| Models | `model_registry`, `training_runs`, `validation_results`, `model_predictions` | 7A–7E |

The logical schema supports complete analytical functionality.

Physical cloud persistence follows the applicable source-handling configuration. Detailed observations can be obtained through execution adapters without requiring permanent storage of every raw event.

Local-only cache records remain outside the hosted database schema.

No table stores third-party API credentials.

### 9.2 API conventions

All application APIs use `/api/v1`.

Common response metadata includes:

- Scope identifier.
- Source versions.
- Analytical algorithm version.
- Coverage.
- Sample size.
- Missing fields.
- Evidence references.
- Available timestamps.
- Processing status.

The backend owns numerical calculation and authorization.

### Authentication and administration

| Method | Endpoint |
|---|---|
| POST | `/auth/access-code` |
| POST | `/auth/admin` |
| GET | `/auth/session` |
| POST | `/auth/logout` |
| GET / POST | `/admin/access-codes` |
| PATCH / DELETE | `/admin/access-codes/{id}` |
| GET | `/admin/resources` |
| GET / PATCH | `/admin/cache` |
| GET | `/admin/integrations/status` |
| POST | `/admin/integrations/{provider}/test` |
| GET / PATCH | `/admin/ai/settings` |
| GET | `/admin/ai/models` |
| GET | `/admin/ai/usage` |
| POST | `/admin/ai/disable` |

Provider credential creation, retrieval and editing endpoints are excluded.

### Discovery and selection

| Method | Endpoint |
|---|---|
| GET | `/teams` |
| GET | `/teams/{id}/roster` |
| GET | `/teams/{id}/matches` |
| GET | `/players/{id}/matches` |
| GET | `/matches/{id}` |
| GET | `/matches/{id}/coverage` |
| POST | `/scopes/resolve` |
| POST | `/scopes/{id}/expand` |
| GET | `/scopes/{id}` |
| GET | `/sources/status` |

### Analysis and replay

| Method | Endpoint |
|---|---|
| GET | `/analysis/{scopeId}/overview` |
| GET | `/analysis/{scopeId}/teams` |
| GET | `/analysis/{scopeId}/players` |
| GET | `/analysis/{scopeId}/radar` |
| GET | `/analysis/{scopeId}/heatmaps` |
| GET | `/analysis/{scopeId}/utility` |
| GET | `/analysis/{scopeId}/operator` |
| GET | `/analysis/{scopeId}/economy` |
| POST | `/analysis/{scopeId}/equipment/recommendations` |
| GET | `/analysis/{scopeId}/strengths-weaknesses` |
| GET | `/analysis/{scopeId}/opponent` |
| GET | `/analysis/{scopeId}/compositions` |
| GET | `/matches/{id}/events` |
| GET | `/matches/{id}/replay` |
| GET | `/kills/{id}/snapshot` |
| GET | `/deaths/{id}/analysis` |
| GET | `/players/{id}/death-patterns` |
| GET | `/evidence/{id}` |

### VOD and reports

| Method | Endpoint |
|---|---|
| GET | `/matches/{id}/vods` |
| POST | `/matches/{id}/vods/discover` |
| GET | `/matches/{id}/vod-index` |
| GET | `/analysis/{scopeId}/highlights` |
| POST | `/reports/generate` |
| GET | `/reports/{id}` |
| POST | `/deaths/{id}/explain` |
| GET | `/analysis/{scopeId}/predictions` |

### Background processing

| Method | Endpoint |
|---|---|
| POST | `/jobs` |
| GET | `/jobs` |
| GET | `/jobs/{id}` |
| GET | `/jobs/updates` |
| POST | `/jobs/{id}/cancel` |
| POST | `/jobs/{id}/retry` |
| GET | `/notifications` |
| POST | `/notifications/read` |
| POST | `/internal/jobs/dispatch` |
| POST | `/internal/sync/results` |

Internal endpoints require separate server-to-server authentication.

---


<a id="r42-1313"></a>

### Domain, route and navigation obligations · R42 / 1313–1425

## 14. Database, API and Frontend Contracts

### 14.1 Database domains

Preserve all previously planned PostgreSQL domains.

| Domain | Principal entities |
|---|---|
| Identity | Teams, players, aliases, rosters |
| Competition | Tournaments, series, maps, rounds, participants |
| Provenance | Sources, versions, conflicts, evidence |
| Indexing | Manifests, files, coverage and search cursors |
| Cache | Local cache records, analytical cache and dependencies |
| Synchronization | Outbox, records and errors |
| Authentication | Codes, sessions, administrator sessions and audit records |
| Background jobs | Jobs, steps, attempts, checkpoints and leases |
| Processing | Batches, component dependencies and dispatch requests |
| Resources | Usage, reservations and monthly budgets |
| Notifications | Notification history and cursors |
| Selection | Frozen scopes, selected matches and exclusions |
| Statistics | Player, team, map and round statistics |
| Tactical | Spatial aggregates, utility observations and equipment history |
| Replay | Event indexes, observation windows and kill moments |
| Death analysis | Death observations, trades and recurring patterns |
| Economy | Credit states, purchases, transfers and buy strategies |
| Performance | Profiles, radar metrics, findings and trends |
| Composition | Agent statistics and recommendations |
| VOD | Videos, verified time indexes and highlights |
| AI | Settings, requests, cost reservations, usage and reports |
| Models | Training runs, validation results and prediction versions |

Management documents remain repository-based. They do not require additional hosted database infrastructure.

### 14.2 API contracts

All application endpoints use `/api/v1`.

Preserve the following endpoint groups:

- Authentication, sessions and access-code administration.
- Administrator resource, cache and AI settings.
- Provider connection status and backend connection tests.
- Team, roster, player and match discovery.
- Scope resolution and bounded expansion.
- Overview, team, player and radar analytics.
- Heatmaps, utility and Operator history.
- Economy and equipment recommendations.
- Strengths, weaknesses and opponent intelligence.
- Agent compositions.
- VOD discovery, playback references and highlights.
- Evidence retrieval.
- AI reports and death explanations.
- Statistical forecasts.
- Background processing and notifications.

Required operational endpoints include:

| Method | Endpoint |
|---|---|
| GET | `/matches/{id}/events` |
| GET | `/matches/{id}/replay` |
| GET | `/kills/{id}/snapshot` |
| GET | `/deaths/{id}/analysis` |
| GET | `/players/{id}/death-patterns` |
| POST | `/scopes/resolve` |
| POST | `/scopes/{id}/expand` |
| POST | `/jobs` |
| GET | `/jobs/updates` |
| POST | `/jobs/{id}/cancel` |
| POST | `/jobs/{id}/retry` |
| GET | `/notifications` |
| POST | `/internal/jobs/dispatch` |
| POST | `/internal/sync/results` |
| GET | `/admin/resources` |
| GET / PATCH | `/admin/cache` |
| GET / PATCH | `/admin/ai/settings` |
| GET | `/admin/ai/models` |
| GET | `/admin/ai/usage` |
| POST | `/reports/generate` |
| POST | `/deaths/{id}/explain` |

No provider credential management endpoints will be created.

### 14.3 Frontend navigation

```text
Access Code Login
    |
    +-- Overview
    +-- Team Intelligence
    +-- Player Intelligence
    +-- Tactical Map
    |      +-- Heatmaps
    |      +-- Utility Analysis
    |      +-- Operator Profiler
    +-- Match Center
    |      +-- Match Replay
    |      +-- Major Events
    |      +-- Kill Moments
    |      +-- Death Analysis
    +-- VOD & Highlights
    +-- Economy
    +-- Agent Composition
    +-- Opponent Intelligence
    +-- AI Reports
    +-- Data Center
    +-- Analysis Manager
    +-- Notifications
    +-- Administrator Settings
```

Basic and advanced analytical outputs share the same interface and global selection context.


<a id="r40-709"></a>

### Analytical modules · R40 / 709–746

## 11. Retained Analytical Functionality

All existing analytical modules remain in scope.

| Module | Required functionality |
|---|---|
| Dashboard | Dual-team comparison and opponent scouting |
| Team Intelligence | Strengths, weaknesses, styles and recurring mistakes |
| Player Intelligence | Individual profiles, comparisons, radar charts and trends |
| Tactical Map | Heatmaps, observations and dashed trajectories |
| Utility Analysis | Ability usage, timing, verified locations and recurrence |
| Operator Profiler | In-game equipment possession, transfers and historical tendencies |
| Economy | Team and individual credit history, purchasing strategy and efficiency |
| Equipment Recommendations | Budget-constrained alternatives and historical evidence |
| Kill Moment Analysis | Ten-player observations and synchronized event navigation |
| Death Analysis | Contributing factors, trade outcomes and recurring patterns |
| Match Replay | Interactive time-window navigation |
| VOD | Official video discovery, embedding and verified timestamp navigation |
| Agent Composition | Historical composition performance and recommendations |
| Opponent Intelligence | Independent historical samples and matchup analysis |
| AI Counter-Strategy | Evidence-based coaching recommendations |
| Statistical Models | Validated forecasts, benchmarks and behavioral analysis |
| Data Center | Availability, provenance, search progress and cache usage |
| Analysis Manager | Durable jobs, progress and recovery |
| Administrator Settings | Access codes, usage, AI configuration and budgets |

Preserve the previously defined statistical formulas, economic classifications, role-adjusted benchmarks, trade conventions, uncertainty thresholds and model-validation criteria.

Calculate numerical results through backend algorithms.

Every statistic and AI conclusion records applicable sample scope, match identity, date, map, round, event time, source and confidence.

Distinguish verified observations, derived statistics, estimates, AI interpretations and recommendations.

No fabricated analytics or unvalidated predictions enter production.

---


<a id="r41-1144"></a>

### Definitions and formulas · R41 / 1144–1299

## 10. Statistical and Analytical Methodology

### 10.1 Deterministic metric definitions

Every numerical statistic is calculated by the backend.

| Metric | Definition |
|---|---|
| Series win rate | Won completed series ÷ eligible completed series |
| Map win rate | Won maps ÷ eligible completed maps |
| Round win rate | Won rounds ÷ eligible completed rounds |
| Attack win rate | Attack rounds won ÷ eligible attack rounds |
| Defense win rate | Defense rounds won ÷ eligible defense rounds |
| K/D | Kills ÷ deaths, undefined for zero deaths |
| KPR | Kills ÷ participating rounds |
| DPR | Deaths ÷ participating rounds |
| ADR | Verified damage ÷ rounds with eligible damage coverage |
| Survival rate | Rounds survived ÷ participating rounds |
| KAST | Unique rounds with kill, assist, survival or qualifying trade ÷ eligible rounds |
| Opening duel win rate | Opening duels won ÷ opening duels participated |
| First duel participation | Opening duel participations ÷ eligible rounds |
| Clutch conversion | Won identified clutch situations ÷ eligible clutch situations |
| Advantage conversion | Won rounds after a verified advantage ÷ rounds entering that advantage |
| Agent pick rate | Eligible agent selections ÷ relevant team-map selections |
| Utility usage | Verified casts ÷ eligible agent rounds |
| Utility conversion | Attributed qualifying outcomes ÷ eligible observed casts |
| Equipment possession | Unique rounds with verified possession ÷ covered rounds |
| Economy efficiency | Round wins per 10,000 verified credits spent |
| Buy strategy success | Won strategy rounds ÷ eligible rounds classified into that strategy |
| Actual trade rate | Deaths followed by a qualifying trade ÷ eligible deaths |
| Coverage | Eligible observed units ÷ requested applicable units |

A missing denominator produces `Insufficient Data`.

Multi-match statistics aggregate their underlying numerators and denominators.

For example:

\[
\frac{13+5+15}{20+18+28}
=\frac{33}{66}
=50\%
\]

Percentages from differently sized matches are never averaged without appropriate weighting.

### 10.2 Evidence structure

Every applicable statistic, finding and AI conclusion records:

- Match identity.
- Historical date.
- Competition.
- Team.
- Player.
- Map.
- Round.
- Event timestamp.
- Source provider.
- Source record or version.
- Sample numerator and denominator.
- Coverage.
- Confidence or uncertainty.
- Verified video timestamp where available.
- Linked supporting visualization.

The UI distinguishes:

1. Verified Observation.
2. Derived Statistic.
3. Statistical Estimate.
4. AI Interpretation.
5. Recommendation.
6. Insufficient Data.
7. Conflicting Evidence.

### 10.3 Spatial uncertainty

| Observation difference | Display policy |
|---|---|
| Exact timestamp | Verified event-time observation |
| Up to 1 second | Nearby verified observation with signed difference |
| Above 1 and up to 3 seconds | Faded observation with uncertainty warning |
| Above 3 seconds | Unknown event-time position |

Both earlier and later observations may be inspected.

A later observation must never be presented as a verified pre-event state.

Dashed lines connect verified samples from the same uninterrupted life and round. Gaps, deaths, discontinuities and invalid coordinate transitions break the connection.

### 10.4 Trade and recurring-pattern conventions

- A qualifying actual trade requires a verified elimination of the original killer by a teammate within five seconds of the death.
- The trade must belong to the same round and valid event sequence.
- Potential trade opportunities are evaluated separately using available position, timing and participant evidence.
- Isolation requires sufficient coverage of living teammates and the applicable distance calculation.
- The initial isolation threshold is 15 in-game meters.
- Potential multiple-opponent exposure requires supporting structured observations.
- Three qualifying occurrences across at least two distinct series establish the initial recurring-pattern threshold.
- Repetitions within one series remain eligible for match-specific findings.

Unverified visibility, line of sight, player intent and definitive causes must never be asserted.

### 10.5 Economy classifications

The deterministic classifier uses patch-specific prices, observed spending, starting resources and available equipment.

| Classification | Initial rule |
|---|---|
| Full Buy | At least four eligible players satisfy the complete loadout criteria |
| Eco | Team investment at or below 20% of the reference full-buy cost |
| Force Buy | Below full-buy conditions with at least 70% of available credits committed |
| Half Buy | Other sufficiently observed partial investment rounds |
| Pistol | Separate pistol-round classification |
| Overtime | Separate overtime classification |
| Unknown | Required evidence unavailable or contradictory |

The classifier applies explicit precedence to avoid multiple labels.

Classification thresholds are versioned and tested against real historical purchase states.

### 10.6 Player radar and professional benchmarks

The primary radar dimensions are:

- Combat.
- Opening impact.
- Survival.
- Consistency.
- Teamwork.
- Utility.
- Clutch performance.

The presentation may group related dimensions into a six-axis view while retaining every underlying metric.

Role-adjusted percentile scoring uses comparable professional cohorts.

\[
P=100\times\frac{L+0.5E}{N}
\]

Where:

- \(L\) is the number of lower comparable observations.
- \(E\) is the number of equal observations.
- \(N\) is the eligible cohort size.

At least 30 comparable historical players are required for the initial professional percentile benchmark.

When the benchmark or individual sample is insufficient, the application preserves raw eligible metrics and explains why percentile scoring is unavailable.

No AI-generated numerical player ratings are permitted.

---


<a id="r42-1168"></a>

### Analytical acceptance · R42 / 1168–1312

### 13.2 Analytical methodology

Retain deterministic definitions for:

| Metric | Calculation |
|---|---|
| Series, map and round win rate | Wins divided by applicable completed units |
| Attack and defense win rate | Side-specific wins divided by eligible side rounds |
| K/D | Kills divided by deaths |
| KPR and DPR | Kills or deaths divided by participating rounds |
| ADR | Verified damage divided by eligible covered rounds |
| Survival | Survived rounds divided by participating rounds |
| KAST | Unique qualifying rounds divided by eligible rounds |
| Opening duel success | Opening duels won divided by opening duels participated |
| Opening participation | Opening participations divided by eligible rounds |
| Clutch conversion | Won clutch situations divided by eligible clutch situations |
| Advantage conversion | Converted rounds divided by verified advantage situations |
| Utility usage | Verified casts divided by eligible agent rounds |
| Utility conversion | Attributed outcomes divided by eligible casts |
| Equipment possession | Unique possession rounds divided by covered rounds |
| Economic efficiency | Round wins per 10,000 verified credits spent |
| Buy strategy performance | Won classified rounds divided by eligible classified rounds |
| Trade rate | Qualifying traded deaths divided by eligible deaths |
| Agent pick rate | Eligible selections divided by relevant team-map selections |
| Coverage | Eligible observed units divided by requested applicable units |

Multi-match calculations aggregate underlying numerators and denominators.

Unknown denominators produce `Insufficient Data`.

Professional player percentiles use role-adjusted comparable cohorts and midrank scoring with at least 30 comparable players.

Tactical diversity uses normalized Shannon entropy where applicable.

### 13.3 Tactical analysis and replay

Preserve:

- Calibrated patch-specific maps.
- Time-normalized heatmaps.
- Verified positional samples.
- Dashed trajectories.
- Utility usage and recurrence.
- In-game equipment possession history.
- Complete 2D replay.
- Major event timeline.
- Every available kill and death.
- Ten-player representation.
- Hover tooltips and detailed inspection.
- Health, armor, equipment, abilities and available movement.
- Before-and-after event inspection.
- Synchronized map, timeline and player states.
- Individual and recurring death analysis.

| Replay requirement | Value |
|---|---|
| Major-event page | 100 events |
| Default kill window | 10 seconds before and after |
| Incremental extension | 5 seconds |
| Response target | 512 KiB |
| Nearby verified observation | Up to 1 second |
| Faded uncertain observation | Above 1 through 3 seconds |
| Unknown event-time position | Above 3 seconds |
| Qualifying trade window | 5 seconds |
| Initial isolation threshold | 15 in-game meters |
| Initial recurring-pattern threshold | 3 occurrences across at least 2 series |

Preserve signed observation differences, incomplete-state reporting, stable event order, bounded browser memory and cancellation of obsolete replay requests.

### 13.4 Economy and performance intelligence

Preserve team and individual:

- Credit balances.
- Spending patterns.
- Purchasing histories.
- Equipment, armor and ability preferences.
- Buy strategies.
- Economic recovery.
- Purchasing coordination.
- Equipment efficiency.
- Opponent purchase tendencies.
- Budget-constrained in-game recommendations.
- Strengths and weaknesses.
- Tactical diversity and predictability.
- Clutch, teamwork, consistency and survival.
- Radar charts and professional benchmarks.
- Player and team comparisons.
- Agent composition analysis.

The initial economy classifier preserves Full Buy conditions for at least four eligible players, Eco investment up to 20% of reference cost and Force Buy investment of at least 70% of available credits below full-buy conditions.

Half Buy represents other sufficiently observed partial investment rounds. Pistol, overtime and unknown rounds remain separately classified.

### 13.5 AI interpretation and prediction

Preserve:

- Owner-managed OpenAI service.
- Dynamic model discovery.
- Manual Model ID.
- Connection testing.
- Explicit generation.
- Optional administrator-authorized automation.
- Global and per-code spending limits.
- Atomic cost reservations.
- Deduplication and evidence-versioned caching.
- Emergency shutdown.
- Team and player reports.
- Death explanations.
- Map-specific counter-strategies.
- Attack and defense recommendations.
- In-game economic recommendations.
- Individual opponent vulnerabilities.
- Risks, limitations and navigable evidence.

Paid generation remains disabled until positive owner-configured spending limits exist.

Initial limits remain two concurrent global generations, one per code, ten generated requests per code per day and 2,000 maximum output tokens.

Ordinary navigation, hover, clicks and replay operations cannot generate paid requests.

### 13.6 Statistical models

Preserve:

- Professional benchmarks.
- Round Win Probability.
- Round Swing.
- Economy forecasting.
- Opponent purchase prediction.
- Map and match forecasts.
- Style clustering and evolution.
- Composition modeling.
- Advanced mistake detection.
- Highlight ranking.

Initial probability-model validation requires chronological, series-grouped 70/15/15 separation, at least 200 independent series, at least 1,000 eligible observations, improvement over applicable baselines in log loss and Brier score, expected calibration error at most 0.05 and subgroup evaluation.

Failed validation results remain documented in `BENCHMARKS.md` and `KNOWN_ISSUES.md`.

Unvalidated predictions cannot appear as production analytical conclusions.

---


<a id="r40-618"></a>

### Replay windows · R40 / 618–675

## 9. Paginated Replay and Kill Moment Loading

### 9.1 Progressive loading

Opening a match loads its available summary, map directory, round directory and compact major-event index.

Detailed player observations are retrieved only for the active replay window.

| Resource | Initial loading policy |
|---|---|
| Match summary | On selection |
| Round index | On map selection |
| Major events | Cursor pagination, 100 events per page |
| Player positions | Requested time window |
| Kill snapshot | Selected event only |
| Detailed player state | Selected player and relevant time range |
| Adjacent replay observations | Limited prefetch during playback |

Use stable cursors ordered by feed session, timestamp, envelope sequence and event ordinal.

### 9.2 Replay windows

Default selected kill window:

\[
[t_{\text{kill}}-10s,\ t_{\text{kill}}+10s]
\]

Support adjustable windows and incremental five-second extensions.

Cap individual replay responses at a target of 512 KiB. Split dense windows into additional pages.

Maintain a bounded browser memory cache for recently viewed windows.

Cancel obsolete frontend requests when users switch matches or seek elsewhere.

### 9.3 Visualization requirements

Retain:

- Ten-player participant representation.
- Killer, victim, survivor and eliminated-player distinctions.
- Available health, armor, equipment and ability states.
- Signed timestamp differences and position uncertainty.
- Verified observations and dashed trajectories.
- Hover tooltips and clickable inspection panels.
- Before-and-after event replay.
- Synchronized event timeline.
- Historical death-pattern analysis.

Unknown player locations remain unknown.

No paid AI requests may originate from hovering, clicking, scrolling, seeking or replay navigation.

Apply the design system in §1.2 to the map, event list, timeline and participant panels. Focusing a participant must reveal the same evidence as hovering. A theme change redraws the current replay window from its existing data without fetching another page.

---


<a id="r42-21"></a>

### Continuous management, permanent records and recovery · R42 / 21–929

## 1. Continuous Development Management

Revision 4.2 introduces a mandatory persistent project-management system covering every implementation phase.

The purpose is to ensure that Codex can resume development accurately across conversations, context resets, development sessions, interruptions and future requirement changes.

The following six files will become permanent project deliverables.

| File | Primary responsibility |
|---|---|
| `MASTER_PLAN.md` | Complete requirements, architecture and implementation roadmap |
| `AGENTS.md` | Persistent Codex development instructions |
| `PROGRESS.md` | Current implementation status and development history |
| `DECISIONS.md` | Architectural and technical decision history |
| `KNOWN_ISSUES.md` | Known problems, limitations, blockers and unresolved specifications |
| `BENCHMARKS.md` | Real performance measurements, resource consumption and regression history |

**Every completed sub-phase must update all six files before it can be considered complete.**

All six files will be created during Phase 0A, maintained throughout development and included in the final repository after sanitization.

This requirement applies to all existing 78 sub-phases, subsequent bug fixes, significant optimizations, architectural changes and post-hackathon migration work.

The original Phase 0A–0E structure and all Phase 1–9 functionality remain preserved.

---

## 2. Persistent Project Knowledge Architecture

### 2.1 Repository structure

The planned repository structure includes the following permanent management files.

```text
Valorant/
│
├── MASTER_PLAN.md
├── AGENTS.md
├── PROGRESS.md
├── DECISIONS.md
├── KNOWN_ISSUES.md
├── BENCHMARKS.md
│
├── README.md
├── LICENSE
├── .env.example
├── .gitignore
├── .vercelignore
│
├── frontend/
├── backend/
├── analytics/
├── database/
├── scripts/
├── tests/
├── benchmarks/
├── docs/
└── api/
```

Private environment files, downloaded datasets, restricted metadata, compressed match files, local checkpoints and sensitive analytical artifacts remain outside the public repository.

The existing Revision 4.0 Markdown and text documents will be preserved as historical planning references. `MASTER_PLAN.md` becomes the authoritative ongoing implementation specification.

### 2.2 Source-of-truth responsibilities

Each management file has a distinct responsibility.

```text
                         MASTER_PLAN.md
                      What must be delivered
                               |
                          AGENTS.md
                      How Codex must work
                               |
                         PROGRESS.md
                     What has been completed
                               |
              +----------------+----------------+
              |                                 |
        DECISIONS.md                     KNOWN_ISSUES.md
       Why choices were made             What remains unresolved
              |                                 |
              +----------------+----------------+
                               |
                         BENCHMARKS.md
                     What measurements establish
```

When information differs across files, Codex must investigate and reconcile the discrepancy before relying on the conflicting information.

Current explicit owner instructions take precedence over historical planning documents, subject to applicable system and security requirements.

---

## 3. MASTER_PLAN.md

### 3.1 Purpose

Maintain the complete, current and authoritative project specification.

This file must preserve the full project requirements even when individual implementation sessions focus on a small component.

### 3.2 Required contents

| Section | Required information |
|---|---|
| Document control | Revision, last review date and latest completed sub-phase |
| Project objectives | Target audience, product goals and hackathon category |
| Locked requirements | Active owner decisions and constraints |
| Requirement history | Added, superseded and changed requirements |
| Feature priorities | P0, P1 and P2 |
| Architecture | Frontend, backend, analytics, caching and infrastructure |
| Data sources | All planned provider integrations |
| Authentication | Access codes and administrator security |
| Credential policy | Owner-managed server-side credentials |
| Data acquisition | Indexing, selective downloading and synchronization |
| Analytical methodology | Algorithms, formulas and uncertainty |
| Database | Logical schema and migration responsibilities |
| APIs | Public and internal endpoints |
| Frontend | Navigation and interaction requirements |
| Resource limits | CPU, memory, bandwidth, storage and spending |
| Implementation roadmap | All 78 sub-phases |
| Acceptance criteria | Per-sub-phase and per-phase completion gates |
| Testing | Automated tests, real-data testing and deployment validation |
| Submission | Hackathon requirements and delivery procedures |
| Migration | Post-hackathon transition |
| Requirement traceability | Requirement-to-sub-phase mapping |
| Coverage checklist | Implementation and verification status |

### 3.3 Requirement identifiers

Each independent requirement receives a stable identifier.

| Prefix | Domain |
|---|---|
| `REQ-CORE` | Project-wide requirements |
| `REQ-DATA` | Sources, acquisition and indexing |
| `REQ-CACHE` | Caching and synchronization |
| `REQ-SEC` | Authentication and security |
| `REQ-CRED` | Owner-managed credentials |
| `REQ-JOB` | Background processing |
| `REQ-RESOURCE` | CPU and infrastructure management |
| `REQ-UI` | Frontend and navigation |
| `REQ-FILTER` | Match selection and filters |
| `REQ-MAP` | Tactical visualization |
| `REQ-UTILITY` | Utility Analysis |
| `REQ-OPERATOR` | Operator Profiler |
| `REQ-REPLAY` | Interactive replay |
| `REQ-KILL` | Kill Moment Analysis |
| `REQ-DEATH` | Death Analysis |
| `REQ-ECON` | Economy Analysis |
| `REQ-PLAYER` | Player Intelligence |
| `REQ-TEAM` | Team Intelligence |
| `REQ-OPPONENT` | Opponent Intelligence |
| `REQ-COMP` | Agent Composition |
| `REQ-VOD` | Video discovery and playback |
| `REQ-AI` | OpenAI and AI reports |
| `REQ-ML` | Statistical models |
| `REQ-TEST` | Verification and quality assurance |
| `REQ-DEPLOY` | Deployment |
| `REQ-HACK` | Hackathon submission |
| `REQ-MGMT` | Continuous development management |

Example traceability records:

| Requirement ID | Requirement | Assigned to | Initial status |
|---|---|---|---|
| **REQ-DATA-001** | Automatic GRID repository discovery | 0B | Planned |
| **REQ-CACHE-001** | Cache lookup before every download | 0B, 1D | Planned |
| **REQ-REPLAY-001** | Complete interactive 2D replay | 4E | Planned |
| **REQ-KILL-001** | Ten-player kill inspection | 4F | Planned |
| **REQ-CRED-001** | Server-only provider credentials | 0A, 2B, 8B | Planned |
| **REQ-MGMT-001** | Update all six management files after every completed sub-phase | 0A–9F | Planned |

Identifiers must remain stable even when their implementation moves between sub-phases.

The following UI requirements are approved. Section 14.4 defines them and the tables in §15 assign specific deliverables. The existing handoff remains unchanged.

| Requirement ID | Scope | Primary assignments | Verification |
|---|---|---|---|
| **REQ-UI-015** | Flat visual direction | 2A, 3A–7E | Component reviews and E2E-39 |
| **REQ-UI-016** | Shared components and semantic theme tokens | 2A, 2F, 3A–7E | Token checks and E2E-37, E2E-39 |
| **REQ-UI-017** | Appearance, persistence and live updates | 2A–2B, 3A, 8B | E2E-36, E2E-37 |
| **REQ-UI-018** | Responsive and accessible interaction | 2A, 2F, 3A–7E | E2E-38, E2E-39 |
| **REQ-UI-019** | Feature-by-feature delivery and parity | 1A–1F, 2A–2C, 2E–2F, 3A–7E, optional 7F | Sub-phase acceptance and E2E-40 |
| **REQ-UI-020** | UI verification and continuity | Each affected sub-phase, 8A–8F, 9A–9F | E2E-36 through E2E-40 and release evidence |

### 3.4 Mandatory update after each sub-phase

Codex must:

- Record the latest completed sub-phase.
- Update the corresponding implementation status.
- Update requirement verification status.
- Record any changed dependencies.
- Record approved requirement changes.
- Link relevant decisions, issues and benchmark evidence.
- Preserve outstanding requirements.
- Update the document review timestamp.

Routine progress updates do not require incrementing the master-plan revision number. Requirement or architectural changes require an explicit revision-history entry.

No feature may disappear from the roadmap simply because it is difficult to implement, temporarily blocked or awaiting credentials.

---

## 4. AGENTS.md

### 4.1 Purpose

Provide durable instructions that future Codex development sessions can discover immediately.

`AGENTS.md` will contain concise operational rules and links to detailed specifications.

### 4.2 Mandatory session-start procedure

At the beginning of every development session, Codex must:

1. Read `AGENTS.md`.
2. Read the current summary and next action in `PROGRESS.md`.
3. Review the active requirements and relevant sub-phase in `MASTER_PLAN.md`.
4. Review applicable decisions in `DECISIONS.md`.
5. Review open blockers and affected components in `KNOWN_ISSUES.md`.
6. Review applicable performance baselines in `BENCHMARKS.md`.
7. Inspect the current workspace and Git state when available.
8. Reconcile recorded progress with actual implementation.
9. Identify the next independently executable task.
10. Continue from the latest verified development checkpoint.

A new conversation must never cause Codex to restart completed phases unnecessarily.

### 4.3 Permanent development instructions

`AGENTS.md` will explicitly preserve the following rules.

### Project scope

- Maintain all active requirements.
- Preserve local and hosted feature parity.
- Keep application interfaces, code, comments and documentation in English.
- Avoid unrequested feature removal.
- Preserve earlier completed functionality during refactoring.
- Follow the established architecture and implementation dependencies.

### Credentials and security

- Load third-party credentials exclusively from backend environment variables.
- Never create API key entry fields.
- Never implement BYOK.
- Never expose provider credentials through browser code, database records, logs or public files.
- Keep administrator controls independent of provider credential editing.
- Disable only the affected integration when optional credentials are missing.
- Preserve access-code-only authentication for visitors and judges.

### Data acquisition

- Automatically discover and acquire requested historical data.
- Never require manual historical match preparation.
- Check caches before downloading.
- Never acquire the complete historical event collection during initialization.
- Preserve streaming decompression.
- Keep restricted cached data outside the repository.
- Maintain automatic incremental synchronization.

### Analytical integrity

- Calculate numerical results through deterministic backend algorithms.
- Never fabricate missing statistics, observations, probabilities or player ratings.
- Preserve actual historical identities and dates.
- Preserve independent team samples.
- Preserve source evidence and uncertainty.
- Never silently replace Latest Actual matches with older complete matches.
- Never claim unsupported movement paths or definitive death causes.

### Infrastructure

- Preserve Vercel Hobby and Supabase Free compatibility.
- Account for monthly Active CPU.
- Preserve durable PostgreSQL jobs.
- Preserve checkpoint recovery.
- Preserve authenticated dispatch and notifications.
- Never introduce additional hosting providers or purchases without owner authorization.
- Never deploy production without explicit owner authorization.

### Development completion

- Run applicable tests.
- Verify acceptance criteria.
- Update all six management files.
- Record unfinished work accurately.
- Preserve reproducible evidence.
- Record the next development action.

### 4.4 Mandatory update after each sub-phase

Update:

- Latest reviewed sub-phase.
- Current project revision reference.
- Active architectural conventions.
- Newly established reusable development rules.
- Newly established testing or verification procedures.
- Links to current decisions and documented exceptions.

When no operational rule changes, update the review marker and record that the existing instructions remain applicable.

This keeps `AGENTS.md` concise and avoids accumulating repetitive historical descriptions.

---

## 5. PROGRESS.md

### 5.1 Purpose

Serve as the primary development dashboard and the first recovery point after any interruption.

### 5.2 Required top-level summary · original template only

> The initial values in §§5.2 and 5.4 are templates from the original roadmap. HANDOFF-0E-003 records 5/58 completed sub-phases. The schedule and values in those tables are historical. The formula here uses the active inventory.

The file begins with a continuously maintained summary.

| Field | Initial value |
|---|---|
| Master plan revision | 4.2 |
| Overall implementation | 0/58 |
| Completed phases | 0/10 |
| Current phase | Phase 0 |
| Current sub-phase | 0A |
| Current status | Planned |
| Last completed sub-phase | None |
| Last verified build | Pending |
| Latest real-data test | Pending |
| Latest hosted benchmark | Pending |
| Active blockers | Pending development verification |
| Production deployment | Not authorized |
| Next action | Begin Phase 0A |

### 5.3 Status definitions

| Status | Meaning |
|---|---|
| `PLANNED` | Scheduled and awaiting implementation |
| `IN_PROGRESS` | Active implementation |
| `IMPLEMENTED` | Implementation exists and awaits verification |
| `VERIFYING` | Tests or acceptance checks are running |
| `BLOCKED` | A specific unresolved dependency prevents completion |
| `PARTIALLY_COMPLETED` | Independent deliverables exist with outstanding requirements |
| `COMPLETED` | All applicable acceptance criteria and documentation requirements pass |
| `REOPENED` | Previously completed work requires correction |
| `SUPERSEDED` | Explicitly replaced by a documented requirement change |

An implemented provider adapter with unavailable credentials may be recorded as implemented with live verification pending. It must not be represented as successfully live-tested.

### 5.4 Complete progress tracker · original template only

| Phase | Sub-phases | Completed | Progress |
|---|---|---:|---:|
| Phase 0 | 0A–0E | 0/5 | 0% |
| Phase 1 | 1A–1F | 0/6 | 0% |
| Phase 2 | 2A–2F | 0/6 | 0% |
| Phase 3 | 3A–3E | 0/5 | 0% |
| Phase 4 | 4A–4G | 0/7 | 0% |
| Phase 5 | 5A–5G | 0/7 | 0% |
| Phase 6 | 6A–6D | 0/4 | 0% |
| Phase 7 | 7A–7F | 0/6 | 0% |
| Phase 8 | 8A–8F | 0/6 | 0% |
| Phase 9 | 9A–9F | 0/6 | 0% |
| **Total** | **58 sub-phases** | **0/58** | **0%** |

Progress is calculated using completed sub-phases.

\[
\text{Completion Percentage}
=
\frac{\text{Completed Sub-phases}}{78}\times100
\]

The percentage represents completion of scheduled work packages. It does not estimate remaining development hours.

### 5.5 Required sub-phase completion record

Every sub-phase receives a permanent development entry containing:

- Sub-phase identifier and title.
- Start and completion timestamps.
- Status.
- Objectives.
- Requirement identifiers.
- Completed implementation tasks.
- Created and modified components.
- Database migrations.
- New or changed API endpoints.
- New or changed environment-variable names.
- Automated tests executed.
- Test outcomes.
- Real-data verification results.
- Resource measurements.
- Remaining limitations.
- Related decision identifiers.
- Related issue identifiers.
- Related benchmark identifiers.
- Manual owner actions still required.
- Next recommended development action.
- Six-file review confirmation.

### 5.6 Session handoff

`PROGRESS.md` must contain a prominent **Resume Development Here** section.

It records:

- Current development position.
- Last successfully verified operation.
- Current incomplete operation.
- Relevant implementation components.
- Commands or checks needed to reproduce verification.
- Active blockers.
- Next concrete task.
- Conditions required for completion.

Handoffs are required when:

- A sub-phase completes.
- A development session ends.
- Work becomes blocked.
- A major interruption occurs.
- A long-running implementation reaches a safe checkpoint.
- An architectural change affects the next development action.

Credentials, private connection strings and restricted source payloads must never appear in handoff records.

---

## 6. DECISIONS.md

### 6.1 Purpose

Prevent future sessions from repeatedly reconsidering established architectural choices without new evidence.

Every significant technical decision receives a permanent Architecture Decision Record.

### 6.2 Decision record format

| Field | Required content |
|---|---|
| Decision ID | Stable `ADR-XXX` identifier |
| Title | Concise decision title |
| Date | Decision date |
| Status | Proposed, Accepted, Superseded or Rejected |
| Related sub-phase | Implementation location |
| Related requirements | Requirement identifiers |
| Context | Problem being addressed |
| Alternatives considered | Relevant options |
| Decision | Selected approach |
| Rationale | Supporting reasoning and evidence |
| Consequences | Benefits, costs and limitations |
| Verification | Tests or benchmark references |
| Supersedes | Previous applicable decision |

Previous decisions remain preserved when superseded.

### 6.3 Initial decision register

The following established decisions will be documented during 0A.

| ID | Decision |
|---|---|
| ADR-001 | React, TypeScript and Vite frontend |
| ADR-002 | Python FastAPI backend |
| ADR-003 | Shared local and hosted Python analytics engine |
| ADR-004 | PostgreSQL as the primary application database |
| ADR-005 | Vercel Hobby and Supabase Free infrastructure |
| ADR-006 | Automatic selective GRID acquisition |
| ADR-007 | Separate compressed and processed local caches |
| ADR-008 | Shared streaming decompression |
| ADR-009 | Compact eligible cloud analytical-result caching |
| ADR-010 | Automatic incremental result synchronization |
| ADR-011 | PostgreSQL durable background queue |
| ADR-012 | Supabase Cron and `pg_net` recovery |
| ADR-013 | Monthly CPU-aware resource scheduling |
| ADR-014 | Initial authenticated polling |
| ADR-015 | Optional secure Realtime enhancement |
| ADR-016 | Independent team and module match samples |
| ADR-017 | Immutable advanced-analysis scopes |
| ADR-018 | Paginated time-window replay |
| ADR-019 | Verified spatial observations and dashed trajectories |
| ADR-020 | Deterministic backend numerical analytics |
| ADR-021 | Owner-managed OpenAI integration |
| ADR-022 | All third-party credentials managed through server environments |
| ADR-023 | Access-code authentication and separate administrator sessions |
| ADR-024 | Independent VOD discovery and playback |
| ADR-025 | Structured-data-based analysis without video recognition |
| ADR-026 | Full local and hosted analytical feature support |
| ADR-027 | Six-file continuous development management |
| ADR-028 | Independent monthly capacity acceptance for all four workload sizes |

### 6.4 Mandatory update after each sub-phase

Codex must:

- Add any significant new decisions.
- Link decisions to relevant requirements.
- Record changed decisions without deleting prior reasoning.
- Document evidence-based architectural changes.
- Record the sub-phase review.

If no new architectural decision occurred, record **No new architectural decisions** in the review section.

Routine implementation details do not require artificial decision records.

---

## 7. KNOWN_ISSUES.md

### 7.1 Purpose

Maintain a transparent register of technical problems, unresolved questions, provider limitations, incomplete testing and development blockers.

### 7.2 Issue classification

| Severity | Meaning |
|---|---|
| Critical | Security exposure, data corruption or application-wide failure |
| High | Major functionality, analytical correctness or release blocker |
| Medium | Partial feature failure, performance degradation or significant limitation |
| Low | Minor defect, usability issue or documentation inconsistency |

Issue severity is separate from feature development priority.

### 7.3 Issue status

- Open.
- Investigating.
- Confirmed.
- Workaround Available.
- Blocked by External Dependency.
- Fix Implemented.
- Verification Pending.
- Resolved.
- Reopened.
- Superseded.

### 7.4 Required issue fields

Every issue includes:

- Stable issue identifier.
- Discovery date.
- Severity.
- Status.
- Affected phase.
- Affected requirements.
- Affected environment.
- Reproduction steps.
- Expected behavior.
- Observed behavior.
- Root cause when verified.
- Temporary workaround.
- Proposed correction.
- Related tests.
- Resolution evidence.
- Next review point.

### 7.5 Initial verification register

Previously identified missing specifications remain explicitly tracked.

| ID | Unverified item | Resolution phase |
|---|---|---|
| VERIFY-001 | Independent complete Revision 3.0 document availability | 0A |
| VERIFY-002 | Actual ordinary GRID Open Access coverage | 1B |
| VERIFY-003 | Historical player-state completeness | 0C, 4F |
| VERIFY-004 | Ability supplement observation quality | 0C, 4C |
| VERIFY-005 | Historical patch-specific equipment prices | 1B, 5A |
| VERIFY-006 | Actual provider account quotas | 1B |
| VERIFY-007 | Supplementary provider interfaces | 1B |
| VERIFY-008 | Existing VOD timestamp availability | 3E |
| VERIFY-009 | Hosted replay performance | 0D, 8C |
| VERIFY-010 | Monthly Active CPU capacity | 0E, 8C |
| VERIFY-011 | Deployment package size | 0D, 8C |
| VERIFY-012 | Metric-specific minimum player samples | 5D, 7A |
| VERIFY-013 | Economic classification accuracy | 5B |
| VERIFY-014 | Available OpenAI models | 6A |
| VERIFY-015 | Owner-specified AI spending limits | 6B |
| VERIFY-016 | Selected-model input-token limits | 6B |
| VERIFY-017 | Predictive model accuracy and calibration | 7B–7E |
| VERIFY-018 | Confirmed production source-handling conditions | 8E |
| VERIFY-019 | Production project identifiers and URL | 9C |
| VERIFY-020 | Genuine JetBrains development evidence | 0A–9B |

Unverified conditions are tracked separately from confirmed defects.

Unavailable credentials do not remove an integration from the implementation roadmap.

### 7.6 Mandatory update after each sub-phase

Codex must:

- Record newly discovered defects.
- Update existing affected issues.
- Record resolved defects with verification evidence.
- Identify remaining blockers.
- Review outstanding external dependencies.
- Record the sub-phase review.

A resolved issue must retain its historical record.

When no issue changes, record **No new issues identified during this sub-phase**.

---

## 8. BENCHMARKS.md

### 8.1 Purpose

Maintain reproducible evidence of actual performance and resource consumption throughout development.

Benchmark history will establish whether improvements or regressions occur as additional functionality is introduced.

### 8.2 Benchmark categories

| Category | Measurements |
|---|---|
| Repository indexing | Duration, metadata size, API requests |
| Downloading | Bytes transferred, throughput, retries, cache hits |
| Decompression | CPU time, duration, memory and repeated passes |
| Event processing | Events processed, throughput and checkpoint cost |
| Database | Query latency, storage growth and egress |
| API | Median latency, p95 latency and response size |
| Dashboard | Load time and rendering performance |
| Replay | Window payload, retrieval latency and browser memory |
| Background jobs | Queue latency, step duration and recovery |
| Synchronization | Payload size, changed results and retries |
| AI | Input tokens, output tokens, latency and monetary cost |
| Deployment | Uncompressed bundle and dependency sizes |
| Monthly capacity | CPU, bandwidth, invocations and database projections |
| Statistical models | Accuracy, calibration and inference time |

### 8.3 Required benchmark record

Each benchmark receives a stable identifier such as `BM-0E-001`.

Required fields include:

- Benchmark identifier.
- Related sub-phase.
- Date.
- Application version or Git revision when available.
- Operating environment.
- Hardware or hosted runtime configuration.
- Source version.
- Workload definition.
- Team samples.
- Requested and actual match counts.
- Distinct match count.
- Enabled analytical modules.
- Cold or warm cache state.
- Repetition count.
- Wall-clock duration.
- Active CPU.
- Peak memory.
- Download bandwidth.
- Database growth.
- Database egress.
- Cache hit rate.
- Deployment package size where applicable.
- Median and p95 where statistically meaningful.
- Acceptance threshold.
- Result.
- Regression comparison.
- Related issues and decisions.

### 8.4 Measurement classifications

| Classification | Meaning |
|---|---|
| `MEASURED_LOCAL` | Observed through actual local execution |
| `MEASURED_PREVIEW` | Observed through actual hosted preview execution |
| `MEASURED_PRODUCTION` | Observed through authorized production execution |
| `ESTIMATED` | Derived from known file sizes or resource information |
| `PROJECTED` | Calculated monthly or scaling projection |
| `NOT_RUN` | Required measurement has not yet been executed |
| `NOT_APPLICABLE` | No relevant benchmark applies to this change |

A local simulation cannot be reported as an actual Vercel benchmark.

A file-size calculation cannot be reported as measured download performance.

### 8.5 Mandatory benchmark checkpoints

| Sub-phase | Required measurements |
|---|---|
| 0A | Startup, baseline memory and package inventory |
| 0B | Indexing, selective downloads and cache behavior |
| 0C | Streaming versus independent passes |
| 0D | Actual serverless runtime and package size |
| 0E | Full initial paired workload capacity |
| 1A | Incremental index refresh |
| 1D | Cache reuse and invalidation |
| 1E | Synchronization bandwidth |
| 1F | Bounded search cost |
| 2C | Job processing and recovery |
| 2D | Dispatch and Cron overhead |
| 2E | CPU reservation accuracy |
| 2F | Polling invocations and CPU |
| 3C | Dashboard latency |
| 3E | VOD search quota usage |
| 4B | Spatial aggregation and rendering |
| 4C | Utility extraction |
| 4D | Equipment history processing |
| 4E | Replay pagination and browser memory |
| 4F | Kill snapshot retrieval and interaction |
| 4G | Cross-match death aggregation |
| 5A–5G | Economy and player intelligence computation |
| 6A–6D | OpenAI latency, generation and spending |
| 7A–7E | Training, validation and inference |
| 7F | Realtime versus polling |
| 8C | Complete final workload and capacity |
| 8F | Deployment and recovery |
| 9E | Authorized judging-period resource observations |
| 9F | Migration and post-migration resource use |

### 8.6 Mandatory update after each sub-phase

Record:

- Applicable new measurements.
- Baseline changes.
- Performance regressions.
- Remaining unmeasured requirements.
- New optimization opportunities.
- Sub-phase review status.

When a sub-phase has no meaningful performance impact, record **No performance-sensitive implementation changes**.

Never generate fabricated benchmark results to satisfy the documentation requirement.

---

## 9. Mandatory Sub-Phase Completion Workflow

This workflow applies to every sub-phase from 0A through 9F.

```text
Read Current Project State
           |
Review Requirements and Dependencies
           |
Mark Sub-Phase IN_PROGRESS
           |
Implement Assigned Functionality
           |
Run Applicable Automated Tests
           |
Run Required Real-Data Verification
           |
Run Applicable Benchmarks
           |
Check Acceptance Criteria
           |
Update MASTER_PLAN.md
           |
Update AGENTS.md
           |
Update DECISIONS.md
           |
Update KNOWN_ISSUES.md
           |
Update BENCHMARKS.md
           |
Update PROGRESS.md
           |
Validate Six-File Consistency
           |
Mark Sub-Phase COMPLETED
           |
Record Next Development Action
```

### 9.1 Mandatory Definition of Done

A sub-phase may be marked `COMPLETED` only after the applicable conditions are satisfied.

### Implementation

- [ ] Assigned functionality implemented.
- [ ] Required interfaces available.
- [ ] Required database changes implemented.
- [ ] Required configuration documented.
- [ ] Existing functionality preserved.
- [ ] English-only requirements satisfied.
- [ ] Applicable display data or shared UI components delivered with the feature under §14.4.

### Verification

- [ ] Relevant unit tests pass.
- [ ] Relevant integration tests pass.
- [ ] Required end-to-end scenarios pass.
- [ ] Required real-data tests completed.
- [ ] Applicable security checks pass.
- [ ] Required benchmarks recorded.
- [ ] Sub-phase acceptance criteria satisfied.
- [ ] For new or changed views, verify both themes, keyboard access, contrast, responsive layouts and the applicable UI scenarios in §16.2. Record the results with the feature.

### Persistent project management

- [ ] `MASTER_PLAN.md` updated.
- [ ] `AGENTS.md` updated.
- [ ] `PROGRESS.md` updated.
- [ ] `DECISIONS.md` updated.
- [ ] `KNOWN_ISSUES.md` updated.
- [ ] `BENCHMARKS.md` updated.
- [ ] Requirement identifiers reconciled.
- [ ] Related decisions and issues linked.
- [ ] Next development action recorded.
- [ ] Cross-file consistency verified.

### Security

- [ ] No provider credentials exposed.
- [ ] No private environment values committed.
- [ ] No restricted datasets committed.
- [ ] No unauthorized infrastructure changes.
- [ ] No unauthorized production deployment.

A failed applicable acceptance test prevents the affected sub-phase from being represented as complete.

Independent work may continue while an unrelated issue remains unresolved.

---

## 10. Automatic Documentation Consistency Checks

### 10.1 Implementation responsibility

Phase 0A will establish a lightweight automated project-management validator.

The validator will operate locally and be reusable in automated repository checks.

It will verify:

- Existence of all six management files.
- Required document sections.
- Unique requirement identifiers.
- Unique decision, issue and benchmark identifiers.
- Valid phase and sub-phase identifiers.
- All 78 sub-phases represented.
- Correct completion totals.
- Valid status transitions.
- Valid cross-document references.
- Matching latest handoff identifiers.
- Required completion evidence.
- Required benchmark references.
- Missing or unresolved blockers.
- Accidental credential exposure.

### 10.2 Handoff identifiers

Each completed work package receives a shared handoff identifier.

Example identifiers:

```text
EXAMPLE-0A-001
EXAMPLE-0B-001
EXAMPLE-0C-001
EXAMPLE-4F-001
EXAMPLE-4F-002
```

A reopened sub-phase receives a subsequent handoff identifier when corrected and verified.

Every management file records the latest reviewed handoff.

Detailed evidence remains in its responsible document. The other files link to that evidence.

### 10.3 Failure recovery

If development is interrupted during documentation updates:

1. Preserve the last successfully implemented changes.
2. Identify inconsistent management records.
3. Verify the actual implementation state.
4. Complete outstanding tests or checks.
5. Reconcile all six files.
6. Restore the correct completion state.
7. Continue from the recorded next task.

The validator must never overwrite actual implementation or silently mark incomplete functionality as finished.

### 10.4 Requirement changes

When the owner introduces a new requirement:

1. Assign a stable requirement identifier.
2. Record the change in `MASTER_PLAN.md`.
3. Identify affected sub-phases.
4. Review applicable architectural decisions.
5. Update affected acceptance criteria.
6. Reopen previously completed work when the change invalidates its verification. Apply C03 to the frozen baseline.
7. Update the other management files.
8. Preserve previously completed unaffected work.

This workflow requires no additional approval process for ordinary implementation decisions.

---


<a id="r41-2879"></a>

### Quality and acceptance strategy · R41 / 2879–2946

## 22. Automated Testing Strategy

### 22.1 Test layers

| Layer | Coverage |
|---|---|
| Unit tests | Formulas, classifications, uncertainty and validation |
| Parser tests | Real structured source schemas and controlled malformed records |
| Contract tests | Third-party provider interfaces |
| Database tests | Migrations, transactions, RLS, constraints and concurrency |
| Integration tests | Acquisition, processing, caching and synchronization |
| API tests | Authentication, filtering, pagination and error isolation |
| Frontend tests | Components, navigation, tooltips and chart behavior |
| UI regression tests | Theme tokens, appearance persistence, keyboard access, contrast, responsive layouts and chart and map rendering |
| End-to-end tests | Complete browser workflows |
| Security tests | Credential isolation, session protection and authorization |
| Performance tests | CPU, memory, bandwidth, latency and package size |
| Recovery tests | Interrupted downloads, worker failure and lease expiry |
| Statistical tests | Reference calculations, cohort validity and model calibration |
| AI tests | Evidence validation, spending limits and unsupported claims |
| Deployment tests | Clean installation, preview execution and rollback |

Controlled synthetic fixtures may be used for automated edge-case tests. Production analytics and reported real-data benchmark results require genuine source evidence.

### 22.2 Mandatory end-to-end scenarios

Use Vitest to check exact token values, appearance resolution, storage failures and shared component states. Use Playwright for the browser scenarios below, including visual regression comparisons of the DOM, ECharts and Canvas. Check contrast and keyboard behavior on rendered views. Record the route, theme, viewport, expected result and observed outcome with sanitized evidence. Run applicable checks as features arrive and repeat the full set in 8A–8F. Use the shared scenario numbers across revisions. E2E-31 through E2E-35 cover development management in Revision 4.2.

| ID | Scenario | Expected outcome |
|---|---|---|
| E2E-01 | Judge enters valid access code | Complete application access without API configuration |
| E2E-02 | Select Cloud9 and Sentinels | Independent dual-team samples |
| E2E-03 | Select Cloud9 GC ten-match history | Honest partial historical coverage where applicable |
| E2E-04 | Latest Actual versus Latest Complete | Visible match and date differences |
| E2E-05 | Expand three matches to five | Only missing dependencies processed |
| E2E-06 | Select a utility event | Supporting map and event evidence |
| E2E-07 | Inspect Operator history | Verified possession and carrier history |
| E2E-08 | Select a kill | Correct match, map, round and timestamp |
| E2E-09 | Inspect ten participants | Available states and explicit missing observations |
| E2E-10 | Seek before and after an event | Synchronized bounded replay |
| E2E-11 | Hover or click a player | Zero paid AI requests |
| E2E-12 | Inspect a death | Verified facts and qualified factors |
| E2E-13 | Analyze repeated deaths | Cross-match evidence and sample size |
| E2E-14 | Compare economy strategies | Correct weighted results |
| E2E-15 | Request equipment alternatives | Every alternative respects its budget |
| E2E-16 | Start advanced analysis and close browser | Processing continues |
| E2E-17 | Terminate a processing step | Automatic recovery |
| E2E-18 | Submit identical analysis from two codes | Eligible analytical result reuse |
| E2E-19 | Change filters during an active job | Original job scope remains unchanged |
| E2E-20 | Generate AI report twice | Cached result reused |
| E2E-21 | Exhaust AI budget | Further paid requests prevented |
| E2E-22 | Remove one provider key | Only affected integration becomes unavailable |
| E2E-23 | Revoke access code | Active authorization immediately invalidated |
| E2E-24 | Inspect frontend, database and logs | No third-party credentials exposed |
| E2E-25 | Interrupt synchronization | Automatic incremental recovery |
| E2E-26 | Play a match without detailed telemetry | Independent VOD playback remains available |
| E2E-27 | Open analytics without a VOD | Structured analysis remains available |
| E2E-28 | Expire restricted source records | Dependent restricted results become unavailable |
| E2E-29 | Execute all four workload sizes | Separate monthly capacity results |
| E2E-30 | Compare hosted and local application | Equivalent implemented analytical features |
| E2E-36 | Open login on a clean browser with a light operating system, then choose each appearance and reload. | Dark appears first by default. Each saved choice is restored before paint. Invalid or blocked storage falls back to Dark with usable in-memory controls. |
| E2E-37 | Change the system scheme while inspecting a chart, map or replay. Repeat under explicit Light and Dark. | Only System tracks the change. Every visible layer updates together. Focus, filters, job scope and playback survive without extra polling, processing or paid calls. |
| E2E-38 | Use only the keyboard from login through team comparison, job progress, notifications, replay inspection, reports and permitted settings. | Every action is reachable. Focus stays visible and returns after dismissal. Status updates do not steal focus and hover evidence has a keyboard equivalent. |
| E2E-39 | Review desktop and narrow layouts in both themes, including empty, loading, partial, error and completed states. | Text, focus and meaningful graphics meet the contrast targets. Labels and non-color cues remain clear. No controls overlap or disappear and wide tables scroll locally. |
| E2E-40 | Compare the same permitted sample across local and hosted charts, tables, heatmaps, timelines and evidence panels in both themes. | Values, dates, team identities, legends, uncertainty, gaps and links agree. The same controls are available within each role and existing performance limits hold. |

---


<a id="r42-1852"></a>

### Regression, session reporting and owner actions · R42 / 1852–1994

## 16. Continuous Verification and Regression Management

### 16.1 Automated test layers

Preserve:

- Unit tests.
- Parser tests.
- Provider contract tests.
- PostgreSQL migration and transaction tests.
- Row Level Security tests.
- Integration tests.
- API tests.
- Frontend component tests.
- End-to-end browser tests.
- Security tests.
- Performance tests.
- Recovery tests.
- Statistical validation tests.
- AI evidence and spending tests.
- Deployment tests.

Revision 4.2 adds:

- Management-document structure tests.
- Requirement traceability tests.
- Progress calculation tests.
- Cross-document reference tests.
- Completion evidence tests.
- Interrupted handoff recovery tests.
- Documentation credential-exposure tests.

### 16.2 Mandatory end-to-end scenarios

Use Vitest to check exact token values, appearance resolution, storage failures and shared component states. Use Playwright for the browser scenarios below, including visual regression comparisons of the DOM, ECharts and Canvas. Check contrast and keyboard behavior on rendered views. Record the route, theme, viewport, expected result and observed outcome with sanitized evidence. Run applicable checks as features arrive and repeat the full set in 8A–8F.

| ID | Scenario |
|---|---|
| E2E-01 | Judge access through access code only |
| E2E-02 | Independent Cloud9 and Sentinels samples |
| E2E-03 | Honest Cloud9 GC nine-of-ten coverage |
| E2E-04 | Latest Actual and Latest Complete differences |
| E2E-05 | Incremental three-to-five expansion |
| E2E-06 | Utility evidence navigation |
| E2E-07 | Operator history inspection |
| E2E-08 | Kill navigation to match, map, round and timestamp |
| E2E-09 | Ten-player inspection |
| E2E-10 | Synchronized before-and-after replay |
| E2E-11 | Zero paid hover and click requests |
| E2E-12 | Individual death analysis |
| E2E-13 | Recurring death patterns |
| E2E-14 | Weighted economy statistics |
| E2E-15 | Budget-constrained equipment alternatives |
| E2E-16 | Browser-independent advanced processing |
| E2E-17 | Worker interruption recovery |
| E2E-18 | Shared eligible cache across codes |
| E2E-19 | Immutable active-job selection |
| E2E-20 | Cached AI report reuse |
| E2E-21 | AI budget exhaustion |
| E2E-22 | Missing individual provider key |
| E2E-23 | Immediate access-code revocation |
| E2E-24 | Provider credential isolation |
| E2E-25 | Interrupted synchronization recovery |
| E2E-26 | VOD playback without telemetry |
| E2E-27 | Structured analytics without a VOD |
| E2E-28 | Expired source invalidation |
| E2E-29 | Independent four-size capacity validation |
| E2E-30 | Hosted and local feature parity |
| E2E-31 | New Codex session resumes from documented progress |
| E2E-32 | Interrupted six-file handoff is detected |
| E2E-33 | Incorrect completion totals are rejected |
| E2E-34 | Missing requirement references are identified |
| E2E-35 | Previously completed functionality is correctly reopened after regression |
| E2E-36 | Open login on a clean browser with a light operating system, then choose each appearance and reload. Dark appears first by default. Each saved choice is restored before paint. Invalid or blocked storage falls back to Dark with usable in-memory controls. |
| E2E-37 | Change the system scheme while inspecting a chart, map or replay. Repeat under explicit Light and Dark. Only System tracks the change. Every visible layer updates together. Focus, filters, job scope and playback survive without extra polling, processing or paid calls. |
| E2E-38 | Use only the keyboard from login through team comparison, job progress, notifications, replay inspection, reports and permitted settings. Every action is reachable. Focus stays visible and returns after dismissal. Status updates do not steal focus and hover evidence has a keyboard equivalent. |
| E2E-39 | Review desktop and narrow layouts in both themes, including empty, loading, partial, error and completed states. Text, focus and meaningful graphics meet the contrast targets. Labels and non-color cues remain clear. No controls overlap or disappear and wide tables scroll locally. |
| E2E-40 | Compare the same permitted sample across local and hosted charts, tables, heatmaps, timelines and evidence panels in both themes. Values, dates, team identities, legends, uncertainty, gaps and links agree. The same controls are available within each role and existing performance limits hold. |

### 16.3 Regression handling

When a previously completed feature fails:

1. Create a corresponding issue record.
2. Identify affected requirements and sub-phases.
3. Mark affected completed work `REOPENED` when its acceptance criteria are invalidated. Apply C03 to the frozen baseline.
4. Preserve original verification history.
5. Implement the correction.
6. Add a regression test.
7. Repeat applicable benchmarks.
8. Reconcile all six files.
9. Restore completion status after verification.

Historical test results remain preserved alongside corrected results.

---

## 17. Mandatory Development Session Summary

After every implementation session, Codex will provide an English summary containing:

- Current phase and sub-phase.
- Completed work.
- Updated progress totals.
- Modified application components.
- Tests executed and their results.
- Actual measurements collected.
- New architectural decisions.
- Newly discovered issues.
- Remaining blockers.
- Required owner actions.
- Six-file management update status.
- Next implementation task.

The summary must distinguish verified completion, partial implementation and work awaiting external configuration.

A session summary must never claim that a benchmark, deployment, API integration or test succeeded without actual evidence.

---

## 18. Required Owner Actions

| Action | Phase |
|---|---|
| Provide private local configuration | 0A |
| Make Vercel Hobby development resources available | 0D |
| Make Supabase Free development resources available | 0D |
| Configure internal dispatch signing material | 0D |
| Supply ordinary GRID Open Access key | 1B |
| Supply ordinary supplementary provider keys | 1B |
| Supply YouTube Data API key | 3E |
| Supply OpenAI API key through server environment | 6A |
| Configure AI spending limits | 6B |
| Preserve genuine JetBrains evidence | 0A–9B |
| Authorize production deployment | 9C |
| Authorize external publication and submission | 9C–9D |

All routine project-management updates are Codex responsibilities.

The owner will never be required to manually maintain the six development management files, calculate completion percentages or reconstruct previous development history.

---


<a id="r41-2947"></a>

### Verification register and owner obligations · R41 / 2947–3016

## 23. Missing Specifications and Verification Register

The following items require evidence or owner-provided configuration during implementation.

Their corresponding implementation work remains assigned.

| ID | Missing or unverified specification | Resolution phase | Required resolution |
|---|---|---|---|
| M01 | Complete independent Revision 3.0 document is absent from the inspected workspace | 0A | Maintain traceability against retained requirements and available historical instructions. Flag any additional subsequently supplied legacy requirements |
| M02 | Actual GRID Open Access account coverage | 1B | Test ordinary authenticated endpoints and record available fields |
| M03 | Complete GRID historical player-state coverage | 0C, 4F | Process representative real matches and measure state availability |
| M04 | Complete historical ability observation quality | 0C, 4C | Verify supplement semantics and coordinate provenance |
| M05 | Exact historical equipment catalogs by patch | 1B, 5A | Validate available version-matched prices and record gaps |
| M06 | Exact provider quotas for the owner's accounts | 1B | Read current provider limits and enforce applicable configuration |
| M07 | Supplementary provider machine-readable interfaces | 1B | Verify documented ordinary interfaces and supported formats |
| M08 | Available historical VOD timestamp coverage | 3E | Validate existing published match and event indexes |
| M09 | Actual hosted replay performance | 0D, 8C | Measure real preview execution |
| M10 | Actual monthly CPU capacity | 0E, 8C | Benchmark each workload independently |
| M11 | Complete production bundle size | 0D, 8C | Measure deployed Python package |
| M12 | Minimum eligible individual rounds for each professional metric | 5D, 7A | Establish and version metric-specific minimums from cohort stability analysis |
| M13 | Historical classification accuracy across patches | 5B | Validate economic classifications against real observed rounds |
| M14 | Available OpenAI model | 6A | Discover supported models from the owner's project |
| M15 | Global and per-code monetary AI spending limits | 6B | Owner supplies desired budgets |
| M16 | Selected-model input-token ceiling | 6B | Derive from supported context and authorized maximum cost |
| M17 | Trained model accuracy and calibration | 7B–7E | Evaluate on independent chronological holdouts |
| M18 | Final suitable hosted processing route for each source category | 0D, 8E | Verify actual provider terms and technical operation |
| M19 | Final production project identifiers and URL | 9C | Configure approved deployment targets |
| M20 | Actual JetBrains development evidence | 0A–9B | Collect genuine development records throughout implementation |

The roadmap does not claim that unavailable credentials, unmeasured performance or unverified historical fields have already been resolved.

No unresolved item is fulfilled through fabricated data or assumed benchmark success.

---

## 24. Manual Actions Required from the Owner

The project minimizes owner intervention.

| Action | Earliest phase | Frequency |
|---|---|---|
| Provide private local configuration | 0A | Initial setup |
| Make Vercel Hobby development project available | 0D | Initial setup |
| Make Supabase Free development project available | 0D | Initial setup |
| Configure Vercel server environment variables | 0D | Initial setup and rotation |
| Configure internal dispatch signing material in Vault | 0D | Initial setup and rotation |
| Obtain ordinary GRID Open Access key | 1B | Once |
| Configure ordinary supplementary provider keys | 1B | As required |
| Configure YouTube Data API key | 3E | Once |
| Configure OpenAI project key | 6A | Once |
| Set AI spending limits | 6B | Initial configuration |
| Preserve genuine JetBrains development evidence | 0A–9B | During development |
| Authorize production deployment | 9C | Before production release |
| Authorize external publication and submission | 9C–9D | Before publication |

The owner will never be required to:

- Download the complete Starter Dataset.
- Find historical matches manually.
- Organize historical event files.
- Manually match ability supplement files.
- Upload individual analysis results.
- Confirm each synchronization operation.
- Apply for special GRID access.
- Provide an API credential through the application.
- Ask judges to configure API credentials.
- Purchase additional hosting as part of the existing plan.

---


<a id="r40-962"></a>

### English delivery and verification evidence · R40 / 962–993

## 16. Required Deliverables

Provide the complete English implementation, including:

- Frontend and backend source code.
- Shared design tokens, both complete themes, the Appearance control and reusable UI components.
- English instructions for appearance, keyboard navigation and reading visual evidence.
- Shared Python analytical processing engine.
- Automatic metadata and download manager.
- Local cache manager.
- Automatic authorized synchronization.
- PostgreSQL migrations.
- Supabase Cron and `pg_net` configuration.
- Supabase Vault setup instructions.
- Vercel configuration.
- Environment variable templates.
- Authentication and administrative controls.
- Automated unit, integration and end-to-end tests.
- Real-data benchmark suite and performance reports.
- Statistical methodology.
- API documentation.
- Windows local setup instructions.
- Cloud deployment and rollback instructions.
- Judge testing instructions.
- JetBrains development records.
- Data licensing and post-hackathon migration documentation.

Retain the official submission requirements, including the public source repository, English methodology, demonstration video under three minutes and working judge-accessible application.

No additional hosting provider, special GRID application, service purchase or production deployment will occur without the required authorization.

### 16.1 UI verification evidence

Apply the common verification procedure and E2E-36 through E2E-40 under [R41 §22.2](#r41-2879) in full to this section.

<a id="r41-3017"></a>

### Required application, verification and submission outputs · R41 / 3017–3099

## 25. Required Final Deliverables

### 25.1 Application

- Complete English React frontend.
- Shared semantic tokens, CSS variables, both complete themes, Appearance control and reusable component library.
- Complete FastAPI backend.
- Shared Python analytics engine.
- Automatic historical indexer.
- Current match discovery.
- Selective download manager.
- Local cache manager.
- Cloud analytical-result cache.
- Automatic synchronization.
- Complete analytical modules.
- Interactive 2D replay.
- Independent VOD playback.
- AI reports and counter-strategies.
- Administrator controls.
- Access-code authentication.

### 25.2 Infrastructure

- PostgreSQL migrations.
- Private schemas and RLS configuration.
- Vercel application configuration.
- Supabase Cron configuration.
- `pg_net` dispatch configuration.
- Vault setup instructions for internal signing.
- Environment variable template.
- Local scheduler.
- Resource Budget Manager.
- Deployment and rollback procedures.

### 25.3 Verification

- Unit tests.
- Integration tests.
- Frontend tests.
- End-to-end tests.
- UI regression results for E2E-36 through E2E-40, including visual and accessibility checks in both themes.
- Real-data benchmark suite.
- Security audit.
- Credential exposure audit.
- Analytics correctness report.
- Model validation reports.
- Monthly capacity projections.
- Deployment package measurements.

### 25.4 Documentation

- README.
- Windows setup guide.
- Local environment guide.
- Owner-managed API configuration guide.
- Database setup guide.
- Vercel deployment guide.
- Supabase configuration guide.
- API documentation.
- Statistical methodology.
- Evidence and uncertainty methodology.
- Data-source matrix.
- Cache and retention documentation.
- Troubleshooting guide.
- Judge testing guide.
- English design system reference and appearance, keyboard and visualization guidance.
- JetBrains development record.
- Post-hackathon migration guide.

### 25.5 Hackathon submission

- Approved public repository.
- Open-source license for original code.
- Working judge-accessible application.
- Judge access instructions.
- English submission description.
- English methodology.
- JetBrains tooling explanation.
- Public YouTube demonstration under three minutes.
- Optional JetBrains AI workflow showcase.

---


<a id="r41-3100"></a>

### Feature assignment checklist · R41 / 3100–3321

## 26. Final Requirements Coverage Checklist

The checked items below indicate **roadmap coverage**. Implementation and acceptance remain pending. This is the original checklist. Use the current register and work package status for implementation and verification.

### 26.1 Data infrastructure

| Assigned | Requirement | Sub-phases |
|---|---|---|
| ✅ | Automatic official repository discovery | 0B, 1A |
| ✅ | All available historical match and supplement indexing | 0B, 1A |
| ✅ | No full dataset acquisition | 0B, 1A |
| ✅ | Automatic selected-file downloads | 0B |
| ✅ | Cache lookup before download | 0B, 1D |
| ✅ | Streaming decompression | 0C |
| ✅ | Shared analytical extraction pass | 0C, 1D |
| ✅ | Incremental download and processing | 0B, 1D |
| ✅ | Resumable downloads | 0B |
| ✅ | Integrity verification | 0B |
| ✅ | Configurable storage and automatic eviction | 0B, 1D |
| ✅ | Local and cloud cache separation | 1D |
| ✅ | Automatic eligible synchronization | 1E |
| ✅ | Current GRID Open Access integration | 1B |
| ✅ | Valorant-API integration | 1B |
| ✅ | Chiro and VCT Reference integration | 1B, 7A |
| ✅ | Cito and supplementary provider integrations | 1B, 7A |
| ✅ | Identity resolution and source conflicts | 1C |
| ✅ | API timeouts, retries, quotas and refresh | 1B |
| ✅ | Source provenance and retention | 1C, 1E, 8E |

### 26.2 Selection and application experience

| Assigned | Requirement | Sub-phases |
|---|---|---|
| ✅ | Team Explorer and historical rosters | 3B |
| ✅ | Independent own-team and opponent samples | 1F, 3B |
| ✅ | Single-match and multi-match analysis | 1F, 3B |
| ✅ | Latest 1, 3, 5, 10 and custom N | 1F, 3B |
| ✅ | Latest Actual | 1F |
| ✅ | Latest Complete | 1F |
| ✅ | Module-specific automatic eligibility | 1F |
| ✅ | Shared Feature Presets | 1F |
| ✅ | All applicable global filters | 3B |
| ✅ | Bounded discovery and Expand Search | 0B, 1F |
| ✅ | Basic-first dashboard | 3C |
| ✅ | Explicit advanced analysis | 3D |
| ✅ | Independent availability and processing statuses | 1F, 3D |
| ✅ | Data Center | 3D |
| ✅ | Analysis Manager | 3D |
| ✅ | English-only application | 0A–9D |
| ✅ | Shared design system, exact palettes and appearance persistence | 2A–2B, 3A, 8A–8B |
| ✅ | Display data, responsive controls and accessible feature views | 1A–1F, 2A–2C, 2E–2F, 3A–7E, optional 7F |
| ✅ | Dual-theme regression evidence, documentation and continuity | 8A–8F, 9A–9F |

### 26.3 Tactical and replay features

| Assigned | Requirement | Sub-phases |
|---|---|---|
| ✅ | Patch-specific tactical maps | 4A |
| ✅ | Team and player heatmaps | 4B |
| ✅ | Time-normalized spatial analysis | 4B |
| ✅ | Verified position samples | 4B |
| ✅ | Dashed movement trajectories | 4B |
| ✅ | Utility analysis and dedicated algorithms | 4C |
| ✅ | Ability supplement matching | 4C |
| ✅ | Utility timing and recurrence | 4C |
| ✅ | Operator Profiler | 4D |
| ✅ | Equipment possession and transfer history | 4D |
| ✅ | Major event timeline | 4E |
| ✅ | Complete interactive 2D replay | 4E |
| ✅ | Cursor pagination | 4E |
| ✅ | Time-window loading | 4E |
| ✅ | Adjustable before-and-after replay | 4F |
| ✅ | Every available kill and death event | 4F |
| ✅ | Ten-player participant representation | 4F |
| ✅ | Killer, victim and survivor distinctions | 4F |
| ✅ | Detailed player-state inspection | 4F |
| ✅ | Hover tooltip and click panel | 4F |
| ✅ | Signed sampling difference and uncertainty | 4F |
| ✅ | Individual Death Analysis | 4G |
| ✅ | Actual and potential trade analysis | 4G |
| ✅ | Recurring death patterns | 4G |
| ✅ | No fabricated positions or movement | 4A–4G |
| ✅ | Hosted and local replay feature parity | 0D, 4E–4G, 8A |

### 26.4 Economy and performance

| Assigned | Requirement | Sub-phases |
|---|---|---|
| ✅ | Team and individual economy timelines | 5A |
| ✅ | Credits and spending history | 5A |
| ✅ | Equipment, armor and ability purchases | 5A |
| ✅ | Full Buy, Force Buy, Half Buy and Eco | 5B |
| ✅ | Strategy-specific round win rates | 5B |
| ✅ | Economic efficiency | 5B |
| ✅ | Recovery after consecutive losses | 5B |
| ✅ | Team purchasing coordination | 5B |
| ✅ | Individual equipment performance | 5D |
| ✅ | Opponent purchasing tendencies | 5B |
| ✅ | Evidence-based purchase predictions | 7C |
| ✅ | Budget-constrained individual recommendations | 5C |
| ✅ | Team-wide equipment optimization | 5C |
| ✅ | Player profiles and comparison | 5D |
| ✅ | Radar charts and professional benchmarks | 5D, 7A |
| ✅ | Attack and defense performance | 5E |
| ✅ | Clutch, teamwork, consistency and survival | 5D–5E |
| ✅ | Independent team strengths and weaknesses | 5E |
| ✅ | Independent individual player findings | 5E |
| ✅ | Tactical diversity and predictability | 5E–5F |
| ✅ | Opponent scouting and self-scouting | 5F |
| ✅ | Head-to-head comparison | 5F |
| ✅ | Agent composition analysis | 5G |
| ✅ | Composition recommendations | 5G, 7D |

### 26.5 AI and advanced analytics

| Assigned | Requirement | Sub-phases |
|---|---|---|
| ✅ | Owner-managed OpenAI integration | 6A |
| ✅ | Dynamic model discovery | 6A |
| ✅ | Manual Model ID | 6A |
| ✅ | Backend connection testing | 6A |
| ✅ | Usage and spending controls | 6B |
| ✅ | Global and per-code budgets | 6B |
| ✅ | Atomic AI reservations | 6B |
| ✅ | Explicit AI generation | 6C–6D |
| ✅ | Optional administrator-authorized automation | 6B |
| ✅ | Cached reports and explanations | 6C |
| ✅ | Team and player style summaries | 6C |
| ✅ | Evidence-based mistake explanations | 6C–6D |
| ✅ | Opponent strengths and weaknesses | 6D |
| ✅ | Individual opponent vulnerabilities | 6D |
| ✅ | Own-team countering advantages | 6D |
| ✅ | Map-specific attack and defense strategies | 6D |
| ✅ | Economic recommendations | 6D |
| ✅ | Recommendation risks and limitations | 6D |
| ✅ | AI-to-evidence navigation | 6C–6D |
| ✅ | No paid hover, click or replay requests | 4F, 6D, 8B |
| ✅ | Backend-controlled numerical calculation | 5A–7E |
| ✅ | Round Win Probability | 7B |
| ✅ | Round Swing | 7B |
| ✅ | Economy forecasting | 7C |
| ✅ | Match and map forecasting | 7D |
| ✅ | Tactical style clustering and evolution | 7D |
| ✅ | Advanced pattern detection | 7E |
| ✅ | Statistical training and validation | 7A–7E |
| ✅ | No fabricated ratings or probabilities | 5D, 7A–7E, 8D |

### 26.6 VOD

| Assigned | Requirement | Sub-phases |
|---|---|---|
| ✅ | Independent automatic VOD discovery | 3E |
| ✅ | Official YouTube integration | 3E |
| ✅ | Embedded playback | 3E |
| ✅ | Verified match association | 3E |
| ✅ | Existing round and kill timestamps | 3E |
| ✅ | Highlight collections | 3E, 7E |
| ✅ | Optional corrective video link | 3E |
| ✅ | Missing video does not block structured analysis | 3E |
| ✅ | No video recognition or fabricated synchronization | 3E, 8D |

### 26.7 Background processing and resource management

| Assigned | Requirement | Sub-phases |
|---|---|---|
| ✅ | Shared local and serverless engine | 0C, 2C |
| ✅ | PostgreSQL job queue | 0D, 2C |
| ✅ | Independent resumable processing steps | 2C |
| ✅ | Transactional claiming | 2C |
| ✅ | Checkpoints and expiring leases | 2C |
| ✅ | Idempotent writes | 2C |
| ✅ | Cancellation and automatic recovery | 2C–2D |
| ✅ | Per-code and global concurrency | 2C |
| ✅ | Immediate dispatch | 0D, 2D |
| ✅ | Supabase Cron every minute | 2D |
| ✅ | `pg_net` authenticated dispatch | 2D |
| ✅ | No unnecessary idle Vercel invocation | 2D |
| ✅ | Browser-independent completion | 2C–2F |
| ✅ | Partial completion | 2C |
| ✅ | Locked analysis scope | 1F, 2C |
| ✅ | Authenticated polling | 2F |
| ✅ | Completion popup and persistent history | 2F |
| ✅ | Optional secure Realtime | 7F |
| ✅ | Monthly Active CPU accounting | 0E, 2E |
| ✅ | Resource reservation and reconciliation | 2E |
| ✅ | Early hosted benchmark | 0D–0E |
| ✅ | Final full application benchmark | 8C |
| ✅ | Independent 1/3/5/10 workload acceptance | 0E, 8C |
| ✅ | 100 mandatory, 500 optimization and 1,000 stretch | 0E, 8C |

### 26.8 Credentials, deployment and submission

| Assigned | Requirement | Sub-phases |
|---|---|---|
| ✅ | Owner-managed Vercel third-party credentials | 0A, 2B |
| ✅ | Private local environment support | 0A |
| ✅ | `.env.example` | 0A, 9A |
| ✅ | No API key input fields | 2B, 6A |
| ✅ | No credential-management page | 2B, 6A |
| ✅ | No BYOK | 2B, 6A |
| ✅ | Backend-only authenticated provider requests | 1B, 2B |
| ✅ | No credentials exposed through browser, database or logs | 2B, 8B |
| ✅ | Graceful missing-key behavior | 1B, 2B, 8B |
| ✅ | Access-code-only judge experience | 2A, 9C |
| ✅ | Separate administrator authentication | 2A |
| ✅ | PostgreSQL RLS | 2B |
| ✅ | Internal dispatch protection | 2D |
| ✅ | English installation and deployment documentation | 9A |
| ✅ | Database migrations and Cron setup | 0D, 2D, 9A |
| ✅ | JetBrains development records | 0A, 9B |
| ✅ | Hackathon methodology | 9B |
| ✅ | Approved production deployment | 9C |
| ✅ | Public source repository | 9C |
| ✅ | Demonstration video under three minutes | 9D |
| ✅ | Judge-accessible application | 9C–9E |
| ✅ | Post-hackathon migration | 9F |
| ✅ | No additional hosting or purchases | All phases |
| ✅ | No special GRID permission requests | All phases |
| ✅ | No manual historical data acquisition | All phases |

---


<a id="r42-1995"></a>

### Cross-cutting assignment checklist · R42 / 1995–2074

## 19. Final Requirements Coverage Checklist

The following checklist represents assigned roadmap coverage. Implementation verification remains pending. This is the original checklist. Use the current register and work package status for implementation and verification.

| Requirement group | Assigned sub-phases | Coverage |
|---|---|---|
| Automatic GRID indexing and discovery | 0B, 1A | ✅ |
| Selective and resumable downloading | 0B | ✅ |
| Integrity verification and cache eviction | 0B, 1D | ✅ |
| Shared streaming processing | 0C, 1D | ✅ |
| Incremental caching and synchronization | 1D–1E | ✅ |
| All retained ordinary provider integrations | 1B, 3E, 6A, 7A | ✅ |
| Current versus historical match distinction | 1B, 1F | ✅ |
| Multi-source identity and conflict handling | 1C | ✅ |
| Latest Actual and Latest Complete | 1F, 3B | ✅ |
| Independent historical samples | 1F, 3B | ✅ |
| All global filters | 3B | ✅ |
| Basic-first and advanced-on-demand processing | 3C–3D | ✅ |
| Durable PostgreSQL jobs | 0D, 2C | ✅ |
| Cron, `pg_net` and automatic recovery | 2D | ✅ |
| Monthly Active CPU management | 0E, 2E, 8C | ✅ |
| Authenticated polling and history | 2F | ✅ |
| Optional secure Realtime | 7F | ✅ |
| Access codes and independent administration | 2A | ✅ |
| Exclusively owner-managed API credentials | 0A, 2B, 6A, 8B | ✅ |
| No API key fields or BYOK | 2B, 6A, 8B | ✅ |
| Missing-key graceful degradation | 1B, 2B, 8B | ✅ |
| Complete dashboard and navigation | 3A–3D | ✅ |
| Shared design system, exact palettes and appearance persistence | 2A–2B, 3A, 8A–8B | ✅ |
| Display data, responsive controls and accessible feature views | 1A–1F, 2A–2C, 2E–2F, 3A–7E, optional 7F | ✅ |
| Dual-theme regression evidence, documentation and continuity | 8A–8F, 9A–9F | ✅ |
| Independent VOD retrieval and playback | 3E | ✅ |
| Tactical maps and calibrated coordinates | 4A | ✅ |
| Heatmaps and dashed trajectories | 4B | ✅ |
| Utility-specific algorithms | 4C | ✅ |
| Operator Profiler | 4D | ✅ |
| Complete interactive 2D replay | 4E | ✅ |
| Paginated and time-window loading | 4E | ✅ |
| Ten-player Kill Moment Analysis | 4F | ✅ |
| Hover and detailed player inspection | 4F | ✅ |
| Before-and-after replay | 4F | ✅ |
| Death contributing factors and trade outcomes | 4G | ✅ |
| Recurring death patterns | 4G | ✅ |
| Team and individual economy | 5A | ✅ |
| Purchase strategies and recovery | 5B | ✅ |
| Budget-constrained recommendations | 5C | ✅ |
| Player radar, benchmarks and trends | 5D, 7A | ✅ |
| Independent strengths and weaknesses | 5E | ✅ |
| Opponent analysis and self-scouting | 5F | ✅ |
| Agent compositions | 5G, 7D | ✅ |
| OpenAI model controls and connection testing | 6A | ✅ |
| AI cost controls and report caching | 6B–6C | ✅ |
| Evidence-based AI interpretations | 6C | ✅ |
| AI counter-strategy and death explanations | 6D | ✅ |
| Statistical modeling and professional cohorts | 7A–7D | ✅ |
| Round Swing and purchase predictions | 7B–7C | ✅ |
| Advanced highlights and behavioral patterns | 7E | ✅ |
| Real-data and serverless testing | 0C–0E, 8C | ✅ |
| Independent workload capacity requirements | 0E, 8C | ✅ |
| Analytical integrity and uncertainty | 4A–8D | ✅ |
| Source restrictions and retention | 1E, 8E, 9F | ✅ |
| Deployment and rollback | 8F, 9C | ✅ |
| English documentation | 0A–9F | ✅ |
| JetBrains development evidence | 0A–9B | ✅ |
| Hackathon submission | 9B–9D | ✅ |
| Judging-period operation | 9E | ✅ |
| Post-hackathon migration | 9F | ✅ |
| **Persistent MASTER_PLAN.md** | **0A–9F** | ✅ |
| **Persistent AGENTS.md** | **0A–9F** | ✅ |
| **Persistent PROGRESS.md** | **0A–9F** | ✅ |
| **Persistent DECISIONS.md** | **0A–9F** | ✅ |
| **Persistent KNOWN_ISSUES.md** | **0A–9F** | ✅ |
| **Persistent BENCHMARKS.md** | **0A–9F** | ✅ |
| **Mandatory six-file completion workflow** | **All 78 sub-phases** | ✅ |
| **Automated documentation consistency validation** | **0A, 8F** | ✅ |
| **Cross-session development recovery** | **0A–9F** | ✅ |
| **Requirement traceability and regression reopening** | **0A–9F** | ✅ |

---


<a id="r41-3322"></a>

### Phase dependencies and order · R41 / 3322–3357

## 27. Final Implementation Order

The implementation sequence is:

```text
0A → Local foundation
 ↓
0B → Automatic historical acquisition
 ↓
0C → Real-data shared analytical processing
 ↓
0D → Actual serverless vertical slice
 ↓
0E → Initial capacity validation
 ↓
Phase 1 → Complete data infrastructure
 ↓
Phase 2 → Security and durable processing
 ↓
Phase 3 → Functional coaching dashboard
 ↓
Phase 4 → Tactical maps, replay and death intelligence
 ↓
Phase 5 → Economy and performance intelligence
 ↓
Phase 6 → Owner-managed OpenAI integration
 ↓
Phase 7 → Advanced statistical analytics
 ↓
Phase 8 → Full verification and optimization
 ↓
Phase 9 → Approved release, submission and migration
```

Independent frontend components, source adapters, test infrastructure and documentation may proceed concurrently once their dependencies are satisfied.


<a id="history"></a>

## Historical scope, preliminary observations and original schedules

The material below preserves comparison inputs, evidence and earlier planning dates. Original phase budgets, test conditions and gates remain binding as specified above. Historical availability, status, authorizations and forecasts here cannot override A or B. The archived implementation register and review log preserve the previous control instructions unchanged.

<a id="r40-1"></a>

### Original identification and scope · R40 / 1–17

## Multi-Source AI Esports Intelligence Platform
### Revision 4.0 — Resource-Aware Serverless Architecture and Phase 0 Execution Plan

> **Planning scope at HANDOFF-0E-003**
> Phase 0 (0A–0E) remains complete, with 5 of 58 sub-phases verified. The original status statements and next steps in this revision describe its planning baseline. [PROGRESS.md](PROGRESS.md) records the verified checkpoint. The UI requirements below apply to future work only. They preserve the Phase 0 acceptance results and do not authorize Phase 1, implementation or deployment.

**Target:** Cloud9 × JetBrains Sky's The Limit Hackathon 2026<br>
**Deadline:** January 12, 2027, at 11 AM Pacific Time<br>
**Infrastructure:** Vercel Hobby and Supabase Free<br>
**Language:** English exclusively

This revision retains the complete analytical functionality, security requirements, authorized integrations and delivery requirements established in Revision 3.0.

The principal changes are monthly CPU budgeting, shared streaming analysis, automatic permitted-result synchronization, incremental replay loading and early serverless benchmarking.

---


<a id="r41-1"></a>

### Original identification and scope · R41 / 1–18


## Multi-Source AI Esports Intelligence Platform
### Unified Master Implementation Roadmap — Revision 4.1

> **Planning scope at HANDOFF-0E-003**
> Phase 0 (0A–0E) remains complete, with 5 of 58 sub-phases verified. The original status statements and next steps in this revision describe its planning baseline. [PROGRESS.md](PROGRESS.md) records the verified checkpoint. The UI requirements below apply to future work only. They preserve the Phase 0 acceptance results and do not authorize Phase 1, implementation or deployment.

**Original planning baseline**

**Project:** Cloud9 × JetBrains Sky's The Limit Hackathon 2026<br>
**Category:** VALORANT Tactical Scouting, Utility Placement & Operator Profiler<br>
**Target infrastructure:** Vercel Hobby + Supabase Free<br>
**Development language:** English exclusively<br>
**Submission deadline:** January 12, 2027, 11 AM Pacific Time<br>
**Current status:** Planning only — implementation has not started

---


<a id="r42-1"></a>

### Original identification and scope · R42 / 1–20


## Multi-Source AI Esports Intelligence Platform
### Unified Master Implementation Roadmap — Revision 4.2

> **Planning scope at HANDOFF-0E-003**
> Phase 0 (0A–0E) remains complete, with 5 of 58 sub-phases verified. The original status statements and next steps in this revision describe its planning baseline. [PROGRESS.md](PROGRESS.md) records the verified checkpoint. The UI requirements below apply to future work only. They preserve the Phase 0 acceptance results and do not authorize Phase 1, implementation or deployment.

**Original planning baseline**

**Revision focus:** Continuous development management, persistent project knowledge and reliable Codex handoffs<br>
**Previous baseline:** Unified Master Implementation Roadmap Revision 4.1<br>
**Implementation structure:** 10 phases, 58 sub-phases<br>
**Target infrastructure:** Vercel Hobby + Supabase Free<br>
**Language:** English exclusively<br>
**Submission deadline:** January 12, 2027, 11 AM Pacific Time<br>
**Current implementation progress:** 0/58 sub-phases completed<br>
**Current mode:** Planning only

---


<a id="r40-126"></a>

### Original feasibility investigation · R40 / 126–183

## 2. Phase 0 — Preliminary Real-Data Findings

### 2.1 Verified repository availability

Read-only inspection of the official [GRID Starter repository](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter) established the following.

| Verification | Result |
|---|---|
| Repository revision inspected | `af23558772` |
| Match index | Available |
| VALORANT series | 857 |
| Ability supplements | 856 |
| Metadata files | 6 |
| GitHub manifest completeness | Verified |
| HTTP partial downloads | Verified |
| ETag-based resumption | Verified through sampled ranges |
| Zstandard file signatures | Verified |
| Valorant-API map and version endpoints | HTTP 200 |
| VCT Reference DuckDB file header | Verified through HTTP 206 |

Preliminary inspection of two GRID event files also confirmed that sampled kill events contained ten player position entries. Individual health, armor, inventory and ability information appeared in different event states.

Complete field coverage remains subject to full processing tests.

### 2.2 Historical benchmark sample availability

The match index was checked using stable team identifiers and valid completed game records.

| Team | Candidate historical series | Latest available month |
|---|---:|---|
| Cloud9 | 19 | August 2025 |
| Sentinels | 27 | August 2025 |
| Cloud9 GC | 9 | September 2026 |
| SEN Otters | 23 | August 2026 |

The Cloud9 GC ten-match benchmark must report **9/10 available** for this historical dataset.

The system must preserve historical team aliases while resolving stable team identities.

### 2.3 Two-team workload estimates

The following figures were calculated from the actual pinned repository manifest, deduplicating shared matches and including available ability supplements.

| Team comparison | N per team | Distinct series | Compressed transfer |
|---|---:|---:|---:|
| Cloud9 vs. Sentinels | 1 | 2 | 3.66 MiB |
| Cloud9 vs. Sentinels | 3 | 5 | 7.59 MiB |
| Cloud9 vs. Sentinels | 5 | 9 | 12.58 MiB |
| Cloud9 vs. Sentinels | 10 | 18 | 22.26 MiB |
| Cloud9 GC vs. SEN Otters | 1 | 2 | 2.93 MiB |
| Cloud9 GC vs. SEN Otters | 3 | 5 | 6.48 MiB |
| Cloud9 GC vs. SEN Otters | 5 | 9 | 9.91 MiB |
| Cloud9 GC vs. SEN Otters | 10 | 18 | 19.61 MiB |

These are verified file-size estimates. Actual download time, decompression cost, memory consumption and serverless CPU usage remain unmeasured.

---


<a id="r41-84"></a>

### Original implementation inventory and source snapshot · R41 / 84–141

### 2.2 Existing project status

> This inventory describes the original planning baseline. See the verified checkpoint at the start of this document.

The workspace currently contains the master-plan documents and a preliminary Python project.

The following implementation areas remain outstanding.

| Area | Current status |
|---|---|
| React application | Pending |
| FastAPI backend | Pending |
| Shared analytics engine | Pending |
| PostgreSQL schema | Pending |
| Automatic Data Indexer | Pending |
| Source download manager | Pending |
| Background queue | Pending |
| Supabase configuration | Pending |
| Vercel preview | Pending |
| Authentication | Pending |
| Analytical modules | Pending |
| OpenAI integration | Pending |
| Automated tests | Pending |
| Measured performance benchmarks | Pending |

Earlier read-only feasibility investigations established source availability and approximate workload sizes. They do not constitute completed Phase 0 implementation or serverless benchmarks.

### 2.3 Preliminary real-data findings

Revision 4.0 established the following baseline from the official [GRID Starter repository](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter).

| Measurement | Preliminary result |
|---|---:|
| Inspected repository revision | `af23558772` |
| Available VALORANT series | 857 |
| Ability supplement files | 856 |
| Metadata files | 6 |
| Partial HTTP downloads | Verified |
| Sampled ETag-based resumption | Verified |
| Zstandard file signatures | Verified |
| Sampled kill events containing ten positions | Verified |
| Complete player-state coverage | Requires implementation testing |

Historical benchmark candidates include:

| Team | Available candidate series | Most recent historical month |
|---|---:|---|
| Cloud9 | 19 | August 2025 |
| Sentinels | 27 | August 2025 |
| Cloud9 GC | 9 | September 2026 |
| SEN Otters | 23 | August 2026 |

The Cloud9 GC ten-match test must display **9/10 available** when using this snapshot.

The production application will discover the current repository revision automatically.

---


<a id="r40-928"></a>

### Initial architecture schedule · R40 / 928–943

## 15. Implementation Roadmap

| Phase | Target dates | Completion gate |
|---|---|---|
| 0 — Feasibility and vertical slice | Dec 12–17 | Real-data extraction, cache tests, early cloud benchmark and capacity report |
| 1 — Data infrastructure | Dec 17–19 | Selective retrieval, indexing, synchronization and coverage engine |
| 2 — Security and durable jobs | Dec 19–22 | Access codes, queue, Cron, recovery and authenticated polling |
| 3 — Dashboard and filters | Dec 22–25 | Independent scopes and dual-team analytical dashboard |
| 4 — Tactical replay | Dec 25–29 | Utility, Operator, maps, replay, kill moments and death analysis |
| 5 — Economy and performance | Dec 29–31 | Economic analysis, recommendations, player and team findings |
| 6 — OpenAI integration | Jan 1–4 | Budget-protected counter-strategies and evidence reports |
| 7 — Advanced analytics | Jan 4–6 | Validated eligible forecasts and statistical models |
| 8 — Integration and optimization | Jan 6–9 | Full functional, performance and security verification |
| 9 — Submission preparation | Jan 9–11 | English documentation, approved release and demonstration materials |
| Contingency | Jan 12 | Final submission verification before 11 AM Pacific |


<a id="r41-1300"></a>

### Prior delivery schedule · R41 / 1300–1325

## 11. Implementation Schedule

| Phase | Target dates | Primary completion gate |
|---|---|---|
| 0 | Dec 12–17 | Working real-data vertical slice and early capacity results |
| 1 | Dec 17–19 | Automatic data infrastructure |
| 2 | Dec 19–22 | Secure durable background processing |
| 3 | Dec 22–25 | Functional dual-team dashboard |
| 4 | Dec 25–29 | Complete tactical analysis and replay |
| 5 | Dec 29–31 | Economy, player and team intelligence |
| 6 | Jan 1–4 | Budget-protected AI interpretation |
| 7 | Jan 4–6 | Advanced analytics and model validation |
| 8 | Jan 6–9 | Full verification and optimization |
| 9 | Jan 9–11 | Submission-ready application and materials |
| Contingency | Jan 12 | Final submission verification before 11 AM PT |
| Judging | Jan 27–Feb 3 | Stable judge access |
| Post-hackathon | After applicable data-use period | Migration and operational transition |

These are aggressive planning targets. Dependencies and independent acceptance criteria determine actual completion.

Documentation, automated tests, security checks and JetBrains development records begin in Phase 0 and continue throughout development.

Deliver each UI task and verify its acceptance conditions in the assigned sub-phase. The Phase 1 checks cover display data contracts. Phase 2D retains its existing dispatch scope. Job recovery is presented through 2C and 2F. Optional 7F retains its original conditions. Apply §4.4 alongside the feature requirements below.

---


<a id="r42-1476"></a>

### Original package accounting and UI plan · R42 / 1476–1501

## 15. Complete 58-Sub-Phase Implementation Roadmap · original schedule

Every sub-phase below inherits the mandatory six-file update workflow and Definition of Done.

The implementation remains organized into ten phases.

Deliver each UI task and verify its acceptance conditions in the assigned sub-phase. The Phase 1 checks cover display data contracts. Phase 2D retains its existing dispatch scope. Job recovery is presented through 2C and 2F. Optional 7F retains its original conditions. The UI tables supplement the existing phase gates and use the requirement IDs in §14.4.

| Phase | Target | Sub-phases |
|---|---|---:|
| 0 — Feasibility and vertical slice | Dec 12–17 | 5 |
| 1 — Data infrastructure | Dec 17–19 | 6 |
| 2 — Security and durable jobs | Dec 19–22 | 6 |
| 3 — Dashboard and filters | Dec 22–25 | 5 |
| 4 — Tactical replay | Dec 25–29 | 7 |
| 5 — Economy and performance | Dec 29–31 | 7 |
| 6 — OpenAI integration | Jan 1–4 | 4 |
| 7 — Advanced analytics | Jan 4–6 | 6 |
| 8 — Integration and optimization | Jan 6–9 | 6 |
| 9 — Submission and transition | Jan 9 onward | 6 |
| **Total** | | **58** |

Dates remain development targets. Actual progress must be recorded through verified completion.

---


<a id="r40-1007"></a>

### Pre-implementation status record · R40 / 1007–1028

## 17. Current Execution Status

> **Historical planning snapshot.** The status and next step below predate HANDOFF-0E-003. Phase 0 remains complete and no Phase 1 work is authorized.

| Work item | Status |
|---|---|
| Workspace inspection | Completed |
| Official repository verification | Completed |
| Metadata and file availability | Verified |
| HTTP range support | Verified |
| Sample GRID event schema inspection | Completed |
| Paired 1/3/5/10-match transfer estimates | Completed |
| Vercel monthly CPU budget analysis | Completed |
| VCT Reference file accessibility | Verified |
| Application implementation | Pending |
| Actual extraction benchmarks | Pending |
| Serverless execution benchmarks | Pending |
| Database migrations | Pending |
| Production deployment | Not authorized |

**Phase 0 is the next implementation stage.** The current session remains in Plan Mode, which prevents source-code changes, infrastructure configuration and execution of the new processing pipeline. The completed checks are read-only feasibility investigations. No application files, databases, subscriptions or deployments have been modified.


<a id="r41-3358"></a>

### Previous next action · R41 / 3358–3363

> **Historical planning snapshot.** The status and next step below predate HANDOFF-0E-003. Phase 0 remains complete and no Phase 1 work is authorized.

The next implementation stage remains **Phase 0A — Local project foundation**.

**Current status:** Unified roadmap completed. Implementation, file changes, infrastructure configuration and deployment remain pending. No project files have been modified.


<a id="r42-2075"></a>

### Initial project status · R42 / 2075–2099

## 20. Current Project Status

> **Historical planning snapshot.** The status and next step below predate HANDOFF-0E-003. Phase 0 remains complete and no Phase 1 work is authorized.

| Item | Status |
|---|---|
| Revision 4.2 master roadmap | Planned |
| Total phases | 10 |
| Total sub-phases | 58 |
| Completed sub-phases | 0 |
| Continuous management requirements | Incorporated into roadmap |
| Six management files | Pending creation in 0A |
| Documentation consistency validator | Pending implementation in 0A |
| Application implementation | Pending |
| Actual execution benchmarks | Pending |
| Database migrations | Pending |
| Production deployment | Not authorized |
| Current development mode | Plan Mode |

**The first implementation task in Phase 0A is now establishing the six-file persistent development management system.**

Every subsequent sub-phase will preserve both working functionality and the project knowledge needed to continue development reliably.

No files have been created or modified during this planning revision.


## Archived control and review history at HANDOFF-3E-001

## Document control and requirement history

Owner instructions govern the active scope. Revision 4.2 controls sequence and management, 4.1 supplies details, and 4.0 constrains resources. All three updated texts are approved. The embedded historical status statements are superseded by the active register. Planning status and estimates in the incorporated specifications describe their baseline only. The register below and [progress](PROGRESS.md) carry current status. See [instructions](AGENTS.md), [decisions](DECISIONS.md), [issues](KNOWN_ISSUES.md) and [measurements](BENCHMARKS.md).

## Locked requirements

Owner approved HANDOFF-2F-002 and authorized 3A through 3E sequentially. Stop before Phase 4. Preserve Phase 0 and 1 gates and evidence. Apply REQ-UI-015 through REQ-UI-020 and E2E-36 through E2E-40. Verify service display data in Phase 1. No production change or paid service.

- Multi-Source AI Esports Intelligence Platform.txt SHA-256 c83de319e1340e60fa34491b380bee79c3bf7c3174be707fe6d668ff8424cda8
- Unified Master Implementation Roadmap — Revision 4.1.txt SHA-256 56a1e91c89e60b15ed09edc0156a1f680df827e837fdac5cfda1ebc41db8c26e
- Unified Master Implementation Roadmap — Revision 4.2.txt SHA-256 0025083ffad5cababf25113668c82d12ee7ec9d4f075b5ce3dde90886d15587d

2026-12-12 owner amendment, REQ-CORE-001 through REQ-CORE-003 and REQ-TEST-001. Work continuously through 0A–0E only, preserving tested handoffs. Use the existing PyCharm interpreter for every Python dependency, npm in frontend only, standalone tools preferably on D:, all database data and application caches on D:. Leave other environments untouched. Resolve failures, finish independent work before requesting external configuration. No paid services or production deployment.

## Requirement traceability and verification

Each row covers the named requirement under its detailed acceptance clauses below. Shared requirements stay partial until all applicable gates pass. The check marks in the original baseline denote coverage of the plan only.

## Review log

HANDOFF-3E-001 · 3E COMPLETED · ADR-049, BM-3E-001. Independent VOD discovery, playback and integrated regression. Blockers none. REQ-VOD-001, REQ-VOD-003, REQ-VOD-004, REQ-DATA-059, REQ-DATA-060, REQ-KILL-008, REQ-DATA-061, REQ-VOD-005, REQ-VOD-006, REQ-CACHE-010, REQ-UI-015, REQ-UI-016, REQ-UI-017, REQ-UI-018, REQ-UI-019, REQ-UI-020. Shared gates stay open for later stages. Stop at Phase 3E. No Phase 4, generation, push or production change.

HANDOFF-3D-001 · 3D COMPLETED · ADR-048, BM-3D-001. Independent coverage and job controls. Blockers none. REQ-DATA-029, REQ-DATA-047, REQ-UTILITY-005, REQ-DATA-048, REQ-DATA-049, REQ-UI-015, REQ-UI-016, REQ-UI-017, REQ-UI-018, REQ-UI-019.

HANDOFF-3C-001 · 3C COMPLETED · ADR-047, BM-3C-001. Weighted coaching dashboard. Blockers none. REQ-UI-007, REQ-UI-009, REQ-UI-015, REQ-UI-016, REQ-UI-017, REQ-UI-018, REQ-UI-019.

HANDOFF-3B-001 · 3B COMPLETED · ADR-046, BM-3B-001. Independent samples and reproducible map filters. Blockers none. REQ-FILTER-005, REQ-TEAM-003, REQ-FILTER-006, REQ-DATA-045, REQ-FILTER-007, REQ-FILTER-011, REQ-UI-015, REQ-UI-016, REQ-UI-017, REQ-UI-018, REQ-UI-019.

HANDOFF-3A-001 · 3A COMPLETED · ADR-045, BM-3A-001. Responsive application shell. Blockers none. REQ-UI-006, REQ-UI-015, REQ-UI-016, REQ-UI-017, REQ-UI-018, REQ-UI-019.

HANDOFF-2F-002 - 2F provider supplement - ADR-044, BM-2F-002. [Verification and permissions](docs/providers.md). Verified ordinary REQ-DATA-039 access in scope. File Download is a separate entitlement. No change to approved requirements, phase count or plans.

HANDOFF-1F-001 · 1F COMPLETED · REQ-FILTER-004, REQ-FILTER-006, REQ-DATA-045, REQ-FILTER-007, REQ-FILTER-008, REQ-FILTER-009, REQ-DATA-046, REQ-FILTER-010, REQ-FILTER-012, REQ-UTILITY-005, REQ-FILTER-014, REQ-UI-019, REQ-UI-020. ADR-037, BM-1F-001. Blockers none. GRID af23558772. Cloud9 GC 9/10 source exhausted, SEN Otters 10/10. First measured run 18 uncached candidates, 40.85938 CPU s, 47.49485 elapsed s, 260,608,000 peak bytes and zero download. Cached run below. Partial utility in 3 of the first 18 team entries. MEASURED_PREVIEW via benchmarks.scope_preview. Matched 2 teams and 2 modules on VCT fa192307. 11,840 response bytes, 1.422 s elapsed, 24.626 ms process CPU. Deployed task root 59,201,691 bytes. See [report](docs/phase-1-report.md) and [captures](docs/phase-1.json). Stop at Phase 1F. If separately authorized, start 2A with access-code and administrator authentication and its assigned UI. Read the [service guide](docs/phase-1.md), [completion report](docs/phase-1-report.md) and verify D:/ValorantIntelligenceData/checkpoints/HANDOFF-1F-001.zip against its SHA-256 sidecar.

HANDOFF-1E-001 · 1E COMPLETED · REQ-CACHE-004, REQ-CACHE-008, REQ-DATA-044, REQ-UI-019, REQ-UI-020. ADR-036, BM-1E-001. Blockers none. VCT fa192307. 12/12 summaries synchronized. Local first 7,170 body bytes, repeat comparison 2,951 and zero reuploads. MEASURED_PREVIEW on protected sfo1 via benchmarks.sync_preview deliver and verify. First 7,170 plus 2,951 verification bytes in 18.125 s. Separate reader verified all 12 after sender exit in 14.516 s and 4,503 response bytes. 1,876 stored payload bytes via SQL. Status 401 without session and unsigned transfer 403. Implement 1F bounded independent samples and immutable scopes. Stop after verification.

HANDOFF-1D-001 · 1D COMPLETED · REQ-CACHE-003, REQ-CACHE-001, REQ-CACHE-005, REQ-DATA-036, REQ-DATA-037, REQ-CACHE-006, REQ-CACHE-007, REQ-UI-019, REQ-UI-020. ADR-035, BM-1D-001. Blockers none. GRID af23558772. Cold 3 streams, expansion to 5 reused 3 and opened 2, repeat opened 0. Compressed 44,298,797 bytes, processed 5,391,114 and temporary 0 at measurement. Shared VCT cache reused all 12. Implement 1E signed automatic synchronization and verify the protected development path.

HANDOFF-1C-001 · 1C COMPLETED · REQ-DATA-028, REQ-DATA-043, REQ-DATA-044, REQ-UI-019, REQ-UI-020. ADR-034, BM-1C-001. Blockers none. GRID af23558772 and VCT fa192307 returned 48 exact-time and team candidates. Evaluated 5, linked 5, unresolved conflicts 0 after normalization. First run excluded 5 equivalent patch labels. Implement 1D component reuse, eviction and analytical cache boundaries.

HANDOFF-1B-001 · 1B COMPLETED · REQ-DATA-027, REQ-DATA-039, REQ-DATA-040, REQ-DATA-041, REQ-DATA-042, REQ-RESOURCE-007, REQ-SEC-015, REQ-DATA-071, REQ-UI-019, REQ-UI-020. ADR-033, BM-1B-001. Blockers none. Live Valorant-API 13.11.00.6022148, 3,878,134 bytes, 27 maps, 31 agents, 21 weapons and 3 gear entries. Pinned VCT fa192307, 50 final series queried, 40 player-map rows and 86 rounds on the first. Implement 1C canonical identities, source conflicts and evidence.

HANDOFF-1A-001 · 1A COMPLETED · REQ-DATA-026, REQ-DATA-033, REQ-AI-009, REQ-UI-008, REQ-UI-019, REQ-UI-020. ADR-032, BM-1A-001. Blockers none. Live af23558772 revalidation, 1 HTTP request, 6 metadata hits, 0 event bytes. 857 series, 817 with eligible maps, 856 supplements, 165 series with different historical names and 30 roster rows in the requested sample. Implement 1B provider adapters, health and refresh. Preserve the existing Preview.

HANDOFF-0E-003 · Phase 0 and 0E COMPLETED at 2026-12-12T21:37:18-08:00. All applicable gates passed. REQ-CORE-003, REQ-TEST-001, REQ-TEST-008, REQ-RESOURCE-002 and REQ-RESOURCE-003 verified. BM-0E-015 and BM-0E-016 reconcile §12.1 using the owner's all-project Vercel 30-day snapshot and Supabase December 10, 2026 to January 10, 2027 cycle. 10,039 analysis seconds remain at the snapshot after the 4,320 s reserve. Mandatory 100 and optimization 500 pass each complete sample. 1,000 remains a stretch. ISSUE-002 resolved. ADR-030, ADR-031. REQ-AI-003 remains conditional and untested. REQ-RESOURCE-011, REQ-DATA-069 and REQ-DATA-070 retain later work. See [final assessment](docs/account-capacity.md). Do not open Phase 1.

HANDOFF-0E-002 · 0E PARTIALLY_COMPLETED. REQ-DEPLOY-005 measured on a running function. REQ-RESOURCE-002, REQ-RESOURCE-003, REQ-RESOURCE-011, REQ-TEST-008, REQ-DATA-069 and REQ-DATA-070 reviewed under ADR-013, ADR-028, ADR-029 and ADR-030. BM-0E-010 through BM-0E-014 add hosted results, comparison and independent projections. ISSUE-002 remains open under §12.1. Reconcile current free account allocations before claiming capacity. No Phase 1.

HANDOFF-0D-002 · 0D COMPLETED. Actual hosted verification passed under REQ-TEST-003 and ADR-029. ISSUE-001 resolved. See BM-0D-002. Scope remains Phase 0.

HANDOFF-0E-001 · 0E PARTIALLY_COMPLETED. REQ-RESOURCE-002, REQ-DATA-018 through REQ-DATA-025, REQ-FILTER-003, REQ-SEC-005, REQ-UI-005, REQ-JOB-008, REQ-AI-003, REQ-DEPLOY-005 and REQ-RESOURCE-003. ADR-008, ADR-013, ADR-014, ADR-016, ADR-028, ISSUE-001, ISSUE-002, VERIFY-009, VERIFY-010, VERIFY-011, BM-0E-001. Pending evidence includes actual preview execution, Cron recovery, eligible replay evidence, deployed size, remaining quotas and a measured comparison for each supported workload. Owner scope unchanged.

HANDOFF-0D-001 · 0D PARTIALLY_COMPLETED. REQ-TEST-003, REQ-JOB-003, REQ-REPLAY-002. ADR-011, ADR-012, ADR-014, ADR-018, ADR-023, ISSUE-001, VERIFY-009, VERIFY-011, BM-0D-001. a verified isolated preview, actual Cron recovery, hosted window, function and provider usage evidence. Owner scope unchanged.

HANDOFF-0C-001 · 0C COMPLETED. REQ-DATA-011, REQ-KILL-002, REQ-UI-004, REQ-JOB-002. ADR-003, ADR-008, ADR-020, VERIFY-003, VERIFY-004, BM-0C-001. actual Vercel job, Cron recovery, replay and package measurements for 0D. Owner scope unchanged.

HANDOFF-0B-001 · 0B COMPLETED. REQ-DATA-001, REQ-DATA-005, REQ-DATA-008, REQ-FILTER-001, REQ-CACHE-002. ADR-006, ADR-007, ADR-016, VERIFY-003, VERIFY-004, BM-0B-001. one shared pass with independent parity, recovery and ten-player evidence. Owner scope unchanged.

HANDOFF-0A-001 · 0A COMPLETED. REQ-CORE-001, REQ-CORE-002, REQ-DATA-002, REQ-MGMT-001. ADR-001, ADR-002, ADR-004, ADR-022, ADR-027, VERIFY-001, VERIFY-020, BM-0A-001. selective acquisition and resumption on real matches. Owner scope unchanged.

0A opened. Verification pending.

HANDOFF-2A-001 · 2A COMPLETED · REQ-SEC-006, REQ-SEC-016, REQ-SEC-017, REQ-UI-015, REQ-UI-016, REQ-UI-017, REQ-UI-018, REQ-UI-019, REQ-UI-020. ADR-038, BM-2A-001. Blockers none. Separate administrative sessions and pre-paint appearance.

HANDOFF-2B-001 · 2B COMPLETED · REQ-CRED-001, REQ-SEC-007, REQ-CRED-005, REQ-CRED-008, REQ-CRED-009, REQ-CRED-010, REQ-SEC-015, REQ-CRED-011, REQ-DATA-071, REQ-SEC-018, REQ-UI-017, REQ-UI-019, REQ-UI-020. ADR-039, BM-2B-001. Blockers none. Backend-only provider configuration and protected status.

HANDOFF-2C-001 · 2C COMPLETED · REQ-JOB-009, REQ-DEPLOY-007, REQ-JOB-012, REQ-DATA-062, REQ-JOB-013, REQ-JOB-014, REQ-DATA-063, REQ-DATA-064, REQ-RESOURCE-010, REQ-DATA-065, REQ-DATA-066, REQ-FILTER-014, REQ-UI-019, REQ-UI-020. ADR-040, BM-2C-001. Blockers none. Commit independent map and series results under fenced leases.

HANDOFF-2D-001 · 2D COMPLETED · REQ-SEC-008, REQ-DATA-064, REQ-JOB-015, REQ-JOB-016, REQ-SEC-013, REQ-DEPLOY-008, REQ-JOB-018, REQ-JOB-019, REQ-UI-019, REQ-UI-020. ADR-041, BM-2D-001. Blockers none. Gate dispatch on eligible work and outstanding one-use tickets.

HANDOFF-2E-001 · 2E COMPLETED · REQ-RESOURCE-004, REQ-RESOURCE-011, REQ-DATA-068, REQ-UI-019, REQ-UI-020. ADR-042, BM-2E-001. Blockers none. Reserve capacity against a locked UTC ledger.

HANDOFF-2F-001 · 2F COMPLETED · REQ-SEC-009, REQ-DATA-065, REQ-SEC-014, REQ-DATA-067, REQ-UI-016, REQ-UI-018, REQ-UI-019, REQ-UI-020. ADR-043, BM-2F-001. Blockers none. Serialize per-owner changes and commit notifications with results.

**Planning review · 2026-12-13.** All preceding implementation entries stand. The revised inventory, controls and proposed extensions above await explicit owner approval. Retain HANDOFF-3E-001 and stop.

## Phase 4 operations

2026-12-13T15:47:14-08:00 · 4H IN_PROGRESS · Owner approved Revision 5.0, all nine amendments and Phase 4 only. 3E archive and approved review verified. Direct prerequisites 0E, 1F, 2F and 3A–3E accepted. Scope includes document compatibility, recovery and the release veto.

HANDOFF-4H-001 · WP-4H · REQ-MGMT-009, REQ-MGMT-011 and REQ-REVIEW-007. [Validation, trace overlay and recovery](docs/phase-4-management.md). No interface or schema change. See the tracker for current status.

HANDOFF-4I-001 · WP-4I. T4 field eligibility and T5 measured on private historical observations. O1 passed on matching permitted VCT masks and denial. O2 inventory recorded. Preserve VERIFY-010 for account capacity and VERIFY-037 for independent judge access. See [delivery](docs/phase-4-eligibility.md).

2026-12-13T16:42:50-08:00 · 4A and 4J IN_PROGRESS. Dependencies verified. 4I ZIP b39ab08a81847bc8207cee44c1780b2c33ec892a04e5851eae9ba89e0f080b31. Preserve 4I budgets. Limit observation pages to 512 KiB, 100 events. Require independent holdouts and confirmed floors before overlays. Group compatible Preview checks.

HANDOFF-4A-001 · WP-4A · Lotus selected. Numeric Canvas and version registry with independent catalog extent checks. Keep only callouts and text when historical calibration is unavailable.

HANDOFF-4J-001 · WP-4J · Native private frames and prefix states with scoped round pages. Show permitted ordered rounds and withhold players on summary-only inputs.

2026-12-13T17:02:13-08:00 · 4B and 4K IN_PROGRESS. Prerequisites and recovery verified. Movement exposure and event ledgers. No unsupported calibration. Retain O1, 512 KiB windows and 4I budgets.

HANDOFF-4B-001 · WP-4B · Exposure-weighted raw grid, player sampling timeline, phase and participant filters, conditional Canvas density. Preserve numeric source cells and elapsed observations. Suppress historical overlays.

HANDOFF-4K-001 · WP-4K · Feed-ordered damage, elimination and Spike observations with separate attempts and uncertainty. Do not infer progress, possession, contact or a complete terminal sequence.

2026-12-13T17:20:22-08:00 · 4C and 4D IN_PROGRESS. Prerequisites and recovery verified. Ability and equipment projections. Retain field-specific uncertainty. Retain O1, 512 KiB windows and 4I budgets.

HANDOFF-4C-001 · WP-4C · Scoped utility timeline, timing quartiles, observational frequency and separate coordinate grids. Retain event and previous-frame samples under distinct labels.

HANDOFF-4D-001 · WP-4D · Distinct observations for possession, item events and explicitly attributed use. Show only sourced points and preserve uncertain fields.

2026-12-13T21:05:51-08:00 · 4L IN_PROGRESS. Prior checkpoint and dependencies verified. Use direct lifecycle links and withhold unsupported impact. Preserve O1 and 4I budgets.

HANDOFF-4L-001 · WP-4L · Instance-bound stages, timed shapes, observed state and interaction provenance. Retain cast time, observed readiness and event evidence. Hide unsupported geometry.

2026-12-13T21:15:08-08:00 · 4E IN_PROGRESS. Prior checkpoint and dependencies verified. Bounded historical replay and hosted availability. Preserve O1 and 4I budgets.

HANDOFF-4E-001 · WP-4E · Event-bound 2D replay, field clocks, independent objective markers, seek, speed and recovery. Protected full-match validation blocked. Use authorized round evidence. Keep private replay local.

2026-12-13T21:59:54-08:00 · 4E resumed from verified archive 001. Owner authorized an on-device implementation subject to source permission. Original release veto retained pending measurement.

### Revision 5.0 amendment · device processing for REQ-REPLAY-001 and O1

For a licensed participant, the authenticated protected website may run full historical replay and tactical analytics on the participant's device. Fetch the pinned original directly from the official repository or verify an authorized local import. Only project code and access checks may rely on hosting. Never proxy, sync, upload or log raw or reconstructable GRID inputs or results. Keep the original server restrictions, notices, personal grant, earlier termination and cache controls. Authorization ends at the existing cutoff or earlier loss of rights. No general public grant. Demonstrate only permitted project outputs to judges under section 4(b).

Require the same real full-series checks on the locally served and protected interface, independent native-state parity, device storage, deletion, recovery, permissions and network isolation, in addition to every existing O1 interaction, security and resource check. A summary, fixture or one-page test remains insufficient. Use independent current and historical handoff identifiers. The intake change leaves 4F and 4G dependencies and the release and judging requirements intact.

HANDOFF-4E-002 · WP-4E · Protected interface on licensed participant devices. Direct pinned source, worker, encrypted IndexedDB, manual import, bounded historical replay and local tactical counts. Retain the authorized round summary and original private directory.

2026-12-13T22:10:57-08:00 · 4F IN_PROGRESS. Prior checkpoint and dependencies verified. Kill inspection, bounded signed evidence and historical participant lanes. Preserve O1 and 4I budgets.

HANDOFF-4F-001 · WP-4F · Jump to a recorded elimination, inspect ten historical lanes, adjust the time range and follow source observations. Keep unknown positions explicit and disable invalid adjacent reads.

2026-12-13T22:19:19-08:00 · 4G IN_PROGRESS. Prior checkpoint and dependencies verified. Death evidence, five-second trade checks and comparable independent series. Preserve O1 and 4I budgets.

HANDOFF-4G-001 · WP-4G · Separate recorded events, possible contributing factors and comparable player-round recurrence. See the [Phase 4 report](docs/phase-4-report.md). Withhold missing states and show supporting rounds and counterexamples separately.

## Phase 5 operations

2026-12-13T22:50:29-08:00 · Owner approved HANDOFF-4G-001 and Phase 5 only. This section supersedes earlier stops and permission holds for the two [confirmed GRID purposes](docs/phase-5-authorization.json). Authorized judges may download and process historical data directly on device for evaluation. Local predictive training is permitted within this project at its Phase 7 stages. No model execution in Phase 5. No public access, redistribution, commercial or post-hackathon use, new hosting, production, purchases, paid generation or push.

5A IN_PROGRESS · 0C, 1C, 4D and 4G accepted. Verified all 332 recovery members and sidecar before changes. Scope covers targeted access checks and evidence-backed round economy. Preserve separate validation, quality, feasibility and resource gates.

This amendment to S, S1, T5 and O2 applies to G and A at the pinned revision. The [trace overlay](docs/phase-5-authorization.json) extends the immutable review matrix. REQ-REVIEW-003 and VERIFY-031 retain label and support checks. REQ-REVIEW-010, REQ-SEC-016 and VERIFY-037 retain the separate independent 9C journey. No provider or downstream right inherits the change. Phase 7 owns model development and inference.

HANDOFF-5A-001 · WP-5A · Capture observed balances, item movements, equipment and results in one decode pass with replay links. Show unknown spending and keep sourced balance differences.

2026-12-13T23:11:03-08:00 · 5B IN_PROGRESS. Prior checkpoint and dependencies verified. WP-5B · Versioned buy classification, coordination, efficiency and loss-streak recovery. Reuse verified device partitions, withhold unsupported economic categories and check actual historical support. Preserve O1 and 4I budgets.

2026-12-13T23:23:38-08:00 · Owner authorizes GitHub synchronization on development/phase-5 and grouped protected Vercel Preview verification through Phase 5. This supersedes earlier push restrictions for that branch only. Check staged bytes for credentials and restricted data. Preserve main, production, private recovery, quotas and the approved roadmap. No Phase 6. Starting remote main a4812d2 already contains 5A and the 5B start record.

HANDOFF-5B-001 · WP-5B · Compare complete five-player investments and follow the first three rounds after paired losses. Keep observed recovery and mark buy classes unknown.

2026-12-13T23:52:44-08:00 · 5C IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5C work. Compare opening balances, earlier observed budgets and legal alternatives. Preserve O1 and 4I budgets.

HANDOFF-5C-001 · WP-5C · Compare opening balances, earlier observed budgets and legal alternatives. Suppress proposed purchases. Show historical credit constraints.

2026-12-13T23:52:50-08:00 · 5H IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5H work. Separate timed associations, strict decision matching, possession and attributed use. Preserve O1 and 4I budgets.

HANDOFF-5H-001 · WP-5H · Separate timed associations, strict decision matching, possession and attributed use. Retain descriptive counts and withhold lift and selection claims.

2026-12-13T23:52:56-08:00 · 5I IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5I work. Inspect ordered actions, examples, contrasting rounds and subsequent ten-second windows. Preserve O1 and 4I budgets.

HANDOFF-5I-001 · WP-5I · Inspect ordered actions, examples, contrasting rounds and subsequent ten-second windows. Keep ordered event examples. Withhold formations, paths and intent.

2026-12-13T23:53:02-08:00 · 5D IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5D work. Compare paired radar tables, map trends, agents, survival and attributed equipment outcomes. Preserve O1 and 4I budgets.

HANDOFF-5D-001 · WP-5D · Compare paired radar tables, map trends, agents, survival and attributed equipment outcomes. Withhold role percentiles and missing dimensions.

2026-12-13T23:53:07-08:00 · 5E IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5E work. Evaluate each selected team and its players against disjoint earlier series. Preserve O1 and 4I budgets.

HANDOFF-5E-001 · WP-5E · Evaluate each selected team and its players against disjoint earlier series. Show independent denominators and supporting or contrary rounds without certifying a weakness.

2026-12-13T23:53:12-08:00 · 5F IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5F work. Separate form, roster and style summaries from shared direct encounters. Preserve O1 and 4I budgets.

HANDOFF-5F-001 · WP-5F · Separate form, roster and style summaries from shared direct encounters. Label calendar history separately and show missing meetings.

2026-12-13T23:53:18-08:00 · 5G IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5G work. Compare map picks, player preferences, lineup outcomes and eligible same-roster alternatives. Preserve O1 and 4I budgets.

HANDOFF-5G-001 · WP-5G · Compare map picks, player preferences, lineup outcomes and eligible same-roster alternatives. Keep observed selections and suppress unsupported alternatives.

### Heatmap and replay maintenance · 2026-12-14

The owner requested a bounded maintenance correction across existing spatial and replay consumers under T1 and E2E-43. The [implementation and evidence record](docs/heatmap-evidence.md) defines the sampling windows, state recovery, raw and Gaussian views, independent comparison filters and historical registration checks. This addendum changes no approved package, dependency, phase, release gate or frozen result.

### Historical map and replay maintenance · 2026-12-14

Bounded T1 and E2E-43 maintenance adds [geometry-based cross-version checks and replay controls](docs/spatial-compatibility.md) to existing consumers. The original evidence, floor, numerical, authorization and resource gates remain in force. No dependency, phase, completed package or archived acceptance result changes.

### Historical overlay coverage and Gaussian density · 2026-12-15

Bounded T1 and E2E-43 maintenance under the owner’s request covers [map availability, replay and density presentation](docs/spatial-density.md). Gaussian density is the default presentation across existing consumers. The discrete raw view and evidence markers remain optional diagnostics. Verified registration, source and analysis requirements remain in force. No package, dependency, phase or frozen result changes.

## P7.1 practical amendment

The owner authorized this targeted amendment after PHASE-7-CONTINUATIONS-004. It governs only the fourteen revised W7 cards, their direct dependencies and their Phase 7 acceptance. The prior plan, P1–P5, T5, V, V1, W, historical requirements, tests and estimates remain the historical and higher-confidence specification. For conflicting Phase 7 deliverables, the revised cards and this section take precedence. The original cards and dependencies remain in [the amendment record](docs/phase-7-amendment.json). See [implementation trace](docs/phase-7-trace.csv) and [technical acceptance](docs/phase-7-practical.md). 7A and 7F retain their original decisions.

### Capability and dependency rules

* A signed, bounded local experiment may expose estimates to authorized local participants. Retain data provenance, pre/post event order, grouped temporal splits, identity orientation, denial on incomplete inputs, model version and uncertainty. No newly qualified probability products. Preserve 200 independent series and 1,000 task observations, baseline comparisons, calibration and independent validation for higher-confidence release. Do not infer causation from an estimate. Keep protected labels sealed.
* Historical retrieval stands independently of model quality. Tactical labels, empirical rates, transitions and motion diagnostics can use observed data with explicit support. Team movements describe available player-rounds. No invented synchronized trajectories. Level 2 edges describe observed entry sequences only. Level 3 requires independent geometry, units, collision and floor evidence. Actual ability landing prediction is removed from Phase 7. Retain its historical zero-coverage record. Keep manual coverage schematic.
* The dependency column of W7 controls. 7L uses historical cast and interaction evidence independently of navigation and tactical models. 7M requires both route and ability constraints. 7N connects accepted research, economy, ranking, replay and simulation results. 7O provides deterministic screen-only private interpretation. 7P evaluates available evidence, including negative findings, without forcing new training. Retain the separate 7P.C1 encounter and terminal veto. Do not infer a simulated win rate.

### Delivery, recovery and testing

Each revised card requires functioning local behavior, its specific check, relevant real evidence or measured absence plus fixture boundary tests, appropriate resource measurements, reproducible code, trace, security checks and recovery. Review in graph order. Keep outstanding advanced goals distinct from practical blockers. Use one final regression across the affected platform. Test English views, keyboard navigation, responsive light and dark layouts, explicit confidence, source references, unknown states and supported edits. Retain the historical application, access-code authentication, database policies, durable worker, limits and private grant cutoff. Separate observed, estimated and hypothetical results from generated text and exports.

The revised acceptance boundary is local. Exercise protected-route exclusion and packaged behavior locally. Preserve earlier Preview evidence within its original scope. A new Preview deployment or hosted parity assertion is outside this decision. Keep models, reconstructable derivatives, private evidence and inputs outside source control and deployments. Check the signed offline inputs and reproducible derived caches. Checkpoint the allowlisted source and management records together, verify restoration and retain the previous archive. Report current health separately. Preserve all downstream release, safety, rights, capacity, access and O2 gates.

### Downstream compatibility and retained advanced goals

8A can consume the same package IDs through the revised contracts. Future integration and regression must check evidence labels, source boundaries and honest unavailable states. 8B must check session isolation, revocation and export controls. 8C must measure actual authorized workloads. Later availability, judge, presentation and release work must distinguish local features from hosted behavior, preserve the independent judge path and keep restricted evidence out of public artifacts. No Phase 8 or 9 implementation, authorization or progress follows automatically.

| Package | Future development or original objective |
|---|---|
| 7B | Independently validated swings and domain transfer |
| 7C | Purchase prediction, exhaustive receipts, legality and recommendations |
| 7D | 1,000 outcomes, calibrated match, subgroup transfer and roster modeling |
| 7E | Validated significance, comprehensive VOD and causal attribution |
| 7G | Blinded relevance study, certified layouts and learned similarity |
| 7H | Blinded human annotations, site intent and expert validation |
| 7I | Calibrated tactical probabilities, adaptation and independent domain tests |
| 7J | Level 3 verified navigation, collision geometry, floor, meshes and rules |
| 7K | Precise coordinates and probabilistic joint trajectories |
| 7L | Landing prediction removed. Independent interaction and caster models deferred |
| 7M | Validated spatial priors, encounters and tactical wins |
| 7N | Joint world playback and validated counterfactual effects |
| 7O | Separate export authorization and generated interpretation |
| 7P | Qualified joint, encounter and terminal models |
