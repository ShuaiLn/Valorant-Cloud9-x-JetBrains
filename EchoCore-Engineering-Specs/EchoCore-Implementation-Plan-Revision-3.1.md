# EchoCore | Frontend reconstruction and analytical platform upgrade

**REQ-VISION-45 · Revision 3.1 · Implementation plan and product specification**

**Decision authority.** The owner designates `UIUX plan.md` as the controlling implementation plan for EchoCore. Its product, UI/UX, navigation, presentation and migration decisions supersede conflicting instructions in `MASTER_PLAN.md`, including C15, the glass prohibition in REQ-UI-015 and the old shell reuse requirement. Implement the glass system in §12. Retain compatible palette, access, isolation, accessibility, evidence, resource and recovery controls in this plan. The previous plan and 72/78 historical decisions remain immutable background records. No developer needs the old plan to choose EchoCore behavior. Keep the engineering bundle synchronized with this file. Resolve any drift here first, regenerate the affected contracts and repeat verification.

**Scope.** Build an offline preparation and review tool. Never connect to a live game, capture gameplay, automate media extraction, use OCR or advise live play. Engineering instructions, identifiers, estimates, test scenarios and wire examples throughout this document are private implementation material. Only the product content specified in sections 2–7 and 11–12 may reach users. Copy no planning prose into the interface.

**Baseline.** Planning review started 19 December 2026 at 21:23 Pacific against local `f3bf2ed9ec70`, schema 017 and the supplied Revision 2 working files. The existing product is a migration source. No implementation, Git operation on a remote, service activation or release has been performed by this revision. Phase 0 is the next execution gate.

**First acceptance journey.** With eligible multi-series evidence a coach selects an opponent, inspects a real round, opens a priority, examines a death and its trade evidence, tests one change, restores the exact original frame and adds the evidence to a briefing. Verify the same journey with independent team histories, incomplete observations and a narrow screen.

| Decision | Required result |
|---|---|
| Page order | Tactical Map and dynamic panel → Timeline and Highlights → Top 3 Priorities → Detailed Analysis → Counter-Strategy → Similar Round Retrieval |
| Ranking | Keep the five weights. Rank by the supported lower endpoint. Show bounds for missing dimensions. |
| Time | Ordinary map selection starts paused at its first replayable instant. Explicit evidence navigation opens the requested event. Scrolling never seeks. |
| What-If | One transient edit. Hide every playback timeline. Lock historical navigation. Expose only relevant controls, status, actionable feedback and qualified results. Open Simulation Details from Settings. Restrict operational diagnostics to authenticated administrators. |
| Map delivery | Separate engine tests from per-map, per-patch historical acceptance. Report coverage for both. |
| Contracts | Preserve thirteen new business operations plus one negotiated representation of the existing job-detail operation. Keep device messages local. §8 and the engineering bundle define their boundaries. |

### How to use this plan

Read Phase 0 before scheduling work. Sections 1–3 define composition and selection, Sections 4–7 define behavior, §8 governs integration and data handling, §9 covers naming, §10 owns milestones, gates and handoff, and Sections 11–12 govern every viewport, state and visual review. Match the bundle by revision. Proposed thresholds need independent acceptance before activation.

## Phase 0 — Git Branch and Deployment Workflow

**EC-00 · REQ-VISION-45-000 · ADR-EC-00 · VERIFY-EC-00 · E2E-EC-00 · P0 · NOT_RUN**

### 0.1 Branch strategy

Use `ShuaiLn/Valorant-Cloud9-x-JetBrains`. Production follows `main`. The one development and Preview branch is the **existing** `celeste-eureka`. At the planning snapshot only local main and origin/main appeared in the local refs inspected. That does not establish remote absence. At authorized execution verify repository identity without exposing remote credentials, inventory tracked, untracked and ignored inputs by safe counts, record local HEAD and preserve the owner's edits in a private byte-verified copy. Fetch the two named remote heads and inspect merge base, left/right counts, changed paths and overlapping edits. If the exact branch cannot be verified, stop here. Never create a substitute remote branch.

Use an existing local checkout or track the verified remote head in a separate clean worktree under the same branch name. Keep unrelated dirty work untouched. Reconcile both local and remote development tips without rewriting history. Review and integrate the latest main locally by fast-forward where possible, otherwise prepare a local integration for explicit owner review. Never merge automatically or change main. Keep both sides of conflicts until resolved and tested. Preserve these planning inputs byte-for-byte. Check ancestry, diff, working inventory, baseline validator, build, tests and rollback point. Abort an unsafe integration in the isolated worktree and preserve the original tips. No reset, force update or automatic discard.

### 0.2 Vercel configuration

The owner identifies `main` as the Production branch of the existing Vercel Git integration. Verify this binding **read-only**. Inspect the linked project and repository, branch, build root, ignore rules, deployment eligibility, automatic routing, protection, aliases and recoverable predecessor. Record a redacted snapshot. Preserve Production configuration, credentials and deployment identity. Report a mismatch to the owner. Never change Production, create a project, buy a domain or reroute shared infrastructure for a test.

Verify that `celeste-eureka` builds in Preview and that its persistent protected URL resolves to the latest successful build for that branch. Record the sanitized alias and matched deployment and commit. Failed or unrelated builds must leave the last working alias intact. Limit any separately authorized correction to Preview.

Check variable **presence and scope only**, Preview origin, callback allowlist where used, API base, session and origin isolation, dispatch route, deployment protection and database separation. Use synthetic fixtures in Preview or an isolated harness to prove denials across environments for reads and writes. Never send a test write to Production. Verify that server-only settings stay out of frontend artifacts. Never print values or inspect secrets. Preserve the working setup if a correction needs a separate grant.

### 0.3 Implementation and push restrictions

After Phase 0 passes, perform all implementation phases locally on celeste-eureka. Carry out in-scope local implementation, testing and authorized configuration autonomously. **Never execute `git push` to any branch.** Never create remote commits, merge a pull request, promote a deployment to Production, change remote history or perform a release. Only the repository owner pushes to `celeste-eureka` and creates and merges its release PR into `main`. Automation must never push, merge, promote or manually deploy. The existing Vercel Git integration handles deployments triggered by those owner actions. At each phase boundary report local changes, evidence, failed or blocked checks, rollback point and readiness for a manual owner push.

### 0.4 Development and Preview exit gate

EC-00 covers development and Preview readiness. Record each required check as PASS, FAIL, BLOCKED or NOT_RUN. Complete EC-00 only when all four checks pass.

| Check | Required evidence |
|---|---|
| DEV | Verified repository, preserved work and branch tips, clean isolated `celeste-eureka` worktree, baseline validation, build, tests and local rollback point |
| CONFIG | Read-only confirmation of the existing Production binding to `main` and the expected Git integration, with protected Preview routing reviewed |
| ISOLATION | Scoped environment variables, origin and session guards, isolated database and successful denial tests from §0.2 |
| PREVIEW | Owner push to `celeste-eureka` triggers a successful automatic Preview build. Match the project, branch SHA, environment and persistent protected URL. Test login, one permitted read and one denied action. Verify Production identity is unchanged. |

Accept prior Preview evidence only if the checked commit, project, routing, protections and relevant configuration still match. A settings screenshot alone cannot establish a successful Preview. If Preview evidence is missing, record the specific owner action needed. On failure retain the last good protected alias and restore only affected authorized non-production configuration. Record dependency proof, sanitized configuration diff and owner handoff. Estimate 1–2 engineering days excluding owner actions and external waits.

**PASS unlocks EC-01 directly.** No Production merge, deployment rehearsal, release or historical Production merge evidence is required. An unverified required configuration or isolation check still blocks readiness. Keep release verification outside the implementation dependency graph.

### 0.5 Owner release and subsequent verification

When ready, the owner creates and merges the pull request from `celeste-eureka` into `main`. That single merge triggers the existing automatic Vercel Production workflow. Opening the PR alone does not release it. Never perform an extra merge, promotion or deployment to test the workflow.

After the actual owner-authorized release, record a separate **VERIFY-RELEASE** entry. Match the resulting main commit to the linked project, Production environment, successful build and live domain. Verify access protection, approved smoke checks and recovery of the previous release. On mismatch or failure, record the affected build, alert the owner and follow the approved rollback procedure under owner control. Do not claim a successful release without evidence. Preserve §10 pre-release security, access and recovery requirements.

## 1. Product direction and implementation strategy

EchoCore will be rebuilt as a professional tactical research and match preparation application. The primary experience will revolve around selecting historical matches, investigating tactical findings through interactive replay, exploring hypothetical scenarios, and preparing a coaching briefing.

The visual design, navigation, frontend architecture, interaction logic, and information hierarchy will be reconstructed from the ground up.

The existing analytical engine, data acquisition pipeline, authentication system, database, background processing infrastructure, and validated research capabilities will provide the foundation for the new application.

### Implementation principles

| Area | Decision |
|---|---|
| Product name | EchoCore |
| Temporary logo | Root-level `logo.png` |
| Interface language | English exclusively |
| Frontend | React 19, TypeScript, Vite |
| Visualization | ECharts, Canvas and WebGL2 |
| Backend | Existing Python and FastAPI architecture |
| Database | Existing PostgreSQL architecture with additive migrations |
| Private analysis | Existing authorized device-side Web Worker, extended as required |
| Design direction | Professional esports analysis workstation |
| Primary workflow | Selection → Analysis → Coach Briefing |
| Compatibility | Preserve existing backend contracts and historical recovery images |

Implementation will use the following classifications throughout the delivery plan.

- **[REUSE]** Existing functionality retained and integrated.
- **[REBUILD]** Complete replacement of an existing interface or interaction model.
- **[NEW]** New functionality requiring implementation.
- **[EXTEND]** Existing analytical or infrastructure capabilities requiring deeper development.
- **[GATED]** Design target whose activation needs independent evidence and authorization. Track implementation separately.

### Existing project assessment

The current application has a substantial implementation foundation. The supplied baseline reports 78 unique work packages, 72 completed packages, and nine completed phases. Rerun the validator against the target commit and record any drift before migration.

| Existing subsystem | Available foundation | EchoCore implementation |
|---|---|---|
| Authentication | Access codes, administrative sessions, expiry and revocation | Rebuild interface and onboarding |
| Team Explorer | Historical directories, sample resolution, filters | Rebuild selection workflow and extend scope management |
| Match analysis | Historical summaries, player statistics, comparisons | Consolidate into the Analysis workspace |
| Replay | Historical events, player states, elimination snapshots | Rebuild interactive playback |
| Spatial analysis | Coordinates, density calculations, calibration checks | Extend with enhanced 2D and orthographic 2.5D |
| Tactical intelligence | Recurring patterns, utility sequences, comparison methods | Extend with global weighted finding ranking |
| Economy | Credit ledgers, equipment changes, purchase alternatives | Extend with interactive comparisons |
| What-If | Scenario validation, timing experiments, historical alternatives | Rebuild around the selected replay moment |
| Reporting | Deterministic reports, briefing projection, HTML and PDF | Extend with an editable briefing workflow |
| Background processing | Durable jobs, checkpoints, notifications and budgets | Integrate into a unified processing experience |
| AI administration | Model configuration, spending controls and request management | Consolidate administrative controls |

Register the reconstruction under REQ-VISION-45 with item-level IDs in §10 and the trace matrix. This plan governs the reconstruction. Keep the historical ledger separate.

---

### Repository checks before implementation

Pin the target Git commit and inventory its routes, schema, worker commands, study methods, access boundaries and retained fixtures. The default-branch review found the team rate chart in `Dashboard.tsx` and `Chart.tsx`, player radar in `ScoutingRoom.tsx`, style summaries in `scouting.ts`, and the trade classifier in `deaths.ts`, all under `frontend/src/`. Confirm the target branch before reusing these components. Consult `docs/phase-7-practical.md` and `docs/spatial-density.md` for the historical research boundaries. An independent Team Style radar has not been confirmed. Reuse it when present and semantically compatible. Keep win-rate axes separate from style traits.

Record the existing route and metric inventory in a diff against the proposed contract matrix and registry. Each retained calculation needs its existing tests plus a mapped analytical specification before modification. Mark undocumented routines as pending review. Do not treat a sample of files as an exhaustive inventory.

## 2. Visual identity and interaction design

### 2.1 Design language

EchoCore should resemble a carefully engineered professional match-analysis application.

The interface will use continuous surfaces, aligned information, restrained typography, precise spacing, and meaningful transitions. The tactical map and analytical evidence will provide most of the visual identity.

Avoid generic dashboard conventions, including:

- Repeated rounded statistic cards.
- Oversized introductory headings.
- Decorative gradients, glowing outlines and ambient effects.
- Excessive borders and nested panels.
- Decorative illustrations and unnecessary icons.
- Repeated section descriptions.
- Empty charts and unsupported feature placeholders.
- Identical page compositions across unrelated workflows.

### 2.2 Color system

Retain the established semantic palette and extend it with visualization-specific tokens.

| Semantic role | Dark | Light |
|---|---|---|
| Application background | `#101216` | `#F4F5F7` |
| Elevated surface | `#1C2028` | `#FFFFFF` |
| Primary accent | `#FF4655` | `#C92F42` |
| Primary text | `#F4F5F7` | `#20232B` |
| Secondary text | `#A0A6B2` | `#626875` |
| Divider | `#2D333D` | `#E0E3E8` |
| First comparison series | `#FF8590` | `#AF2334` |
| Second comparison series | `#8ACCFD` | `#185890` |

Use brand red for primary actions, active navigation, the sliding tab indicator, selected findings, playback activity, elapsed time and deliberate emphasis. Give focus its own visible ring. Reserve independent semantic roles for team, attack/defense, selection outline, objective, warning, error, success, uncertainty, hypothetical change and density. Keep team identities stable across side switches. Pair each color with text, outline, line style or symbol. Use no green in the heatmap ramp. Check normal text at 4.5:1 and large text, focus, meaningful controls and graphics at 3:1 against the actual adjacent surface. Use an opaque fallback when a moving background breaks contrast.

| Role | Dark | Light | Secondary encoding |
|---|---|---|---|
| Team A / Team B | #60C9F5 / #D5A4FF | #00608A / #7437A7 | Solid / dashed outline and name |
| Elimination / objective / utility | #FFB765 / #F3DC77 / #8ADBD0 | #984500 / #795B00 / #006D64 | Portrait / diamond / ring |
| Success / caution / failure | #5CD8AC / #F3C269 / #FF8790 | #006C46 / #845200 / #A51630 | Text plus state symbol |
| Timeline remaining | #FFFFFF | #000000 | Elapsed progress uses brand red |
| Density | Transparent → deep red → red → orange → yellow | Same sequence with contrast-adjusted base | Legend, units, raw-cell inspection |

The team row overrides the generic comparison palette above whenever identity is encoded. Use one selection outline distinct from team identity. Verify composed contrast over the busiest heatmap.

Offer Dark, Light and System at login and throughout both roles. First paint is Dark even on a light OS unless the origin has a valid `appearance` choice. Restore only light, dark or system before styles paint. Invalid or blocked storage falls back to Dark with working memory controls. Only System follows live OS changes. Repaint charts, Canvas, WebGL, glass and open dialogs together without losing focus, selection, replay or jobs. Add zero network calls, polls, jobs, analytical recomputations or charges. Respect OS motion settings and keep any additional reduction in memory.

### 2.3 Typography and spacing

| Element | Specification |
|---|---|
| Primary typeface | Segoe UI with system sans-serif fallbacks |
| Page heading | 28–32 px, semibold |
| Workspace heading | 20–24 px, semibold |
| Section heading | 16–18 px, medium |
| Body | 14–15 px |
| Analytical labels | 12–13 px |
| Scoreboard | 32–44 px, tabular numerals |
| Spacing scale | 4, 8, 12, 16, 24, 32, 48, 64 px |
| Dividers | 1 px |
| Control radius | 4–6 px |
| Main content sections | Open surfaces without enclosing borders |

Use whitespace and alignment to establish grouping. Reserve elevated surfaces for dialogs, menus, contextual inspection, and temporary editing.

### 2.4 Motion design system [NEW]

| Interaction | Duration | Behavior |
|---|---:|---|
| Hover and press | 100–140 ms | Color, underline and subtle displacement |
| Selection change | 160–200 ms | Shared selection indicator |
| Contextual details | 180–240 ms | Expand from the originating element |
| Workspace transition | 240–320 ms | Preserve shared spatial anchors |
| Scoreboard collapse | 220 ms | Compress existing elements in place |
| What-If transition | 260–320 ms | Preserve map position while replacing controls |
| Notifications | 160 ms | Enter and dismiss without shifting content |

Use CSS transitions, Web Animations API, and progressive View Transition support. Animate transforms and opacity wherever possible.

Respect reduced-motion settings across navigation, charts, replay controls, dialogs, and shared-element transitions.

Visual animation must never alter historical timestamps, analytical values, or event ordering.

### 2.5 Data availability system [NEW]

Create a shared presentation contract separating three independent dimensions.

| Dimension | States |
|---|---|
| Availability | Complete, Partial, Insufficient, Unsupported |
| Loading | Idle, Loading, Error, Ready |
| Reliability | Observed, Reconstructed, Estimated, Hypothetical |

| Condition | Presentation |
|---|---|
| Complete | Normal presentation |
| Partial | Available information with a compact contextual indicator |
| Insufficient | Historical observations without unsupported conclusions |
| Unsupported | Remove the feature and include the reason in the consolidated limitations section |
| Error | Inline failure feedback and an eligible retry action |
| Estimated | Visible estimate label beside the affected visualization |
| Verified zero | Display `0` |
| Unknown | Display an em dash and an accessible explanation |

Indicators will expand on hover, keyboard focus, or activation. Shape, text, and accessible names will supplement color.

Keep material distinctions next to their subject. A small trailing dot with a shape or icon expands inline on focus, hover or tap. Give it a meaningful accessible name. Partial results show the available content. Retain useful events when broader conclusions fail. Hide irrelevant sections and empty slots. Use one short footer note about the missing capability only when it changes what the person can do. Use concise, actionable recovery for an actual load error. Keep unknown distinct from measured zero. Treat unresolved availability as pending until checked.

### 2.6 Product content boundary

| Surface | What helps the person act | Private engineering record |
|---|---|---|
| Selection | Actual teams, dates, matches, selected relationship, compact gap cue and a warning before starting when a core feature is missing | Effective sample size, eligibility filters, source joins, exclusions, coverage ratios and search windows |
| Analysis | A concrete observation, relevant player, place, time, measured value and unit, compact observed/estimated distinction when material, example and return action | Confidence intervals, effective support, excluded records or reasons, thresholds, denominators used for validation, run IDs, calibration and method versions |
| Priorities and briefing | One sentence, rank when eligible, category, relevant scope, optional score or score range and concise completeness on expansion, evidence and bookmark | Ranking audit, raw calculation traces, model diagnostics, uncertainty tables and normalization constants |
| Simulation Details | Current calculation method, actual completed simulations when sampled, valid readiness intervals and necessary assumptions | Seeds, run IDs, raw samples, model internals and validation traces |
| Administrator Diagnostics | Authorized model metadata, redacted logs, performance and validation records | Secrets, raw payloads, stack traces, restricted history and private device data |
| Wait, error and settings | Progress when meaningful, what can still be used, valid retry/cancel, permissions, spend controls for administration and legal notices | HTTP statuses and paths, job-result retrieval, error codes, stack traces, counters, leases, debug output and internal test instructions |

Use an allowlisted presentation model at every render boundary. Never pass a raw response to a component. The same exclusions apply to tooltips, screen-reader text, hidden DOM, settings, developer switches, notifications, generated prose, browser print and PDF. Suppress a claim if concise wording cannot express a material limitation. Preserve full analysis for authorized verification in its approved runtime. A score range expresses missing weight only. Only Settings → Simulation Details may display the current eligible timing intervals defined in §6.6. Keep them out of analysis, ranking, primary What-If results and reports. Administrator Diagnostics uses its own restricted projection under §7.3.

### 2.7 Complete compositions before component work

Draw the signed-out view, both selection states, loaded and pending replay, summary-only analysis, event inspection, single-edit mode, briefing, settings and management at desktop and phone sizes before building primitives. Give each one a primary task. Keep the brand transition short, preserve actual content during refresh and reserve media sizes. Use skeletons only for unknown geometry where no prior authorized content remains. Apply optimistic updates only to reversible local changes such as a bookmark. Await server confirmation for grants, destructive operations, costs and exports. Virtualize long lists, render changed regions only and use workers for analysis. No generic card grid or mandatory tutorial.

---

## 3. Application structure and page designs

### 3.1 Global application structure [REBUILD]

Replace the existing persistent dashboard sidebar and independent feature pages with three connected workspaces.

```text
EchoCore
│
├── Selection
│   ├── Team Selection
│   ├── Match Selection
│   ├── Map Selection
│   ├── Filters
│   └── Analysis Focus
│
├── Analysis
│   ├── Interactive Replay
│   ├── Spatial
│   ├── Heatmap
│   ├── Tactical Findings
│   ├── Match Overview
│   ├── Team / Opponent Intelligence
│   ├── Player Intelligence
│   ├── Agent Composition
│   ├── Utility Analysis
│   ├── Operator / Spike Intelligence
│   ├── Economy Analysis
│   ├── Counter-Strategy
│   ├── Similar Round Retrieval
│   └── Contextual What-If
│
├── Coach Briefing
│   ├── Selected Findings
│   ├── Coaching Notes
│   ├── Report Organization
│   ├── Print Preview
│   └── PDF Export
│
├── Notifications
│
├── Settings
│   ├── Appearance
│   ├── AI Intelligence & Reports
│   ├── Analysis Manager
│   ├── Data Center
│   ├── Simulation Details
│   ├── Research History (eligible legacy material only)
│   ├── Legal & Data Usage
│   └── Sign Out
│
└── Administrator Management
    └── Administrator Diagnostics
```

The global header will contain the EchoCore identity, current match context, optional navigation, notifications, and settings.

A collapsible navigation outline will follow the user's workflow and expose anchors for individual analytical sections.

Previous and next workspace controls flank the persistent match context. Follow the task order from team to match and map selection, Analysis and Coach Briefing. The outline can hide or reveal page and section anchors. Keep a direct way to expand the workspace or go to priorities without traversing animation. No custom hotkey vocabulary is required.

#### Migration decisions and compatibility

