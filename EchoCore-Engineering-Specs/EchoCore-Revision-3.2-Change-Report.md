# EchoCore | Revision 3.2 change report

**Mandatory frontend reconstruction · 20 December 2026 · Planning and engineering specifications only**

**Complete Frontend Reconstruction + Backend Evolution + Validated Functionality Preservation.** The [root plan](../UIUX%20plan.md) controls all twelve implementation packages. Review began at 01:17 Pacific against the untracked Revision 3.2 working files and local `f3bf2ed9ec70`. Input plan SHA-256 was `20e88e915c9e53b10e2d967c84457b0fc79d5ffc6b2d88ec19c4f82f504c93ca`. No application, database, wire contract, environment, deployment or historical completion record changed.

## Reuse clarification · 20 December 2026

**Reuse prevents duplicate development. The full Revision 3.2 specification determines the required depth of every feature.** The clarification applies to EC-01 through EC-12 under REQ-VISION-45-329 and REQ-VISION-45-342. It removes narrow implementation wording from selection, replay, intelligence, What-If and reporting. EC-04 now checks a partial match with E2E-EC-04-B. EC-12 verifies the full new outcome independently of historical parity. Analytical evidence, permissions, resource limits, wire contracts and release gates are unchanged.

The clarification updated the three current plan copies, Delivery-and-Acceptance.md, Delivery-Graph.json, Endpoint-Matrix.md, README.md, EchoCore-Requirements-Traceability.md, this report, verify_revision32.py, Verification.txt, Progress.md and SHA256SUMS.txt. The file table below covers the full reconstruction revision.

## Requirements and conflict resolution

| Requirement | Controlling decision |
|---|---|
| REQ-VISION-45-339 | Build every presentation surface independently from the approved product experience. |
| REQ-VISION-45-340 | Cover all workspace compositions, states, responsive layouts and adjacent transitions before component work. |
| REQ-VISION-45-341 | Replace legacy UI across every listed surface. No old dashboard mount or inherited design constraint. |
| REQ-VISION-45-342 | Verify retained behavior and full new outcomes separately. Reuse avoids duplicate work and never limits feature depth. Preserve all analytical and access safeguards. |
| REQ-VISION-45-343 | Inventory every capability, validate replacements, remove obsolete code safely and retest consumers. |
| REQ-VISION-45-344 | Apply brand, restrained glass, accessibility, motion and desktop through mobile behavior. |
| REQ-VISION-45-345 | Require all eight fields per package, EC-01 foundations and the comprehensive EC-12 review. |

- Replace legacy styling and shell assumptions with new compositions and frontend architecture. Preserve validated appearance behavior and brand colors. Create new typography, spacing, motion and visual tokens. No CSS-first conversion.
- Legacy component paths identify capabilities to inspect. Preserve algorithms, data semantics, security and recovery independently of old components. REQ-VISION-45-329 requires equivalent producer reuse and backend evolution wherever existing capabilities fall short. The optional adapter catalog does not reduce product scope.
- REQ-VISION-45-336 still limits glass to eligible global controls. The six analytical areas stay flat. REQ-VISION-45-337 retains the four full desktop and laptop viewport pairs. Tablet and mobile layouts now require representative portrait and landscape interaction checks. Additional resolution-specific tuning can follow.
- Preserve the protected predecessor outside the active application. Check integration, parity and rollback before removal. Remove unused presentation code and dependencies after validation and rerun affected regressions. Keep required compatibility readers.
- Existing findings, scoring, tactical branch data, image relief, analytical safeguards, role boundaries and spending limits remain in force. EC-00, the functional delivery order, dependencies, prior stages and owner-only release controls remain unchanged.

## Implementation packages

Each record covers composition, replacement, preservation, reuse or extension, architecture, regression, interaction quality and safe removal. The checks below describe future acceptance. No implementation pass is recorded.

| Package | Requirement | Test | Required result |
|---|---|---|---|
| EC-01 | REQ-VISION-45-346 | E2E-EC-01-R | Cover every workspace and state in strategy §2 across all device classes. Require zero unmapped surfaces or unresolved transitions before component work. |
| EC-02 | REQ-VISION-45-347 | E2E-EC-02-R | Reach each authorized destination by keyboard. No hidden management controls for participants, focus loss or stale content after logout. |
| EC-04 | REQ-VISION-45-349 | E2E-EC-04-R | Announce each transition once. A stale completion must never replace the visible selection or steal focus. |
| EC-03 | REQ-VISION-45-348 | E2E-EC-03-R | Select and edit both samples without losing context. No fabricated scoreboard or truncated team identity. Restore focus to the invoking control. |
| EC-06 | REQ-VISION-45-351 | E2E-EC-06-R | Scrolling causes zero seeks. Explicit selection commits one coherent frame. Closing inspection restores focus to its event. |
| EC-07 | REQ-VISION-45-352 | E2E-EC-07-R | Require identical values and selection within one CSS pixel of projected anchors. No glass, covered marker or selectable halo without evidence. |
| EC-05 | REQ-VISION-45-350 | E2E-EC-05-R | Each row contains exactly one sentence and one score or dash. Hover and focus open no detail. View all exposes every eligible family. |
| EC-08 | REQ-VISION-45-353 | E2E-EC-08-R | Opening detail never seeks. One replay action restores the selected event. Sticky navigation releases at section end and missing radar axes stay open. |
| EC-09 | REQ-VISION-45-354 | E2E-EC-09-R | No playback timeline while editing. Exit restores the exact paused frame. No navigation initiates computation, billing or generation. |
| EC-10 | REQ-VISION-45-355 | E2E-EC-10-R | Preserve focus and reading order across reorder and detail return. No glass on reports or briefing. No private content in print. |
| EC-11 | REQ-VISION-45-356 | E2E-EC-11-R | One notice per committed event. Alerts never move focus. No administrator data in participant DOM, accessible text, history or exports. |
| EC-12 | REQ-VISION-45-357 | E2E-EC-12-R | All required review dimensions pass with evidence. Zero unresolved composition deviations, lost capabilities or obsolete presentation imports. |

## Modified files

All paths except the root plan are under `EchoCore-Engineering-Specs/`. The existing working inputs remain untracked.

| File | Change |
|---|---|
| [UIUX plan.md](../UIUX%20plan.md) | Controlling strategy before the sequence, all package records and EC-12 review. |
| [EchoCore-Implementation-Plan.md](EchoCore-Implementation-Plan.md) | Compatibility copy of the controlling plan. |
| [EchoCore-Implementation-Plan-Revision-3.2.md](EchoCore-Implementation-Plan-Revision-3.2.md) | Versioned 3.2 copy of the controlling plan. |
| [Delivery-and-Acceptance.md](Delivery-and-Acceptance.md) | Foundation gate, package records, cleanup and final acceptance. |
| [Delivery-Graph.json](Delivery-Graph.json) | Machine-readable scope, package fields, responsive checks and review dimensions. |
| [EchoCore-Requirements-Traceability.md](EchoCore-Requirements-Traceability.md) | Shared requirements and package-specific tests, with prior IDs preserved. |
| [Endpoint-Matrix.md](Endpoint-Matrix.md) | Service reuse, new presentation ownership and required backend extensions. |
| [Evidence-and-Storage.md](Evidence-and-Storage.md) | Migration evidence, removal safety and independent recovery. |
| [Progress.md](Progress.md) | Pending package evidence, planning review and authorization boundary. |
| [README.md](README.md) | Authority, reading order and verification index. |
| [EchoCore-Revision-3.2-Change-Report.md](EchoCore-Revision-3.2-Change-Report.md) | Decisions, affected packages, modified files, results and holds. |
| [verify_revision32.py](verify_revision32.py) | Offline checks for the new requirements, package records, gates and acceptance criteria. |
| [Verification.txt](Verification.txt) | Dated verification scope, results and limits. |
| [SHA256SUMS.txt](SHA256SUMS.txt) | Refreshed specification inventory and checksums. |

## Verification and remaining blockers

The [offline checks](Verification.txt) cover the three plan copies, 124 trace items including 105 prior IDs, 96 package fields, 11 review dimensions, dependency order, contract parity, numerical fixtures and the SHA-256 inventory. The original project validator and a separate inventory review confirm 78 historical packages in ten phases and 72 completed. The six root management files are byte-identical to the review inputs.