| Existing destination | EchoCore destination | Transition contract |
|---|---|---|
| Team Explorer · #explorer | Selection | Keep the selection owner, presets and frozen independent samples. |
| Dashboard · #overview | Analysis → Match Overview | Retain summary and comparison even without telemetry. |
| Latest Actual | Default sample policy | No extra mode selector. Preserve incomplete recent records and dates. |
| Latest Complete | Selection → Advanced Filters | Explicit opt-in only. Show the changed dates before applying. Never fill gaps silently. |
| What-If Lab · #lab | Analysis → Contextual What-If | Require an eligible paused reference. A cold link offers selection, never a scratch editor. |
| Saved Scenarios | Settings → Research History | Authorized existing records only, read-only and hidden when empty. No new saved scenarios, naming, branching, version management or scratch creation. |
| VOD & Highlights · #vod | Analysis → Video & Highlights | Keep independent discovery and authorized playback. Hide the linked replay switch without verified mapping. |
| Data Center · #data | Settings → Data Center | Separate device and server sources, permissions, resource management and scoped deletion. |
| Analysis Manager · #analysis | Settings → Analysis Manager | Restore eligible work, cancellation and retry through one feed. |
| Match Center · #match and subroutes | Analysis → Replay or matching event inspector | Resolve match-replay, major-events, kill-moments and death-analysis only after access and identity checks. |
| Tactical Map · #tactical | Analysis → Replay, Heatmap or Spatial | Route heatmaps, utility-analysis and operator-profiler to their matching views. |
| #team, #player, #opponent, #agents, #economy | Detailed Analysis → corresponding section | Preserve subject and compatible filters. |
| AI Reports · #reports | Coach Briefing and Settings → AI Intelligence & Reports | Preserve eligible prior reports through compatible readers. No version-management panel. |
| Notifications, access and administration | Header history, sign-in and Administrator Management | Retain one feed and isolated sign-in paths. |

The adapter translates destination fragments before rendering. Keep private references in memory. Back and Forward restore a compatible return frame or offer reselection. Refresh restores authorized durable jobs through the existing service and clears transient edits. Invalid destinations present the closest safe parent without fetching hidden content. Retire legacy presentation only after link, role, state and rollback comparisons pass.

### 3.2 Authentication and onboarding [REBUILD]

Use a centered mark and wordmark, access-code field, primary action, Appearance and a separate Administrator Login. Keep one obvious next action. On successful entry move the mark into the header. On failure retain focus and provide a safe retry.

**Exactly two product roles.** Participant signs in with an access code and has the complete set of EchoCore product permissions, including all analysis, research, playback, simulation, briefing, eligible export and personal controls. There are no reduced feature tiers. Administrator uses separate authentication and owns access management, system policies, integrations, budgets, Administrator Diagnostics and emergency shutdown. Keep administrative actions isolated from participant sessions and private work. Any research access requires its own valid source grant. No role overrides an external restriction, consent, device boundary, cost ceiling or validation hold.

Remove Visitor and Judge from the new role enum, provisioning, routing, onboarding, fixtures for active users and interface. A judging assignment is a purpose on a Participant grant. Keep retired identifiers only in legacy readers and migration tests. Do not map the old generic session label directly to Participant. Verify backing identity, authorized purpose and expiry, require deliberate reissue where grants differ, revoke superseded sessions and deny ambiguous or obsolete credentials. No inherited local-study or administration rights from a renamed code. Test both active roles, cross-code isolation and denied legacy access.

The application will have a short identity transition after successful authentication.

**GRID onboarding**

- Check the existing device authorization endpoint after authentication.
- Automatically open the consent dialog for eligible users.
- Bind acknowledgement to the authenticated identity, device, pinned terms and actual cutoff in the existing authorized private store. Where persistent acknowledgement lacks permission, keep it in memory.
- Avoid repeated prompts while the consent remains valid.
- Allow withdrawal and cache deletion through Data Center.
- Start automatic directory discovery after consent.
- Keep Administrator Management independent. A declined or unavailable device source leaves permitted summary analysis usable.

Recognize consent once while valid. Renewal of access remains independent. A five-minute device grant, one-day encrypted cache and source license have different clocks. Enforce the earliest applicable boundary at every use. Stop on withdrawal, revocation, disqualification, termination or 3 February 2027 at 15:00 Pacific, whichever occurs first. No permanent entitlement. Inspect the actual grant again before submission.

**Entry journeys.** With full evidence, show the earliest paused frame and ten recorded lanes. With summaries only, lead with the match overview, comparative evidence and bookmarks, with no empty map or scrubber. With a single series, lead into events and match findings even when no priority qualifies. If nothing can be used, keep the selection and offer a specific filter adjustment or permission action. Offer permitted analysis immediately while optional enrichment loads.

### 3.3 Team and match selection [REBUILD]

The selection workspace will use generous horizontal composition and progressive disclosure.

```text
EchoCore                                             Appearance   Settings

                  Own Team          VS          Opponent
                  Optional                        Select

──────────────────────────────────────────────────────────────────────────

     Match history                         Maps                  Filters

     Date          Competition             Map pool              Result
     ─────────────────────────────────────────────────────────────────────
     Selected historical series and individual map information

──────────────────────────────────────────────────────────────────────────

     Analysis Focus                                      Start Analysis
```

#### Team selection

- Place optional Own Team and required Opponent buttons either side of VS. Support opponent-only analysis and two-team analysis.
- Display team logos and names within a searchable selection dialog.
- Group teams by verified competitive region.
- Sort within each region by available relevant coverage, followed by stable alphabetical ordering.
- Use initials when an authorized team logo is unavailable.
- Avoid inventing regional assignments from team names.

**[NEW] Team directory enrichment**

Extend the existing team directory with verified region, branding references, source identity, and coverage summaries. Keep restricted directory information within its permitted execution environment.

#### Match selection

Display all eligible historical series in the directory by default. Use virtualized lists and incremental loading.

Browsing the entire historical directory will remain separate from processing every historical match.

Support:

- Exact series and map selection.
- Multiple selected series per team.
- Independent date ranges.
- Direct encounters.
- Independent historical samples.
- Recent 1, 3, 5, 10, and custom sample sizes.
- Map thumbnails for every eligible map, following the asset rules below.

Use one relationship switch in the upper corner of the match dialog with the current mode named above it. If no direct encounter exists, preselect independent histories and let each team open its own matches. A requested direct search that yields none stays empty until the user chooses an alternative. Preserve independent dates when toggling back. Latest Actual is implicit. Place Latest Complete only in Advanced Filters. Keep the main picker free of coverage presets and effective sample statistics.

When an exact rematch cannot be resolved, offer the nearest eligible match with its actual date and identity. Require explicit selection before substitution.

#### Filters

Use one dedicated filter dialog with independently collapsible groups.

1. Roster and Agent Composition
2. Exact Matches and Maps
3. Available Data and Analysis Features
4. Independent Team Date Ranges
5. Patch, Side, Competition, Player and Equipment

Hide features confirmed absent from the selected data. Keep unresolved availability distinguishable from confirmed absence.

Display a concise pre-analysis warning when selected coverage will materially restrict results.

#### Analysis Focus [NEW]

Provide seven optional focus choices.

- General Analysis
- Attack Patterns
- Defensive Patterns
- Operator Intelligence
- Utility Coordination
- Economy
- Agent Composition

Persist the selected focus within the active workspace session. Use it to calculate tactical finding relevance, update ranking, select contextual details, and organize the briefing.

#### Team logos and map thumbnails

Resolve every directory team and every distinct map against a versioned asset manifest at ingestion. Key a logo by source plus team ID and branding revision. Key a thumbnail by map ID, layout revision and patch range. Include authorization, source, dimensions, variant, digest and expiry. Resolve aliases before requesting bytes. Verify image content and aspect ratio. Never guess a logo by name or substitute a different map generation.

Load manifest entries for all eligible items. Decode visible images first, prefetch adjacent rows and deduplicate overlapping requests. Use the same resolved asset in selection, scoreboard, comparison, evidence and permitted reports. Reserve stable image boxes. A missing or denied logo uses initials. A missing agent portrait uses a labeled marker. A missing map thumbnail uses the map name. Record every miss by reason in Data Center. Require every eligible item to have an asset result or documented fallback. Test expired URLs, missing images, two teams with similar names and multiple layouts. Asset visibility provides no evidence of coordinate alignment.

### 3.4 Persistent match context [NEW]

After selection, maintain a fixed match context across Analysis and Coach Briefing.

Initially display team names, competition, date, map, and available score.

After five seconds or downward scrolling, compress the context into team logos, scores and the active match identifier.

For independent samples, keep two selectable fixed contexts. The active one shows the real participants and score. Collapse the inactive one to the analyzed team mark with an accessible name. Switching restores the other choice only after the target is ready.

Selecting the context reopens the appropriate selection dialog without discarding unrelated workspace state.

#### Sample scope and active replay

Keep the comparison scope, replay participants and viewport state separate. The scope contains the two team samples, date ranges, filters, mode and revision. The replay identifies exactly one real series, map instance, round, two participants, event and clock. Independent histories retain two selectable sample contexts. Only one replay owns the map. Its scoreboard always shows the real participants and their score. Keep the compact label **Independent histories** or **Head-to-head** visible after compression. A missing score stays unknown.

For example, comparing A and B using A–C and B–D must initially show A–C or B–D on the scoreboard. Opening B’s evidence switches to B–D. It never places A and B on a fabricated scoreboard. Keep a return location with the previous camera, event, category and scroll anchor. Test both sides and identical map names from different series.

| Action | Atomic result |
|---|---|
| Change map, including the same map in another series | Stop playback, cancel stale reads, clear event, trade, video and time-range state, set the first available round and earliest valid tick, reset camera to fit. A later first observation retains its true offset. Never restore a cached playhead. |
| Open evidence | Check authorization, revision and exact anchor first. Load the real match and map, then seek once to the target. Commit selection, scoreboard and paused frame together. Avoid a visible intermediate reset. If unavailable retain the previous view and show the reason. |
| Change category, filter view or theme | Preserve historical identity and time. An explicit change to the underlying sample creates a new revision and invalidates only dependent results. |
| Resize or rotate | Recompute projection and offsets while preserving the logical camera center, event, selection, playhead, sidebar and scroll anchor. |
| Change map or round during What-If | Reject in the shared controller, including shortcuts, evidence, history and programmatic requests. Require explicit exit before navigating. |

## 4. Interactive Analysis workspace

### 4.1 Composition and scroll behavior

When the corresponding evidence exists, use this single reading order, including keyboard traversal and the compact layout.

```text
Persistent scoreboard · actual participants and active map
Tactical Map                              Dynamic Side Panel
Timeline & Highlights                     Event controls
Top 3 Priorities                          View all
Detailed Analysis                         Section-bound selector
Counter-Strategy
Similar Round Retrieval
```

The right panel contains historical player states, selected evidence details and What-If controls. It never owns the global ranking. Keep the Top 3 immediately after the timeline. The event-specific Trade Analysis expands inside the Timeline & Highlights region as an event detail drawer. Leave it collapsed until a supported event is selected. On narrow screens use the same content in a bottom sheet. Do not insert a second permanent module between the timeline and priorities.

Start with the centered map. Place Replay, Spatial and Heatmap in a compact upper-right switch with Replay initially selected. The right score expands into the ten historical player states, grouped by actual side, with health, armor and changing equipment. Use portraits and names on demand. Use 70–75% of the expanded width for the map and 25–30% for the panel with a practical minimum of 320 px. Span **Timeline & Highlights and Top 3 across both columns** on their own rows. Panel changes never shift the timeline or resize the map. Provide keyboard and touch access without scrolling. Keep stage labels, scroll instructions and progress meters off the page.

Use one native scroll controller with measured geometry and a single scheduled frame. No added motion dependency is required. Use a single scroll progress value over the measured pin range. The following stops are initial tuning values. Measure available height after the scoreboard, safe areas and controls. On short screens switch to the direct expanded layout.

| Progress | Layout |
|---|---|
| 0–25% | Pin the centered map. Interpolate its rectangle toward the measured map column. Reserve the right column first and expose the panel without overlap. |
| 25–45% | Reveal the single timeline and expand its event lanes. Keep the time-to-pixel transform synchronized. |
| 45–75% | Hold the workspace open. Replay, inspection and fullscreen stay interactive. |
| 75–100% | Collapse lanes and sidebar, reduce and recenter the map, release pinning and continue to priorities. Reverse on upward scroll. |

Keep a single map instance. Move its container independently of world coordinates. Recalculate hit testing during transforms. Gesture ownership belongs to the active pointer, modal or targeted interactive control. Suspend scroll transitions during scrubbing, map manipulation, sheet dragging and dialogs. Release capture on cancellation, lost focus or escape. Never trap ordinary page scrolling. While editing What-If keep the workspace expanded and suspend pin exit. On explicit exit restore the previous visual anchor without seeking.

#### Independent scroll and replay state

Separate page-scroll progress from match-replay progress.

Page-scroll progress controls:

- Workspace pinning.
- Map position and scale.
- Sidebar visibility.
- Timeline expansion.
- Workspace exit transitions.

Replay progress controls:

- Match time.
- Player positions.
- Player health and alive/dead states.
- Event selection.
- Utility events.
- Tactical analysis.
- Video playback synchronization.

Scrolling through the page must not unintentionally change the selected match timestamp.

Interaction with the map, timeline, event markers, analytical branches, or modal dialogs must not accidentally advance the pinned scroll sequence or trigger the workspace exit transition.

Preserve the selected round, timestamp, event, and analytical context across layout transitions.

### 4.2 Interactive replay [REBUILD] [REUSE]

Reuse existing replay windows, event ordering, player lanes, historical state reconstruction, kill snapshots, and evidence references.

Implement a new replay controller responsible for:

- Play, pause, speed adjustment, seeking and frame stepping.
- Round and map transitions.
- Player selection and camera focus.
- Equipment, health, armor, life state and Spike updates.
- Playback buffering across paginated event windows.
- Synchronization with the scoreboard, timeline, evidence, and analytical sections.

Display agent portraits as the primary map markers. Reveal names and supplementary information through interaction.

Selecting a player opens contextual branches for available equipment, recent actions, abilities, positioning, and related analytical findings.

Only allow visual smoothing between reliable observations belonging to the same uninterrupted life segment when the movement is geometrically supported. Preserve discontinuities across deaths, revivals, missing observations, uncertain geometry, pauses, and conflicting clocks.

### 4.3 Orthographic 2.5D tactical map [NEW]

**Deliver the complete orthographic 2.5D renderer in the first release. Report historical activation separately.**

Build an orthographic WebGL2 renderer using the existing React and TypeScript architecture.

The rendering pipeline will support:

1. Versioned vector geometry and walkable-area polygons.
2. Shallow wall extrusion.
3. Orthographic projection with a near-overhead camera.
4. Restrained directional lighting.
5. Separate terrain, density, route, event, and player layers.
6. Coordinate conversion and inverse hit testing.
7. Floor-aware visibility when independently supported.
8. Zoom, pan, player focus, and fullscreen.
9. Canvas-based 2D recovery after rendering failure.

Keep analytical coordinates independent of decorative geometry and wall height.

#### Map registration policy

The existing spatial density assessment (repository file `docs/spatial-density.md`) documents 210 map-and-patch combinations, including 145 eligible approximate references and zero independently verified historical registrations.

| Condition | Rendered result |
|---|---|
| Verified registration and geometry | Orthographic 2.5D |
| Verified registration with rendering failure | Enhanced 2D with a concise recovery notice |
| Eligible approximate reference | Explicitly enabled estimated overlay |
| Unverified spatial alignment | Raw XY visualization |
| Missing spatial evidence | Available non-spatial historical information |

Implement a geometry ingestion and verification module covering version, rights, coordinate units, floor, orientation, independent landmarks, holdouts, image integrity, and projection error.

Validate the complete 2.5D engine against independently authored geometric test scenes. Keep these scenes outside operational match analysis. Real historical placement requires independent registration evidence.

#### Two independent acceptance records

**Rendering Engine Acceptance** covers projection and inverse hit testing on independent scenes, wall extrusion, masks, stacked floors, pan, zoom, lighting, layer clipping, context loss and Canvas recovery. Initial screen-space round-trip budget is 1 CSS pixel at supported zoom levels. Keep synthetic test assets out of real match selection.

**Real Match Map Acceptance** requires a separate row per map, layout revision, patch and floor. Inventory every indexed pair. Track geometry source, rights, hash, units, orientation, level, scale, anchor and holdout IDs, residuals, reviewer, status and accepted historical replay sample. The supplied baseline reports 145 approximate references, 43 layout conflicts and 22 other orientation conflicts across 210 pairs. Refresh counts from the actual catalog. No historical pair inherits synthetic approval.

| Delivery step | Required evidence |
|---|---|
| Import or author geometry | Version the source vector, walkable polygons, holes, solid walls, connectors and elevations. Reject self-intersections, invalid units and unlabeled floor overlaps. |
| Register by floor | Freeze independent landmarks before fitting. Proposed minimum is six well-spread fit anchors and four separate holdouts per floor. Check handedness, scale and site alignment. |
| Evaluate independently | Store each error in world units and relative to map diagonal. Proposed gate requires median at most 0.25% and maximum at most 0.5% of diagonal, plus no wrong-floor or wrong-wall-side placement at critical probes. Tighten if passage width demands it. |
| Exercise historical evidence | Check at least two separately sourced authorized rounds for each candidate registration with observed locations and an independently reviewed floor or landmark. Compare raw XY, enhanced 2D and projected positions. Check hit targets and mask clipping. |
| Publish coverage | Report accepted pairs and their eligible round share. Revoke on asset or layout change. Begin with one high-coverage pair, then test a multi-floor pair and a deliberately conflicting pair before expanding. |

Verified registration without usable 3D geometry uses verified 2D if available. An approximate overlay needs explicit opt-in and a visible estimate label. Default to raw XY when opt-in is absent. Never infer floor, metric distance, collision safety or predictive features from an approximate placement. If no historical pair passes, report real-match 2.5D as pending.

#### Historical map delivery ledger

Start from the default branch’s historical density report. Each count below represents a map/patch pair. Approximate means eligible for optional approximate display. All historical registration decisions need their own evidence. Put new results in a dated ledger keyed by map, patch, layout and floor.

| Map | Indexed | Approximate | Layout conflict | Orientation conflict |
|---|---:|---:|---:|---:|
| Abyss | 13 | 6 | 7 | 0 |
| Ascent | 18 | 18 | 0 | 0 |
| Bind | 17 | 17 | 0 | 0 |
| Breeze | 11 | 11 | 0 | 0 |
| Corrode | 9 | 0 | 9 | 0 |
| Fracture | 14 | 14 | 0 | 0 |
| Haven | 30 | 30 | 0 | 0 |
| Icebox | 10 | 10 | 0 | 0 |
| Lotus | 26 | 11 | 15 | 0 |
| Pearl | 24 | 0 | 12 | 12 |
| Split | 26 | 26 | 0 | 0 |
| Summit | 2 | 2 | 0 | 0 |
| Sunset | 10 | 0 | 0 | 10 |
| **All** | **210** | **145** | **43** | **22** |

Proposed first pass uses one Ascent patch with the strongest verified inputs, one Icebox multi-floor case if supported, and a known conflicting Pearl revision as a negative control. Reorder these selections according to available independent ground truth. Expand to the remaining eligible pairs, then resolve conflicting layout and orientation groups individually. Count a pair as fully verified only if every required floor passed. Store the engine result independently.

#### Movement reconstruction

For each actor sort authoritative samples by clock and provider order. Split segments on round, team identity, life, respawn, pause, feed break, reset or clock conflict. Use only adjacent reliable observations. A duplicate timestamp with conflicting positions has no interpolated span.

1. Proposed maximum gap is 500 ms, or a stricter active feed limit. Require positive elapsed time and compatible verified registration on the same floor. Preserve stricter replay pause rules independently.
2. Convert displacement to ground-plane metres only with verified scale. Accept a segment only when distance ≤ verified patch and movement-state speed cap × elapsed seconds + the two measured endpoint error allowances. Missing scale, speed cap or uncertainty disables the interpolation.
3. Require a swept segment using actor radius plus positional error to lie inside the walkable polygon and avoid all solid boundaries and holes. Reject unknown doors, uncertain wall contacts and disconnected regions. A clear shortest path provides no evidence for a historical path.
4. Split at verified connectors and floor changes. Display floor transition markers. Teleports, dashes, launches and unknown mobility events split the segment unless an independently supported trajectory is available. Never run pathfinding to bridge them.
5. For accepted segments use linear interpolation in source time. Ease only camera and heading, taking the shortest angular arc. Label interpolated positions on inspection. For rejected segments clear the moving marker between observations and break the trail. A last-observed ghost must carry its age.
6. Test 0, 499, 500 and 501 ms, exact and above-limit displacement, a thin wall, a door, two stacked floors, death, revival, dash, lost telemetry, backwards seek and replay at multiple speeds. The analytics input must be byte-identical with smoothing on or off.

### 4.4 Heatmap [REBUILD] [EXTEND]

Reuse existing density calculations, life-state tracking, observation windows, coordinate transformations, and spatial evidence.

Implement:

- Exposure and occupancy heatmaps.
- Death, elimination, ability-cast and damage views.
- Player, team, round, side, and phase filtering.
- Team comparison with shared intensity scaling.
- Interactive raw-cell inspection.
- Adjustable temporal windows.
- Smooth transitions between replay and density views.

Use a default 500 ms sampling interval with the existing supported alternatives.

Normalize time-based density by eligible observed duration. Exclude unreliable gaps and retain independent coverage denominators.

**[NEW] Geometry-aware density rendering**

Apply a validated walkable-area mask before displaying density on registered maps. Constrain smoothing to supported connected regions and prevent heat from crossing verified walls or extending outside the playable surface.

When an approved mask is unavailable, retain raw-grid or clearly estimated visualization without claiming geometry-aware accuracy.

Focus, hover or tap a cell to inspect its measured value, unit, actors, related ability when present and the relevant round. Keep analytic support counts internal. Offer a right-side Death Heatmap action and More to expand the current selection to the full eligible match. Use a transparent, deep red, red, orange and yellow alpha ramp. Use identical scales for comparison and mark estimated positions. Clip against independently verified playable regions and floor masks. Where no safe mask exists, show the raw grid without painting unsupported art. Hide floor controls unless evidenced.

### 4.5 Spatial analysis [EXTEND]

Provide two contextual views.

- **Historical Routes** will expose observed transitions, route frequencies, timing, supporting rounds, and alternatives.
- **Formation** will expose supported player groupings, spacing, recorded movement, and formation changes.

Use the right-side Historical Routes / Formation switch. Scrub the interval to update supported explanations and highlighted observations. Reuse Phase 7 historical route and movement research where authorized.

Keep observed transitions, estimated movement, and hypothetical alternatives visually distinct. Unsupported routes and inferred tactical intent remain excluded.

### 4.6 Timeline and event inspection [REBUILD]

Create one timeline component with mode-specific behavior.

| Mode | Timeline meaning |
|---|---|
| Replay | Historical round time |
| Heatmap | Statistical observation window |
| Spatial | Historical route or formation range |
| What-If | No visible timeline or playback controls. Preserve the original reference internally. |
| Video | Independent video playback time |

Divide the timeline into supported round phases. Increase the active segment's thickness during hover or dragging.

Use red for elapsed progress and theme-appropriate neutral colors for remaining time.

Draw a sparse event rail below the line. Always retain the full chronological accessible event list. See the importance rules below.

After the expanded replay timeline leaves the viewport, show its compact bottom scrubber within the analysis workspace only. Suppress it during video, What-If, conflicting overlays and selection.

#### Timeline mechanics

Implement the timeline as one continuous horizontal line divided into meaningful round phases.

Do not represent the timeline as multiple disconnected cards or independent progress bars.

##### Visual behavior

- The elapsed portion of the timeline must be red.
- The unplayed portion must be black in Light Mode and white in Dark Mode.
- The elapsed and unplayed colors must update immediately when the user changes the replay timestamp.
- When the user hovers over a phase or drags the playhead through that phase, its corresponding line segment should smoothly increase in thickness.
- When the interaction ends, the line should smoothly return to its normal thickness.
- Phase boundaries must remain visually recognizable without disrupting the continuity of the timeline.

Round phases should be derived from meaningful available match information. Clearly distinguish inferred phase boundaries from verified events where necessary.

##### Timeline expansion

During the scroll-driven workspace transformation, progressively reveal:

- Round phases.
- Event timestamps.
- Major match events.
- Vertical event lines.
- Death indicators.
- Player portraits.
- Event-specific interaction targets.

Use one measured horizontal axis across the full workspace. Interpolate its bounds with the pinning progress. For nonempty spans map t to left + width × (t − start)/(end − start). Use the measured inverse for input, clamp to the visible interval and select the exact source tick with its ordinal. A zero span permits inspection only. On every resize, panel collapse, fullscreen change or rotation update marker positions, hit testing and focus rectangles in one animation frame. Preserve the selected tick. On short screens skip pinning. On phones allow local horizontal movement and an event sheet, with no mandatory zoom.

**Importance before density.** Resolve display conflicts independently of analytical priority. In order keep the selected event and its linked response, recorded objective changes and round outcome, opening and other eliminations, then relevant ability or equipment events. Other activity remains in the list. Minor events earn at most a short downward tick. Reserve one lane of portraits by default. Greedily admit nonoverlapping targets by tier, exact tick, ordinal and stable ID. Use a minimum 44 CSS px interactive slot where feasible. Collapse adjacent conflicts into the winning marker with a list of all exact times. Never shift a timestamp, merge the underlying evidence or force zoom. Selected events always win their slot. On touch or keyboard open the same list, then restore focus. Keep phase boundaries independent of marker pruning.

Just above the axis, hover or focus reveals the round phase. Below, reveal supported tactical classification in two rows with actual team marks. Keep these overlays temporary. The sticky bottom version contains the basic phased scrubber only, appears within Analysis when the full rail has passed and shares one clock. Suppress it in Video, What-If, selection and blocking overlays.

##### Event representation

Represent significant events using vertical lines extending upward from their corresponding points on the timeline.

Each connecting line must remain precisely aligned with its event timestamp.

Place interactive event icons below the timeline at their corresponding timestamps.

Do not place the primary interactive event icons directly on the horizontal timeline itself.

For player deaths:

- Display the deceased player's agent portrait below the corresponding timestamp.
- Convert that portrait to grayscale.
- Clearly identify the associated death event.
- Maintain the correct relationship between the portrait, event marker, connecting line, and timestamp.

Use the same grouped marker rule for identical or nearby timestamps. Expand the chronological list locally and let the user choose a specific portrait.

Do not alter or distort event timestamps to resolve visual overlap.

#### Timeline navigation and synchronization

The timeline must support direct dragging and precise timestamp navigation.

Dragging the playhead must synchronize:

- Player positions on the map.
- Player health and alive/dead states.
- Available equipment information.
- Relevant utility states.
- Selected round context.
- Contextual sidebar information.
- Video playback only within a verified mapping interval.

Preserve playback, event navigation, native keyboard operation and round boundaries. Never require a shortcut.

Avoid unnecessary API requests during continuous dragging. Use the existing processed replay data, local caching, and efficient state updates whenever possible.

The interface must remain responsive during rapid timeline navigation.

#### Event inspection

Clicking a kill or death event icon located below the timeline must open a dedicated modal titled:

**Kill Moment & Death Analysis**

The modal must use a clean, compact, evidence-driven layout, avoiding excessive cards and unnecessary descriptive text.

##### Participants

Display the following participants vertically when recorded.

- Killer.
- Victim.
- Assisting players, when available.

Each participant row should contain:

- Agent portrait.
- Player name to the right of the portrait.
- Participant role.
- Relevant available participant information.

Do not display invented assisting players or infer assists without adequate supporting evidence.

##### Before-and-After Comparison

Display the relevant match state immediately before and after the kill, where available.

Include:

- Player health.
- Alive-player counts for both teams.
- Numerical advantage.
- Equipment or loadout state.
- Relevant utility state.
- Other meaningful contextual changes supported by the data.

Clearly associate each displayed state with its actual timestamp or observation offset.

##### Kill Weapon and Damage

Display:

- Kill weapon.
- Recorded damage.
- Relevant damage contributions.
- Other verified kill-related information when available.

Do not present estimated or incomplete damage information as exact recorded damage.

##### Death Analysis

Below the factual kill information, display a dedicated Death Analysis section.

Potential analysis categories include:

- Positioning.
- Isolation.
- Teammate proximity.
- Utility support.
- Crossfire availability.
- Historical contextual performance.
- Trade opportunities.
- Numerical disadvantage.
- Relevant preceding events.

Only display findings that the analytical system can substantiate.

Do not populate the section with generic observations merely to fill space.

Do not automatically display raw evidence, technical methodology, data coverage information, or supporting event records inside the primary analytical presentation.

Offer an expandable drawer of real examples and counterexamples. Match map layout, compatible patch, side, phase, economic band, pre-event life and player state, opportunity definition and spatial reliability before observing outcomes. Keep exploratory alternatives separate. For a suspected isolation pattern, compare eligible survival, elimination, trade, no observed trade, documented support and utility examples. Require a complete observation window for a negative. Keep the original death anchor and restore it on Return. Hide empty comparisons. Retain methods, coverage, uncertainty and exclusions solely in the private evidence audit.

Distinguish measured facts, inferred relationships, and uncertain findings. Do not present correlations or incomplete observations as proven causes of a player's death.

##### Modal Closing Behavior

When the user closes the modal:

- Automatically jump the timeline to the selected event timestamp.
- Synchronize the tactical map with that timestamp.
- Preserve the selected death event.
- Update the contextual analysis sidebar.
- Activate the event-specific player contribution analysis.
- Expand the relevant Trade Analysis section below the timeline.

The user must not lose their analytical context when closing the modal.

#### Event-specific player contributions

After selecting a death event, allow the user to click individual player portraits directly on the tactical map.

Clicking a player should reveal animated analytical branches extending outward from their map position or portrait.

The selected player's branches should explain their observed contribution or relationship to the selected death event.

Potential branches include:

- Direct kill contribution.
- Damage contribution.
- Assist contribution.
- Utility contribution.
- Positioning relationship.
- Movement relationship.
- Timing relationship.
- Teammate support.
- Crossfire relationship.
- Trade response.
- Available contextual opportunities.

Analyze both teammates and opponents when supported by the available data.

The branches must be:

- Dynamically generated.
- Context-specific.
- Visually lightweight.
- Progressively animated.
- Expandable for additional details.
- Connected to their corresponding player.

Do not generate identical branches for every player.

Only display relevant findings supported by the selected event and available data.

Distinguish direct contributions from inferred associations. Do not assign causal responsibility or blame to a player without sufficient evidence.

Ensure branch labels do not unnecessarily obscure the map, other players, or important event information.

Clicking outside the selected player or selecting another player should naturally collapse or replace the existing branches.

#### Trade Analysis

Use exactly one event-specific drawer immediately below the rail **inside Timeline & Highlights**. Open it upon closing a supported kill or death inspection. It occupies no permanent space between this region and priorities. Use the same drawer state in a bottom sheet on narrow screens.

The section must be directly associated with the currently selected event rather than displaying generic team-wide statistics.

Where supported, include:

- Whether a trade kill occurred.
- Trade response time.
- Players involved.
- Relevant event sequence.
- Teammate proximity to the death location.
- Numerical changes following the death.
- Available damage and utility contributions.
- Supporting player positioning.
- Historical trade performance in comparable situations.
- Observed factors associated with successful or unsuccessful trades.

Use an explicitly defined and consistent trade classification methodology.

Do not classify unrelated kills as trades simply because they occurred within a short time window.

Where a trade opportunity cannot be reliably established, distinguish it from a confirmed missed trade.

Clicking a trade-related event must synchronize the timeline and map with its corresponding historical timestamp.

Replace the drawer on a new supported death. Selecting a response seeks it while preserving the original event and a direct return. Closing keeps the paused frame. A new round or map clears both references. Suspend the drawer for Video and What-If and restore it only for the same authorized anchor. For incomplete windows show only supported actions and a compact gap cue. Hide unsupported trade controls.

Use the existing classifier in `frontend/src/deaths.ts`. Only an opposing kill starts a window. A confirmed trade requires another member of the victim's team to eliminate the original killer at a strictly later time within 5,000 ms. Retain exact tie, round-end, death and continuity guards. Keep damage-only attempts separate. Incomplete windows and unresolved ties stay unknown without a qualifying recorded conversion. No observed trade does not establish a missed opportunity. Retain the anchor death when a linked trade response is inspected.

#### Video

Place the Video switch left of the replay rail only for authorized embeddable footage with a verified mapping for that round. Replace the map in its rectangle. Capture the original paused frame and use independent video transport, seek position and **Video Highlights**. Filter by available kind, indicate the current item, inspect it and step previous/next in publisher-time order. A narrow sheet replaces the side list. Native keyboard controls, tap and a reduced-motion transition preserve focus.

Reuse the authorized VOD list and publisher index in §8. A highlight owns video ID, publisher time, optional event anchor, mapping revision and interval. Seek video once, then resolve and inspect the real historical event only inside a verified monotonic segment. Update the map context, event, rows and charts together. Use seek origin and generation to suppress loops. Missing anchors or breaks leave the analytical point untouched. Never infer offsets from playback. Independent recordings without a paired segment stay reachable through Video & Highlights outside the linked switch. Keep private matches off external requests.

On exit restore paused replay at the last verified mapped point, otherwise at entry. Offer Return to original for the exact entry anchor and camera. A denied embed, stale mapping or load failure keeps the authorized replay available. Test adjacent segments, breaks, unlinked highlights, filters, repeated seeks, loss of access, focus and both return choices. Publisher alignment remains partial pending actual evidence.

#### Interaction transitions

| Transition | Behavior |
|---|---|
| Replay → Heatmap or Spatial | Pause, preserve the historical point, load the last compatible range or the round extent. Range changes affect the aggregate only. |
| Heatmap or Spatial → Replay | Restore the saved paused point. An explicit evidence click takes precedence. |
| Open or close event | Pause before opening. Closing commits the exact event, expands its trade details, restores focus and enables player branches. |
| Enter What-If | Only from a resolved historical anchor. Disable transport, automatic advance, hotkeys, video and historical navigation. |
| Exit What-If | Drop transient edits and stale work, restore the exact original replay and controls paused. |
| Scroll, change theme, resize or rotate | Preserve all logical clocks. Never allow scroll progress to serve as a replay clock. |

#### Round probability timeline [GATED]

For a qualified historical estimate only, draw the probability history through the chosen point. Hover, focus or tap for a percentage and inspect supported alive counts and Spike state. Keep qualification, version and uncertainty records in the audit. Suppress the entire layer without an independently qualified model.

Restrict local experimental estimates to authorized research contexts. Preserve all existing predictive release holds.

---

## 5. Global tactical finding and scoring engine

### 5.1 Unified finding model [NEW]

Create a dedicated analytical subsystem that consumes existing scouting observations, historical comparisons, recurring patterns, utility sequences, economy evidence, and tactical classifications.

Each finding represents a specific, evidence-backed historical observation.

Supported categories will include:

- Attack and defensive patterns.
- Opening arrangements.
- Rotations and recorded positioning.
- Operator tendencies.
- Utility coordination.
- Player and team tendencies.
- Economy behavior.
- Agent composition.
- Post-plant and retake behavior.
- Recurring deaths and tactical vulnerabilities.
- Confirmed unoccupied areas where complete observation supports the conclusion.

Each finding will contain:

- Stable finding identity and method version.
- Team, player, map, patch, side, phase, and applicable context.
- Concise English description.
- Eligible opportunities and observed occurrences.
- Independent supporting series.
- Supporting and contradictory historical examples.
- Evidence links and exact replay anchors.
- Coverage and reliability.
- Five-dimensional score breakdown.
- Ranking eligibility and exclusion reasons.
- Appropriate coaching considerations.

Compute candidates across the complete eligible scope before pagination, per-map truncation or display filtering. Keep analytical records separate from the user view.

#### Four evidence paths

| Path | Admission | User outcome |
|---|---|---|
| Single-match Findings | One selected series, concrete supported event or within-match pattern with an exact anchor | Inspect the event, player contribution, comparable moments and match outcome. Bookmark a moment or add a coaching note. No cross-series claim. |
| Recurring Findings | Three distinct qualifying occurrences in at least two independent series, plus the detector rules | Compare occurrences and counterexamples. Recurrence alone does not confer rank. |
| Priorities | An eligible global finding satisfying recurrence, detector, access and §5.3 scoring gates | Top 3, expanded ranking and automatic briefing from the same finalized revision. |
| Observations | Supported facts that do not pass every ranking gate | Unranked, inspectable and manually bookmarkable. Never backfill ranks or present an untested trend. |

Use one canonical identity with a context (single or cross-series), recurrence flag and eligibility. Do not show duplicate rows across paths. For one series put the most relevant observed moments below the rail in event order. Drop the empty priority heading. Offer Add to briefing on kills, trades, economy changes and other supported events even if there are no scored candidates. A one-match brief starts with match context and permits selected moments and notes. Do not weaken the ranking rules to populate it.

#### Finding generation and identity

A detector produces occurrences before aggregation. Each occurrence has a rule version, opportunity ID, participant role, actual event IDs, series, side, patch group, phase, eligibility mask and evidence anchor. Generate contradictory examples from eligible negatives only. Use a distinct insufficient-evidence result for an indeterminate opportunity. The following proposed profiles are versioned independently of visual design.

| Family | Opportunity and pattern identity | Start and end |
|---|---|---|
| Recurring deaths | One opposing death per life. Group by subject, side, map revision, phase, verified zone when required, and documented trade or isolation status. Do not equate missing position with isolation. | Death tick is the anchor. Use the supported preceding 10 s and trade follow-up of at most 5 s within the continuous segment. |
| Utility coordination | One team-round with complete windows per tested sequence. Match ordered ability IDs, participant roles, timing band, side, phase and map. For player-specific analysis include actor IDs. Require distinct actors. | First eligible cast starts a candidate. Each accepted next cast must be within 3 s of its predecessor and within 10 s total. Keep the 3/5/10 s outcome windows separate. Resolve overlap for identical motifs by earliest end then stable event order. |
| Holds and rotations | One team-round per rule. Use registered zones or labeled raw source cells in separate namespaces. Preserve the observed hold, three-cell rotation proxy and convergence methods. | First observed qualifying entry through last supported observation. Require 2 s for holds. Convergence requires two teammates entering one cell within 2 s. Never bridge discontinuities. |
| Opening, attack, defense, objective | One eligible team-round per side and phase. A recorded crossing, plant or defuse provides its own anchor. Require distinct evidence for retake, split or save. | Use freeze end, registered event boundaries and round end. Keep elapsed phases separate from concurrent tactical tags. Mark unresolved ends as censored. |
| Operator, economy, lineup | One eligible holder-life, one team-round at an agreed economy snapshot, or one team-map for a full composition. Preserve each method's own denominator. | Recorded possession through loss, freeze-end snapshot, or verified lineup interval. Exclude incomplete identities and unsupported transactions. |
| Unoccupied area | One registered zone and team-window with complete synchronized observations of every relevant living actor. | Only the covered window. Any unresolved position excludes that opportunity. |

Define identity as a canonical tuple of rule family and version, subject, compatible scope, map layout, side, phase, semantic predicate and normalized sequence or zone. Sort unordered sets and preserve ordered events. Merge identical keys and union event IDs. Keep source multiplicity in provenance. Identical evidence from aliases contributes once. A shared timestamp alone never deduplicates events. Collapse exact evidence duplicates with the same predicate and subject. Keep materially different findings from the same category. Review near duplicates separately.

A recurring finding requires at least three qualifying occurrences across two independent series plus method-specific gates. End at a recorded phase change, loss of defining evidence, life reset, gap or round boundary. Preserve last supported time and reason. A censored interval cannot prove the behavior stopped. Keep the existing first-death-per-player-round method intact. Version the new opposing-death-per-life method separately. A revival can add a second opportunity only in the new method. Test both counts and eligibility on the same trace.

### 5.2 Five-dimensional weighted scoring [NEW]

Implement the following unified scoring system in the first release.

| Dimension | Weight | Measurement |
|---|---:|---|
| Impact | 30% | Reliable historical performance difference |
| Evidence | 20% | Effective independent sample support |
| Frequency | 20% | Historical occurrence rate |
| Relevance | 15% | Relationship to the selected Analysis Focus |
| Data Quality | 15% | Completeness, reliability and traceability |

Every eligible dimension uses a common 0–100 scale.

The complete score is:

\[
S=0.30I+0.20E+0.20F+0.15R+0.15Q
\]

#### Impact

Reuse existing matched comparisons, disjoint historical cohorts, outcome calculations, and uncertainty estimates.

For eligible binary round outcomes, use the absolute difference between comparable observed outcome rates, expressed in percentage points.

Preserve the signed difference separately so users can distinguish favorable and unfavorable associations.

Apply the existing comparison requirements:

- At least 20 eligible opportunities per comparison arm.
- At least five independent series per arm.
- At least 80% required coverage.
- Applicable matching and balance requirements.
- Seeded whole-series bootstrap intervals and stability checks.
- Existing multiple-comparison controls where applicable.

Withhold Impact when a reliable comparison cannot be established. Raw counts, model predictions, and AI-generated interpretations cannot establish historical impact.

#### Evidence

Use distinct series containing supporting observations and account for concentration within individual series.

For supporting series with non-overlapping occurrence counts \(n_j\), calculate effective support:

\[
N_{\mathrm{eff}}=\frac{(\sum_j n_j)^2}{\sum_j n_j^2}
\]

Normalize the result with a fixed saturation curve:

\[
E=100\frac{N_{\mathrm{eff}}}{N_{\mathrm{eff}}+5}
\]

The initial normalization uses five effective series as its midpoint. Validate this proposed scoring constant through independent sensitivity analysis before accepting scoring version 1.

Retain actual series, rounds, occurrences and effective support in the internal analytical record. Present the concrete historical situation and meaningful observed rates only.

#### Frequency

Calculate:

\[
F=100\frac{\text{Eligible opportunities containing the finding}}
{\text{All comparable eligible opportunities}}
\]

Use preregistered, category-appropriate opportunity units.

Count repeated triggers within the same opportunity once for frequency. Preserve raw occurrence counts separately.

Record confidence intervals, exclusions, sample coverage and the exact denominator definition for private validation. Apply §2.6 to every output.

#### Relevance

Implement a versioned relationship matrix between finding tags and the seven Analysis Focus options.

| Relationship | Score |
|---|---:|
| Directly matches the selected focus | 100 |
| Supports the selected focus through a defined contextual relationship | 50 |
| Confirmed unrelated | 0 |
| General Analysis | 50 for every classified finding |
| Unresolved classification | Unknown |

For example, Defensive Patterns directly prioritizes documented defensive setups and recurring defensive weaknesses. Relevant Operator positioning and coordinated defensive utility receive contextual relevance when their recorded conditions support the relationship.

Changing focus recalculates Relevance and the final ranking while retaining the underlying historical measurements.

#### Data Quality

Calculate a conservative quality score from the lowest applicable verified coverage proportion across:

- Required analytical fields.
- Required observation windows.
- Participant and event identity.
- Evidence traceability.
- Spatial registration when required by the finding.

\[
Q=100\min(q_1,q_2,\ldots,q_k)
\]

Exclude genuinely inapplicable checks. Missing required quality evidence makes the dimension unavailable.

### 5.3 Eligibility and missing dimensions

Keep all five assigned weights. Require Evidence, Relevance and Data Quality, at least one of Impact and Frequency, current accessible evidence, and all detector-specific gates. Exclude any unresolved defining conflict. Count zero only when the measurement was actually observed or established. Frequency requires a positive comparable denominator. A missing required quality check is disqualifying.

For available dimensions A, let L = Σ over A of w × x and U = L + 100 × Σ of missing weights, with decimal weights summing to one. Missing measurements and contributions are null. Never redistribute. Rank on the unrounded supported lower endpoint L. Each score records available and missing weight totals. Reducing evidence alone cannot raise L. Overlapping ranges leave relative importance unresolved. Show a score range only for eligible incomplete priorities. The range describes missing weight. Keep statistical intervals and sensitivity internal.

| Example | Full dimensions | Missing Impact |
|---|---|---|
| Supplied arithmetic example, other scores 80 | Impact 20 yields 62 | 56–86, ordered at 56 |
| Valid focus example, E=80, F=80, R=100, Q=80 | Impact 20 yields 65 | 59–89, ordered at 59 |

The first row tests arithmetic only. The live relevance matrix permits 0, 50 or 100. Verify behavior when the same finding loses a measured zero, high value or mandatory field. The conservative order can disadvantage sparse categories. Measure this effect separately before accepting the method.

### 5.4 Ranking and interaction

Compute global order over the complete eligible scope. Compare unrounded L descending, then completeness, effective support, presence and value of frequency descending, then stable ASCII identity ascending. A confirmed zero outranks missing frequency at that tie stage. Use exact rational comparisons for ranking contributions or equivalent checked fixed-point arithmetic. Never re-sort rounded display labels. Focus changes update only relevance and rank.

Present the first min(3, eligible count) globally unique eligible findings under Timeline & Highlights. Same-category results are welcome. No category quota, empty card or duplicate in the side panel. Use the rank, category, one specific sentence, relevant scope and concise score or range. On wide desktops share one open row with dividers. At laptop widths let context wrap. Stack compact rows on tablets and phones and keep actions reachable without hover. View all expands the same ordered revision in place. A compact completeness indicator on expansion distinguishes 5/5, 4/5 missing Impact and 4/5 missing Frequency. The same score and meaning follow the finding into an eligible brief or print projection, including accessible text. Offer a short explanation of a missing measurement and original weights. Never show analytical debug fields. See §2.6.

#### Finding navigation and highlights · mapping v1

One evidence controller owns the committed selection. Carry primary module, related modules, team, ordered players, typed filters, chart or metric target, time interval, exact anchors and immutable workspace binding. Select the detector's primary destination deterministically. Additional modules are optional links. Resolve the chosen occurrence, otherwise the first supporting anchor by series start descending, series ID, map instance, round, exact tick, ordinal and ID. Never merge subjects from unrelated frames.