No documentation blocker remains. No frontend, security, device, performance or hosted acceptance was performed. EC-00 remains NOT_RUN with DEV, CONFIG, ISOLATION and PREVIEW pending under separate authorization. All 12 implementation packages remain PLANNED. Independent access remains unverified under ISSUE-008 and VERIFY-037. Preserve all 47 prediction holds and existing grant limits. No new launch, release or Phase 9 permission follows.

## Earlier Revision 3.2 planning review

The earlier review and its ten decisions are retained below for context. The controlling strategy above updates the presentation and device scope.

**20 December 2026 · Owner-requested planning revision**

Started at 00:47 Pacific on local `f3bf2ed9ec70` and schema 017. Input plans were identical at SHA-256 `c6003326f2fa50705c83d196fcb9a1a62ddcd50112f7843d8cf7df7c772ea344`. The project root plan and engineering bundle were untracked working inputs. Preserve the historical [3.1 plan](EchoCore-Implementation-Plan-Revision-3.1.md) and [earlier change report](EchoCore-Revision-3.1-Change-Report.md).

## Decisions and scope

| Requirement | Result |
|---|---|
| REQ-VISION-45-329 | Record authorized handler, fields and missing delta. Skip redundant logic, endpoints and storage. |
| REQ-VISION-45-330 | Make familiar map images readable in relief with shared coordinate and pick transforms. |
| REQ-VISION-45-331 | Collect placement, gaps and other affected capabilities once. |
| REQ-VISION-45-332 | Allow one observed event. Include all eligible families and contrary evidence when available. |
| REQ-VISION-45-333 | Open a dedicated detail page. Preserve the previous location on return. |
| REQ-VISION-45-334 | Use supported signals and check usefulness without a separate coach agreement gate. |
| REQ-VISION-45-335 | Keep frequencies, counts, units and linked moments while excluding parameters, logs and tests. |
| REQ-VISION-45-336 | Check the six flat areas, open layouts and purposeful hierarchy. |
| REQ-VISION-45-337 | Verify the four exact viewport pairs. The responsive review above now also applies. |
| REQ-VISION-45-338 | Order chapters, cards, graph and progress by dependency. |

## Reuse and residual work

The source review covered backend routers and handlers, analytics modules and device-side analysis in frontend/src. See the [producer inventory](Endpoint-Matrix.md) and plan §3. The existing routes, numerical units and approval boundaries take precedence over new adapter names. Grouping events and opening detail are UI work. A cross-family reference order, a missing binding to an anchor or a distinct-round aggregate may require substantive new implementation. No unconditional set of thirteen routes, geometry service or migration is planned.

This revision keeps the five weights and accepts a known Evidence component plus Frequency or qualified Impact as a practical scoring basis. A score uses the supported weighted sum. Unscored moments stay available. The exact eligibility choice is a design decision for review. Legacy method versions retain their original shape constraints. Changes to the engineering schema apply only to this proposal. The product API remains v1.

Only the approved image contributes decorative relief. Accurate data coordinates still depend on the existing alignment decision. The one-pixel rendering check is independent of historical registration. The four desktop targets cover the entire workflow. The mandatory reconstruction strategy adds tablet and mobile behavior.

The planned functional sequence is EC-00 → EC-01 → EC-02 → EC-04 → EC-03 → EC-06 → EC-07 → EC-05 → EC-08 → EC-09 → EC-10 → EC-11 → EC-12. Earlier engineering day ranges in the graph are historical estimates. Re-estimate the reconstruction, migration, cleanup and required backend work.

## Management review

Reviewed AGENTS.md, PROGRESS.md, MASTER_PLAN.md, DECISIONS.md, KNOWN_ISSUES.md and BENCHMARKS.md together. All six remain unchanged. Preserve HANDOFF-8F-002, 72/78 historical completion, the release block, VERIFY-037, all 47 prediction holds and the existing source restrictions. No new build, API, database, deployment, model, study or release decision. EchoCore progress is independent. For checks and remaining work see [verification](Verification.txt) and [progress](Progress.md).