| Family | Primary destination | Highlight only supported targets |
|---|---|---|
| Death or individual trade | Player Intelligence | Victim, killer, event and observed location. Pair the original death with its responder and interval. |
| Team trade, defensive rotation or formation | Team Intelligence | Team members, origin, destination, observed cells, interval and formation members. Keep gaps. |
| Opponent tendency | Opponent Intelligence | Relevant opponents, phases and supporting rounds |
| Utility coordination | Utility Analysis | Participating portraits, casts, attributed interactions and timing windows |
| Equipment efficiency | Economy Analysis | Round points, credits, inventory changes and verified purchase records |
| Operator positioning | Operator Profiler | Holder, custody, attributed use and observed positions |
| Objective or post-plant | Spike Intelligence | Carrier, plant, defuse and recorded locations |
| Composition dependency | Agent Composition | Actual lineup, picks, roles and alternatives |
| Attack, defense or tactical pattern | Team Intelligence | Matching occurrences, phases and related intervals |

**Details** expands in place and prepares the linked section and compatible filters without scrolling or seeking. **Open Analysis** brings that section into view below the sticky controls. **View Replay** checks the evidence binding, loads one real event and commits the complete frame atomically. **Return** restores the prior finding, tab, filters, expanded rows, players, paused tick, camera, focus and scroll anchor. Never restore invalidated private content. Keep a multi-player selection ordered by role and stable ID, with one active actor. Permit explicit occurrence switching.

Use the same selection in map, density cells, spatial view, timeline, highlights, portraits, sidebar, charts, tables, comparisons, trade and mapped video. A hover or focus outline clears on leave. An inspection temporarily overlays a persistent selection. Escape removes only the top temporary layer. Selection survives a tooltip dismissal. Show contrary examples with a distinct line style and text. Hypothetical edits use a separate patterned layer and override navigation until exit. Revocation always wins. Cancel superseded loads. Use keyboard activation, tap and static highlights under reduced motion. No inferred movement, sight, intention or blame.

### 5.5 Cross-category acceptance

Build a held-out comparison set stratified by family, map, patch, team, series concentration, missingness and sample size. Include rare high-impact cases, frequent low-impact cases, concentrated evidence, unrelated simultaneous kills and near-duplicate detections. Separate all series across tuning and evaluation. Compare blind coaching judgments to rank pairs and Top 3, recording disagreement. Report score and contribution distributions by category, top-three turnover after masking each dimension, and bootstrap inclusion frequency by whole series. A practical initial validation target is 30 independently reviewed pairs per eligible family and 70% pairwise agreement on resolved comparisons. Treat these as proposed gates to review with coaches. Withhold claims of validated utility where labels are unavailable.

Do not recruit participants, access held-out labels or commission a study under this planning task. A missing independent judgment set blocks claims of utility.

Test every one of the 32 dimension-presence masks. Require zero cases where dropping one available dimension alone raises the supported lower bound. Require identical ordered IDs across engines, page sizes, input permutations and repeat runs. Review category-specific scale bias before changing any normalization or releasing a new method. Changes create new method versions.

**[NEW] Ranking implementation**

Provide one versioned scoring specification implemented in Python and the authorized TypeScript device analysis engine.

Use shared reference cases and independently calculated expected results to verify numerical parity.

Cache extracted candidate evidence separately from focus-dependent scoring. A focus change must never trigger another historical download or complete event extraction.

---

## 6. Detailed intelligence and What-If

### 6.1 Intelligence navigation [REBUILD]

Place a horizontal player strip and a shared analytical selector beneath the tactical workspace.

The selector will provide:

```text
Match Overview    Team Intelligence    Agent Composition
Utility Analysis  Operator Profiler    Economy Analysis
```

Team Intelligence will transition in place to Opponent Intelligence. Operator Profiler will transition to Spike Intelligence.

Use a sliding selection indicator with accessible tab semantics.

Show each player's name below the portrait. In team, opponent or economy views open a compact player radar in the appropriate team context. Point inspection opens its factors and historical benchmark, with More replacing the detail region with full Player Intelligence. Return restores the previous section. In Utility, select the player in that module. In Operator, highlight the current holder. A portrait on the map after death inspection keeps its event-specific meaning.

### 6.2 Analytical modules

| Module | Experience | Implementation |
|---|---|---|
| Match Overview | Score progression, map results, round outcomes, key events | **[REBUILD]** Existing dashboard and historical outcomes |
| Team Intelligence | Radar, trends, recurring patterns, supported strengths and weaknesses | **[EXTEND]** Team scouting and comparative cohorts |
| Opponent Intelligence | Opponent-specific tendencies and preparation priorities | **[EXTEND]** Independent opponent evidence and global ranking |
| Player Intelligence | Connected radar, historical trends, detailed performance factors | **[REBUILD]** Existing player profiles and benchmark eligibility |
| Agent Composition | Ranked picks, dependencies, role distribution, composition changes, non-mirror outcomes | **[EXTEND]** Existing composition analysis |
| Utility Analysis | Sequences, timing, coordination and follow-up associations | **[EXTEND]** Existing ability and matching analysis |
| Operator Profiler | Possession, attributed usage, opening involvement and supported positions | **[EXTEND]** Existing Operator evidence |
| Spike Intelligence | Custody, plants, defuses, post-plant and retake events | **[EXTEND]** Existing objective timelines |
| Economy Analysis | Historical credit curves, inventory changes, efficiency and alternatives | **[EXTEND]** Existing economy and purchasing engine |

Start Team Intelligence with overview and performance trend, then the performance/style switch, supported radar, recurring patterns and their conditions, common agents, recurring deaths and eligible experimental map performance. Style covers tactical distribution and transitions. Expand individual trend points into linked factors. Map picks and non-mirror wins use a ranked single column with portraits and comparable outcomes. Keep composition changes and retained lineups distinct. Default Utility to General with coordinated portraits, then allow player casts, counts, positions and heatmaps. Sections collapse independently. Lead each section with an existing eligible contextual report when useful, including player context in Economy. Opening a section never generates content.

### 6.3 Charts and contextual analysis [NEW]

Extend the ECharts integration with linked line charts, connected radar polygons, timeline markers, comparative bars, and contextual inspection.

Charts will support:

- Hover and keyboard inspection.
- Selection synchronized with replay.
- Expandable contributing factors.
- Historical benchmark details.
- Text and table equivalents.
- Consistent scaling across comparable samples.
- Theme changes without remounting the workspace.

Missing radar dimensions must remain visibly incomplete. Do not join unknown values into misleading polygons.

#### Section-bound sticky navigation

Use a single segmented tablist in the normal flow at the top of Detailed Analysis. Scope its containing block to that section only. Keep it outside the transformed pin container. Apply CSS sticky positioning with the actual visible bottom of the persistent scoreboard as the top inset. Observe changes in stacked header height, safe areas, fonts and rotation. Recompute on the next animation frame. Avoid an unintended ancestor scroll container. Do not clone the selector.

Below the scoreboard, keep the indicator aligned to the active control. Above the start and past the end, release the selector naturally. Counter-Strategy and Similar Round Retrieval fall outside its sticky range. Preserve selected tab, filters and evidence on reentry. Support arrows, Home, End and activation. On a narrower viewport scroll the tab strip locally to reveal the current label. On category change preserve the content anchor or restore a compatible saved offset. Clamp long-to-short replacements so the first valid content stays visible below both controls. Set scroll padding and target margins from their measured combined height. Avoid document jumps and duplicate scroll controllers.

#### Analytical display contracts

| Section | Required output and boundary |
|---|---|
| Team Intelligence | Distinct performance and style views. Retain existing style axes when verified. For a missing style component, use supported behavior rates and dates with visible units. Require approved axes and normalization before drawing a new polygon. Never relabel team win rates as tactical style. |
| Benchmarks and trends | Show subject, dates, map, side, role and comparable benchmark where useful. Break lines over missing periods. Retain cohort sizes and computation notes internally. |
| Map performance | Separate observed results and explicitly qualified estimates. Suppress unsupported comparisons. |
| Player Intelligence | Keep history, trade partners, observed contributions and repeated deaths linked to life and round. Support team and player drill-down. |
| Agent Composition | Compare current and observed historical alternatives by compatible map, patch and lineup. Separate non-mirror results and sample support. Do not infer the effect of swapping one agent. |
| Tactical patterns | Align supported periods, rates and transitions. Keep sparse events as observations. Record frequency denominators internally. |
| Utility | Distinguish confirmed landing, supported estimated landing with uncertainty, caster position only and unknown. A caster coordinate never substitutes for the target. |
| Economy | Support team and player scope. Keep inventory value and verified spending separate. Unknown acquisition history never becomes a purchase. Round totals require valid fields for all relevant players. |

#### Focus relationships

Use the primary supported tag to determine the direct match. A contextual match requires a recorded link inside the same opportunity. An empty or unclassified tag set remains unknown. General assigns 50 to every classified candidate. Verified unrelated combinations get zero.

| Selected focus | Direct tags | Contextual evidence |
|---|---|---|
| Attack Patterns | Attacking movement, execute, attack opening, attacking post-plant | Linked lineup, utility, Operator, economy or death event during that attack |
| Defensive Patterns | Defensive hold, defense opening, retake | Linked setup, rotation, equipment or trade opportunity on defense |
| Operator Intelligence | Operator possession, usage or documented opening | Linked support utility, loadout or formation |
| Utility Coordination | Multi-player sequence, cast interval, resource timing | Linked attack, hold, plant, death or trade |
| Economy | Loadout value, verified spend, purchase scenario | Linked weapon possession or supported economic outcome |
| Agent Composition | Lineup, role mix, historical alternative | Linked utility combination or documented team style in that lineup |

#### Opportunity and normalization audit

Lock the detector and opportunity unit before examining outcomes. Use distinct series support for Evidence, eligible positive shares for Frequency, measured minimum coverage for Quality, the table above for Relevance, and matched outcome difference in percentage points for Impact. Keep Impact missing when a family has no defensible outcome contrast. Compare score distributions and top-three exposure against blinded within-family judgments before enabling a new family. Store family, denominator, reference baseline, raw difference, direction, original unit, normalized value and scoring version for every evaluated dimension.

### 6.4 Utility intelligence

Provide General and Player views.

Show verified casts, phase distribution, multi-player sequences, cast intervals, coordination patterns, and existing 3-, 5-, and 10-second follow-up associations.

Separate cast position, attributed interaction, aim direction, and landing evidence.

Suppress unsupported coverage geometry, precise landing, inferred effect and causal conclusions. The current grant admits no inferred landing. Keep any future estimated-landing method inactive pending independent evidence and explicit authorization.

### 6.5 Economy intelligence [EXTEND]

Make the economy timeline the primary visualization.

Selecting a round reveals:

- Opening and freeze-end credits.
- Recorded equipment value.
- Available inventory changes.
- Known transactions.
- Historical results.
- Comparable economic situations.

Add Scenario Comparison beneath the timeline.

Maintain separate analytical definitions for Actual Buy Efficiency and Loadout Value Efficiency. Display actual spending efficiency exclusively when complete verified transaction evidence exists.

Use **Equipment Changes** as the primary inventory terminology.

Use aligned round curves for each team with shared units, focusable points, the actual round result and expandable equipment changes. Separate observed, reconstructed and associated changes. Suppress exact purchase history, spend, acquisition source and buy labels without appropriate receipts or rules. Show legal alternatives and buy recommendations only with verified patch prices, retained gear, payer, recipient, balances and slots. Keep historical comparison here. Editing the selected round belongs to What-If.

### 6.6 Contextual What-If [REBUILD] [EXTEND]

Remove the standalone What-If Lab from the new navigation.

What-If begins at a selected historical replay moment.

```text
Historical replay
       ↓
Pause and capture reference
       ↓
Create immutable baseline
       ↓
Edit one hypothetical scenario
       ↓
Validate and run eligible analysis
       ↓
Inspect differences and uncertainty
       ↓
Reset or return to original replay
```

Entering What-If preserves the map camera, selected player, historical round, and exact reference position. Replace the right inspection column with scenario controls.

Keep an **Experimental** indicator visible throughout the experience.

#### Supported interactions

- Historical baseline inspection.
- Editable eligible player and equipment states.
- Remaining utility and timing parameters.
- Economy Simulation.
- Utility Coordination.
- Timing Simulator.
- Sensitivity Analysis.
- Settings → Simulation Details for the current result and relevant run controls.
- AI Interpretation.
- Reset Changes.
- Exit What-If.

Missing editable inputs may be provided manually and must remain labeled as hypothetical.

#### Scenario controls and settings

Capture the baseline with its immutable revision, series, map, round, event order, time, selected player, camera and evidence state. Keep one **Experimental** indicator at upper right with a brief explanation on hover, focus or tap that edits are hypothetical and outcomes may differ and a compact **Historical Reference**. On entry offer a local editor anchored to the panel with the eligible fields and a way to supply missing hypothetical inputs. Use the order below whenever an illustration differs. Never reuse its example metrics. Expand details over the panel, using a sheet on phones. Keep controls in this order.

1. **Modified Scenario** shows original → edited values. Offer drag and keyboard position editing on verified geometry. Withhold precise spatial outputs on unverified geometry.
2. **Scenario Comparison** presents eligible differences. Include **Economy Simulation** here for changed balances, legal purchases, equipment value, budget feasibility and supported recommendations. Require the necessary prices, ownership, phase and rules before recommending purchases. Suppress win probability until a model independently qualifies for the domain and every relevant change.
3. **Utility Coordination** shows **Readiness Rate** for the original and edited scenarios and the difference in percentage points. Compare only compatible results for the same baseline, objective, metric and method with valid charges and timing windows. If one side is unknown, show only a supported standalone value and omit the difference. Offer the missing input where useful. Keep timing readiness distinct from round-win probability.
4. **Sensitivity Analysis** shows how eligible outcomes change across an explicit parameter grid using comparable runs.
5. **AI Interpretation** opens an evidence panel from a one-sentence summary. Refresh paid content only through an authorized explicit request. Mark stale interpretations and offer deterministic local explanations where allowed.
6. **Timing Simulator** opens editable time windows, deadlines, charges and delay inputs. Keep the run action here. Link to **Simulation Details** in Settings without adding another panel section.
7. **Reset Changes / Exit What-If** provides two separate actions. Reset restores the captured baseline inside the editor. Exit or the mode toggle discards the edit and returns to the exact paused historical point.

Keep this order in the desktop panel and mobile sheet. Omit unavailable results and empty placeholders without reordering the remaining controls. Hide all playback timelines, lock map and round navigation, and keep the historical reference visible throughout editing. Show pending state, cancel and valid recovery actions. Flag invalid fields locally. Keep an essential qualification next to its result when omission could mislead.

#### Simulation Details

Open **Settings → Simulation Details** in context. Preserve the draft, paused anchor, player, camera and focus on return. Opening or closing details never starts a run. Bind results to the authorized session, scope revision, baseline hash, edit revision, method and seed where used. Clear obsolete values on edits, reset, exit, cancellation, failure, expiry or scope change. Ignore late responses. Never offer a previous user's result or a run history.

| Field | Display rule |
|---|---|
| Calculation Method | Show a plain English description of the actual method. Uniform timing evaluates a formula. Paired simulation reuses the same draws across both scenarios. Withhold validation-only results. |
| Simulations | For a successful sampled result show the actual completed draw count once per paired run. Never double the count or substitute a budget, requested count or example. Omit for closed-form timing. |
| Statistical Interval | Label the edited readiness 95% Wilson interval and the baseline interval separately where available and valid under timing.uncertainty. Show percentages. This describes sampling error under the assumptions. Never subtract interval endpoints or label a readiness interval as win probability. Omit absent, invalid or inapplicable intervals. |
| Assumptions | Show only relevant assumptions, including the distribution or sampling rule, timing window, deadline, applicable delays, charge constraints and manually supplied values. Make hypothetical inputs identifiable. |

While a run is pending, show progress and cancellation. Retain inputs for correction or retry on failure. When no eligible result exists, keep the applicable input and recovery controls. Never fill a missing value with zero. Keep technical run history, raw traces and seeds private. Model and validation summaries follow §7.3.

| Change | Invalidate and recompute |
|---|---|
| Position | Eligible separations, formation, supported spatial measures and map constraints |
| Life state | Living counts, active roster, applicable resource constraints and eligible model features |
| Equipment | Inventory value, payer budget, price and slot eligibility. In-round edits are hypothetical. |
| Charges | Reservation conflicts, readiness eligibility and dependent computations |
| Timing | Deadline probability and paired timing outputs |
| Several timing values | Sensitivity grid and results at each configured point |

Lightweight checks are immediate. Expensive runs require an explicit action. Keep a missing original field unknown when a manual value is added to the edited scenario. Simulation comparisons require two compatible results. The supplied 10,000 runs and percentage examples are illustrative. Preserve the existing local paired limit unless a separate implementation passes performance and statistical review. Closed-form results have no draw count.

Validate life states, credits, charges, objective conditions, remaining time, equipment legality, and simulation constraints before execution.

Reuse existing bounded simulation jobs for permitted server scenarios. Extend the device-side hypothetical engine for restricted historical inputs without uploading those inputs.

Timing completion estimates must remain separate from round-win probabilities.

Display Modified Win Probability only after a model is independently qualified for the modified scenario and its complete domain.

Remove the following features from the new primary experience:

- From Scratch creation.
- Saved Scenarios.
- Scenario naming and history management.
- Multiple alternative management.
- Standalone scenario comparison pages.

Retain the underlying historical implementations and compatibility contracts for recovery.

### 6.7 Counter-Strategy and Similar Round Retrieval

Place these sections after the detailed intelligence workspace.

Counter-Strategy will combine supported recurring observations, potential responses, contingencies, limitations, and evidence links.

Similar Round Retrieval will reuse historical filtering and past-only comparison logic. Extend the retrieval module to accept the active historical reference directly, eliminating the need to manually construct a separate scenario.

Keep strict matches, exploratory alternatives, and incomplete historical references distinguishable.

---

## 7. Coach Briefing, settings and reporting

### 7.1 Coach Briefing [REBUILD] [NEW]

Design Coach Briefing as an editable preparation document with a compact outline and a continuous editorial surface.

```text
Coach Briefing
────────────────────────────────────────────────────────────────────────────

 Outline                 Match context and preparation focus

 Tactical priorities     01  Tactical finding
 Team tendencies             Supporting evidence
 Operator threats            Coaching considerations
 Utility coordination        Notes
 Economy
 Counter-strategy        02  Tactical finding

                         Additional bookmarked observations
```

Initialize exactly **automaticFindingCount = min(5, eligibleFindingCount)** once from the same final ranking revision as Top 3. Counts 0, 1, 2, 3, 4, 5, 10 and 100 produce 0, 1, 2, 3, 4, 5, 5 and 5. Do not initialize from preliminary rankings. At least three eligible items guarantee the identical first three IDs. Single-match evidence and notes remain available through explicit additions.

Users can:

- Bookmark findings from any supported module.
- Remove automatically included items.
- Rearrange sections through dragging or accessible movement controls.
- Add and edit coaching notes.
- Open supporting evidence.
- Review omitted content.
- Preview permitted printable sections.
- Export eligible content to PDF.

Deduplicate items using stable finding identities.

Preserve manual ordering, removals, notes, and bookmarks when rankings change. Offer an explicit action to refresh automatic recommendations without silently overwriting edits.

Drafts remain isolated within the active authenticated session in memory. A removed automatic item is tombstoned by stable identity until explicitly re-added. A duplicate bookmark promotes the existing item without moving it. On focus or ranking change preserve the working order and show a refresh action. Preview the diff, keep manual edits and tombstones, replace only untouched automatic slots on confirmation and never silently fill a removal. If a priority loses eligibility but a fact remains authorized, offer to keep it as an observation without a rank. Invalidate stale jumps. Purge revoked evidence and dependent notes immediately. On scope change confirm a new draft or cancel the change before leaving a valid draft. Never carry references across scopes or sign-ins.

### 7.2 Reporting and export [EXTEND]

Extend the current reporting and printing pipeline to support:

- Ordered user-selected sections.
- Authorized coaching notes.
- Ranking explanations and historical references.
- Focus-specific report organization.
- Matching HTML and PDF projection.
- A4 and Letter formats.
- A concise confirmation of which approved content will print. Keep exclusion lists private.

Generate print-ready HTML before PDF.

Maintain deterministic report generation when external AI is unavailable. Recheck authorization during assembly, rendering, and download.

Place Print Preview and Export PDF at the document footer. Opening export allows a final reorder, removal and note edit before explicit confirmation. Rebuild and bind the digest after any change. A canceled review leaves the draft intact. Never copy action labels into the document. Restricted GRID evidence, dependent notes, private study, hypothetical edits and prohibited derivatives stay off the server and out of print. Historical export and external generation remain denied under the current grants. Render eligible ordered HTML first. Offer PDF only for the same authorized sections. With no permitted projection, keep the screen-only briefing usable.

### 7.3 Settings [REBUILD]

Use a compact settings navigation and a continuous content area with aligned controls.

| Destination | Responsibilities |
|---|---|
| Appearance | Dark, Light, System, motion preferences |
| AI Intelligence & Reports | Authorized interpretation controls and usage information |
| Analysis Manager | Device processing, server jobs, cancellation, recovery and retries |
| Data Center | Sources, coverage, permissions, quality, synchronization, cache and resources |
| Simulation Details | Current inputs, readiness and recovery, calculation method, actual simulation count, statistical intervals when applicable and necessary assumptions under §6.6 |
| Research History | Compatible read-only legacy material only when permitted and present |
| Legal & Data Usage | Provider attribution, permitted purposes, retention and restrictions |
| Administrator Management | Access codes, integrations, model policies, budgets and shutdown controls |
| Administrator Diagnostics | Administrator Management → Administrator Diagnostics, restricted to separately authenticated administrators |

Use a compact settings list. Group model policy, spend and usage controls under Administrator Management → AI Intelligence & Reports. Put resource usage, source purpose and permissions by device or server under Data Center. Separate device and server activity with eligible recovery in Analysis Manager. Sign Out is last. Offer a scoped cache deletion action followed by a controlled workspace refresh.

Separate device cache deletion from administrator-managed server cache operations. Require explicit scope identification and confirmation for destructive operations.

#### Administrator Diagnostics

Provide a read-only view under **Administrator Management → Administrator Diagnostics**. Require a valid administrator session and scoped permission at the server on every read, including cached reads. A Participant must receive no diagnostic payload, route content, hidden DOM, accessibility text or cached response. Clear the view on expiry, revocation, account change and sign-out. Keep admin data outside participant reports, exports, notifications and AI prompts.

| Area | Authorized information |
|---|---|
| Model Internals | Model identifier and version, method, supported features, applicability limits and qualification status |
| Logs | Redacted timestamp, component, severity, safe event summary and outcome |
| Performance | Measured job duration, latency, memory use, workload and failures with units and measurement window |
| Validation Records | Check name, tested version, date, approved summary, outcome and outstanding limitations |

Reuse authorized management sources. Withhold an unavailable field. Never expose credentials, raw logs, restricted match records, model artifacts, participant inputs or private device data. This view grants no new data collection, remote upload, processing rights or release privileges.

### 7.4 Notifications [REBUILD]

Reuse the existing consolidated job-update feed, unread tracking, acknowledgement logic, and polling intervals.

Show short-lived corner notifications and a persistent notification history accessible from the header.

Notifications must preserve job identity, recovery actions, and permission checks without exposing private configuration.

### 7.5 AI capability boundaries

Build the new AI presentation components around the existing controlled generation pipeline.

Support contextual interpretations, concise summaries, expandable evidence, deterministic alternatives, and clearly labeled generated content.

Keep ordinary evaluation useful with cached or deterministic content. Retain cost reservations, deduplication, anomaly monitoring, per-code and global caps and emergency shutdown. The proposals for perpetual retention, unlimited ordinary requests, higher Production budgets and third-party processing of historical GRID derivatives remain inactive pending independent permissions and evidence. A product role never grants those rights. Preserve the 47 prediction holds and the separate protection of combat and terminal results.

Legal & Data Usage explains project-only use, ownership, existing attribution, no redistribution or training rights transferred to an AI service and the applicable cutoff. For any future approved processing require documented provider controls, opt out of training and retention where available, and recheck the license, destination and approved fields. No third-party artwork, Discord material or external report distribution without a verified right.

No automatic paid generation may occur through navigation, replay, appearance changes, report assembly, or export.

### 7.6 Draft and report continuity

Warn before destructive reload with unsaved changes. Restore only valid durable job state on reconnect. The editable draft, permitted projection and transient What-If edit have separate lifetimes. A refresh never reconstructs a prior user's draft. Test changing focus during edits, removal followed by refresh, stale notes, duplicate bookmark and shared code in two sessions.

## 8. Frontend architecture, backend extensions and database implementation

### 8.1 Frontend architecture [REBUILD]

Create a new application entry and modular frontend architecture under `frontend/src/echocore/`.

```text
echocore/
├── app/
├── design-system/
├── navigation/
├── authentication/
├── selection/
├── workspace/
├── replay/
├── spatial/
├── findings/
├── intelligence/
├── simulation/
├── briefing/
├── administration/
├── services/
├── state/
└── workers/
```

Retire the existing shell, dashboard composition, page-specific state management, and legacy presentation styles from the active application bundle after acceptance.

Extract and retain validated analytical implementations currently embedded in browser-side modules.

Introduce shared typed controllers for:

- Authentication and permission state.
- Immutable analytical selection.
- Active team and match context.
- Historical replay clock.
- Map camera and visualization mode.
- Evidence navigation.
- Tactical finding ranking.
- What-If state.
- Briefing draft.
- Background jobs and notifications.

Use React context, reducers, scoped external stores, and typed service adapters. Avoid unnecessary new application dependencies.

Implement request cancellation, stale-response rejection, incremental rendering, virtualized lists, compatible cache reuse, and lazy analytical module loading.

Navigation fragments will contain destination information only. Private selections, evidence, scenario inputs, and credentials remain outside browser URLs and ordinary preference storage.

### 8.2 Existing backend integration

Retain the `/api/v1` contracts and extend them through compatible modules.

| Subsystem | Existing contracts to reuse |
|---|---|
| Authentication | `/auth/access-code`, `/auth/admin`, `/auth/session`, `/auth/logout` |
| Device authorization | `/device/access` |
| Selection | `/scopes/teams`, `/scouting/matches`, `/scopes/resolve` |
| Historical overview | `/analysis/{sid}/overview` |
| Coverage | `/analysis/{sid}/quality`, `/analysis/{sid}/telemetry` |
| Replay | `/matches/{match_id}/replay/windows` |
| Spatial | `/analysis/{sid}/movement`, `/analysis/{sid}/heatmaps`, `/maps/{map_id}/calibration` |
| Tactical evidence | Utility, Operator, equipment, combat, Spike, elimination and death endpoints |
| Video | Match VOD discovery and publisher index endpoints |
| Scenarios | `/scenarios`, `/simulations`, `/predictions` |
| Research | Existing authorized local `/practice` projections |
| Reporting | `/reports/assemble`, briefing, print, export and download endpoints |
| Background processing | `/jobs`, `/jobs/updates`, cancellation and retry endpoints |
| Administration | Existing access-code, AI, cache, integration and resource endpoints |

### 8.3 API contracts and execution boundaries

Use `/api/v1` and an explicit EchoCore media contract (`application/vnd.echocore.v3+json` Accept, UTF-8 JSON requests, Vary on Accept). All thirteen business paths are proposed additions at the inspected commit. Negotiate one additional **representation** on existing GET /jobs/{jid}. Old clients retain their original JSON, validation, names and errors. Add no separate poller. §8.8 defines compatibility and rollback. Generate the standalone schema and binding declarations from OpenAPI and compare in CI. Treat the two-role policy as the sole new product entitlement model.

Use one data-routing decision before cache lookup, processing or transport. Device-restricted selections, identifiers, inputs, private findings and derived historical data stay inside the authorized device boundary. Use equivalent typed Worker messages with local IDs. Public metadata, explicitly authorized server scopes and allowed export projections use scoped server adapters. Reject mixed requests if a safe projection cannot be built. Do not send restricted references in logs, query strings, cache keys, errors, tracking, AI prompts or PDF jobs. Check policy on submission, cache read, completion and download. A denied operation never falls back to another processing environment.

**Contract matrix.** All rows inherit the controls below. Use the bundle for field-level schema definitions.

| /api/v1 | Body or query | Success data | Entitlement | Cache | Order |
|---|---|---|---|---|---|
| `GET /selection/directory` | q?, region?, patch?, limit?, cursor? | DirectoryPage | directory | 60 s | Region, coverage desc, folded name, ID |
| `POST /selection/preview` | Selection | Preview | scope | 15 s | Capability ID |
| `POST /workspaces/resolve` | Selection | Workspace | scope | None | Recent start and ID desc, explicit input order |
| `GET /workspaces/{id}` | revision, cohortId?, limit?, cursor? | Workspace with paged resolved membership | scope | 30 s | Stored cohort and inclusion order |
| `GET /workspaces/{id}/findings` | focus, revision, lane?, limit?, cursor? | RankingPage | findings | 30 s | Section 5.4 or chronological observations |
| `GET /workspaces/{id}/findings/{findingId}` | focus, rankingRevision, revision, limit?, cursor? | Detail | findings | 30 s | Support then contrary, anchor order |
| `GET /workspaces/{id}/highlights` | mapInstanceId, round, startMs, endMs, revision, videoId?, kind?, limit?, cursor? | HighlightsPage | findings | 30 s | Publisher ms and ID for video, otherwise round tick, ordinal and ID |
| `GET /maps/{id}/geometry` | patch, layoutId, floorId | Geometry | media | 300 s | Polygon ID at ingestion |
| `POST /workspaces/{id}/similar-rounds` | SearchInput | Matches / Ticket | findings | 30 s | Tier, score desc, support desc, recency desc, ID |
| `POST /workspaces/{id}/economy/compare` | CompareInput | Comparison / Ticket | simulation | None | Original then modified |
| `POST /workspaces/{id}/what-if` | SimulationInput | Simulation / Ticket | simulation | None | Edit identity and player ID |
| `POST /briefings/preview` | PreviewInput | Projection | briefing | None | Submitted section order |
| `POST /briefings/export` | ExportInput | Export / Ticket | export | None | Approved projection order |
| `GET /jobs/{jid}` | Negotiated resultRevision?, limit?, cursor? | JobResult | original operation | None | Committed step and result order |

#### Shared semantics and acceptance

Use the existing access-code session transport for Participant data, separate Administrator authentication for management and origin checks on writes. Authorize identity, session, entitlement, purpose, environment, source, policy and expiry before lookup and again at completion. Device-only data never enters HTTP. Bind technical fields to internal services and reduce to §2.6 before display.

Use closed UTF-8 JSON, exact provider ticks plus ordinal, integer milliseconds from the specified clock origin, one-based rounds, whole credits, percentages on 0–100 and signed percentage points. Position edits require the anchor frame and floor. Reject reversed ranges, duplicate IDs, mismatched revisions and unknown units. Omitted optional filters impose no restriction. Empty filter lists are invalid. A measurement without evidence stays null with a reason. Preserve observed zero.

A 200 result contains data and meta. Meta carries origin, source revision, method, schema, policy revision, UTC as-of and expiry and correlation ID. Cursors are opaque, bound to the caller, query, revision, focus, sort and final key. Pages default to 25 with a maximum of 100. A null cursor ends the sequence. Reject changed snapshots and never silently restart. Nonpaged results are single resources or bounded arrays. Reject oversized bodies without truncating analytical inputs. Preview and resolution use the same canonical filters. On a snapshot change return a conflict. When map or sample limits are exceeded request a narrower scope.

Apply Cache-Control no-store to browser and shared HTTP caches. The matrix TTL refers to bounded private application memory only. Use the minimum of TTL, policy expiry and data lifetime. Include method, route, canonical arguments, order, pagination, session, permission, source, environment, filter, asset, schema, rule, geometry, model and algorithm versions as applicable. Revoke on permission change, logout, expiry, source correction, scope deletion or method upgrade. Negative authorization results never populate caches. Idempotency storage is separate from caching.

| Status | Machine code | Handling |
|---|---|---|
| 400 | INVALID_REQUEST | Fix malformed input or cursor |
| 401 | SESSION_REQUIRED | Reauthenticate |
| 403 | DENIED | Stop and clear affected data |
| 404 | NOT_FOUND | Absent or non-disclosable resource |
| 409 | REVISION_CONFLICT | Re-resolve stale scope or key conflict after confirmation |
| 410 | EXPIRED | Discard expired projection or snapshot |
| 422 | INVALID_INPUT | Correct the indicated field |
| 429 | RATE_LIMIT | Retry after the supplied delay within budget |
| 500 | INTERNAL | Stop and expose only correlation ID and safe message |
| 503 | TEMPORARY | Bounded retry when marked retryable |

Errors carry code, retryable, correlationId, safe English message and optional safe field name. Exclude body echoes, private IDs, stack traces and credentials. Retry only transient network failures or explicitly retryable 429/503 results. Respect Retry-After, jitter and remaining budget, at most two automatic retries. Stop on cancellation. GET and selection preview are safe to repeat. Other POST requests require Idempotency-Key. Scope each key to caller, route, revision and canonical payload digest. Deduplicate concurrent submissions atomically. Reject a changed payload with 409. Reuse completed outcomes only while authorized. Retain keys through the active job and its authorized retry window. A new user run takes a new key.

Ticket-capable operations return 200 or 202. Use the existing feed to follow committed status changes. Resolve permitted results through the negotiated detail read. Allow partial pages only from committed, still-authorized steps. A canceled job cannot publish late work. Preserve previous eligible output. Use the same rules for device run IDs, revisions and cancel acknowledgements. Test both orders of completion versus cancellation.

For every operation test one valid request and response, each required field omitted, invalid units and types, undeclared fields, forbidden source, wrong owner, expiry, cache revocation and changed version. Test cursor boundaries where paged, equal-key retries where keyed and every terminal state where asynchronous. The operation-specific checks below supplement these common gates.

| Operation | Input and business rules | Required result |
|---|---|---|
| getDirectory | Authorized directory only. Paginate teams. Maps are the bounded eligible catalog in map ID and layout order. Flag each missing asset. | No repeated ID across pages. Every team and map resolves to an asset or explicit fallback. |
| previewSelection | Validate UTC ranges, distinct teams, compatible mode and unique explicit selections. Filters intersect. Empty arrays are rejected. | No match processing or substitution. Unresolved coverage stays distinct from absent. |
| resolveWorkspace | Recheck directory revision, membership and the explicit sample policy. Exact IDs and recent counts are exclusive. Direct meetings require both sides. | A retried key yields one scope. Two independent samples preserve their actual participants. |
| restoreWorkspace | Read only the authorized immutable scope. Reject expired revisions. | Cross-session, revoked and expired reads return no data including on cache hit. |
| rankFindings | Rank eligible candidates across the entire scope before pagination. Bind cursor to focus. | First three IDs equal the full-sort prefix for every page size. Focus changes never trigger extraction. |
| inspectFinding | Require the finding in that exact scope, method and ranking revision. Page evidence, preserving the score. | Contributions sum to the lower endpoint. Every available evidence link resolves to its real event. |
| getHighlights | Use one real map instance and round. Clip to the requested half-open window. Include tied events once each. | Adjacent pages and adjacent windows have no omissions or duplicates. |
| getGeometry | Match verified patch, layout and floor. Closed rings only. Affine order a,b,c,d,e,f maps (x,y) to (ax+by+c,dx+ey+f). Raw has null affine. | No exact placement on mismatched registration. Holdout and inverse errors meet section 4.3. |
| findSimilar | Cutoff must be no later than the anchor. Exclude query series. At most two rounds per series and five per tier. | No future labels or self matches. Return empty results for unsupported prefixes. |
| compareEconomy | Check retained equipment, phase, price revision, slot, payer and recipient. Unknown prices cannot validate a plan. | Overspent payer fails even with sufficient team total. A pickup never produces spending. |
| runWhatIf | Require unique players and consistent life, charges, budget, deadline and objective. Rebuild the baseline from the anchor. Validate each method separately. | A cancelled or stale revision never replaces the current result. Uniform method has null draws. No unsupported win estimate. |
| previewBriefing | Deduplicate by stable reference. Accept only pre-cleared server content. Reject disallowed payloads before transmission and server-side. | No paid calls. List safe omissions in user order. Reject an empty permitted projection. |
| exportBriefing | Recheck digest, owner, environment, policy and expiry at assembly, render and download. Generate HTML first. | Only approved content survives HTML/PDF projection. Repeating one key creates one export. |
| readJobResult | Bind job ID, submitting operation, session, data grant and result revision. Initial read pins the revision, later pages require it. | Correct partial or final pages. A canceled step cannot add a result. Stale cursors fail closed. |

The additive service representation is version 3.0.0. Schema, extraction, ranking and research versions evolve independently. Negotiate incompatible changes explicitly. Keep old readers available through rollback.

### 8.4 Shared analytical data contracts [NEW]

Introduce versioned domain contracts consumed by both analytical implementations and the frontend.

| Type | Responsibility |
|---|---|
| `AnalysisWorkspace` | Selected teams, individual samples, direct encounters, focus and scope versions |
| `AnalysisCapability` | Availability, reliability, restrictions and evidence coverage |
| `EvidenceAnchor` | Source, series, map, round, event identity and clock |
| `TacticalFinding` | Concrete observation, context, evidence, exclusions and references |
| `FindingScore` | Fixed assigned weights, available and missing dimensions, contribution, coverage, uncertainty, eligibility, lower and upper endpoints, rank and revision |
| `ReplayState` | Current historical position and synchronized participants |
| `MapGeometry` | Coordinate basis, registration, floors, walls and rendering permissions |
| `ScenarioDraft` | Immutable baseline and isolated hypothetical edits |
| `BriefingDraft` | Ordered references, bookmarks, exclusions and notes |

Keep analysis calculations in the shared backend or authorized device analysis engine. Frontend components will consume results and format them for presentation.

### 8.5 Database evolution [NEW]

Reserve additive migration 018 after confirming 017 is still the deployed predecessor. If occupied, allocate the next free pair and record it. The following objects are proposals.

| Proposed database object | Purpose |
|---|---|
| `analysis_workspaces` | Immutable workspace metadata and authorized scope references |
| `workspace_samples` | Independent team samples and direct-encounter membership |
| `finding_methods` | Versioned scoring and analytical definitions |
| `finding_references` | Eligible server-side finding identities and approved evidence references |
| `finding_score_versions` | Reproducible scoring inputs, dimension availability and method versions |
| `map_registrations` | Authorized geometry and independent calibration records |
| `briefing_projections` | Short-lived, session-bound authorized print and export projections |

Apply row-level security, explicit ownership, environment isolation, effective expiration, and least-privilege access.

Keep briefing drafts in session memory. Persist only the permitted projection needed to complete an explicit export.

Preserve existing report versions, queue records, receipt compatibility, and historical analytical signatures.

Write a reversible up/down pair. Carry environment, owner, session binding, grant revision, lineage, expiry and versioned primary keys through children with composite foreign keys. Uniquely constrain workspace/sample/member, method/version, finding/revision and projection/digest. Index owner, expiry and purge dependencies. Store idempotency and current result revision with existing job or receipt ownership through additive columns or scoped companion rows. Default-deny RLS, least privilege and cross-code tests apply to every table and reader. Keep source-restricted data out. Do not backfill legacy meaning. Use a reversible role mapping for deliberately reissued identities. Preserve legacy records for rollback without restoring revoked rights.

Test forward, interruption, resume, previous-client reads, cross-owner denials, cascade invalidation, early expiry, partial results and a down migration on isolated data. Switch off new writes, fence affected jobs and drain or resume from the last compatible checkpoint before removing only compatible new objects. Keep the journal and restore readers, permissions and schema together.

### 8.6 Processing and performance

Reuse PostgreSQL durable jobs, existing processing workers, checkpoint recovery, resource reservations, and consolidated polling.

Extend analytical processing to extract reusable candidate evidence during the existing normalized historical pass.

Use incremental dependency invalidation.

| User action | Expected processing |
|---|---|
| Change appearance | Visual repaint only |
| Change Analysis Focus | Recalculate relevance and ranking |
| Expand a finding | Retrieve its existing detailed evidence |
| Select a player | Apply the relevant analytical filter |
| Seek replay | Read the required event window |
| Switch visualization | Reuse compatible spatial and replay products |
| Reorder briefing | Update session draft |
| Change historical scope | Invalidate affected dependent products |
| Run What-If | Execute the explicit validated scenario request |

Retain PostgreSQL durable jobs, 45-second checkpoints, steps under 60 seconds, memory below 1 GB with pressure control at 850 MiB, 15-second heartbeat, 150-second fenced lease, three attempts, two jobs globally and one per code. Keep 90-second dispatch and 75-second HTTP timeout, existing consolidated 5/15/60-second active polling policy and existing idle/backoff rules. Atomically commit output, progress, checkpoint, reservation reconciliation and terminal notification. No rebilling on replay. Reserve quotas and CPU before work, protect 4,320 of 14,400 Active CPU seconds, account once for usage and outstanding holds and apply the strictest current limits. Monthly capacity remains unverified. Keep automatic local sync disabled. Existing compact authorized VCT transfer remains at most 12 series and 16 KiB per signed batch, seven days or earlier invalidation.

#### Residency and retention

| Layer | Permitted contents and location | Upper limit and lifetime | Eviction and recovery |
|---|---|---|---|
| Aggregate | Exact sufficient statistics, complete candidate keys, series contributions and revision, authorized Worker RAM only for private data | Proposed 8 MiB combined with the index, within existing pressure caps. Current scope and valid grant only. | Rebuild on incompatible input. If exact summaries do not fit, stop that result or reserve another permitted pass. |
| Evidence index | Immutable event references, minimal safe summaries and required alignment, same memory pool | Shares the 8 MiB proposed cap, no disk copy. Earlier of grant, session, scope or source expiry. | Full replay replacement alone preserves authorized references. Recheck before every jump. |
| Compact history | Existing in-memory scouting, death, economy and track projections | At most ten resident compact series and 32 MiB compressed positions. Release on close, invalidation or earlier cutoff. | Evict inactive least-recently used data. Reconstruct from pinned authorized inputs only. No extra replay store. |
| Full replay | Existing encrypted device store per code and origin | One complete series, 96 MiB total, maximum 24 hours with earlier cutoffs. Five-minute access renewal remains mandatory. | Validate identity, source digest, cache age, rights and integrity before reuse. Delete corrupt, expired or withdrawn entries and keys. |
| Frame, draft and page | Authorized active frame and transient UI in memory, private work stays on device | 512 KiB per analytical reply, at most 100 events per page. No persistence across sign-ins. | Drop stale frames, dependent notes and indexes on invalidation. No screenshots or extra storage as a cache. |
| Server projection | Pre-cleared references only, separately authorized owner-bound storage | Earliest source, policy, session or projection expiry. Single-use download receipt at most five minutes. | Recheck during assembly, rendering and download. Purge descendants on loss. |

One series, encrypted retention and license termination are hard access boundaries. The ten-row-set residency, compression, message, transfer and pressure ceilings are engineering limits that remain enforced. The 8 MiB allocation is a conservative design budget awaiting measurement, never extra permission. Check the actual 18-request and 32 MiB transfer guards before each direct retrieval. Reserve compressed bytes, decompression scratch, workers and staging before replacing a series. No speculative full replay downloads. Deduplicate in-flight requests by source, grant and digest. Explicit requests outrank any optional adjacent public asset prefetch. Do not assume range reads. Never use another account or storage location to continue.

#### Exact analysis beyond ten series

Freeze the full ordered cohort and detector universe. Process one eligible series per bounded step, sharing decoding across its memberships. Merge by canonical key and idempotent series/content revision, retain both cohort memberships and separate denominators, and release unused inputs. Sum counts, valid duration and numerator/denominator pairs exactly. Compute effective support from per-series occurrence totals and sums of squares after deduplication. Preserve opportunity keys and overlap masks where counts alone are inadequate. Never average series scores or merge local top lists.

Quantiles, global matching, overlapping motifs, paired comparisons and bootstrap uncertainty require their complete supporting strata or a separately bounded authorized pass. Track all redecoding. If exact computation is infeasible, withhold the affected claim. Do not silently approximate or drop a candidate. Only finalize after all selected members have a terminal disposition, all necessary sufficient statistics fit, the approved scope remains intact and a full eligibility check succeeds. During work keep supported observations usable without a final Top 3. On partial loss invalidate the old revision, recompute only on the explicitly identified remaining scope and reconcile the draft. Pin the selected item during reorder. Validate prefixes against full-batch independent sorting.

#### Cross-series state and recovery

Keep **displayed** and **requested** anchors separate. On request assign a generation, snapshot the authorized return location and check workspace, sample, ranking, method, evidence and source. Try the current replay, then an exact compact projection for a supported preview, then reconstruction from the verified cache, then budgeted original retrieval. Keep an authorized paused display frame during preparation. Freeze controls that could use an evicted replay. When capacity precludes staging, keep only that bounded frame, evict the old complete series, invalidate incomplete writes and stream the replacement. Never stage two full series. Compact context cannot masquerade as full playback.

Validate the exact map instance, floor, round, event, tick, ordinal and grant again. Commit participants, score, round, camera, clock, map, alignment, timeline, player states, event, trade, contributions, side panel and compatible video in one render generation. Supersession cancels unshared work. Ignore all old callbacks. On exhaustion, offline interruption, corrupt data or worker restart keep only still-authorized content. Distinguish an inaccessible replay from an absent occurrence. Offer a valid retry, renewal or another example. Restore only through a new authorization check. A reload reconnects to permitted committed jobs and never reconstructs transient evidence from preferences.

Renewal pending or intermittent connectivity cannot extend a grant. At the cutoff or revocation fence all workers and requests, blank affected layers, invalidate grants, compact rows, encrypted bytes, keys, pending selection, history, ranks, Top 3/5, notes, projections, exports and descendant references. Revoke object URLs and clear media frames. Propagate across open tabs without disclosing IDs. Retain unrelated authorized work. Check again on return from a background tab or restoration.

#### Simulation and administration data boundaries

Bind Simulation Details to the active authorized scenario result. Keep restricted inputs and results on the originating device. A settings transition preserves the active edit without persisting a run history. Discard its projection on invalidation. Read-only Administrator Diagnostics uses separate authenticated management sources, redacted before delivery. Recheck privileges before any retrieval or cache reuse. Keep sensitive responses out of shared and persistent browser caches. Deny Participant access and clear administrator state on expiry or sign-out. No new retention, export or upload permission is introduced.

### 8.7 Analytical parity

Treat `Metric-Registry.md` and its versioned source `metrics.json` as the proposed calculation registry. Use independent schema and analytical method versions. At implementation preflight enumerate both runtimes, including imported methods, and fail if a shared result lacks an approved row. Validate intermediate numerators, exclusion reasons, opportunity IDs, ordering, matrices, score contributions and provenance as well as final values. Freeze any research model's artifact digest, feature order, preprocessing, target, eligibility, calibration, training cutoff and precision before activation. Never retrain to resolve an implementation mismatch.

Use an independent oracle for golden examples. Add property-based, permutation, differential, missing-mask, tie, precision, clock and map boundary tests alongside approved historical replay traces. Keep private historical fixtures within their authorized runtime. Run synthetic large workloads and compare with real authorized behavior locally. Store seed, method versions, input digests and tolerances in the test record. Require exact equality of discrete results, including classifications and rank order. Never use floating-point tolerances to override these decisions.

In CI generate schemas, compare generated output to checked-in versions, validate both languages against fixtures, check backward compatibility with previous clients and run independent authorization tests. Block release on undocumented API drift, privilege violations, analytical regression or out-of-tolerance divergence. Every breaking change gets a migration, compatibility window, versioned fixtures and replay policy for prior results. Never rewrite old scores using a new method.

### 8.8 Compatibility and analytical semantics

**P0 contract gate.** Verify old handlers, request/response fixtures, actual grants, operation matrix and method registry before dependent feature work. Record unknown methods explicitly. Version 3 uses the same service boundary, different negotiated shapes and explicit per-operation adapters. Every new request checks the actual source and runtime. Never move device evidence to a server to satisfy a missing method. Existing code in backend/ is named below. The 13 new operations have no same-method, same-path implementation in the inspected baseline.

| Operation | Existing service, input and result | Required adapter and interpretation | Consumer, execution and failure test |
|---|---|---|---|
| getDirectory | GET /scopes/teams · scopes.options(presets) → teams/presets, POST /scouting/matches · scouting.choices(DirectoryRequest) → matches/players | Add paged directory and asset joins. Keep provider IDs. Rank verified region then coverage, folded name and ID. Unknown region last. | Selection dialog · DB directory or Worker directory. Asset miss uses initials/name. Check duplicate aliases and two layouts. |
| previewSelection | scopes.Selection, evaluate(features, coverage) → eligibility/missing. No side-effect-free preview route. | Add read-only predicate service. Reuse indexed fields and policy only. Normalize selection and bind snapshot, no acquisition. | Filters · DB or Worker scope probe. Hide absent filters only. Compare direct/independent and changing revision. |
| resolveWorkspace | POST /scopes/resolve · scopes.create(Selection) → scope snapshot | Adapt exact/recent, UTC days and policies. Add ordered cohort joins and idempotent workspace creation. No extraction on resolve. | Start Analysis · DB and existing jobs or Worker scope. Return actual partial membership. Verify one snapshot per key. |
| restoreWorkspace | GET /scopes/{sid} · scopes.frozen(UUID) → owned snapshot | Add revision-bound membership pages and counts. Preserve multiple cohort bindings to the same series. | Context switch · DB or Worker scope state. Expired or cross-code reads return nothing. Verify page concatenation. |
| rankFindings | No global equivalent. GET /analysis/{sid}/overview · dashboard.dashboard(module) → historical aggregates only | Add detector, aggregate and rank services. Reuse complete candidate state by revision. Changing focus never extracts. Unranked lanes sort by event. | Priorities · approved results DB or Worker. No automatic server transfer. Compare global prefix and empty lane. |
| inspectFinding | GET /players/{player_id}/death-patterns · observations.death_patterns(Pattern) → patterns, no general detail service | Add evidence join and pagination ordered by support then contrary. Bind exact revision and method, derive filters and chart targets. | Details and Open Analysis · DB or Worker scout/view. No seek until requested. Test expired counterexample. |
| getHighlights | GET /matches/{match_id}/replay/windows · observations.replay_windows(Replay) → events, GET /matches/{sid}/vod-index · video.index(sid) → chapters | Add source-window view with paged anchors and priority tiers. Keep publisher time separate. For videoId use publisher ms. Otherwise use round ms. | Rail · server-authorized windows or Worker view. Only approved server footage. Test ties, adjacent pages and an unmapped break. |
| getGeometry | GET /maps/{map_id}/calibration · observations.calibrate(Calibration) → calibration | Add rights-checked polygon reader by definition, version, floor and patch. Resolve registration, units and holdouts. | Map · public authorized asset or local tactics projection. No private coordinates in HTTP. Verify failure to raw and wrong floor. |
| findSimilar | GET /scenarios/{vid}/neighbors · lab.neighbors(vid,tier) → scenario neighbors only | Add historical anchor prefix, cutoff and series exclusions. Do not save a scenario. Limit tier and cap per series. | Similar Round Retrieval · authorized server job or Worker. Unsupported prefixes return empty. Check no future labels. |
| compareEconomy | GET /matches/{match_id}/equipment · profiles.equipment(Profile) → observed inventory. No paired basket endpoint. | Add payer, recipient, phase, slot and price validation. Rebuild original from anchor and compare client expectation. No spend inference. | Economy · server adapter or Worker economy. Unknown prices prevent a valid plan. Test individual overspend and pickup. |
| runWhatIf | POST /simulations · lab.submit(Run) → manual job, GET /simulations/{jid} · lab.status(jid) → outcomes | Add transient edit and exact baseline adapter. Separate paired 1–256 from legacy manual 64/256/1024 budgets. Recheck edited eligibility. | Scenario panel · permitted job or local Worker. Reject late reset, withheld estimate and mismatched seed. |
| previewBriefing | POST /reports/assemble · reports.assemble(Assembly) → report, GET /reports/{version}/briefing · reports.brief(version) → brief | Add ordered filtered projection, approved notes and ranking binding. Rebuild submitted references, reject arbitrary content before transmission. | Print review · approved server only. Device draft stays local. Test all denied and changed ranking. |
| exportBriefing | GET /reports/{rid}/print · printing.print_view(version,paper,sections) → HTML, POST /reports/{rid}/exports · printing.export(Export) → job | Add projection/digest lookup, render HTML then eligible PDF. Reuse GET /exports/{receipt} · printing.download for one-use delivery. | Document footer · authorized server only. Verify HTML fallback, repeated key, expired receipt and revoked source. |
| readJobResult | GET /jobs/{jid} · jobs.detail(UUID) → advanced.display row, /jobs/updates · updates.updates(since) → change feed | Add negotiated typed pages to existing detail handler. Keep owner, result revision, operation and partial checkpoints. Feed remains unchanged. | Activity · DB reader only. No second poller. Check stale result revision, cancellation and legacy detail without Accept. |

**Scope.** Separate Selection.mode from Sample.samplePolicy. Opponent requires only opponent. Independent needs two distinct teams, each with its own dates, predicates, module presets and count. Direct requires both real participants in the same series, both predicates and a common ordered membership. Use equal policy and requested size for direct, intersect date and map filters, require matching exact membership and reject incompatible requests. Independent allows different policies. Latest Actual keeps incomplete recent matches. Latest Complete explicitly searches further under a bounded budget. Exact accepts seriesIds, mapInstanceIds or both, never recent. Instance-only selects parent series. With both supplied, instances restrict their named parents. Keep other explicitly selected series unrestricted within the filters. Reject duplicate, empty, unknown, unrelated or unauthorized IDs as a unit. No automatic fallback to an older match. Retain submitted order for exact selection and canonical source order inside a series. Recent selections use newest start first then source ID descending for legacy parity. Preserve legacy tie order in equivalent conversions.

**Capacity.** A new request of 500 asks for up to 500 series per cohort. It authorizes no downloads. Legacy n is 1–100, default 5. Map the old explicit mode to latest_actual or latest_complete and carry custom and shared feature requirements. A legacy exact series plus game becomes a single-element seriesIds and mapInstanceIds with exact policy. Never split one request into arbitrary legacy latest calls. Resolve against one immutable snapshot with bounded continuation, process one series per step and return actual counts, membership and next cursor. Counts are distinct series per cohort. Requested, available, authorized, selected, processed and analytically eligible have independent definitions. Unknown totals remain null. Denied membership is never enumerated. Distinct map rows do not increase series totals.

**Calendar.** Match the recorded series start. Use RFC 3339 UTC instants with Z and up to microsecond precision for [startAt,endAt). Absent bounds are open. Reject inverted, empty, ambiguous or invalid ranges. Use the actual stored calendar basis for inclusive legacy dates, UTC for UTC sources. Convert 2026-12-01 through 2026-12-10 to local midnight on Dec 1 through exclusive local midnight on Dec 11, converting each boundary independently to UTC with the verified IANA zone. Advance a calendar day before conversion. Resolve a missing midnight at the first valid instant of that calendar date and an overlap at its earlier valid instant. Reject an entirely skipped date. Never add 24 hours to an instant. If a source has differing offsets with no single zone, retain its legacy per-row date predicate in the compatible reader. Reject an unrepresentable conversion.

**Identity.** Preserve namespaced IDs such as vct:teamA, grid:teamA and cito:teamA as different opaque strings. Normalize using a verified versioned identity link only. Encode URL segments exactly once, reject path delimiters and never send device IDs in requests. A mapDefinitionId names a map, mapVersionId its layout, mapInstanceId one played game inside seriesId, and mapName the display label. Missing versions remain null. Require exact instance membership, verified patch, floor and layout before placement. Legacy Anchor.mapId is a definition alias only. Join provider-specific game IDs to the instance. Reject inconsistent aliases. Keep tickNs as a decimal string, use exact differences before unit conversion and preserve provider order through ties.

**Integrity.** POST resolution and GET restoration return cohort headers and an ordered member page, including allowed exclusions and processing state. The original request is never membership proof. Validate workspace, scopeRevision, each sample revision, data, policy, processing and method versions before reading any child. Binding adds rankingRevision even for an empty final ranking. A finding, its score, evidence, section, projection and linked request must agree transitively. PreviewInput binds the exact revision. Keep the original authorized revision or reject with 409, use 410 for expiry and 403/404 for denial. Never substitute a rank position. Each score requires five unique dimension names, fixed weights and null reasons, and its eligible rank must reproduce §5. Check low ≤ high, contribution arithmetic, completeness, anchor parentage and event-clock identity at the service boundary in addition to schema validation. Case-sensitive identity and original units matter.

**Job lifecycle.** The submitting operation retains its permission through every checkpoint. A 202 ticket binds operation and revision. Consume the existing authenticated updates feed. Negotiate GET /jobs/{jid} only for authorized result reads. The first page fixes resultRevision. Repeat it on following pages. Order items by committed step and ID. A mismatched payload discriminator or cursor fails closed. Before first commit return empty items and pending status. Partial pages contain only permitted committed items. Final pages must reflect the actual state. Do not embed replay windows. Old clients retain their detail response and signed export receipt behavior.

| Stored state | Allowed progression and continuation | User feedback when relevant |
|---|---|---|
| QUEUED | Claim under a valid lease or pause for budget. Cancel while eligible. | Waiting, cancel |
| FETCHING, VERIFYING, PROCESSING, ANALYZING | Follow applicable work phases. Commit a fenced checkpoint and requeue unfinished slices. Retry transient failures or terminate on completion, failure or cancellation. | Progress and cancel |
| WAITING_RETRY | Backoff then requeue eligible work, keep attempts and committed results. | Retrying or cancel |
| PAUSED_BUDGET | Recheck holds before resume. No duplicate charge. | Paused until resources return |
| PARTIALLY_COMPLETED | Read committed subset. Retry only allowed unfinished steps. | Ready results and a valid recovery action |
| COMPLETED | Terminal immutable result while authorized | Open result |
| FAILED, CANCELLED | Keep compatible outputs. Use existing action checks before explicit retry, never resurrect an old lease. | Retry only if safe |

Authorization interruption is a separate access condition. Block disclosure immediately and reconcile reservations without manufacturing a new legacy state. Distinguish budget pause, unavailable service, unsupported method, insufficient data, missing evidence and stale revision even where user wording is shared. Keep structured Problem codes and retry hints private. The existing job transitions remain authoritative for the stored state.

**Device protocol.** Local commands mirror the named read and analysis operations, wrapping parameters and optional body in Worker.schema.json. Use connect, directory, renew, scope, open, view, scout, tactics, phase7, economy and clear through the existing device-worker adapter. restoreEvidence returns an expiring frame handle for locally paged view reads. Bind runId, generation, revision and grant before reading, before each slice and on response. Cancel using cancelRun and clear affected data using invalidate. No job-result HTTP read, server briefing export, external generation or local research call for a restricted command. The private Worker has its own origin discriminator. It cannot serialize a private evidence record into an approved server projection.

**Migration gates.** Audit legacy handlers and real permitted specimens → freeze conversions and compatibility tests → validate generated models → rehearse additive migration and shared services → enable negotiated handlers independently → compare old and new clients → move one workspace at a time → rehearse recovery. Ship each operation behind a reversible adapter selection. On regression disable only that reader or job admission, preserve old readers and valid committed results, fence unfinished work and restore matching schema, grant and caches. A new capability with no equivalent becomes unavailable. Do not substitute a different calculation. No retirement while a supported client depends on the old contract.

#### Revision links and safe view projection

Map each service record into a small, typed view at the authorized boundary. The Worker handles device data directly. A server adapter may release only the safe view for an eligible client when a field is restricted. Strip private fields before constructing component props. Never serialize private data to a log, URL, prompt or client-side diagnostics panel. Build the separate §7.3 diagnostics view from allowlisted administrative summaries only. Required hints are phrased as user consequences such as “Replay is still loading” or “This round has no video link”. Do not copy engineering acceptance text.

For a draft section carry the stable section ID and a permitted note or an authorized finding/evidence reference. A reference always includes sourceBinding. Reject mismatched section, preview and projection revisions. For a notes-only draft use the current empty ranking revision. Do not submit notes derived from private activity. Use a pre-cleared projection or keep the entire draft local. For an eligible new print request, verify the original grant at confirmation and download, expire the receipt after one use and recheck before reissuing.

**Cross-runtime scoring checks.** Verify all five names once, raw and normalized units separately, assigned weights 30/20/20/15/15 and the exact tie order, even when displayed numbers round together. At 10,000 integer units per point the reference vectors use weighted totals in millionths of a point. This fixture precision cannot authorize quantization of arbitrary production ratios. Keep unrounded ratios internally. Confirm that changing focus updates only relevance, scoring revision and order. Replay anchors always resolve by actual event ID, never by index or rank.

### 8.9 UI and data field map

This table describes internal bindings. The display allowlist in §2.6 governs every user-facing projection.

| Interaction | Authoritative input and controller | Empty or stale behavior |
|---|---|---|
| Pick team or match | getDirectory.teams[].identity, maps, existing scouting.choices.matches[].maps, previewSelection.capabilities and warnings | Preserve filter choice and show initials or name on asset miss |
| Two samples and match context | resolveWorkspace / restoreWorkspace → cohorts[].criteria, members[].map, sampleContexts, firstAnchor, nextCursor | Never combine independent opponents into a score. Re-resolve stale memberships. |
| Top 3, complete ranking, Top 5 | rankFindings → final, lane, rankingRevision, items[].score.rank, lower, upper, completeness | No preliminary auto-fill. Use the single or observations lane when applicable. |
| Detail, weight explanation and counterexamples | inspectFinding → finding.destination, score.dimensions, evidence[].kind and anchor | Keep private audit fields out. Disable invalid jumps. |
| Map, alignment and density | getGeometry → affine, walkable, walls, status, registrationRevision. Worker tactics and existing heatmaps supply measured cells. | Raw XY or non-spatial content |
| Replay restoration | EvidenceRef.binding and anchor → restoreEvidence.frameHandle or observations.replay_windows events and nextCursor | Retain only an authorized prior frame |
| Rail and video | getHighlights.items[].anchor, importance, videoItems[].publisherMs and segment | Hide unverified links, preserve independent transport |
| Death, player contribution, trade | observations.snapshot and death_evidence or Worker view, selected eventId, victim and actor identities, linked ordered events, original anchor | Never invent an assist, missed trade or blame |
| Intelligence and linked charts | finding.destination.primary, playerIds, filters, metric, time limits, dashboard and profiles outputs or scout | Hide unsupported axes and preserve the selected occurrence |
| Economy, historical comparison | compareEconomy.original and modified costs, findSimilar.items[].tier and anchor | Separate retrieval tiers, keep unknown spend unknown |
| What-If | runWhatIf.anchor, editRevision, eligibleMetrics, effects, sensitivity and changePp | Cancel stale generations and suppress ineligible estimates |
| Utility Coordination | Simulation.baselinePct, editedPct, changePp, eligibleMetrics and matching scenario binding | Withhold incompatible comparisons and stale changes. Show readiness in % and change in pp. |
| Simulation Details | Simulation.method, draws, intervalPct, optional baselineIntervalPct and sanitized assumptions from the current authorized result | Require a supported method and the current binding. Check 0 ≤ low ≤ high ≤ 100 for each range. Uniform timing has null draws and no sampled interval. Never expose validation_only. |
| Administrator Diagnostics | Separate authorized administration sources for model metadata, sanitized log summaries, measured performance and validation history | Reauthorize before delivery. Reject Participant access and stale credentials. Never derive a management grant from Simulation.diagnostics. |
| Internal quality and uncertainty checks | cohorts[].coverage, finding.interval, exclusions, score.effectiveSupport and uncertainty | Enforce withholding before projection |
| Progress, partial result and recovery | Existing updates.jobs, readJobResult.state, completed, action, items[].payload and nextCursor | Preserve eligible steps, valid recovery only |
| Working brief and approved export | Local ordered entries, previewBriefing.accepted, binding, digest and expiresAt, exportBriefing.downloadId | Screen-only on denial. No server calls for private input. |

## 9. Branding and English-language consistency

### 9.1 Complete EchoCore rebranding [REBUILD]

Replace user-visible legacy naming across:

- Login and administration.
- Navigation and application headers.
- Browser titles and favicon.
- Notifications and loading screens.
- Reports and print templates.
- PDF metadata, headers, and filenames.
- Attribution and legal notices.
- Active documentation and implementation materials.
- Application package display metadata.

Use the root `logo.png` through a centralized brand asset component. Generate approved responsive display derivatives and favicon sizes through the build process.

The root PNG is ignored and the release allowlist currently admits text files. Add narrow exceptions only for reviewed brand assets. Verify binary signature, dimensions, digest, ownership and size independently of text scanning. Inventory nested frontend/src/echocore files explicitly in .vercelignore and scripts/package.py including worker and lazy imports. Check clean builds and package contents. Never wildcard private assets or admit local research code to hosted builds.

Preserve compatibility-sensitive legacy identifiers, including session derivation namespaces, encrypted cache identities, and historical protocol keys where changing them would invalidate existing security or recovery behavior.

### 9.2 English-only content contract [NEW]

All newly implemented and maintained project content must use professional English.

This includes:

- Every interface string and navigation element.
- Tooltips and accessible labels.
- Data availability messages.
- Form validation and error handling.
- Notifications.
- Generated interpretations and AI instructions.
- Charts, maps, legends, and event labels.
- Reports and PDF exports.
- Source code comments and documentation.
- Tests, fixtures, implementation plans, and evidence reports.

Introduce a centralized English terminology registry and automated checks for untranslated strings, mixed-language content, placeholder text, and obsolete branding.

Validate generated content before display. Reject noncompliant generated responses and show the deterministic English alternative.

Preserve original historical identities and immutable evidence. Use verified English display aliases where necessary without modifying source identity records.

---

## 10. Implementation sequence and acceptance

### Five implementation stages

Phase 0 requires development and Preview readiness under §0.4. On PASS start EC-01 directly. Post-release verification under §0.5 has no implementation dependency edge. In Stage 1 settle EC-04 contract decisions before dependent feature code. Early permissions and English requirements belong to EC-02 and EC-04. Stage 5 completes the full management surfaces under EC-11. Prototype parallel work against a pinned contract only after its dependencies and preceding stage are accepted.

| Stage | Required work packages | Exit evidence |
|---|---|---|
| 1 · Compositions and architecture | EC-01 then EC-02 and EC-04 | Reviewed complete layouts, two-role and denial proof, reversible migration, fixture parity and decision ledger |
| 2 · First real journey | EC-03 then EC-06 | Authorized selection, independent encounter evidence, event, drawer and return including partial data |
| 3 · Integrated analysis | EC-05, EC-07 and EC-09 in parallel, EC-08 after EC-05 | Global rank, map engine and registration decisions, linked intelligence, transient simulation and cancellation |
| 4 · Coaching | EC-10 | Single-match and recurrent briefs, denial and approved print equivalence |
| 5 · Management and review | EC-11 then EC-12 | Independent visual review, compatibility, authenticated recovery and actual target evidence or explicit block |

### Work package graph and estimates

Hard prerequisites are cumulative with the stage barriers. Soft dependencies require integration tests before affected delivery. The longest planned sequence with the specified barriers is EC-00 → EC-01 → EC-04 → EC-03 → EC-06 → EC-05 → EC-08 → EC-10 → EC-11 → EC-12. EC-07 can become critical if geometry verification takes longer. The range is **45–79 working days** with parallel lanes and **63–110 engineering days** of effort including Phase 0. These are planning estimates, not commitments. Exclude owner waits, external licenses, independent studies and unbounded evidence acquisition. Reforecast at each handoff.

```mermaid
flowchart LR
  EC00[EC-00] --> EC01[EC-01]
  EC01 --> EC02[EC-02]
  EC01 --> EC04[EC-04]
  EC02 --> EC03[EC-03]
  EC04 --> EC03
  EC03 --> EC06[EC-06]
  EC04 --> EC06
  EC06 --> gate{Stage 2 accepted}
  gate --> EC05[EC-05]
  EC03 --> EC05
  EC04 --> EC05
  EC06 --> EC07[EC-07]
  EC06 --> EC09[EC-09]
  EC04 --> EC09
  EC05 --> EC08[EC-08]
  EC06 --> EC08
  EC07 --> EC10[EC-10]
  EC08 --> EC10
  EC09 --> EC10
  EC10 --> stage4{Stage 4 accepted}
  stage4 --> EC11[EC-11]
  EC02 --> EC11
  EC04 --> EC11
  EC10 --> EC12[EC-12]
  EC11 --> EC12
```

**Package contract.** Every package is P0 for its stated delivery. The REQ, ADR, VERIFY and E2E identifiers below belong to EchoCore only. The ADR records the proposed approach in each card and the recovery alternative. Do not overwrite historical identifiers. Browser paths are relative to frontend/src unless stated. New directories are targets. Every acceptance row requires automated positive, negative and interruption tests, a keyboard journey in both themes at 360 and 1366 px, a dated independent comparison with eligible records and a sanitized visual review of the named result. Integrate server and device variants wherever supported. Confirm identical controls and results on identical permitted inputs. Apply the full width and performance matrix at EC-12. Record build, role, environment, grant, schema and source revisions, expected and observed results, CPU, latency, bytes, peak memory, requests and failures. A required blocked check cannot pass a package or stage.

#### EC-01 · Brand system, design foundations and complete compositions

**Stage 1 · P0 · 4–6 engineering days** · REQ-VISION-45-001 · ADR-EC-01 · VERIFY-EC-01 · E2E-EC-01

- **Hard dependencies** include EC-00 and the preceding stage. **Integration partners** include EC-02 session fixtures.
- **Files** — theme.css, index.html, Access.tsx, Chart.tsx, echocore/design-system.
- **Interaction and implementation** — Reuse palette and pre-paint bootstrap. Replace legacy layout and component skins. Draw wide and narrow compositions before controls. Build glass, motion, density and focus tokens plus the asset manifest.
- **Services, storage and Worker** — No API, worker or schema change. Audit approved logo paths and release scanners.
- **Acceptance and evidence** — Test blocked storage and theme switches over a busy historical heatmap and a real partial overview. Inspect both palettes, focus contrast, blur fallback and motion at all widths. No extra requests.
- **Failure and recovery** — Restore the old style entry and assets. Disable unsupported blur only.

#### EC-02 · Frontend architecture, authentication and shared state

**Stage 1 · P0 · 4–7 engineering days** · REQ-VISION-45-002 · ADR-EC-02 · VERIFY-EC-02 · E2E-EC-02

- **Hard dependencies** include EC-01 and the preceding stage. **Integration partners** include EC-11 management controls.
- **Files** — main.tsx, Access.tsx, Shell.tsx, Activity.tsx, api.ts, Device.tsx, echocore/app, echocore/state.
- **Interaction and implementation** — Reuse secure login, appearance and one mounted feed. Replace the shell with three workspaces, fragment adapters, typed controllers and two-role entry. Reconcile legacy identity before rendering.
- **Services, storage and Worker** — Extend backend/auth.py and app.py with strict role and purpose mapping. Preserve old transport. EC-04 owns migration 018. Worker renewal and purge precede selection.
- **Acceptance and evidence** — Test both roles, retired codes, stale sessions, renewal, keyboard-only navigation, deep links, Back, reload and retained jobs. Verify an authorized real directory and a denied read with no private request.
- **Failure and recovery** — Disable new entry. Revoke incompatible sessions and keep legacy auth isolated.

#### EC-03 · Selection, independent scopes and directory enrichment

**Stage 2 · P0 · 4–7 engineering days** · REQ-VISION-45-003 · ADR-EC-03 · VERIFY-EC-03 · E2E-EC-03

- **Hard dependencies** include EC-02, EC-04 and the preceding stage. **Integration partners** include EC-06 replay and EC-08 destinations.
- **Files** — Explorer.tsx, device-scope.ts, device-index.ts, echocore/selection.
- **Interaction and implementation** — Keep source identity, roster and scope predicates. Replace controls with regional search, explicit map instances, independent histories, advanced filters, optional focus, warnings and asset fallbacks.
- **Services, storage and Worker** — Adapt backend/scopes.py and scouting.py for getDirectory, previewSelection, resolveWorkspace and restoreWorkspace. Write approved 018 memberships only. Extend Worker directory/scope.
- **Acceptance and evidence** — Compare legacy and new memberships at day edges, 1/100/101/500, direct and separate histories. Test an actual incomplete record, missing asset, duplicate team name, narrow dialog and stale cursor.
- **Failure and recovery** — Return to Explorer and compatible scope reader. Expire new snapshots without substituting records.

#### EC-04 · Analytical contracts, database extensions and evidence navigation

**Stage 1 · P0 · 6–10 engineering days** · REQ-VISION-45-004 · ADR-EC-04 · VERIFY-EC-04 · E2E-EC-04

- **Hard dependencies** include EC-01 and the preceding stage. **Integration partners** include EC-02 auth integration, EC-03 adapter.
- **Files** — api.ts, device-worker.ts, echocore/services, echocore/navigation.
- **Interaction and implementation** — Inventory and pin old specimens. Bind generated types and transport guards. Build evidence references, revision validation, device-first routing, selection generations, cancel and Return using isolated inputs before feature UIs.
- **Services, storage and Worker** — Extend backend/app.py, jobs.py, advanced.py, updates.py and database/018.up.sql plus 018.down.sql. Establish schema, negotiation, result reader, grant fence and bounded worker messages. Feature packages own their business handlers.
- **Acceptance and evidence** — Check all shapes, omission and negative cases, previous-client reads and grant isolation. Rehearse interrupted migration, exact authorized round anchor return and denied restoration. Visually check retained frames and errors.
- **Failure and recovery** — Turn off negotiated readers and writers. Drain leases, invalidate incompatible projections and restore 017 readers using the migration journal.

#### EC-05 · Candidate generation, scoring and ranking

**Stage 3 · P0 · 7–12 engineering days** · REQ-VISION-45-005 · ADR-EC-05 · VERIFY-EC-05 · E2E-EC-05

- **Hard dependencies** include EC-03, EC-04 and the preceding stage. **Integration partners** include EC-07 registered spatial families.
- **Files** — scouting.ts, deaths.ts, matching.ts, device-worker.ts, echocore/findings.
- **Interaction and implementation** — Keep historical classifiers versioned. Build per-life detectors, compact evidence, global merge, fixed weights, unranked lanes and focus-only updates.
- **Services, storage and Worker** — Extend backend/profiles.py and shared analytics with new rankFindings and inspectFinding adapters. Use 018 methods, references and score revisions. Worker owns private scoring.
- **Acceptance and evidence** — Compare Python and TS ordering, all masks, page sizes, ties, series permutations and independent full-batch results. Inspect a real single series and a recurring pair, contrary examples and no-rank states. Retain label-dependent validation holds.
- **Failure and recovery** — Quarantine scoring revision, remove rankings and keep authorized event observations.

#### EC-06 · Replay, scoreboard, timeline and event inspection

**Stage 2 · P0 · 6–10 engineering days** · REQ-VISION-45-006 · ADR-EC-06 · VERIFY-EC-06 · E2E-EC-06

- **Hard dependencies** include EC-03, EC-04 and the preceding stage. **Integration partners** include EC-05 linked findings, EC-07 geometry.
- **Files** — Replay.tsx, ReplayBoard.tsx, Video.tsx, Death.tsx, moments.ts, echocore/replay.
- **Interaction and implementation** — Reuse windows, event order, trade guards and VOD index. Replace transport and layout. Implement importance grouping, death modal, one drawer, independent video highlights, atomic eviction and return.
- **Services, storage and Worker** — Extend backend/observations.py and video.py with getHighlights and mapping verification. Use Worker open/view and restoration. Reuse 018 references without new tables.
- **Acceptance and evidence** — Test 4999/5000/5001 ms trades, simultaneous events, death, revival and gap on fixtures plus authorized real kill and response. Verify three-series switching, short-screen grouping and no scroll seeks. Keep video unlinked without publisher evidence.
- **Failure and recovery** — Revert to original window reader. Retain a paused authorized frame and clear stale clocks.

#### EC-07 · Orthographic 2.5D, enhanced 2D, heatmap and spatial verification

**Stage 3 · P0 · 8–14 engineering days** · REQ-VISION-45-007 · ADR-EC-07 · VERIFY-EC-07 · E2E-EC-07

- **Hard dependencies** include EC-06 and the preceding stage. **Integration partners** include EC-05 spatial detector inputs.
- **Files** — spatial.ts, heat-plane.ts, Heatmap.tsx, ReplayBoard.tsx, device-tactics.ts, echocore/spatial.
- **Interaction and implementation** — Preserve raw coordinates and density. Build WebGL2 engine, vector ingestion, masks, hit tests, conservative interpolation, layer switching and Canvas recovery.
- **Services, storage and Worker** — Extend backend/calibration.py and observations.py for getGeometry. Use 018 map_registrations and local tactics worker. Never infer missing floors.
- **Acceptance and evidence** — Exercise synthetic multi-floor scenes and context loss. Compare real permitted raw, approximate and conflicting pairs, minimum holdouts for any registration, inverse within one CSS pixel. Review dense glass, hit targets and performance.
- **Failure and recovery** — Disable affected geometry revision, return to verified 2D or raw coordinates, invalidate dependent products.

#### EC-08 · Top 3, intelligence modules, player interactions and charts

**Stage 3 · P0 · 5–9 engineering days** · REQ-VISION-45-008 · ADR-EC-08 · VERIFY-EC-08 · E2E-EC-08

- **Hard dependencies** include EC-05, EC-06 and the preceding stage. **Integration partners** include EC-07 map overlays, EC-09 basket links.
- **Files** — Dashboard.tsx, ScoutingRoom.tsx, Profiles.tsx, Lifecycle.tsx, Chart.tsx, echocore/intelligence.
- **Interaction and implementation** — Keep ECharts and verified measurements. Replace presentation with full-width priorities, player strip, responsive selector, evidence highlighting and connected charts with text equivalents.
- **Services, storage and Worker** — Reuse dashboard.py and profiles.py, extend authorized projections for module targeting. Consume ranking and detail plus scout/phase7 worker output. No additional schema.
- **Acceptance and evidence** — Compare real player, team, utility and composition evidence to source with partial radar axes. Test same-category priorities, Return, linked charts, sticky offsets and keyboard on narrow layouts.
- **Failure and recovery** — Unlink incompatible targets. Preserve source-backed tables and the last compatible view.

#### EC-09 · Economy, What-If, historical alternatives and diagnostics

**Stage 3 · P0 · 6–10 engineering days** · REQ-VISION-45-009 · ADR-EC-09 · VERIFY-EC-09 · E2E-EC-09

- **Hard dependencies** include EC-06, EC-04 and the preceding stage. **Integration partners** include EC-07 verified edits, EC-08 linked economy.
- **Files** — Lab.tsx, PracticePanel.tsx, RoundEconomy.tsx, economy.ts, purchases.ts, phase7.ts, echocore/simulation.
- **Interaction and implementation** — Retain price checks, legal baskets, prefix retrieval and timing engines. Replace standalone management with one transient edit, manual unknowns, explicit run, reset and exit. Use the seven controls in §6.6. Nest Economy Simulation under Scenario Comparison. Place Utility Coordination third and link to Settings → Simulation Details.
- **Services, storage and Worker** — Adapt backend/lab.py and simulation.py to compareEconomy, runWhatIf and findSimilar. Worker performs restricted edits transiently. Reuse jobs, no persistent scenario addition. Project the current method, completed draws, valid arm-specific intervals and safe assumptions under §§6.6 and 8.9.
- **Acceptance and evidence** — Test real eligible economy and past-only retrieval. Compare paired timing, insufficient observations, budget and charge rejection, cancellation races, hidden timelines and exact frame restoration. No win prediction. Verify the seven positions, compatible readiness in percentage points, actual draw counts, separate Wilson intervals and closed-form omissions. Reject stale details after edits or exit.
- **Failure and recovery** — Cancel the run and restore the original paused event. Disable new adapters while retaining old records.

#### EC-10 · Coach Briefing, reporting, print and PDF

**Stage 4 · P0 · 4–8 engineering days** · REQ-VISION-45-010 · ADR-EC-10 · VERIFY-EC-10 · E2E-EC-10

- **Hard dependencies** include EC-08, EC-09, EC-07 and the preceding stage. **Integration partners** include EC-11 user controls.
- **Files** — Reports.tsx, echocore/briefing, echocore/workspace.
- **Interaction and implementation** — Reuse deterministic sections. Build the ordered editor, match bookmarks, tombstones, recommendation refresh, print review, permitted projection and accessible move actions.
- **Services, storage and Worker** — Extend backend/reports.py, printing.py and document.py. Bind previewBriefing and exportBriefing to 018 projections. Keep restricted draft in memory. No external AI or private PDF.
- **Acceptance and evidence** — Test 0–5 and larger initial sets, real match screen-only bookmarks and denied export. Compare permitted guide HTML/PDF at A4 and Letter. Revoke during assembly and download. Verify narrow editing and focus.
- **Failure and recovery** — Disable projection writes, invalidate receipts and restore the compatible HTML path for eligible content.

#### EC-11 · Settings, administration, permissions and English-language consistency

**Stage 5 · P0 · 3–6 engineering days** · REQ-VISION-45-011 · ADR-EC-11 · VERIFY-EC-11 · E2E-EC-11

- **Hard dependencies** include EC-02, EC-04 and the preceding stage. **Integration partners** include EC-10 export controls.
- **Files** — Access.tsx, AISettings.tsx, Resources.tsx, Activity.tsx, DataCenter.tsx, echocore/administration.
- **Interaction and implementation** — Preserve independent admin and polling. Rebuild settings, scoped deletion, source notices, job recovery, toast history and the content allowlist. Include initial role and text guards in EC-02 and EC-04. Integrate Simulation Details and a separate read-only Administrator Diagnostics view for model internals, logs, performance and validation records.
- **Services, storage and Worker** — Reuse backend/auth.py, resources.py, updates.py and ai.py. Respect 018 role mapping, existing budget holds and worker clear. No credential editing or new grant. Scope and redact administration records at the server. Check permissions again on cached reads.
- **Acceptance and evidence** — Exercise actual authorized job recovery, paused and partial states, cross-code denials, role separation, scoped purge, legal notices and sign-out. Check English and absence of debug strings in DOM, accessibility tree and output. Test all four diagnostic areas, direct and cached Participant denials, stale admin sessions, redaction and isolation from exports. Verify Settings returns to the same paused edit.
- **Failure and recovery** — Restore compatible settings shell. Revoke stale sessions and preserve ledger and unread history.

#### EC-12 · Regression, visual refinement, performance and recovery

**Stage 5 · P0 · 5–9 engineering days** · REQ-VISION-45-012 · ADR-EC-12 · VERIFY-EC-12 · E2E-EC-12

- **Hard dependencies** include EC-10, EC-11 and the preceding stage. **Integration partners** include Owner-triggered Preview evidence.
- **Files** — frontend/e2e, frontend/src/*.test.ts, tests, scripts/package.py, .vercelignore, frontend/vite.config.ts.
- **Interaction and implementation** — Run integrated journeys and three independent browser review passes. Fix visual, interaction and accessibility defects. Verify package inventory, release isolation and the protected predecessor.
- **Services, storage and Worker** — Exercise legacy and new API clients, 017/018 recovery, jobs, budgets, Worker eviction and cross-runtime parity. No new schema or infrastructure.
- **Acceptance and evidence** — Meet §10 budgets, verify real permitted journeys per environment and denial at each boundary. Rehearse rollback during work. Record unavailable external evidence separately. Require owner-triggered build proof for hosted claims. Check simulation and administrator visibility across breakpoints. Record VERIFY-RELEASE only after an actual owner release, outside implementation acceptance.
- **Failure and recovery** — Restore the previous approved frontend and compatible readers. Recheck grants, surviving jobs, appearance and access. Leave release blocked on any required gap.

### Handoff and progress

Keep Delivery-Graph.json and Progress.md together. Log VERIFY-RELEASE separately after the owner release. Its absence cannot block implementation. Start with EC-00 NOT_RUN and all implementation packages PLANNED. Establish exact baseline and dependency evidence before a transition. Record PLANNED → IN_PROGRESS → IN_REVIEW → COMPLETED, preserving BLOCKED and FAILED attempts with trigger, owner and affected claims. A retest appends a dated result. One completed package earns one count over twelve. Track EC-00 separately. Stage completion requires every assigned package and its integration evidence. Historical Completion, current health, available real data, model validation and release authorization are independent. Keep the earlier 72/78 denominator unchanged.

At interruption save the bounded checkpoint, outstanding holds, generation, next unprocessed step and versioned references privately. Record a sanitized handoff in English with start/stop time, branch, code digest, changed and untracked inputs, API, migration, policy, test commands, results, visuals, limitations, recovery path and next executable step. Review all six existing management files for impact and retain historical bytes. Record decisions in this revision's change ledger and update EchoCore progress last. On resume compare pins, grants and unfinished work before continuing. Repeat only affected checks and mandatory acceptance boundaries. At each phase end include manual push readiness and verification outstanding after an owner action.

### Revision 3.1 acceptance cases

| Test | Fixture or action | Required outcome |
|---|---|---|
| E2E-EC-00-A | All four §0.4 checks pass. No historical Production merge evidence exists. | EC-01 is eligible immediately. No release action is requested. |
| E2E-EC-00-B | In turn, omit each required check, mismatch the Preview SHA, expose a protected URL or allow a cross-environment read. | EC-00 cannot pass. Record the specific failure and preserve Production. |
| VERIFY-RELEASE | Inspect only after the owner's actual merge. | Match the resulting main SHA, environment, live domain and protection. Record failed checks and owner recovery separately from EC-00. |
| E2E-EC-09-A | Open a fully eligible edit on desktop and mobile. Enter Settings and return. | One instance of each §6.6 item in order. Economy inside item 2. Coordination at 3. No timeline, round change, implicit run or loss of draft. Reset and Exit remain distinct. |
| E2E-EC-09-B | Uniform window 3–10 s with deadline 7 s. Then run a synthetic paired fixture with 100 completed pairs, 60 baseline successes and 80 edited successes. | Uniform shows 57.1% with its assumption and no draws or interval. Paired shows 60% → 80%, +20 pp. Details show 100 simulations, baseline 50.2–69.1% and edited 71.1–86.7% at 95% Wilson confidence. No win claim. |
| E2E-EC-09-C | Remove baseline bounds, invalidate charges, change the edit, cancel and deliver a late result. | No invented interval, stale count or incompatible comparison. Preserve inputs for a valid retry. |
| E2E-EC-11-A | Open all four diagnostics areas as an authorized administrator. Then try navigation, direct retrieval and cached reads as Participant and after revocation. | Only authorized redacted summaries render. Denied requests return no content from those records. No leakage through DOM, assistive text, logs, exports or notifications. |

### Multi-series acceptance

Use 1, 5, 10, 11, 25 and 50 authorized series when available. Exercise 100/101 and 500/501 at the contract boundary. Verify preliminary versus final state and repeated A → B → C → A evidence switching across three top findings, overlapping selections, identical requests, grant loss mid-switch, partial revocation, corrupt cache, retention cutoff, budget exhaustion, reload, worker restart and interrupted replacement. Force a candidate outside all per-series top lists to rank globally. Require exact ordered IDs, contributions and membership against independent full-batch output, zero stale or mixed frames, no duplicate in-flight transfer, no authorization overrun, zero valid events lost to pagination and no page over 524,288 UTF-8 bytes including its envelope. Check the boundary exactly and one byte over. Shrink a page at record boundaries and issue a bound cursor. Reject an oversized single record or load its bounded detail. Never truncate evidence.

Measure cold and warm analysis, switch latency, hit rate, restored and re-downloaded bytes, peak worker and device memory, storage, request counts, UI response and recovery outcomes per device. Apply §10 interaction budgets to cached work, including ≤100 ms first local feedback during cold retrieval. Use the strictest limits in §8.6. Require all recoverable test cases to restore their verified target or retain the authorized prior state with the specified recovery. Record uncached p95 independently, set the release budget from the authorized device baseline before accepting that workload and withhold unmeasured claims.


### Walkthrough and composition acceptance

Use the EDG/BLG defense-preparation example only as a task description. Select the opponent, optionally the own team, choose Defensive Patterns and inspect compatible rounds on a chosen map such as Ascent. Derive opening distribution, first-death locations, equipment, Operator intervals, verified unoccupied zones and linked utility sequences only from permitted data. If a supported position tendency exists, open the holder, compare zones and inspect the relevant heatmap. Check both supporting and contrary examples. Switch focus without re-extraction. Return to the exact original frame, bookmark a fact and review the brief without action prompts in the printed text. Repeat with a single series, zero ranked items and no map alignment. Never attribute a tactic or score to the example teams without evidence. Use eligible alternatives for integration tests and record actual identities privately.

Review the following decision points in each composition.

| Workspace | First impression and main action | Progressive state and return |
|---|---|---|
| Sign-in and selection | Quiet identity, code entry or isolated administration, then two team targets around VS | Consent appears only when required. Region picker replaces its trigger visually. A chosen series exposes maps, optional filters and one start action. |
| Replay | Active real participants, centered map and clear playback target | Expand into the full rail and contextual panel. Match non-spatial fallback height to the usable information. Keep the first finding accessible without a scroll gesture. |
| Event investigation | Triggering portrait, participants, outcome and measured change | Close to a paused event. Trace one response, select a contribution, open a contrary example and return without losing the original death. |
| Detailed Analysis | Linked player strip and single local selector | Enter a related metric without scrolling on Details. Open Analysis moves deliberately. Keep the surrounding page stable. |
| Single edit | Original moment, modified values and primary run action | Only justified differences appear. A failed edit retains inputs. Reset stays in place. Exit drops the edit and restores the paused frame. |
| Briefing | A readable document, outline and meaningful observations | Edit without losing order. Show only eligible footer actions. Omit controls, audit fields and workflow prompts from the final document. |
| Settings and administration | Reach the relevant source, work item or policy directly | Keep irreversible actions scoped, confirmed and recoverable where feasible. Check the current Simulation Details and the isolated Administrator Diagnostics view. Deny Participant access to diagnostics. |

### Visual acceptance

Complete three distinct review passes using actual browser rendering.

1. **Composition review** — Assess hierarchy, information density, alignment, whitespace, and page-specific layouts.
2. **Interaction review** — Inspect motion, contextual expansion, map continuity, selection behavior, and loading stability.
3. **Final product review** — Verify brand consistency, responsive behavior, accessibility, and removal of unnecessary visual elements.

Inspect at widths of 360, 390, 768, 1024, 1280, 1366, 1440, and 1920 pixels in both themes, including reduced motion and system appearance changes.

Use sanitized application screenshots and independent visual review. Keep private historical information and credentials out of captured evidence.

### Functional and analytical acceptance

| Area | Required verification |
|---|---|
| Selection | Opponent-only analysis, independent histories, direct meetings, incomplete matches and sample preservation |
| Ranking | Independent arithmetic reference, all missing-dimension combinations, eligibility gates, ties, duplicate findings and same-category Top 3 |
| Ranking reliability | Series concentration, category comparability, focus sensitivity, missing-dimension sensitivity and bootstrap stability |
| Replay | Event ordering, seeking, buffering, death, revival, pauses and missing observations |
| 2.5D | Projection accuracy, geometry masks, coordinate round trips, hit testing, rendering failure and 2D recovery |
| Heatmap | Sampling normalization, duration denominators, boundary clipping, missing windows and comparative scaling |
| Intelligence | Player and team calculations, evidence links, contradictory examples and unavailable metrics |
| What-If | Baseline isolation, seven-section order, conditional Simulation Details, validation, reset, cancellation, recovery and unsupported prediction suppression |
| Briefing | Automatic Top 5, deduplication, removal, ordering, annotations, draft isolation and export parity |
| Security | Cross-code denial, session isolation, expiry, revocation, private-device boundaries and stale evidence |
| English | Static source scan, runtime text inspection, accessibility strings, generated responses and extracted PDF text |
| Performance | Frame timing, interaction latency, browser memory, network calls, worker usage and layout stability |

Use the approved Python 3.12.8 interpreter, the existing pytest, Vitest and Playwright infrastructure, and independent real-data analytical comparisons where authorized.

Maintain regression coverage for the original backend and analytical implementations. Add new end-to-end journeys for EchoCore without rewriting archived acceptance results.

### Performance and release gates

Proposed budgets below require verification on identified hardware. Record CPU, GPU, RAM, browser, display refresh rate, OS, power mode, viewport, workload size and thermal throttling. Test at least one standard 60 Hz desktop and one lower-power touch device. Use both a single authorized map and a large authorized multi-series selection, plus a synthetic stress set with dense markers. Separate cold load from warm cache. Run five 60-second traces after warmup and at least 100 seek and interaction trials per device class.

| Measure | Proposed acceptance |
|---|---|
| Standard replay | Target 60 FPS, median at least 58 FPS and p95 frame interval ≤20 ms on the standard device |
| Lower-power replay | Target stable 30 FPS, median at least 29 FPS and p95 ≤40 ms. Reduce blur and decorative detail first. |
| Local controls | p95 input to first visible response ≤100 ms |
| Cached seeking | p95 request to coherent map, sidebar and timeline frame ≤200 ms. No stale frame committed after a newer request. |
| Theme change | Zero analysis reruns and zero match downloads |
| Analysis Focus | Zero repeat downloads and zero additional historical extraction passes |
| Lifecycle | After 20 open/close cycles no leaked animation loops, old workers or orphaned requests. Stay within existing memory, storage and concurrency budgets. |
| Scroll, resize and seek | No unintended changes to clock, team or round. No layout overlap or content under the sticky selector. |

Use Phase 0 routing and owner-only pushes. Rehearse additive migration, previous-client reads and a reversible frontend switch locally. Verify the protected Preview build for implementation. Record Production verification separately after the actual owner-authorized release under §0.5. Keep the last compatible frontend, schema journal and checkpoint reader. Exercise rollback during work, invalidate stale projections and isolate mixed versions. Record measured results in the EchoCore ledger and handoff. Never edit the archived master plan or trigger a deployment here.

### Final completion criteria

EchoCore will be considered complete when:

- The new frontend independently supports the complete intended workflow.
- Legacy presentation components are absent from the active application bundle.
- Every visible feature is connected to a real implementation.
- The weighted ranking engine produces reproducible and explainable results.
- The renderer passes independent tests and the historical ledger reports each accepted, blocked or pending registration separately, including zero approved pairs.
- Analytical selections remain synchronized across replay, findings, intelligence, and briefing.
- Unsupported claims and unavailable data remain accurately represented.
- Every maintained project surface consistently uses professional English.
- Previous functionality and recovery capabilities remain protected through compatibility testing.
- Visual review and iterative refinement are complete.

Implementation acceptance remains separate from Production release authorization. Preserve all existing grants, 47 predictive holds, no historical external AI or export and no paid testing. Independent access (ISSUE-008, VERIFY-037, E2E-67) remains unverified. Before an authorized final release verify a fresh Participant code in a clean browser with the workstation offline, no platform login or bypass, no local worker or special setup, and both cold and cached journeys through renewal and reporting. A protected Preview cannot prove this. Monitor the authorized journey through judging. No Phase 9 action follows from this plan.

## 11. Responsive layout and input

Use shared responsive containers, responsive chart adapters, a single logical timeline, accessible overlays and one selection model across all widths. The ranges below are proposed CSS pixel bands. Use available workspace width after safe areas. Fall back to a simpler layout when a short viewport, coarse pointer or reduced motion makes pinning unsuitable. Preserve every operation with an alternative control.

| Width | Map, panel and timeline | Analysis and navigation |
|---|---|---|
| ≥1600 | Immersive pinned expansion, persistent full panel, expanded event lanes | Three inline priorities, spacious comparison and paired evidence |
| 1280–1599 | Pinned layout when height permits, 320 px or wider panel | Side-by-side detail, full selector with overflow if needed |
| 1024–1279 | Collapsible panel, fit-to-view map, short pin range only when controls fit | Compact rows, scrollable tablist, wide analysis may stack |
| 768–1023 | Stacked panel, map above controls, direct timeline, no forced pin | Vertical comparisons with linked axes, touch sheet or large dialog |
| 360–767 | Full-width interactive map, horizontally pannable timeline, draggable and keyboard-operable sheet | Three compact stacked priority rows, one-column evidence, scoped sticky tablist and full-height dialogs |

| Interface | Wide treatment | Narrow treatment and parity checks |
|---|---|---|
| Team and match selection | Search plus side-by-side independent samples | One active team step, preserved other sample, full-screen filters and explicit apply |
| Scoreboard and navigation | Actual match, date and active selection | Condense secondary facts to a tap target. Keep participants and sample mode visible. |
| Heatmap and routes | Matched comparison frames and shared legend | Linked swipe or toggle with fixed scales and independent denominators. Tap for raw evidence. |
| Team and Player Intelligence | Chart and evidence side by side | Chart, accessible table, contextual sheet. Keep consistent scales and axes. |
| Economy and composition | Synchronized credit curves, inventories and lineups | Linked series toggles, scrollable numeric tables, expandable alternatives and retained payer constraints |
| Utility, Operator, Spike and tactical phases | Aligned tracks and event details | Scrollable lanes and equivalent event list with linked anchors |
| Priorities, counter-strategy and retrieval | Inline ranked rows, comparisons and evidence | Stacked rows with separate Details and View replay actions. Keep filters and bookmarks. |
| What-If | Replace side panel without moving the map | Single sheet with snap points, explicit expand button, numeric position input, locked reference and hidden timeline |
| Dialogs, settings, admin and jobs | Constrained glass overlays, anchored inspection | Full-width sheets, trapped focus in modals, visible close, reachable retry and safe-area padding |
| Briefing | Outline and document side by side | Collapsible outline, move controls as drag alternative, print preview with zoom |

Use 44 px touch targets where feasible, group dense event marks and expose the event list. Provide tap, keyboard and focus equivalents for every hover. Resize charts with their containers. Avoid simultaneous document and timeline gesture capture. Recalculate sticky offsets on rotation without losing the selected finding, range or camera. Preserve in-flight edits across layout changes. Test portrait and landscape, mouse, touch, keyboard, system theme changes, reduced motion, short windows and live cross-breakpoint resizing at every listed test width. Test one ultrawide width beyond 1920 px.

## 12. Global Visual Design System, Glassmorphism & Motion Design

### 12.1 Global Design Direction

Redesign the entire EchoCore frontend around a cohesive, premium esports intelligence design language.

The interface should feel like a purpose-built tactical intelligence workspace rather than a generic AI-generated dashboard or component library demonstration.

Before implementing individual components, establish the overall composition, information hierarchy, spatial relationships, interaction patterns, and visual direction of each workspace.

Design complete experiences rather than assembling isolated components.

Preserve existing functionality, analytical depth, backend architecture, and data integrity throughout the redesign.

### 12.2 Global Glassmorphism System

Apply a unified frosted-glass visual treatment to all floating, overlaying, and persistent navigation surfaces throughout the application.

This includes:

- Global navigation bars.
- Persistent team scoreboards.
- Floating navigation controls.
- Sticky analysis selectors.
- Modal dialogs.
- Kill Moment & Death Analysis.
- Tooltips.
- Popovers.
- Dropdown menus.
- Context menus.
- Floating player information panels.
- Tactical analysis branches.
- Floating map controls.
- Floating timeline controls.
- Notifications and toast messages.
- Search overlays.
- Team selection dialogs.
- Drawers and bottom sheets.
- Command palettes.
- Other contextual overlay surfaces.

Use a carefully balanced combination of:

- Translucent backgrounds.
- Backdrop blur.
- Subtle surface tinting.
- Controlled foreground-to-background contrast.
- Minimal separation borders.
- Soft, restrained shadows.
- Appropriate depth and layering.

Glass surfaces should appear integrated with the underlying workspace rather than resembling opaque cards placed on top of it.

Do not make every component transparent or apply glassmorphism indiscriminately to ordinary page content.

Data tables, charts, maps, analytical content, and primary workspace sections should retain appropriate solid or shared backgrounds when necessary for readability.

Glassmorphism is a structural visual language for navigation, overlays, and contextual interactions, not an excuse to introduce more cards.

### 12.3 Glass Surface Hierarchy

Establish multiple glass-surface treatments based on their functional purpose.

#### Navigation Glass

Used for global navigation, persistent scoreboards, and section-bound sticky controls.

- Maintain moderate translucency.
- Preserve strong text contrast.
- Blur scrolling content underneath without making it distracting.
- Remain visually lightweight.
- Avoid excessive shadows and decorative borders.

#### Contextual Glass

Used for tooltips, map branches, player details, popovers, and contextual controls.

- Maintain a compact visual footprint.
- Preserve a clear connection to the associated element.
- Use stronger background separation when placed over visually complex maps or charts.
- Avoid obstructing unrelated analytical information.

#### Overlay Glass

Used for modal dialogs, team selection interfaces, drawers, and major contextual overlays.

- Establish stronger foreground separation.
- Preserve sufficient contrast for dense analytical content.
- Keep the underlying workspace subtly visible when appropriate.
- Avoid unnecessarily obscuring the entire application.

Define these treatments through reusable design tokens rather than manually assigning unrelated transparency, blur, color, shadow, and border values to individual components.

### 12.4 Light, Dark, and System Appearance

Glassmorphism must be intentionally designed for both Light and Dark modes.

In Light Mode:

- Use neutral or lightly tinted translucent surfaces.
- Maintain dark, readable foreground content.
- Prevent bright backgrounds from washing out text, icons, and controls.

In Dark Mode:

- Use translucent charcoal or appropriately tinted dark surfaces.
- Preserve meaningful depth between foreground and background layers.
- Maintain clear contrast without excessive glowing borders or neon effects.

System Mode must automatically follow the user's appearance preference.

Do not implement Dark Mode by simply inverting Light Mode colors.

Evaluate transparency and contrast against the actual content underneath each glass surface, including maps, heatmaps, charts, and dense analytical information.

Provide an appropriate opaque fallback where backdrop filtering is unavailable, reduced transparency is requested, or readability and performance require it.

### 12.5 Overall Composition and Information Architecture

Design the overall workspace composition before designing individual components.

For each page, determine:

- The primary user objective.
- The most important analytical information.
- Expected user interaction sequences.
- Information density.
- Primary and secondary visual regions.
- Appropriate relationships between data, charts, maps, and controls.
- Which information should be visible immediately.
- Which information should appear progressively.

Prioritize core functionality and meaningful analytical findings.

Do not force every page into the same dashboard template.

Different workspaces should adopt layouts appropriate to their individual purposes while maintaining a consistent global visual language.

For example:

- Tactical Replay should prioritize map and timeline continuity.
- Team Intelligence should prioritize comparative findings and historical patterns.
- Player Intelligence should prioritize player characteristics and contextual performance.
- Economy Analysis should prioritize comparative quantitative information.
- Data Center should prioritize the source, permission, available actions and relevant limitations.

Do not introduce unnecessary cards simply to standardize these interfaces.

### 12.6 Open Layout and Visual Hierarchy

Prefer open compositions, shared backgrounds, meaningful dividers, consistent alignment, and carefully controlled whitespace.

Avoid placing every section inside a rounded rectangular container.

Explicitly prohibit:

- Meaningless card stacking.
- Repetitive card-grid layouts.
- Excessive rounded corners.
- Excessive nested containers.
- Unnecessary visual boundaries.
- Decorative numbering.
- Unnecessary badges.
- Redundant titles and subtitles.
- Repeated explanatory content.
- Meaningless icons.
- Decorative gradients.
- Excessive glow effects.
- Artificial visual complexity.

Only include headings, labels, badges, and explanatory text when they provide necessary information, improve navigation, communicate meaningful status, or support an actual user decision.

Use visual grouping, alignment, spacing, and interaction relationships to communicate structure whenever possible.

Establish a clear hierarchy between primary content, secondary content, contextual information, and technical details.

Not every element should receive the same visual emphasis.

Reserve strong colors, accents, shadows, and decorative effects for meaningful interactive states and important visual focal points.

### 12.7 Unified Design System

Create or extend a centralized design system covering:

- Color tokens.
- Semantic status colors.
- Typography.
- Font weights.
- Spacing.
- Grid and alignment rules.
- Corner radii.
- Surface hierarchy.
- Glass opacity.
- Backdrop blur.
- Borders.
- Shadows.
- Iconography.
- Component interaction states.
- Focus indicators.
- Data visualization colors.
- Overlay layering.
- Responsive layout rules.
- Animation durations.
- Easing curves.
- Motion principles.

Use semantic design tokens rather than scattered hardcoded styling values.

Ensure equivalent components behave consistently across the application.

Consistency must not mean identical page layouts. Individual workspaces should retain the composition and information density appropriate to their functionality.

### 12.8 Unified Motion Design System

Establish a centralized motion design system governing all interactions throughout EchoCore.

Animation quality and fluidity are primary requirements, not optional decorative enhancements.

Define reusable motion behavior for:

- Component appearance and disappearance.
- Position transitions.
- Resizing.
- Expansion and collapse.
- Shared-element transitions.
- Modal opening and closing.
- Navigation changes.
- Segmented-control selection.
- Tooltip appearance.
- Floating panel movement.
- Data updates.
- Chart transitions.
- Timeline interactions.
- Player movement.
- Scroll-driven transformations.
- Loading and completion states.

Avoid using one generic fade animation for every interaction.

Select motion behavior according to the interaction's purpose, spatial relationship, and level of importance.

Use consistent easing and timing principles throughout the application.

Motion should feel responsive, natural, and coordinated rather than mechanical, delayed, exaggerated, or excessively decorative.

### 12.9 Spatial Continuity

Prioritize continuous spatial transitions and shared-element animations.

Whenever a component changes position, size, state, or function, preserve its relationship to its previous visual state wherever possible.

Users should understand where an element came from, how it changed, and where it moved.

Examples include:

- A centered tactical map should smoothly expand into the tactical workspace rather than disappear and reappear.
- The analysis sidebar should emerge from its intended layout region while surrounding content adjusts continuously.
- A selected player portrait should remain the visual origin of its analytical branches.
- A kill event modal should maintain a recognizable relationship with the selected timeline event.
- Expanded analytical details should unfold from their corresponding source.
- A selected navigation indicator should slide continuously between categories.
- A floating panel should collapse toward its originating control.
- A timeline should expand without breaking the spatial relationship between existing event markers.
- Map-to-video transitions should preserve the surrounding workspace geometry and selected replay context.

Use shared layout transitions, position interpolation, FLIP techniques, layout-aware animations, or equivalent approaches where appropriate.

Avoid unnecessary component remounting, abrupt replacement, layout jumps, flashing content, and loss of interaction context.

Do not force shared-element animations where they would misrepresent the relationship between unrelated content.

### 12.10 Micro-interactions

Implement meaningful micro-interactions throughout the application.

Every important user action should receive proportionate visual feedback.

#### Hover

- Subtle changes in surface appearance.
- Contextual information appearing from the relevant element.
- Appropriate emphasis of interactive targets.
- Timeline phase thickness transitions.
- Highlighting corresponding data across connected visualizations.

#### Press and Selection

- Immediate pressed-state feedback.
- Smooth selected-state transitions.
- Continuous navigation indicator movement.
- Clear focus and active states.
- Appropriate visual confirmation of successful selection.

#### Expansion and Collapse

- Expand content from its originating element.
- Respect the surrounding layout.
- Preserve the relationship between the trigger and expanded content.
- Avoid abrupt height changes.

#### Loading and Data Updates

- Provide meaningful feedback during asynchronous operations.
- Keep existing valid content visible when possible.
- Avoid flashing empty layouts during updates.
- Transition changed values and charts without misleading users about the underlying data.
- Distinguish loading, unavailable, incomplete, and failed states.

#### Map and Timeline Interactions

- Smooth player highlighting.
- Context-aware event selection.
- Connected map and timeline highlights.
- Animated analytical branch expansion.
- Responsive playhead dragging.
- Immediate feedback when changing replay time.
- Coordinated updates across associated analytical panels.

Micro-interactions must improve usability rather than introduce unnecessary visual activity.

Do not add bouncing, exaggerated scaling, animated decoration, or persistent motion without a functional purpose.

### 12.11 Progressive Disclosure

Prioritize progressive information disclosure instead of displaying every analytical capability simultaneously.

Reveal additional information according to:

- User selection.
- Hover or focus.
- Current replay context.
- Selected player.
- Selected event.
- Expanded analytical sections.
- Active analysis category.
- Available supporting evidence.

Default views should remain clean and focused.

Offer relevant examples and provenance through progressive disclosure. Keep raw methodology traces and sample audits private. Use the scoped Simulation Details and Administrator Diagnostics views in §§2.6, 6.6 and 7.3.

However, material uncertainty and limitations that affect the interpretation of a finding must remain appropriately visible.

Do not hide essential information merely to achieve a minimal visual appearance.

### 12.12 Cross-Component Synchronization

Maintain continuous relationships between:

- Tactical maps.
- Heatmaps.
- Timelines.
- Charts.
- Data tables.
- Player portraits.
- Event markers.
- Contextual analysis panels.
- Findings.
- Historical comparisons.
- Video playback.

Selecting or highlighting an item in one visualization should update its relevant counterparts elsewhere when appropriate.

Preserve selected teams, filters, rounds, timestamps, players, events, and analytical context throughout interactions.

Avoid unnecessary page navigation, full-page reloads, and isolated components with disconnected state.

### 12.13 Accessibility and Reduced Motion

Respect the user's reduced-motion preference.

Provide appropriate alternatives for large-scale motion, scroll-driven transformations, shared-element animations, and animated overlays.

Reduced-motion mode must preserve all functionality and meaningful interaction feedback.

Do not make essential analytical information accessible exclusively through animation or hover.

Ensure:

- Appropriate text and interface contrast.
- Keyboard accessibility.
- Visible focus states.
- Accessible modal behavior.
- Touch-compatible interactions.
- Readable glass surfaces.
- Clear selection and status indicators.
- Appropriate alternatives to color-only communication.

### 12.14 Animation Performance

Animation must remain smooth during real application usage, including complex map rendering and large processed match datasets.

Prefer performant transform and opacity animations where appropriate.

Coordinate layout-dependent animations carefully to avoid repeated layout calculations.

Prevent:

- Layout thrashing.
- Main-thread blocking.
- Excessive component re-rendering.
- Unnecessary animation triggers.
- Excessive backdrop-filter layers.
- Nested blur effects.
- Expensive full-screen compositing without justification.
- Memory leaks.
- Animation conflicts.
- Replay synchronization drift.

Reuse animation primitives and rendering strategies where possible.

Account for different hardware capabilities and viewport sizes.

When necessary, reduce blur complexity or animation effects rather than sacrificing interaction responsiveness or analytical functionality.

### 12.15 Mandatory Browser-Based Design Review

Do not consider successful compilation, passing unit tests, or functional implementation sufficient evidence of design quality.

After implementation, open the actual application in a browser and capture rendered screenshots of all major workspaces.

Review the application in both Light and Dark modes and at representative desktop, laptop, tablet, and mobile viewport sizes.

Inspect:

- Overall composition.
- Visual hierarchy.
- Information density.
- Typography.
- Alignment.
- Spacing.
- Glass surface consistency.
- Background readability.
- Contrast.
- Navigation behavior.
- Sticky positioning.
- Modal appearance.
- Tooltip positioning.
- Overlay stacking.
- Map visibility.
- Timeline readability.
- Analytical branch placement.
- Cross-component consistency.
- Responsive behavior.

Capture and review important intermediate interaction states, not only the default page appearance.

Inspect scrolling transitions, expanded workspaces, opened modal dialogs, selected events, active analysis categories, floating details, collapsed states, and loading states.

Use actual browser interactions and performance inspection to evaluate animation smoothness.

Static screenshots alone are not sufficient to validate motion quality.

### 12.16 Independent Design Evaluation

Conduct a dedicated visual and interaction design review separately from code review and functional testing.

Evaluate whether the application:

- Looks intentionally designed for tactical intelligence.
- Avoids generic AI-generated dashboard aesthetics.
- Communicates clear visual priorities.
- Maintains consistent but non-template-based layouts.
- Uses glassmorphism purposefully.
- Preserves spatial continuity.
- Provides meaningful micro-interactions.
- Feels responsive and fluid.
- Avoids unnecessary visual complexity.
- Supports efficient analytical workflows.

Identify weaknesses in composition, interaction, motion, visual consistency, and usability.

Do not dismiss design problems merely because the implementation is technically correct.

### 12.17 Iterative Visual Optimization

Perform multiple rounds of design improvement based on actual browser-rendered results.

The required workflow is:

1. Establish the overall workspace design.
2. Establish and apply the shared design system.
3. Implement the functional interface.
4. Render and inspect the application in a browser.
5. Capture screenshots and inspect important interaction states.
6. Independently evaluate visual and interaction quality.
7. Identify and correct design weaknesses.
8. Re-render and compare the improved results.
9. Inspect animation performance and layout stability.
10. Repeat the evaluation and optimization process until the interface meets the required standard.

Do not stop after the first visually acceptable implementation.

Do not treat the absence of errors as evidence of good design.

The final deliverable must demonstrate intentional composition, functional visual hierarchy, premium glass surfaces, meaningful micro-interactions, smooth spatial transitions, strong analytical usability, and consistent behavior throughout the application.
