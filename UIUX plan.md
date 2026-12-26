# EchoCore | UI and implementation plan

**Revision 3.3 · REQ-VISION-45 · 21 December 2026 · Post-C8 amendment for owner review**

A coach selects an opponent, pauses on a real round, inspects where players appeared, opens a tactical finding, tests a change and returns to the same moment to prepare a briefing. With summaries alone, go directly to the supported findings and analysis. Keep incomplete recent matches selectable.

`UIUX plan.md` governs EchoCore, including exceptions to C15, REQ-UI-015, inherited shell and display opt-in instructions. This revision replaces conflicting presentation and interaction decisions in 3.2. Preserve historical decisions, grants, operating limits, access checks, analytical qualification and recovery images. Historical completion remains 72/78. EC-00 passed separately and six of twelve EchoCore packages were accepted through HANDOFF-EC-07-001. Those decisions confer no revised compliance. See `Progress.md`, `EchoCore-Pre-EC-05-Correction-Plan.md` and `EchoCore-Requirements-Traceability.md` in `EchoCore-Engineering-Specs/`. Original baseline 341f1d0, API v1, schema 017.

**Scope.** Build an offline preparation and review tool. Never connect to a live game, capture gameplay, automate media extraction, use OCR or advise live play. Engineering instructions, identifiers, estimates, test scenarios and wire examples throughout this document are private implementation material. Only the product content specified in the product views below may reach users. Copy no planning prose into the interface.

<a id="reconstruction"></a>

## Mandatory Frontend Reconstruction Strategy

**Complete Frontend Reconstruction + Backend Evolution + Validated Functionality Preservation.**

`UIUX plan.md` is the authority for EchoCore Revision 3.3 frontend design, presentation, interaction behavior and reconstruction. This strategy controls EC-01 through EC-12, including cross-cutting work and acceptance. Apply it before interpreting package instructions, reuse inventories, estimates or references to existing files. Preserve the EC-00 gate, deployment rules, access boundaries and analytical safeguards.

### 1. Complete Frontend Reconstruction

**REQ-VISION-45-339** · Reconstruct the entire presentation layer from the ground up using this plan’s product vision, workspace compositions, design system, interaction specifications and functional requirements. An incremental redesign, cosmetic refresh or visual reskin fails acceptance.

Use the existing application as a functional reference, source of validated capabilities and migration inventory. Derive the visual design, page composition, navigation structure, component hierarchy, interactions, information architecture, layout constraints and presentation architecture independently from the new workflows. The old dashboard sets no design precedent.

### 2. Composition-First Design

**REQ-VISION-45-340** · EC-01 must establish every major workspace as a complete experience before individual components or feature implementations begin. For each workspace, record the following in a versioned composition with linked state and transition views.

- Define the overall page, information architecture, visual hierarchy and spatial relationships between functional areas.
- Trace primary and secondary actions, navigation, contextual transitions and handoffs to adjacent workspaces, including return and focus restoration.
- Define responsive layout behavior and input methods across desktop, laptop, tablet and mobile.
- Show ready, loading, empty, partial-data, error, denied and interactive states, including applicable selection, editing and recovery states.

Review the full journeys together. Do not start by changing existing CSS, adapting the old dashboard or assembling isolated components inside legacy pages. Establish the frontend architecture and design system from these compositions. Later packages implement and test the corresponding views against this baseline.

### 3. Mandatory Replacement of Legacy Presentation

**REQ-VISION-45-341** · Replace every presentation area. The scope includes all of the following.

- Application shell, navigation, page layouts, workspace compositions, authentication and onboarding.
- Team and match selection, match context, Tactical Map, replay, Timeline & Highlights, heatmaps and spatial visualizations.
- Key Tactical Findings, priority ranking, finding details, Team Intelligence, Player Intelligence, Opponent Intelligence, Agent Composition, Utility, Operator, Spike and Economy Analysis.
- What-If Mode, comparison and retrieval views, Coach Briefing, reports, print preview and export interactions.
- Settings, notifications, job status, administration, charts, analytical visualizations, dialogs, tooltips, contextual panels and interactive branches.
- Responsive layouts, typography, spacing, visual tokens, animations and micro-interactions.

Reconstruct every visible surface independently. No legacy markup, CSS, layout, interaction pattern, renderer, embedded page, route handoff, fallback screen or parallel experience. Extract tested headless logic behind typed boundaries first. Retain reconstructed components only after dependency inspection and rendered conformance. Preserve the predecessor separately for rollback.

### 4. Preserve and Extend Validated Functionality

**Reuse prevents duplicate development. The full Revision 3.3 specification determines the required depth of every feature.**

Define the complete user outcome and acceptance criteria before evaluating existing code. Reuse each validated part that meets those criteria. When a capability covers only part of the requirement, keep the valid parts and implement the rest, including new analytical methods, data models, processing, services, rendering and interactions as needed. The current API, data shape, screen or test suite sets no ceiling on the new experience. Never simplify a workflow, reduce analytical granularity, omit evidence or drop interactions to fit an existing implementation.

For EC-01 through EC-12, verify preserved behavior and the complete new outcome separately. Passing legacy regression tests alone cannot close a feature. A missing implementation requires engineering work. An actual restriction on access, evidence or resources requires the specified fallback and an explicit record of the affected claim. Preserve all such safeguards.

**REQ-VISION-45-342** · Preserve validated non-presentational functionality. Retain API clients, service integrations, authentication and authorization, device processing, Web Workers, analytical algorithms and statistical calculations, normalization and transformation, replay data handling, historical evidence, caching, resource management, background jobs, recovery, security, isolation and validated analytical capabilities. Extract tested logic from mixed UI modules behind typed boundaries.

Keep the backend architecture, database, analytical engines, acquisition pipelines, processing infrastructure and validated sources. Reuse equivalent results first. Refactor, extend or reorganize systems as needed. Implement additional backend calculations, APIs, data models, analytical methods and processing capabilities whenever required to deliver the specification. Document the capability gap and verify the change in its authorized runtime. Preserve compatible readers, evidence semantics, grant checks, change approvals and operational limits. Migration convenience, patch size and reluctance to change existing systems cannot justify reducing quality, analytical depth, functional completeness or interaction sophistication.

### 5. Functional Migration and Legacy Code Removal

**REQ-VISION-45-343** · Before replacing each module, inventory every validated capability, dependency, data contract, authorization requirement, failure mode and recovery mechanism. Map each to a new destination, a comparison test and a rollback path. Cite the authorizing clause in this plan for any deliberate removal or replacement of a capability. Migrate every other capability.

Integrate and successfully validate the replacement before deleting any existing implementation code. Compare equivalent authorized inputs, exercise partial and denied states, confirm compatible recovery and verify all consumers have moved. Keep the protected predecessor independently recoverable. If a required check fails, preserve the implementation and block removal. Never use a permanently embedded legacy dashboard as a migration shortcut.

After validation, remove obsolete presentation code, unused CSS and legacy design tokens, redundant visual components, superseded navigation, unnecessary compatibility layers and safely removable frontend dependencies. Check imports, lazy chunks, routes, styles and dependency consumers. Preserve required compatibility adapters, historical records, security controls, rollback capabilities and recovery mechanisms. Repeat affected regressions after removal.

### 6. Visual and Interaction Quality

**REQ-VISION-45-344** · Deliver a purpose-built professional esports intelligence platform. Use the red-and-black brand identity, Light, Dark and System modes, continuous spatial composition, scroll-driven tactical workspace transformations, section-bound sticky navigation, contextual analytical interactions, smooth animations and meaningful micro-interactions. Respect reduced motion. Maintain consistent information hierarchy and interaction behavior across responsive desktop, laptop, tablet and mobile layouts. Keep product interfaces and documentation in English.

Apply §1.2 to all floating and interactive surfaces across both roles. Compose on an open shared background with purposeful whitespace, clear primary focus, restrained dividers, typography and function-specific visualizations. Remove empty wrappers, repeated generic cards, equal-weight modules, excess borders, redundant titles, badges, decoration and tutorial prose. Require continuous spatial relationships at every size.

### 7. Implementation and Acceptance Requirements

**REQ-VISION-45-345** · Every EC-01 through EC-12 package must identify its intended composition, legacy presentation to replace, validated functionality to preserve, engineering reuse or extension, new frontend architecture and components, migration and regression tests, visual and interaction acceptance criteria, and safe removal conditions. The package records below are mandatory. At handoff attach the actual composition revision, module inventory, test outcomes, visual review and removal decision to each record.

EC-01 establishes the complete compositions, responsive strategies, design system and architectural direction before downstream feature work. EC-02 through EC-11 implement their interfaces from those foundations. EC-12 verifies all twelve records and performs the comprehensive reconstruction review in §12.6. A successful build or passing functional tests alone cannot establish acceptance. The final frontend must meet this plan’s visual, functional, architectural and interaction requirements.

## Implementation order

Follow this execution order and the hard edges and stage barriers in Delivery-Graph.json. Stable EC numbers identify original obligations. The correction gate adds no EC credit. Preserve approved 3.2 records. Review scope, grants and migration evidence at each transition. The detailed package cards and tests in Delivery-and-Acceptance.md apply together with the correction plan.

**REQ-VISION-45-401 · Post-C8.** C0–C8 passed locally. Apply the targeted corrections in §§1–6 to all subsequent packages. See `Post-C8-UIUX-Correction-Plan.md` in the engineering specifications. Await owner authorization to implement. Reuse the independent frontend, validated logic and matching evidence. Batch compatible changes, check affected behavior once and summarize remaining issues for the owner's final visual and interaction review. Preserve mandatory safeguards and EC-12 integration. No repeat C8 review or additional package credit.

| Step | Package | Deliverable | Required first within the graph |
|---:|---|---|---|
| 0 | EC-00 | [Development and Preview readiness](#step-0) | Owner-authorized readiness checks |
| 1 | EC-01 | [Workspace compositions, design system and frontend architecture](#step-1) | EC-00 |
| 2 | EC-02 | [Sign-in, permissions and navigation](#step-2) | EC-01 |
| 3 | EC-04 | [Existing services, jobs and evidence navigation](#step-3) | EC-02 |
| 4 | EC-03 | [Team selection and match context](#step-4) | EC-02, EC-04 |
| 5 | EC-06 | [Replay, timeline and event inspection](#step-5) | EC-03, EC-04 |
| 6 | EC-07 | [Image-based 2.5D map, heatmap and routes](#step-6) | EC-06 |
| Gate | C0–C8 | Owner approval → foundation → integrated corrections → renewed acceptance and recovery | EC-00 and steps 1–6 |
| 7 | EC-05 | [Key Tactical Findings and reference scores](#step-7) | EC-03, EC-04, EC-07, accepted C8, Post-C8 corrections and explicit owner resumption |
| 8 | EC-08 | [Finding detail and linked intelligence](#step-8) | EC-05, EC-06 |
| 9 | EC-09 | [Economy, What-If and similar rounds](#step-9) | EC-06, EC-04, EC-08 |
| 10 | EC-10 | [Coach Briefing, reports and export](#step-10) | EC-08, EC-09, EC-07 |
| 11 | EC-11 | [Settings, notifications and administration](#step-11) | EC-02, EC-04, EC-10 |
| 12 | EC-12 | [Integrated acceptance and recovery](#step-12) | EC-10, EC-11 |

Each chapter defines a new presentation and the validated functionality behind it. The reuse inventory describes engineering dependencies only. Build the complete frontend from EC-01 compositions and extend the backend wherever the new experience requires additional functionality. Keep one authoritative result per permitted runtime.

### Product decisions

| Area | Decision |
|---|---|
| Analysis order | Map and contextual panel → Timeline & Highlights → Key Tactical Findings → Detailed Analysis → Counter-Strategy → Similar Round Retrieval → Limitations |
| Map | Keep authorized same-map artwork visible even without reliable alignment. Use the §6.1 display order and qualify spatial claims independently. |
| Findings | One verified moment can be useful. Show the sentence and reference score only. Open Finding Detail for evidence. |
| Tactical detail | A selected cell, player or event reveals real frequencies, quantities, timing and examples where supported. |
| Appearance | Frosted interactions over flat analytical content. Fixed floating brand, centered scoreboard and account controls around a narrower centered composition. |
| Identity | Resolve dated teams and competitive regions through authorized PostgreSQL metadata and licensed Supabase Storage assets. Show only actual historical matchups. |
| Full experience | 1920×1080, 1440×900, 1366×768 and 1280×720 CSS pixels. Tablet and mobile behavior is required under §1.1. |
| What-If | One transient edit. Hide playback, lock historical navigation and preserve the paused baseline. |

<a id="step-0"></a>

## Phase 0 · Development and Preview readiness · EC-00

**EC-00 · REQ-VISION-45-000 · ADR-EC-00 · VERIFY-EC-00 · E2E-EC-00 · COMPLETED under 3.2**

C0 checks changed inputs and the existing schema 017 recovery point. Preview and Production may continue sharing Supabase. Preserve current access boundaries, roles, data and client behavior. No additional database, project, bucket separation or environment is required. Reuse unchanged configuration evidence.

Once correction implementation is authorized, C2 has standing authorization to create and apply necessary compatible migrations, including 018 and successors as needed, update the shared schema and Storage policies and resources, import metadata and upload licensed logos automatically. Reuse existing tables and buckets first. Shared effects are permitted within that scope. No per-change confirmation. Follow Evidence-and-Storage.md for proportional validation and recovery. This amendment starts no implementation and grants no Git or application release authority.

### 0.1 Branch strategy

Use `ShuaiLn/Valorant-Cloud9-x-JetBrains`. Production follows `main`. The one development and Preview branch is the **existing** `celeste-eureka`. The current review observed celeste-eureka locally. Retain the following original setup procedure for changed or missing baseline evidence only. At authorized execution verify repository identity without exposing remote credentials, inventory tracked, untracked and ignored inputs by safe counts, record local HEAD and preserve the owner's edits in a private byte-verified copy. Fetch the two named remote heads and inspect merge base, left/right counts, changed paths and overlapping edits. If the exact branch cannot be verified, stop here. Never create a substitute remote branch.

Use an existing local checkout or track the verified remote head in a separate clean worktree under the same branch name. Keep unrelated dirty work untouched. Reconcile both local and remote development tips without rewriting history. Review and integrate the latest main locally by fast-forward where possible, otherwise prepare a local integration for explicit owner review. Never merge automatically or change main. Keep both sides of conflicts until resolved and tested. Preserve these planning inputs byte-for-byte. Check ancestry, diff, working inventory, baseline validator, build, tests and rollback point. Abort an unsafe integration in the isolated worktree and preserve the original tips. No reset, force update or automatic discard.

### 0.2 Vercel configuration

The owner identifies `main` as the Production branch of the existing Vercel Git integration. Verify this binding **read-only**. Inspect the linked project and repository, branch, build root, ignore rules, deployment eligibility, automatic routing, protection, aliases and recoverable predecessor. Record a redacted snapshot. Preserve Production configuration, credentials and deployment identity. Report a mismatch to the owner. Never change Production, create a project, buy a domain or reroute shared infrastructure for a test.

For separately authorized hosted checks use the protected alias https://valorant-cloud9-x-jet-brains-git-celeste-eureka-ning17.vercel.app/. Verify that `celeste-eureka` builds in Preview and that its persistent protected URL resolves to the latest successful build for that branch. Record the sanitized alias and matched deployment and commit. Failed or unrelated builds must leave the last working alias intact. Limit any separately authorized correction to Preview.

Check variable **presence and scope only**, Preview origin, callback allowlist where used, API base, session and origin isolation, dispatch route, deployment protection and existing database access controls. Reuse matching denial evidence. Test changed permissions with scoped synthetic reads and rollback-only fixtures. Never send a test write to Production. Verify that server-only settings stay out of frontend artifacts. Never print values or inspect secrets. Preserve the working setup if a correction needs a separate grant.

### 0.3 Implementation and push restrictions

After owner authorization for the applicable work, implement locally on celeste-eureka. EC-00 alone grants no authority. Carry out in-scope local implementation, testing and authorized configuration autonomously. **Never execute `git push` to any branch.** Never create remote commits, merge a pull request, promote a deployment to Production, change remote history or perform a release. Only the repository owner pushes to `celeste-eureka` and creates and merges its release PR into `main`. Automation must never push, merge, promote or manually deploy. The existing Vercel Git integration handles deployments triggered by those owner actions. At each phase boundary report local changes, evidence, failed or blocked checks, rollback point and readiness for a manual owner push.

### 0.4 Development and Preview exit gate

EC-00 covers development and Preview readiness. Record each required check as PASS, FAIL, BLOCKED or NOT_RUN. Complete EC-00 only when all four checks pass.

| Check | Required evidence |
|---|---|
| DEV | Verified repository, preserved work and branch tips, clean isolated `celeste-eureka` worktree, baseline validation, build, tests and local rollback point |
| CONFIG | Read-only confirmation of the existing Production binding to `main` and the expected Git integration, with protected Preview routing reviewed |
| ISOLATION | Scoped variables, origin and session guards and existing logical access denials under §0.2. Shared infrastructure is permitted. |
| PREVIEW | Owner push to `celeste-eureka` triggers a successful automatic Preview build. Match the project, branch SHA, environment and persistent protected URL. Test login, one permitted read and one denied action. Verify Production identity is unchanged. |

Accept prior Preview evidence only if the checked commit, project, routing, protections and relevant configuration still match. A settings screenshot alone cannot establish a successful Preview. If Preview evidence is missing, record the specific owner action needed. On failure retain the last good protected alias and restore only affected authorized non-production configuration. Record dependency proof, sanitized configuration diff and owner handoff. Estimate 1–2 engineering days excluding owner actions and external waits.

**PASS unlocks EC-01 directly.** No Production merge, deployment rehearsal, release or historical Production merge evidence is required. An unverified required configuration or isolation check still blocks readiness. Keep release verification outside the implementation dependency graph.

### 0.5 Owner release and subsequent verification

When ready, the owner creates and merges the pull request from `celeste-eureka` into `main`. That single merge triggers the existing automatic Vercel Production workflow. Opening the PR alone does not release it. Never perform an extra merge, promotion or deployment to test the workflow.

After the actual owner-authorized release, record a separate **VERIFY-RELEASE** entry. Match the resulting main commit to the linked project, Production environment, successful build and live domain. Verify access protection, approved smoke checks and recovery of the previous release. On mismatch or failure, record the affected build, alert the owner and follow the approved rollback procedure under owner control. Do not claim a successful release without evidence. Preserve §12 pre-release security, access and recovery requirements.

<a id="step-1"></a>

## 1. Workspace compositions, design system and frontend architecture · EC-01

**Build** — Define complete workspace compositions and responsive journeys first. Establish the new design system, render layers, component boundaries, navigation and state ownership before feature implementation.

**Reuse** — Preserve validated appearance bootstrap behavior, preference validation and asset controls. Build a new semantic token system from §1.

#### Reconstruction record · REQ-VISION-45-346 · E2E-EC-01-R

| Required field | EC-01 commitment |
|---|---|
| New composition | Compose sign-in, selection, every Analysis mode and detail, briefing, reporting, settings and administration as connected journeys. |
| Presentation to replace | Dashboard grid, global skin, page-specific spacing, old token and motion conventions. |
| Validated functionality | Pre-paint appearance, preference validation, asset rights, reduced motion and accessible focus. |
| Reuse or extend | Use the existing bootstrap behavior and asset checks. Derive semantic tokens from §1 and the new compositions. |
| New frontend | Define shell boundaries, route ownership, state lifetimes, render layers, type scale, responsive rules and interaction primitives. |
| Migration and regression | Map every surface in strategy §3 to a composition. Trace entry, recovery and return. Check appearance with invalid or blocked storage. |
| Visual and interaction acceptance | Map every workspace and state to the supported device classes before component work. Require zero unresolved compositions or transitions. Use representative browser and automated checks under §12.3. |
| Removal after validation | Keep legacy CSS outside the active import graph. Remove superseded rules after consumer migration, theme, first paint and restore checks. |

| Area | Decision |
|---|---|
| Product name | EchoCore |
| Temporary logo | Root-level `logo.png` |
| Interface language | English exclusively |
| Frontend | React 19, TypeScript, Vite |
| Visualization | ECharts, Canvas and WebGL2 |
| Backend | Existing Python and FastAPI architecture |
| Database | Existing PostgreSQL architecture with compatible readers |
| Private analysis | Existing authorized device-side Web Worker, within the active grant |
| Design direction | Professional esports analysis workstation |
| Primary workflow | Selection → Analysis → Coach Briefing |
| Compatibility | Preserve existing backend contracts and historical recovery images |

### 1.1 Responsive layouts

Deliver the complete workflow at these four viewport sizes in CSS pixels. Measure safe insets and floating controls. Center the content independently of the controls. Start with a 1360 px maximum and symmetric gutters that keep the workspace centered. Fit the opened Outline within free left space. Reserve no permanent menu box. Where a 320 px inspector and usable map would no longer fit, reflow the workspace or use an explicit navigation sheet with the map suspended. Never cover active map targets. Preserve zoom, keyboard order, text resizing and focus.

| Viewport | Replay and map | Analysis, edits and briefing |
|---|---|---|
| 1920×1080 | Pinned expansion, persistent player panel, full event lanes | Inline finding rows, paired detail comparisons and document outline |
| 1440×900 | Reserve a side column of at least 320 px. Pin only while controls fit. | Two columns for detail, wrapping findings and a compact outline |
| 1366×768 | Short expansion or direct layout. Condense the scoreboard and group overlapping events. | Keep the rail visible, scroll the local tablist and stack dense comparisons when needed. |
| 1280×720 | Direct layout without scroll pinning. Use a collapsible 320 px side region and stable map frame. | Use a single detail column where necessary. Allow local table scrolling, an outline toggle and reachable dialog actions. |

At every size, use one logical timeline and keyboard access to every mark through the event list. Aim for 44 CSS px targets. Recompute hit regions, chart bounds and sticky offsets after layout changes without losing the camera, selected time or edits. Keep focus visible. Prevent page-wide horizontal overflow and avoid covering map data with a panel.

**Responsive behavior is mandatory.** Support the complete workflow at all four desktop and laptop sizes, plus tablet and mobile in both orientations. Cover layout, input, reflow and state continuity using representative browser journeys and automated checks under §12.3. Record dimensions, orientation and input used. Distribute interactions across the sample.

| Layout | Composition and interaction |
|---|---|
| Tablet | Collapse navigation to an accessible outline. Stack the inspector below the map when the side column cannot fit. Keep the event rail and active time aligned, and compare charts on common axes. |
| Mobile | Full-width map, compact centered matchup, accessible navigation and inspector sheets, horizontally navigable timeline, one reading column, tap alternatives, direct transitions and stacked comparisons, table alternatives and keyboard briefing reorder. Preserve essential actions and state across both orientations. |

Use the wide layout measurements in plan §1.1 only where both columns fit. At smaller sizes release pinning when needed, keep the active selector within its section, and preserve selection, frame, draft, focus and scroll context on rotation. No inaccessible action, unintended page-wide horizontal scrolling, hidden evidence or touch-only dependency may pass. Local numeric table scrolling and deliberate pan or zoom stay available.

### 1.2 Frosted-glass interactions and flat content

Use one material family in Light, Dark and System. Calibrate these starting tokens in rendered scenes over busy and quiet backgrounds. Use role-specific light neutral and graphite tints, one fine inner light edge, 1 px outer keyline, restrained directional shadow, high-contrast foreground and independent focus ring.

| Role | Initial blur / saturation / tint opacity | Required uses |
|---|---|---|
| Control | 14 px / 125% / 64% | Floating controls, sticky headers, selection bars, search, dates, team tabs, selected indicators, Analysis Focus, Start Analysis, replay transport and contextual analytical actions |
| Floating panel | 20 px / 135% / 72% | Scoreboard, both Outline states, Settings and Notifications controls and panels, editing tools, tooltips, hover details, menus, dropdowns and popovers |
| Dialog | 26 px / 120% / 80% | Every modal and selection interface including authentication, authorization, teams, matches, filters, events, eliminations and heat configuration |

Use genuine backdrop diffusion. Show softened background detail through the tint and distinguish adjacent layers. Avoid compounded blur, heavy glow, exaggerated reflections and ornamental gradients. Escalate tint to maintain contrast. Provide equivalent opaque elevation and focus for reduced transparency, forced colors, unsupported blur or measured pressure. A translucent rectangle alone fails normal acceptance. Replace exposed native option menus with accessible shared controls. Apply the same rules to future equivalents.

| Always flat | Composition |
|---|---|
| Main map background | Clear artwork, readable data plane, unobstructed anchors and flat legends. |
| Data tables | Shared background, aligned values, tabular numerals, sparse row rules and one selected row. |
| Radar charts | Solid plotting area, clear axes, direct comparison and adjacent factors. |
| Heatmaps | Clear density and legend with readable evidence rows. |
| AI reports | Readable text column, inline references and restrained section rules. |
| Coach Briefing | Document outline, continuous page and margins shared by notes and selections. |

The six exclusions apply to analytical pixels and document content. Their interactive overlays, popups, sticky controls and tooltips use the material above. Keep evidence readable and reposition overlays to clear active targets. Preserve flat print output.

Compose each page around its task. Selection uses a search list and paired team targets. Replay gives the map most space. Comparison aligns scales. Reports read top to bottom. Use spacing and a single divider before adding a container. Avoid nested panels, repeated rounded cards and ornamental frames. Reserve gradients or glow for a meaningful interaction or focal state. Keep the red heat scale legible. Use an icon for an action and a badge only for a state that changes interpretation or available actions. Remove titles, subtitles and instructional copy that repeat a visible relationship. Share typographic, color and focus tokens across these layouts.

### 1.3 What the user sees

| Surface | Show | Reveal on explicit action |
|---|---|---|
| Selection | Real teams, dates, relationship, matches and any warning needed before proceeding | Available filters and eligible scope |
| Key Tactical Findings, View all and automatic briefing rows | One concrete finding sentence and its eligible reference score | Open Finding Detail for context, evidence and score meaning |
| Map, heatmap, event and chart | The visualization, scale, units and selected state | Open a branch for counts, comparable opportunities, rates, timing, actors, equipment and linked rounds |
| Finding Detail | Scope, tactical interpretation, supporting examples, contrary cases and useful numbers | Open Analysis, View Replay, Add to briefing or Return |
| Job and error | Actionable progress, retained results, retry or cancel | Authorized history and recovery options |
| Settings | Preferences and access-appropriate controls | Simulation Details for the current run. Administrator Diagnostics is a separate authorized view. |

Carry meaningful units and denominators with tactical data. Distinguish player-time share, round frequency, event counts, duration, credits and percentage-point changes. Hide test fixtures, formulas, thresholds, raw parameters, traces, diagnostic counters, logs, keys and method internals from the coaching experience. A selected timing window or an actual historical buy is useful context. An internal seed or classifier cutoff is not. No raw payloads in props, tooltips, accessibility text, hidden DOM, notifications, generated prose or exports. Use the same allowlisted content for visual and accessible equivalents. The dedicated settings views in §§9 and 11 retain their scoped permissions.

#### Limitations

Collect only material consequences in **Limitations** at the end of Analysis or concise text at the relevant workspace foot. Deduplicate by cause and scope. Explain affected coverage, uncertainty and alternatives once, including records kept separate after unresolved cross-provider matching. Preserve attribution and legal notices at required locations. Keep claims appropriately qualified in place. No provider warning cards, speculative list of unavailable features or repeated disclaimers. Carry applicable qualifications into the briefing and permitted print.

Include approximate image alignment, unverified floors, missing positions, incomplete windows and raw-coordinate fallback here when relevant. A small local mode label such as **Approximate** stays beside the affected map control. Qualify a single event in its sentence. Keep immediate errors, required consent and safety-critical state visible at the point of action. When a claim cannot be qualified concisely, narrow it to the observed fact or withhold it.

### 1.4 Data availability system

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
| Unsupported | Omit entry, option, controls and empty section. Retain material consequences under §1.3. |
| Error | Inline failure feedback and an eligible retry action |
| Estimated | Visible estimate label beside the affected visualization |
| Verified zero | Display `0` |
| Unknown | Omit missing fields and separators. Leave aligned score cells empty. Never substitute a number or routine placeholder. |

Indicators will expand on hover, keyboard focus, or activation. Shape, text, and accessible names will supplement color.

Derive capabilities per grant, match, map, round, player and task. Keep absence, uncertainty, conflict, unsupported, insufficient, verified zero, pending, denied and failed distinct internally. Show supported player attributes only. Retain working content on refresh and actionable errors and permissions at their point of use. Remove provider and database IDs, sample policy jargon, full ISO strings, storage details, parameter dumps and debugging prose even from hidden UI, hover and accessibility labels. Give controls meaningful equivalent names and distinguish observations by ordinary context. Settings → Data, Analysis Manager and authorized diagnostics own operational detail.

### 1.5 Brand, type and interaction tokens

#### Complete EchoCore rebranding

Use EchoCore consistently on every user-facing surface.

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

#### English-only content contract

All newly implemented and maintained project content must use professional English.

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

#### Color system

Build semantic and visualization tokens from the specified brand and contrast values. Keep the visual identity independent of legacy CSS and token names.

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

#### Typography and spacing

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

#### Motion design system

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

#### Complete compositions before component work

Draw the signed-out view, both selection states, loaded and pending replay, summary-only analysis, event inspection, single-edit mode, briefing, settings and management at the four full sizes and in tablet and mobile compositions before building primitives. Give each one a primary task. Keep the brand transition short, preserve actual content during refresh and reserve media sizes. Outside Start Analysis use skeletons only for unknown geometry where no prior authorized content remains. Apply optimistic updates only to reversible local changes such as a bookmark. Await server confirmation for grants, destructive operations, costs and exports. Virtualize long lists, render changed regions only and use workers for analysis. No generic card grid or mandatory tutorial.

### 1.6 Interaction and motion

Share semantic tokens for typography, spacing, focus, states, chart scales, layering and §1.2 materials. Use transform and opacity for shared transitions. Coordinate the brand, Outline, selection indicator, scoreboard, map fit, panel, rail and evidence return. Keep replacements stable with no flash, delay to interaction or artificial loading. Reduced motion resolves directly with the same state.

#### Shared popup controller

Use a single logical stack across portals. Give every glass control hover, pressed, selected, visible focus and touch responses through tint, edge and subtle elevation. Animate opening from and closing to its origin, interruptibly. Use accessible button, combobox/listbox, menu and dialog semantics as appropriate. Support arrows, Home/End, typeahead, Enter/Space, Tab and Escape. Trap focus only for modal work. Restore focus to the invoking control or nearest surviving peer. A completed outside click or tap and Escape dismiss the top eligible layer only. Track composed paths, pointer down/up, drag capture and scrollbar gestures. Child interaction and internal scroll keep parents open. Consume dismissal without click-through. Retain drafts or confirm discard when necessary. Cancel authorization and destructive prompts safely without granting or committing. Preserve the underlying session, scroll and selection.

#### Unified Motion Design System

Establish a centralized motion design system governing all interactions throughout EchoCore.

Animation quality and fluidity are primary requirements, not optional decorative enhancements.

Share motion rules across these interactions.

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

Keep motion brief and coordinate related changes.

#### Spatial Continuity

Prioritize continuous spatial transitions and shared-element animations.

Whenever a component changes position, size, state, or function, preserve its relationship to its previous visual state wherever possible.

Users should understand where an element came from, how it changed, and where it moved.

- Expand the centered map in place without remounting it.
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

#### Micro-interactions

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

Use motion to communicate a change of state or location.

Do not add bouncing, exaggerated scaling, animated decoration, or persistent motion without a functional purpose.

#### Cross-Component Synchronization

Keep the selected event synchronized across all linked views.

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

#### Accessibility and Reduced Motion

Respect the user's reduced-motion preference.

Provide appropriate alternatives for large-scale motion, scroll-driven transformations, shared-element animations, and animated overlays.

Reduced-motion mode must preserve all functionality and meaningful interaction feedback.

Do not make essential analytical information accessible exclusively through animation or hover.

Check accessibility during the full workflow.

- Appropriate text and interface contrast.
- Keyboard accessibility.
- Visible focus states.
- Accessible modal behavior.
- Touch-compatible interactions.
- Opaque analytical content and legible navigation.
- Clear selection and status indicators.
- Appropriate alternatives to color-only communication.

#### Animation Performance

Animation must remain smooth during real application usage, including complex map rendering and large processed match datasets.

Prefer performant transform and opacity animations where appropriate.

Coordinate layout-dependent animations carefully to avoid repeated layout calculations.

Check these common sources of frame loss.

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

Define motion and rendering behavior from the new compositions. Evaluate shared primitives against the interaction, accessibility and performance criteria before adoption.

Account for different hardware capabilities and viewport sizes.

Reduce optional blur and motion first to keep controls responsive.

**Ready when** — Require complete composition and transition coverage under strategy §2, documented architecture and responsive behavior, and passing appearance, storage, focus, contrast, motion and six-surface checks. Theme changes add zero requests or analysis.

<a id="step-2"></a>

## 2. Sign-in, permissions and navigation · EC-02

**Build** — Construct a new sign-in, onboarding flow and three-workspace shell from EC-01. Bind authorized identity, typed navigation and a single activity feed before rendering.

**Reuse** — Use auth.py, device_access and the existing updates feed. Project the authorized identity and purpose into the two product roles. Keep legacy transport and denial rules.

#### Reconstruction record · REQ-VISION-45-347 · E2E-EC-02-R

| Required field | EC-02 commitment |
|---|---|
| New composition | Give sign-in one primary action. Move into a three-workspace shell with a collapsible outline and separate administrative entry. |
| Presentation to replace | Access and consent markup, persistent dashboard sidebar, page routing and shell-local state. |
| Validated functionality | Code login, separate admin sessions, consent, revocation, device renewal, deep links and one updates feed. |
| Reuse or extend | Retain auth transport and purpose checks. Adapt destination fragments independently of old navigation. |
| New frontend | Build a new entry, route tree, shell, consent flow, session controller, focus restoration and navigation history. |
| Migration and regression | Exercise both roles, expiry, denied grants, sign-out, Back, reload and legacy destinations. Confirm one active feed per shell. |
| Visual and interaction acceptance | Reach each authorized destination by keyboard. No hidden management controls for participants, focus loss or stale content after logout. |
| Removal after validation | Retire old entry views and sidebar after every supported link and session transition passes. Keep compatibility readers and the independent rollback entry. |

### 2.1 Authentication and onboarding

Center the logo, name, form, primary action and role switch as one composition in the actual viewport for both roles. Keep workspace gutters and width limits out. Use a border-box dynamic viewport minimum with balanced safe padding. Keep the upper-right glass Appearance control fully visible, inset from the viewport edges and independent of the form. Respect motion preferences. No fixed centering offsets, extra card, clipping, global overflow suppression or desktop scrollbars. Allow natural vertical scrolling when height or the keyboard requires it.

Place the left-aligned Access Code or administrator label above the field, clear of its focus ring. Match input and primary button edges and radii. Apply the shared frosted material and interaction feedback to controls without adding a surrounding panel. Center Administrator Login or the return action below. Keep typography, spacing and control geometry stable through hover, press, validation, busy and error states. Preserve keyboard focus, safe retry and shared consent and access dialogs. Move the mark upper left on success.

**Exactly two product roles.** Participant signs in with an access code and has the complete set of EchoCore product permissions, including all analysis, research, playback, simulation, briefing, eligible export and personal controls. There are no reduced feature tiers. Administrator uses separate authentication and owns access management, system policies, integrations, budgets, Administrator Diagnostics and emergency shutdown. Keep administrative actions isolated from participant sessions and private work. Any research access requires its own valid source grant. No role overrides an external restriction, consent, device boundary, cost ceiling or validation hold.

Remove Visitor and Judge from the new role enum, provisioning, routing, onboarding, fixtures for active users and interface. A judging assignment is a purpose on a Participant grant. Keep retired identifiers only in legacy readers and migration tests. Do not map the old generic session label directly to Participant. Verify backing identity, authorized purpose and expiry, require deliberate reissue where grants differ, revoke superseded sessions and deny ambiguous or obsolete credentials. No inherited local-study or administration rights from a renamed code. Test both active roles, cross-code isolation and denied legacy access.

The application will have a short identity transition after successful authentication.

**GRID onboarding**

- Check the existing device authorization endpoint after authentication.
- Automatically open the consent dialog for eligible users.
- Bind acknowledgement to the authenticated identity, device, pinned terms and actual cutoff in the existing authorized private store. Where persistent acknowledgement lacks permission, keep it in memory.
- Avoid repeated prompts while the consent remains valid.
- Allow withdrawal and cache deletion through Settings → Data.
- Start automatic directory discovery after consent.
- Keep Administrator Management independent. A declined or unavailable device source leaves permitted summary analysis usable.

Recognize consent once while valid. Renewal of access remains independent. A five-minute device grant, one-day encrypted cache and source license have different clocks. Enforce the earliest applicable boundary at every use. Stop on withdrawal, revocation, disqualification, termination or 3 February 2027 at 15:00 Pacific, whichever occurs first. No permanent entitlement. Inspect the actual grant again before submission.

**Owner correction, 25 December 2026.** Start each authenticated Participant document at Team Selection. Replace unowned Analysis and Briefing history entries with Selection before showing their contents. Preserve valid in-app navigation through preparation, Worker restoration and independent Findings failures. Keep Settings and Administrator access independent.

Remember acceptance for this browser and session only. Recheck GRID access on every startup and renew silently. Keep Selection visible beneath a fixed 4 px primary-red progress line during restoration. Use measured progress for known work and a motion-safe indeterminate indicator otherwise. Keep Start Analysis progress separate. Restore from verified cache first. After bounded recovery fails, show one persistent GRID data unavailable notification with Reload GRID and Dismiss. Retain reload in Notifications. Offer Reconnect for lost authorization. See the [lifecycle handoff](docs/echocore/3.3/grid-lifecycle.md).


**Entry journeys.** Start Analysis owns preparation under §3. With replay, enter on the earliest supported paused frame with actual lanes. Keep sparse maps visible. With summaries alone show supported comparative evidence, findings and bookmarks without an empty rail. Keep a single series usable without a score. When nothing can be used preserve the draft and offer a specific filter or permission action. Optional enrichment never delays ready work.

### 2.2 Global application structure

Place the EchoCore mark and name upper left with a compact glass Workspace Outline immediately below. Fix independent glass Notifications and Settings controls at upper right. Place Sign Out, Light, Dark, System and motion inside Settings. Use §4.2 for a viewport-centered fixed scoreboard. Remove page-wide headers, workspace strips, page expansion and redundant links. Preserve dedicated map fullscreen. Use previous and next for actual match navigation.

Start every entry collapsed with only a small, accessible frosted navigation icon below the brand. Explicit activation opens Selection, Analysis and Coach Briefing. Each destination independently exposes its applicable subsections. Never open the tree on route change alone.

| Destination | Children in workflow order |
|---|---|
| Selection | Team Selection, Match Selection, Map Selection, Advanced Filters, Analysis Focus |
| Analysis | Interactive Replay, Spatial Analysis, Heatmap, Timeline & Highlights, Key Tactical Findings, Detailed Analysis including Match Overview, Team Intelligence, Player Intelligence, Agent Composition, Utility Analysis, Operator Intelligence and Economy Analysis, Counter-Strategy, Similar Round Retrieval, Contextual What-If at an eligible anchor, Limitations |
| Coach Briefing | Selected Findings, Coaching Notes, Report Organization, Print Preview, Authorized Export |

Expand smoothly from the trigger with balanced type and spacing, aligned icons, labels and chevrons, subtle press and hover feedback and a moving active indicator. Mark the current workspace and subsection. Use the left gutter without shifting or covering desktop content. Reflow to the compact sheet when needed. Support touch and keyboard, outside click and Escape. Restore trigger focus on dismissal and destination focus on navigation. Preserve selection, analysis and scroll context. Keep management and notifications separate and role-aware.

#### Migration decisions and compatibility

| Existing destination | EchoCore destination | Transition contract |
|---|---|---|
| Team Explorer · #explorer | Selection | Keep the selection owner, presets and frozen independent samples. |
| Dashboard · #overview | Analysis → available evidence | Enter the unified map-first workspace. Keep supported summaries within Detailed Analysis. |
| Latest Actual | Default sample policy | No extra mode selector. Preserve incomplete recent records and dates. |
| Latest Complete | Selection → Advanced Filters | Explicit opt-in only. Show the changed dates before applying. Never fill gaps silently. |
| What-If Lab · #lab | Analysis → Contextual What-If | Require an eligible paused reference. A cold link offers selection, never a scratch editor. |
| Saved Scenarios | Settings → Research History | Authorized existing records only, read-only and hidden when empty. No new saved scenarios, naming, branching, version management or scratch creation. |
| VOD & Highlights · #vod | Analysis → Video & Highlights | Keep independent discovery and authorized playback. Hide the linked replay switch without verified mapping. |
| Data Center · #data | Settings → Data | Separate device and server sources, permissions, resource management and scoped deletion. |
| Analysis Manager · #analysis | Settings → Analysis Manager | Restore eligible work, cancellation and retry through one feed. |
| Match Center · #match and subroutes | Analysis → Replay or matching event inspector | Resolve match-replay, major-events, kill-moments and death-analysis only after access and identity checks. |
| Tactical Map · #tactical | Analysis → Replay, Heatmap or Spatial | Route heatmaps, utility-analysis and operator-profiler to their matching views. |
| #team, #player, #opponent, #agents, #economy | Detailed Analysis → corresponding section | Preserve subject and compatible filters. |
| AI Reports · #reports | Coach Briefing and Settings → AI Intelligence & Reports | Preserve eligible prior reports through compatible readers. No version-management panel. |
| Notifications, access and administration | Floating history, sign-in and Administrator Management | Retain one feed and isolated sign-in paths. |

The adapter translates destination fragments before rendering. Keep private references in memory. Back and Forward restore a compatible return frame or offer reselection. Refresh restores authorized durable jobs through the existing service and clears transient edits. Invalid destinations present the closest safe parent without fetching hidden content. Retire legacy presentation only after link, role, state and rollback comparisons pass.

### 2.3 Frontend architecture

Use one application entry under `frontend/src/echocore/`. Own presentation, styles, rendering and route resolution here. Import only independent headless services, pure domain functions, types and permitted assets across that boundary. Enforce the transitive boundary on lazy imports and CSS as well as direct imports. Old fragments are input aliases only. Resolve them before display to a capability-checked section in the current workspace.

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

Migrate presentation state into the new architecture. Apply strategy §5 to each superseded shell, page, controller and stylesheet. Keep the rollback build outside the new route tree.

Import the existing approved browser analysis modules behind narrow adapters. Keep their tests, versions and execution boundary.

Use shared typed controllers for the following state.

- Authentication and permission state.
- Immutable analytical selection.
- Active team and match context.
- Historical replay clock.
- Map camera and visualization mode.
- Evidence navigation.
- Selection of the returned finding list and detail.
- What-If state.
- Briefing draft.
- Background jobs and notifications.

Use React context, reducers, scoped external stores, and typed service adapters. Avoid unnecessary new application dependencies.

Implement request cancellation, stale-response rejection, incremental rendering, virtualized lists, compatible cache reuse, and lazy analytical module loading.

Navigation fragments will contain destination information only. Private selections, evidence, scenario inputs, and credentials remain outside browser URLs and ordinary preference storage.

**Ready when** — Test both roles, retired codes, stale sessions, renewal, keyboard-only navigation, deep links, Back, reload and retained jobs. Verify an authorized real directory and a denied read with no private request.

<a id="step-3"></a>

## 3. Existing services, jobs and evidence navigation · EC-04

**Build** — Create new progress, recovery and evidence navigation views. Bind typed API and Worker responses, cancellation, revision checks and Return independently of old screens.

**Reuse** — Inventory handlers, tests, grants and missing capabilities. Reuse jobs, updates, scopes and schema 017. Deliver any required service, Worker or model extension through its authorized change path.

#### Reconstruction record · REQ-VISION-45-349 · E2E-EC-04-R

| Required field | EC-04 commitment |
|---|---|
| New composition | Keep content during ordinary reads. Start Analysis shows only full-viewport measured progress and percentage. Keep cancellation and recovery accessible through Analysis Manager. |
| Presentation to replace | Page-specific loading overlays, job widgets, error panels and duplicated return state. |
| Validated functionality | Session isolation, scope revisions, job checkpoints, cancellation, retry, expiry and committed results. |
| Reuse or extend | Reuse API clients, device messages, updates and jobs. Extend missing view contracts without duplicating workers or polling. |
| New frontend | Share typed preparation, metadata and asset adapters, one activity feed, evidence history and accessible announcements. |
| Migration and regression | Replay out-of-order responses, expiry, partial completion and interruption. Compare committed results, permissions and return anchors. |
| Visual and interaction acceptance | Announce each transition once. A stale completion must never replace the visible selection or steal focus. |
| Removal after validation | Remove local job widgets only after all consumers use the shared controller and interrupted work resumes from the same checkpoint. |

### 3.1 Engineering reuse audit

For each interaction, compare the target outcome with available results at the required scope, granularity, precision and timeliness. Record which parts are equivalent, which can be adapted without loss and which require new implementation. The inventory below is a starting point. Its last column lists known work and does not exhaust the requirements.

**Example — Heatmap branch.** Reuse raw cells, observed seconds and player-time share. Round frequency answers a different question. When eligible round identities and coverage exist, provide distinct qualifying rounds, the comparable denominator, percentage and linked moments. If the existing summary lacks these fields, extend the authorized aggregation and evidence path. Preserve unknown frequency when observability cannot be established.

Legacy .tsx files identify behaviors and embedded logic to inspect and migrate. Do not mount their views or inherit their composition. This inventory is a source review at `f3bf2ed9ec70`. Browser paths below are relative to `frontend/src`. A handler in source establishes a reuse candidate only. Check the actual branch, current authorization, environment, method, inputs, units, coverage, pagination, expiry and evidence before reading it. Reuse matching approved tests and fixtures.

| Capability | Validated logic and migration sources | Known integration and extension needs |
|---|---|---|
| Entry and access | `backend/auth.py` login, admin_login, session, device_access and logout. `Access.tsx` and `Device.tsx` | Project authorized roles, consent and renewal states. Retain server checks. |
| Jobs and recovery | `backend/jobs.py`, `updates.py`, `resources.py`, `Activity.tsx` | Bind the existing feed and committed results to one activity view. Reuse cancellation and retry. |
| Team and match selection | `backend/scopes.py` options, evaluate, resolve, frozen and expand. `scouting.py` choices. `device-scope.ts` and `device-index.ts` | Combine eligible metadata with licensed assets. Preserve sample identity. Support read-only preview for the complete selection rules. |
| Overview and evidence | `backend/dashboard.py`, `telemetry.py`, `fusion.py` and `Dashboard.tsx` | Bind current scope, availability, source links and a return location. |
| Replay and timeline | `backend/observations.py` replay_windows, snapshot and death_evidence. `analytics/replay.py`, `analytics/deaths.py`, `deaths.ts` and `moments.ts` | Control one clock, group marks and open event detail. Reuse life, damage and trade classifications. |
| Video | `backend/video.py` available, discover and index | Bind independent transport. Link only a publisher-mapped segment. |
| Map and heatmap | `backend/calibration.py`, `tracks.py`, `analytics/movement.py`, `heat-plane.ts`, `device-tactics.ts` and `Heatmap.tsx` | Add relief, synchronized layer picking and selected-cell details. Keep the raw grid and existing scale. |
| Tactical findings | `observations.death_patterns`, `analytics/profiles.py`, `backend/tactics.py` and approved `scouting.ts` patterns, finding, report | Collect eligible results across families, deduplicate identities, attach anchors and order reference scores. |
| Team and player analysis | `backend/profiles.py` utility_view, operator_view, lifecycle, interactions. `tracks.py` combat and spike. `scouting.ts` percentile, composition, utility and cohort | Link existing measures to radar, table, trend, selection and evidence views. |
| Historical alternatives | `backend/tactics.py` search, `lab.py` neighbors, `analytics/observed_routes.py` and authorized local `practice.py` | Bind an eligible historical prefix where supported. Keep device, local study and server audiences separate. |
| Economy and What-If | `profiles.equipment`, `economy.ts`, `purchases.ts`, `backend/lab.py` and `simulation.py` | Connect a transient edit, conditional results and return to the original frame. Keep spending and timing methods intact. |
| Reports | `backend/reports.py` assemble and brief, `printing.py` print_view, export and download, `document.py` | Maintain a session outline and link ordered permitted references to the existing print path. |
| Management | `backend/auth.py`, `ai.py`, `resources.py`, `updates.py` and `DataCenter.tsx` | Bind allowed settings, notices, recovery and restricted diagnostics. |

1. Record the existing producer, input, output, permission, failure mode and matching test for each interaction. Bind an equivalent result through the new view model. Verify all interaction and evidence requirements before closing the backend task.
2. If only the shape differs, use a typed adapter. Keep selection, filtering, aggregation, authorization, denominators and money in the existing authorized runtime. React owns formatting, layout and navigation.
3. For each unmet requirement, identify its producer, affected consumers and a failing case. Deliver the required calculation, API, data model or processing extension in its authorized runtime. Compare retained behavior and test denial, partial results, compatibility and recovery. Document blocked inputs separately from implementation gaps.
4. A missing right or source leaves a visible fallback. A different route, another environment or a new table cannot supply that right.

### 3.2 Contracts and storage

The operation matrix (`EchoCore-Engineering-Specs/Endpoint-Matrix.md`) maps each interaction to an existing call and the remaining gap. The thirteen proposed business paths and job-detail representation are candidate contracts. Deliver all required behavior using existing or extended producers. Extend only missing contracts. Apply the scoped §0 migration authority to necessary catalog changes. Use the storage rules (`EchoCore-Engineering-Specs/Evidence-and-Storage.md`) for residency, budgets, revocation and rollback. Use the metric registry (`EchoCore-Engineering-Specs/Metric-Registry.md`) to check meanings and units. Do not copy their formulas into the UI.

Use one data-routing decision before cache lookup, processing or transport. Device-restricted selections, identifiers, inputs, private findings and derived historical data stay inside the authorized device boundary. Use equivalent typed Worker messages with local IDs. Public metadata, explicitly authorized server scopes and allowed export projections use scoped server adapters. Reject mixed requests if a safe projection cannot be built. Do not send restricted references in logs, query strings, cache keys, errors, tracking, AI prompts or PDF jobs. Check policy on submission, cache read, completion and download. A denied operation never falls back to another processing environment.

### 3.3 One evidence navigation path

Preserve list position, filters, focus, subjects, actual match, camera and tick. Opening Finding Detail never seeks. Start Analysis prepares the initial frame automatically. Subsequent explicit map or evidence navigation commits actors, score, rail, panel, camera and time together. Cancel superseded reads. Back restores only compatible authorized state. Purge revoked links and derivatives.

#### Automatic preparation and team services

Start Analysis freezes the selected samples, maps, filters and focus. Resolve the actual server and device memberships once. Prepare the selected scope through the bounded producers in Endpoint-Matrix.md. Reuse normalized history, features, models and compatible projections. Await every required membership disposition, required base results and initial playable resources, then enter Analysis atomically. Load secondary detail lazily.

On Start Analysis, immediately replace Selection and surrounding controls with a full-viewport preparation view. Finish any required Latest Complete review before starting. Center only a responsive, accessible progress bar and its actual percentage. Cap measured progress at 99% until commit. No inline indicator, card, logs, indexing text or routine status. Smooth entry, measured updates and automatic completion into Analysis must respect Light, Dark, System and reduced motion. Never delay a cache hit, reload, simulate progress or start twice. Preserve accessible cancellation on demand, restore the draft on cancel or failure and offer a concise recovery action for a genuine blocker.

Use Supabase PostgreSQL for dated canonical teams, roster mappings, region, alias, review and branding references, Supabase Storage for licensed logo bytes and Git for schema, scripts, permitted seeds and recovery instructions. Follow Evidence-and-Storage.md for full-directory incremental acquisition, field confidence, rights and rollback. Reuse one versioned identity read across all workspaces. Team metadata never proves match equivalence.

**Ready when** — Compare retained readers, zero duplicate extraction, startup and recovery under partial support, expiry, denial, cancellation and stale replies. Verify changed metadata and access boundaries once and reuse matching proof at integration.

<a id="step-4"></a>

## 4. Team selection and match context · EC-03

**Build** — Build a new selection workspace with regional search, explicit map instances, independent histories, advanced filters, optional focus, warnings and asset fallbacks.

**Reuse** — Use scopes.options, scouting.choices, scopes.create, scopes.frozen and the device directory and scope commands. Extend selection, preview, paging and membership handling to support the full workspace.

#### Reconstruction record · REQ-VISION-45-348 · E2E-EC-03-R

| Required field | EC-03 commitment |
|---|---|
| New composition | Pair team targets with regional search, graded asset fallbacks, glass match filters and one analysis action. Express relationships through team tabs and a direct encounter action. |
| Presentation to replace | Explorer forms, old filter arrangement, match tiles and context header. |
| Validated functionality | Team Explorer selection ownership, Latest Actual, frozen cohorts, roster filters and separate encounter histories. |
| Reuse or extend | Use scopes and directory producers. Deliver complete preview, paging and membership behavior across supported selection modes. |
| New frontend | Build a selection controller, accessible search lists, relationship switch, filter dialog and persistent match context. |
| Migration and regression | Compare exact membership, dates, order and participants on direct, independent, incomplete and empty samples. Reject stale results. |
| Visual and interaction acceptance | Select and edit both samples without losing context. No fabricated scoreboard or truncated team identity. Restore focus to the invoking control. |
| Removal after validation | Retire Explorer presentation after filters, entry links and both sample modes pass. Keep scope resolution and compatible saved references. |

### 4.1 Team and match selection

Center the following flat composition with shared glass controls across providers, teams, modes, screen sizes and themes. Keep source management in Settings → Data (existing Data Center route). Remove the inventory, Manage sources, event coverage warnings, Device coverage and all equivalent statistics, icons, disclosures, tooltips, separators and reserved space from Selection. Keep coverage, eligibility, validation, caches and processing internal. Show only concise actionable errors that prevent proceeding. Preserve meaningful selections and required date review.

```text
Team Selection
Own Team (optional)                         Opponent (required)
Match History                               Advanced Filters
Analysis Focus                              Start Analysis
Selected Historical Series
```

#### Team selection

- Place optional Own Team and required Opponent buttons either side of VS. Support opponent-only analysis and two-team analysis.
- Both dialogs use heading → immediate search by team and historical aliases → region selector → team list. Include All, Americas, EMEA, Pacific, China and appropriate additional classifications. Support touch and keyboard, selected state and smooth dismissal.
- Display the actual team name, authorized dated logo and concise supported competitive region. Keep unassigned teams searchable under All with no placeholder heading. Remove provider text and IDs.
- Sort within each region by available relevant coverage, followed by stable alphabetical ordering.
- Use initials when an authorized team logo is unavailable.
- Avoid inventing regional assignments from team names.

**[NEW] Team directory enrichment**

Use the dated Supabase catalog under §3.2 and the full acquisition and verification workflow in Evidence-and-Storage.md. Distinguish roster, organization and branding history. Resolve restricted directory joins locally. Independent team enrichment remains usable when a cross-provider series cannot be joined.

#### Match selection

Display all eligible historical series in the directory by default. Use virtualized lists and incremental loading.

Browsing the entire historical directory will remain separate from processing every historical match.

Allow the following selection options.

- Exact series and map selection.
- Multiple selected series per team.
- Independent date ranges.
- Direct encounters.
- Independent historical samples.
- Recent 1, 3, 5, 10, and custom sample sizes.
- Map thumbnails for every eligible map, following the asset rules below.

Use team-specific tabs with independent dates and an explicit Find direct encounters action. Indicate a direct choice with a selected state. Remove standing mode labels throughout. Start with independent histories. Preserve both date ranges on return. An empty direct search stays empty until the user changes it. Preserve Recent 1, 3, 5, 10, Custom, multi-match and exact map selection, search by competition, date, map and participant, and available filters. Latest Actual remains implicit. Keep Latest Complete in Advanced Filters with explicit review of date changes.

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

#### Analysis Focus

Provide seven optional focus choices.

- General Analysis
- Attack Patterns
- Defensive Patterns
- Operator Intelligence
- Utility Coordination
- Economy
- Agent Composition

Use compact glass choices with a moving selection indicator and distinct primary Start Analysis action. Persist focus in the current session. Update relevance, ranking, context and briefing without repeating extraction. Follow §3 automatically on Start Analysis.

#### Team logos and map thumbnails

Use one authorized, versioned identity and asset service. Key a logo by dated roster and branding revision with independent license and variant. Key a thumbnail by map identity, layout and patch range. Check source, dimensions, digest, authorization and expiry. Never infer rights or registration from availability.

Load manifest entries for all eligible items. Decode visible images first, prefetch adjacent rows and deduplicate overlapping requests. Use the same resolved asset in selection, scoreboard, comparison, evidence and permitted reports. Reserve stable image boxes. A missing or denied logo uses initials. A missing agent portrait uses a labeled marker. A missing map thumbnail uses the map name. Record every miss by reason in Data Center. Require every eligible item to have an asset result or documented fallback. Test expired URLs, missing images, two teams with similar names and multiple layouts. Asset visibility provides no evidence of coordinate alignment.

### 4.2 Persistent match context

Fix a single glass scoreboard geometrically at the viewport center along the top during relevant Analysis and match-linked briefing work. Anchor at 50% independently of unequal side controls. Reserve its measured height and adapt to narrow screens. Keep one active real matchup. For independent histories provide a compact secondary team mark switching to its actual match. Compress names to marks on downward scroll or after five seconds. Keep the score and useful map name. Never show internal identifiers or policy names.

Center the map name beneath the score with no stacked chevron or reserved icon space. Clicking the scoreboard opens a glass popover grouped by real series with logos, names, active selection and per-map scores. Add date or competition only for disambiguation. Preserve previous and next arrows. No adjacent select. Prepare the requested instance under the frozen scope and swap the entire frame atomically without a workspace reload. Retain the previous authorized display on failure.

**Universal result row** · Use `{Map Name} · {Team 1} {Score 1} – {Score 2} {Team 2}` in history, selection, scoreboard choices, evidence, reports and future equivalents. Resolve names and scores by actual ordered map participant IDs at event time, even when a series alias differs. Use map display names dynamically, consistent spacing, alignment and tabular numerals. Never sort by winner or team role. Omit patch and winner labels.

In Selection and Analysis use one top-aligned row per series with stable columns for series name over date, competition, and maps and results. Stack any number of map results inside one third cell, evenly spaced. Use natural row height and clear row separation. Allow long names to wrap within their column only when needed. Stack the same groups per series on narrow screens. Never auto-place individual results as row siblings.

Omit missing map and separator together. For a missing score pair retain both real marks and leave the score area blank. Preserve verified zero. Keep an unmatched score only with its confirmed participant in evidence. Never pair by similar names. Distinguish repeated maps with date, competition or sequence when necessary.

Selecting the context reopens the appropriate selection dialog without discarding unrelated workspace state.

#### Sample scope and active replay

Keep independent sample scope, replay identity and viewport separate. Freeze team roles explicitly even when Own Team is absent. Never infer the first sample is Own Team. Exactly one real series, map instance, round, ordered participants, event and clock own the active replay. Preserve the other sample and return anchors independently.

For example, comparing A and B using A–C and B–D must initially show A–C or B–D on the scoreboard. Opening B’s evidence switches to B–D. It never places A and B on a fabricated scoreboard. Keep a return location with the previous camera, event, category and scroll anchor. Test both sides and identical map names from different series.

| Action | Atomic result |
|---|---|
| Change map, including the same map in another series | Stop playback, cancel stale reads, clear event, trade, video and time-range state, set the first available round and earliest valid tick, reset camera to fit. A later first observation retains its true offset. Never restore a cached playhead. |
| Open evidence | Check authorization, revision and exact anchor first. Load the real match and map, then seek once to the target. Commit selection, scoreboard and paused frame together. Avoid a visible intermediate reset. If unavailable retain the previous view and show the reason. |
| Change category, filter view or theme | Preserve historical identity and time. An explicit change to the underlying sample creates a new revision and invalidates only dependent results. |
| Resize or rotate | Recompute projection and offsets while preserving the logical camera center, event, selection, playhead, sidebar and scroll anchor. |
| Change map or round during What-If | Reject in the shared controller, including shortcuts, evidence, history and programmatic requests. Require explicit exit before navigating. |

**Ready when** — Compare legacy and new memberships at day edges, 1/100/101/500, direct and separate histories. Test an actual incomplete record, missing asset, duplicate team name, compact desktop dialog and stale cursor.

<a id="step-5"></a>

## 5. Replay, timeline and event inspection · EC-06

**Build** — Deliver a single Analysis workspace, integrated scoreboard, tactical stage, playback controls, event rail, inspection, trade drawer and verified video transitions around one paused frame.

**Reuse** — Use observations, tracks, deaths, video and Worker open/view. Group existing events for display. Extend event projections and navigation to preserve every supported evidence link.

#### Reconstruction record · REQ-VISION-45-351 · E2E-EC-06-R

| Required field | EC-06 commitment |
|---|---|
| New composition | Lead Analysis with one map, contextual panel and in-flow timeline, aligned event lanes, inspection dialog and one trade drawer. |
| Presentation to replace | ReplayBoard layout, old playback controls, event list, death modal and video page composition. |
| Validated functionality | Window paging, source clock, player states, trade rules, linked event snapshots and publisher offsets. |
| Reuse or extend | Use the existing replay, death and VOD producers. Extend missing event bindings without guessing offsets. |
| New frontend | Build the playback controller, scroll transform, event rail, player lanes, inspection dialog and independent video transport. |
| Migration and regression | Compare ticks, participants and trades across seeks, ties, page boundaries, revival, gaps and return from video. |
| Visual and interaction acceptance | Scrolling causes zero seeks. Explicit selection commits one coherent frame. Closing inspection restores focus to its event. |
| Removal after validation | Remove old transports and panels only after replay and video consumers pass continuity, keyboard and fallback tests. Keep independent readers. |

### 5.1 Composition and scroll behavior

The interactive map takes the first content position. Remove overview and sample blocks, policy names, processed lists, separate launch controls and standalone finding shortcut. Put a useful concise scope summary at upper right only when needed. Preserve evidence and dates in contextual detail. With applicable evidence follow this reading and keyboard order across breakpoints.

```text
Persistent scoreboard · actual participants and active map
Tactical Map                              Dynamic Side Panel
Timeline & Highlights                     Event controls
Key Tactical Findings                          View all
Detailed Analysis                         Section-bound selector
Counter-Strategy
Similar Round Retrieval
Limitations
```

The right panel contains historical player states, selected evidence details and What-If controls. It never owns the global ranking. Keep Key Tactical Findings immediately after the timeline. The event-specific Trade Analysis expands inside the Timeline & Highlights region as an event detail drawer. Leave it collapsed until a supported event is selected. Do not insert a second permanent module between the timeline and findings.

Start with the centered fitted map. Keep only Replay, Spatial and Heatmap in the header mode switch. Keep Death Heatmap inside Heatmap. Automatically reveal the player panel and Timeline & Highlights with the scroll behavior below, without a header toggle. Use the right contextual panel for supported player states, health, armor and equipment by real side, evidence, filters or editing. Fit 70–75% map and 25–30% inspector with a 320 px practical minimum when possible. Give Timeline & Highlights and findings independent rows spanning both columns. Refit the default camera smoothly as the panel opens, closes or resizes. Keep the timeline, selected point and manual camera intent stable. Offer keyboard and touch actions without requiring scroll gestures.

Use one native scroll controller with measured geometry and a single scheduled frame. No added motion dependency is required. Use a single scroll progress value over the measured pin range. The following stops are initial tuning values. Measure available height after the scoreboard, safe areas and controls. On short screens switch to the direct expanded layout.

| Progress | Layout |
|---|---|
| 0–25% | Pin the centered map. Interpolate its rectangle toward the measured map column. Reserve the right column first and expose the panel without overlap. |
| 25–45% | Reveal the single timeline and expand its event lanes. Keep the time-to-pixel transform synchronized. |
| 45–75% | Hold the workspace open. Replay, inspection and fullscreen stay interactive. |
| 75–100% down | Release the map pin with the timeline still beneath it. Let the rail leave naturally in document flow toward findings. Never collapse, remove or fade it on downward exit. |
| Return upward | Approach the same rail in flow. On reaching the expanded map, stick it to the section bottom using the measured available height. Release at the upper boundary and ease it out above the map. Avoid oscillation on reversals. |

Keep a single map instance. Move its container independently of world coordinates. Recalculate hit testing during transforms. Gesture ownership belongs to the active pointer, modal or targeted interactive control. Suspend scroll transitions during scrubbing, map manipulation, sheet dragging and dialogs. Release capture on cancellation, lost focus or escape. Never trap ordinary page scrolling. While editing What-If keep the workspace expanded and suspend pin exit. On explicit exit restore the previous visual anchor without seeking.

#### Independent scroll and replay state

Separate page-scroll progress from match-replay progress.

**Scroll state**

- Workspace pinning.
- Map position and scale.
- Sidebar visibility.
- Timeline expansion.
- Workspace exit transitions.

**Replay state**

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

### 5.2 Interactive replay

Preserve replay windows, event order, player state data, historical reconstruction, kill snapshots and evidence references. Design the player lanes and transport anew.

Drive one animation loop from the ordered replay clock. Buffer bounded adjacent windows, discard stale generations, pause at observation gaps over three seconds or feed breaks and require explicit Play or Space to advance to the next supported observation. Never interpolate across a break or bypass unreadable data. Reconcile time, ordinal, participant, life, HP, armor, equipment, ability, Spike and eliminations at the same tick. Cache static art and paths. Update the moving layer without rerendering the full page. Keep exact observations independently selectable. Test drift, jitter, flicker and supported movement in real browser playback.

Remove Map display and Camera & layers, including equivalent general menus. Keep direct 2D / 2.5D, zoom in/out, Fit and map fullscreen, plus pan. Keep follow, labels, trails, observation choices and attribution at their points of use. Preserve automatic §6.1 artwork, approximation and fallback.

Use transport controls and timeline for playback state. Remove the gap button and row, technical playback stamps, Explore timing invitation, Replay controls disclosure, shortcut and gap prose, duplicate Limitations link and empty space. Preserve keyboard shortcuts, navigation, contextual timing actions, evidence and consolidated Limitations.

- Play, pause, speed adjustment, seeking and frame stepping.
- Round and map transitions.
- Player selection and camera focus.
- Display of recorded equipment, health, armor, life state and Spike updates.
- Playback buffering across paginated event windows.
- Synchronization with the scoreboard, timeline, evidence, and analytical sections.

Display agent portraits as the primary map markers. Across Replay, Spatial and future equivalents, show only available player and agent names or supported stats on hover and focus. Omit placeholders, coordinates, timestamps, offsets and verification text. Skip tooltips that add nothing.

Keep player rows compact and aligned. Show only Alive or Out beneath names when supported. Use single-line numbers for HP, Armor and Loadout. Preserve zero and leave missing cells blank. Keep freshness, coordinates, timing and verification logic intact.

Selecting a player opens contextual branches for available equipment, recent actions, abilities, positioning, and related analytical findings.

Only allow visual smoothing between reliable observations belonging to the same uninterrupted life segment when the movement is geometrically supported. Preserve discontinuities across deaths, revivals, missing observations, uncertain geometry, pauses, and conflicting clocks.

### 5.3 Timeline and event inspection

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

Use the same rail for expansion and section-bound upward stickiness. No duplicate bottom scrubber or global fixed timeline. Suppress playback surfaces during What-If. Keep video transport independent.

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

Reveal more detail as the timeline expands.

- Round phases.
- Event timestamps.
- Major match events.
- Vertical event lines.
- Death indicators.
- Player portraits.
- Event-specific interaction targets.

Use one measured horizontal axis across the full workspace. Interpolate its bounds with the pinning progress. For nonempty spans map t to left + width × (t − start)/(end − start). Use the measured inverse for input, clamp to the visible interval and select the exact source tick with its ordinal. A zero span permits inspection only. On every resize, panel collapse, fullscreen change or rotation update marker positions, hit testing and focus rectangles in one animation frame. Preserve the selected tick. On short screens skip pinning. Use the event list for dense marks.

**Importance before density.** Resolve display conflicts independently of analytical priority. In order keep the selected event and its linked response, recorded objective changes and round outcome, opening and other eliminations, then relevant ability or equipment events. Other activity remains in the list. Minor events earn at most a short downward tick. Reserve one lane of portraits by default. Greedily admit nonoverlapping targets by tier, exact tick, ordinal and stable ID. Use a minimum 44 CSS px interactive slot where feasible. Collapse adjacent conflicts into the winning marker with a list of all individually selectable events. Never shift a timestamp, merge the underlying evidence or force zoom. Selected events always win their slot. On touch or keyboard open the same list, then restore focus. Keep phase boundaries independent of marker pruning.

Remove the floating team/player status summary entirely, including Target, Elimination and equivalent lines. Never display it over the brand, beside the timeline or elsewhere. Preserve phase cues, event markers, seeking and deliberate event and player inspection. Anchor legitimate contextual details to their originating elements and dismiss them on interaction end, Escape, scrolling, selection, navigation or replay changes without clearing persistent selection. Use §5.1 for the sole rail.

In all event choices, including grouped markers and recent actions, show only sentence-case descriptions and relevant participants, abilities or objects. Humanize technical tokens, preserving proper names. Examples include “Game started round”, “Round started freezetime”, “Game set game clock”, “Player picked up item” and “Stars · may2”. Elimination choices show only killer → victim. Omit ordinals, timestamps, milliseconds, raw IDs, redundant categories and stray separators even for ties. Preserve distinct keys, source order, exact clocks and seeks, synchronized markers and visible timeline timing, previous/next navigation, Kill Moment, Death and Trade Analysis and evidence return.

##### Event representation

Represent significant events using vertical lines extending upward from their corresponding points on the timeline.

Each connecting line must remain precisely aligned with its event timestamp.

Place interactive event icons below the timeline at their corresponding timestamps.

Do not place the primary interactive event icons directly on the horizontal timeline itself.

**Deaths**

- Display the deceased player's agent portrait below the corresponding timestamp.
- Convert that portrait to grayscale.
- Clearly identify the associated death event.
- Maintain the correct relationship between the portrait, event marker, connecting line, and timestamp.

Use the same grouped marker rule for identical or nearby timestamps. Expand the chronological list locally and let the user choose a specific portrait.

Do not alter or distort event timestamps to resolve visual overlap.

#### Timeline navigation and synchronization

The timeline must support direct dragging and precise timestamp navigation.

During a seek, update the following together.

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

Selecting a kill or death icon below the timeline opens **Kill Moment & Death Analysis**.

The modal must use a clean, compact, evidence-driven layout, avoiding excessive cards and unnecessary descriptive text.

##### Participants

Display the following participants vertically when recorded.

- Killer.
- Victim.
- Assisting players, when available.

Align the same fields in each participant row.

- Agent portrait.
- Player name to the right of the portrait.
- Participant role.
- Relevant available participant information.

Do not display invented assisting players or infer assists without adequate supporting evidence.

##### Before-and-After Comparison

Display the relevant match state immediately before and after the kill, where available.

- Player health.
- Alive-player counts for both teams.
- Numerical advantage.
- Equipment or loadout state.
- Relevant utility state.
- Other meaningful contextual changes supported by the data.

Clearly associate each displayed state with its actual timestamp or observation offset.

##### Kill Weapon and Damage

- Kill weapon.
- Recorded damage.
- Relevant damage contributions.
- Other verified kill-related information when available.

Do not present estimated or incomplete damage information as exact recorded damage.

##### Death Analysis

Below the factual kill information, display a dedicated Death Analysis section.

Use the supported categories for the selected event.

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

**On close**

- Reconcile the paused event timestamp exactly once. Dismissal adds no second seek.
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

**Available branches**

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

**Branch behavior**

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

Use exactly one event-specific drawer immediately below the rail **inside Timeline & Highlights**. Open it upon closing a supported kill or death inspection. It occupies no permanent space between this region and findings. Keep the drawer in flow at all four sizes.

Tie the drawer to the selected event.

Show only the available trade data.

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

Read the existing trade outcome, linked response and delay. Do not classify trades in the timeline.

Do not classify unrelated kills as trades simply because they occurred within a short time window.

Where a trade opportunity cannot be reliably established, distinguish it from a confirmed missed trade.

Clicking a trade-related event must synchronize the timeline and map with its corresponding historical timestamp.

Replace the drawer on a new supported death. Selecting a response seeks it while preserving the original event and a direct return. Closing keeps the paused frame. A new round or map clears both references. Suspend the drawer for Video and What-If and restore it only for the same authorized anchor. For incomplete windows show only supported actions and a compact gap cue. Hide unsupported trade controls.

Read the existing classifier output from `analytics/deaths.py` or `frontend/src/deaths.ts` in its authorized runtime. Only an opposing kill starts a window. A confirmed trade requires another member of the victim's team to eliminate the original killer at a strictly later time within 5,000 ms. Retain exact tie, round-end, death and continuity guards. Keep damage-only attempts separate. Incomplete windows and unresolved ties stay unknown without a qualifying recorded conversion. No observed trade does not establish a missed opportunity. Retain the anchor death when a linked trade response is inspected.

#### Video

Place the Video switch left of the replay rail only for authorized embeddable footage with a verified mapping for that round. Replace the map in its rectangle. Capture the original paused frame and use independent video transport, seek position and **Video Highlights**. Filter by available kind, indicate the current item, inspect it and step previous/next in publisher-time order. At 1280×720 collapse the side list into a toggle in the panel. Native keyboard controls, tap and a reduced-motion transition preserve focus.

Reuse the authorized VOD list and publisher index in §3. A highlight owns video ID, publisher time, optional event anchor, mapping revision and interval. Seek video once, then resolve and inspect the real historical event only inside a verified monotonic segment. Update the map context, event, rows and charts together. Use seek origin and generation to suppress loops. Missing anchors or breaks leave the analytical point untouched. Never infer offsets from playback. Independent recordings without a paired segment stay reachable through Video & Highlights outside the linked switch. Keep private matches off external requests.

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

**Ready when** — Test 4999/5000/5001 ms trades, simultaneous events, death, revival and gap on fixtures plus authorized real kill and response. Verify three-series switching, short-screen grouping and no scroll seeks. Keep video unlinked without publisher evidence.

<a id="step-6"></a>

## 6. Image-based 2.5D map, heatmap and routes · EC-07

**Build** — Deliver automatic historical projection, unmistakably tilted image relief, a shared camera, inverse hit testing and a contextual cell branch.

**Reuse** — Use validated calibration, movement.density, heat-plane.ts and device-tactics.ts results. Extract any required cell semantics from Heatmap.tsx independently of its presentation. Supply missing distinct-round frequency when supported. Geometry remains optional.

#### Reconstruction record · REQ-VISION-45-352 · E2E-EC-07-R

| Required field | EC-07 commitment |
|---|---|
| New composition | Use a visibly tilted fitted image with raised sides beneath one projected data plane. Share the right panel, aligned comparisons, flat legends and pinned cell evidence. |
| Presentation to replace | Heatmap canvas composition, map toolbar, marker presentation and detached spatial panels. |
| Validated functionality | Source coordinates, life gaps, grid values, independent denominators, calibrated transforms and art permissions. |
| Reuse or extend | Extract compatible heat-plane and device calculations. Add a supported distinct-round aggregate only where missing. |
| New frontend | Build layered rendering, camera and inverse picking, comparison controls, cell branch and equivalent evidence table. |
| Migration and regression | Compare raw cells, actors, shares, duration, frequencies and replay anchors before and after mode changes, zoom and renderer loss. |
| Visual and interaction acceptance | Verify all five display states, recognizable relief, glass controls and flat data. Require unchanged values and ≤1 CSS px error on projected anchors. No covered marker, unsupported hit or selectable halo. |
| Removal after validation | Retire obsolete drawing layers after picking, reference-only display and 2D recovery pass. Retain asset authorization checks. |

### 6.1 Image-based 2.5D

Apply the following display priority in Replay, Spatial Analysis, Heatmap and every current or future map view. Check same-map identity, rights, expiry, digest and renderability independently of registration. Try the next eligible candidate automatically without a switch or confirmation.

| Priority | Display | Condition |
|---|---|---|
| 1 | Verified Overlay | Historically appropriate artwork with independently verified registration. |
| 2 | Approximate Overlay | Automatically project onto exact or compatible historical art when a defensible visual transform exists. |
| 3 | Closest-version Approximate Overlay | Automatically use the closest suitable authorized version of the same map with a defensible transform. |
| 4 | Reference artwork | Keep the best renderable authorized same-map image as the primary background when alignment is unreliable. Suppress unsupported markers, heat, paths, spatial hits and linked highlights. Keep chronological and other supported evidence usable. |
| 5 | Raw XY | Only when no suitable authorized artwork can genuinely be obtained or rendered, including in 2D. Show supported source coordinates only. Without usable coordinates or art, show non-spatial evidence instead of an empty grid. |

Incomplete registration, geometry differences, missing positions, unverified measurements or unavailable analytical features never remove usable art. Keep the background on an empty tick and omit unsupported marks. Use a short Approximate or Reference label where relevant. Explain material alignment or rendering issues once in Limitations.

1. Reuse calibration, scale, axis orientation and transforms. Distinguish local layout changes from global frame conflicts, including Lotus 11.00 across 12.05. Reject unreliable placement while retaining suitable artwork. Never fabricate positions or change historical coordinates.
2. Cache the approved image surface and alpha silhouette. Use an orthographic tilt with clearly visible extruded decorative side faces, raised edges, directional illumination and distinct top shading. For default 2.5D and Fit across Replay, Spatial and Heatmap, maximize the projected visible silhouette including depth inside the actual free rectangle. Exclude transparent padding, allow readable marker clearance and account for viewport height, controls and the current panel exactly once. Recompute on resize and fullscreen. Require a substantially larger dominant footprint without clipping on differently shaped maps. A fixed zoom bump is insufficient. Compare against flat 2D at normal scale. Small shadow offsets alone fail. Do not infer physical geometry from art.
3. Share the ground-plane matrix and inverse across Replay, Spatial, Historical Routes, Formation, every heat mode including death and ability, movement and trails, players, kill, death, ability and Spike events, selection, contextual branches, What-If and future consumers. Project marker feet, draw labels upright in screen space and use leaders for collisions. Invert pan, zoom, fit, tilt and registration before source picking. Side faces never supply hits.
4. Preserve 2D, pan, zoom, reset, follow, player and event selection and map fullscreen. On renderer failure, context loss or insufficient performance recover automatically to matching 2D, retaining camera target, time, round, player, event, filters, cell and context. Approximation and relief establish no verified location, historical layout, wall, floor, height, collision, navigation, movement path, line of sight, visibility or tactical distance. Apply independent evidence gates in both modes.

**Check alignment.** Compare the same frame and raw cell boundaries in 2D and 2.5D at representative sizes with automated breakpoint checks. Where alignment supports projection, project and pick the same anchors at center and edges before and after transforms. Allow at most one CSS pixel of rendering error. Require the same selected actor, cell, event, time and exact underlying values. Verify occlusion, overlapping portraits, off-image points, gaps, revivals, mismatched layouts and 2D recovery. Screen alignment measures rendering accuracy only. Verified historical placement keeps its independent registration requirements in Evidence-and-Storage.md.

### 6.2 Heatmap and cell inspection

Use the same dynamic right inspector as Replay and Spatial. Place metric including estimated exposure time, team, player, comparison, raw/smoothed, extra map options, filters, layers, side, phase and supported time range in its glass controls. Use the responsive panel or sheet on smaller screens. No additional toolbar above the map. Keep mode, filters, timeline interval, cell and projection synchronized. Bound density to intended plane and extent, independent of verified wall clipping.

Reuse existing density, life boundaries, phase windows, player/team filters, raw-cell evidence, comparison scaling and the default 500 ms interval where supported. Bind exposure, occupancy, death, elimination, ability cast and damage views only when their matching measures exist. Keep the existing raw grid, evidence markers and smoothed display. Use the transparent to deep red, red, orange and yellow ramp. Compare sides with one intensity scale and separate denominators. Apply clipping or wall-aware smoothing only with a compatible verified mask.

Hover, focus or tap identifies the source cell. Click, Enter or Space pins its evidence beside the map. Keep analytical rows flat with glass interactions. Replace on another selection. Escape closes and restores focus. Keep paused time and camera fixed. Smoothed halos supply no observation.

| In the branch | Useful tactical information |
|---|---|
| Where and when | Verified location name or raw cell, side, phase and selected time window. Distinguish observed and supported reconstruction. |
| How often | Show rounds with a qualifying appearance / comparable observable rounds and percentage when available. Keep event count, observed seconds and share of player-time separately labelled. |
| Who and what | Players, agents, first observed time, relevant casts, damage, kills, deaths and linked utility where supported. Preserve distinct event and actor roles. |
| How it differs | Show the other side’s values with its own denominator on identical filters. Compare compatible units only. |
| Which rounds | List permitted matching rounds and event times. Open a specific replay, inspect the related player or finding, or return to the cell. More expands the scope explicitly. Death Heatmap applies its filter. |

For round frequency, count distinct qualifying rounds once even with repeated visits or multiple selected teammates in one round. Use the same map instance, actor scope, side, phase, interval and coverage criteria for numerator and denominator. Exclude unknown rounds from both. Include confirmed absences in the denominator. Use a round identity that includes series and map instance. Never divide by the current page length or present cell share as visit frequency.

**Illustrative detail only** — “Present in 4 of 10 observed rounds (40%) · 7 entries · 18 s observed.” Show entries only with actual entry evidence. With a missing denominator show the supported count, duration or linked rounds alone. With a measured zero and a known denominator show zero. With no observations keep the state unknown. No synthetic example ships as data.

Changing filters refreshes the branch from the same authorized revision. Preserve the selected source cell only while the scope remains compatible. The same principle applies to route, player and trend branches. Give the reader quantities, time, context and linked examples. Keep computation parameters and logs private.

### 6.3 Spatial analysis

Use the shared inspector for two contextual views. Reveal meaningful positioning, comparisons, frequencies, timing and linked historical rounds on selection. Remove always-visible transition counts, raw method summaries and diagnostic position totals.

- **Historical Routes** will expose observed transitions, route frequencies, timing, supporting rounds, and alternatives.
- **Formation** will expose supported player groupings, spacing, recorded movement, and formation changes.

Use the right-side Historical Routes / Formation switch. Scrub the interval to update supported explanations and highlighted observations. Reuse Phase 7 historical route and movement research where authorized.

Keep observed transitions, estimated movement, and hypothetical alternatives visually distinct. Unsupported routes and inferred tactical intent remain excluded.

**Ready when** — Exercise all five §6.1 states, including reference art without hits, sparse ticks and recovery from depth loss. Compare projected players, events and cells against 2D within one CSS pixel. Check raw values, duplicate visits, unknown denominators, image mismatch and estimated mode.

<a id="step-7"></a>

## 7. Key Tactical Findings and reference scores · EC-05

Require accepted C8, completed Post-C8 corrections and explicit owner resumption. Use the prepared workspace, shared identity and evidence return immediately after the timeline. Keep Top 3, View all, ranking safeguards and briefing links. Remove standalone overview shortcuts.

**Build** — Build a new findings list from validated observations. Show only finding text and reference score. Keep every supported family reachable.

**Reuse** — Use historical classifiers and eligible rates. Add the missing cross-family merge and reference-v2 ordering once per permitted runtime. Cache contributions independently of focus.

#### Reconstruction record · REQ-VISION-45-350 · E2E-EC-05-R

| Required field | EC-05 commitment |
|---|---|
| New composition | Place the short Key Tactical Findings list below the timeline with a single View all action. |
| Presentation to replace | Scattered result cards, repeated priority panels, inline diagnostics and evidence previews. |
| Validated functionality | Existing detectors, matched effects, support, contrary examples, observation identity and method eligibility. |
| Reuse or extend | Merge validated outputs across families. Add reference-v2 ordering only in the authorized analytical runtime. |
| New frontend | Build a list controller, stable row links, reference score column and focus-aware ordering state. |
| Migration and regression | Compare repeat orders, missing dimensions, single events, ties and rich samples. Retain unscored observations and verify no re-extraction on focus change. |
| Visual and interaction acceptance | Each row contains exactly one sentence and a score only when eligible. Hover and focus open no detail. View all exposes every eligible family. |
| Removal after validation | Retire summary components after all families and score states are reachable and detail links pass integration. Retain detector versions and legacy readers. |

### 7.1 Admit useful observations

A single authorized, identifiable event or an observed pattern with a resolvable reference is sufficient for a Key Tactical Finding. It must say what happened, to whom and under what relevant circumstance. Make the sentence specific enough to guide review. A missing score, second series, comparison arm, counterexample, map image or AI report cannot hide an otherwise supported fact.

| Available evidence | Wording and action |
|---|---|
| One moment | Describe the actual play in that round. Make the moment inspectable and bookmarkable. |
| Multiple observations in one match | Report what repeated within that match. Include counts and comparable opportunities in detail. |
| Multiple series | Present measured frequency across the covered sample. Reserve “recurring” for the established method with at least three distinct qualifying occurrences across two independent series. |
| Comparable outcomes | Add a signed association only when the existing matched comparison passes. Preserve counterexamples. |
| Incomplete or conflicting evidence | Keep independently known facts. Drop the unsupported predicate, stale link or claim. Never infer absence from a missing observation. |

Check the entire eligible scope before taking a short list. Cover openings, attack and defense, holds, rotations, team and player positioning, Operator play, utility sequences, economy, composition, objective play, post-plant, retakes, trades and deaths wherever the respective inputs exist. Unoccupied areas require complete synchronized coverage. Keep the original detector rules for each assertion. Never bypass a detector by relabelling its rejected inference as an observation.

Combine results by stable subject, predicate, compatible context and opportunity. Keep one row per finding and collect its distinct examples. A repeated timestamp alone cannot merge different events. Include every supported family in View all without quotas or per-map truncation. Record missing families and causes privately. An incomplete pass can expose verified facts while a global order is still pending.

### 7.2 Reference score

Use the score to choose what to review first. It is a descriptive aid, without a claim of predictive accuracy, coaching benefit or causal impact. Retain the existing weight design for continuity. The analytical runtime returns the order and score. The UI displays one number out of 100.

| Component | Weight | Use when available |
|---|---:|---|
| Impact | 30% | Eligible matched outcome difference. Preserve direction in detail. |
| Evidence | 20% | Distinct supporting series and concentration. |
| Frequency | 20% | Distinct positive opportunities out of known comparable opportunities. |
| Relevance | 15% | Supported relation to the selected focus. |
| Data Quality | 15% | Measured coverage of the applicable fields and windows. |

For **reference-v2**, allow a score with Evidence plus Frequency or an already qualified Impact. A known opportunity in one series can suffice. Include every other supported component. Missing quality percentages or an unclassified focus do not veto the score. Required source validity, identity and permission checks still apply. A lone fact without a meaningful comparison or frequency stays readable with an empty score cell. A measured zero is a real value.

Use the supported weighted total without redistributing missing weights. Keep the full precision order and missing contributions in the analysis record. Display a single rounded reference score. Explain missing context in plain language on the detail page. Keep formulas, weights, diagnostics and uncertainty about missing weight off the list. Never substitute a model prediction or generated text for an observation.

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

### 7.3 Default list

Place **Key Tactical Findings** directly under Timeline & Highlights. Render up to three distinct rows. Order scored results first, then use chronological unscored facts if room remains. Use actual series start, series ID, map instance, round, source tick, ordinal and stable finding ID for chronological ties. Do not give an unscored row a rank. If there is no supported finding, omit the section and retain eligible manual moments.

Each row shows **finding sentence + reference score only**. Use a single column header, **Reference score**, and make the whole row a keyboard-operable link. No rank number, category badge, evidence excerpt, support count, confidence panel, completeness chip, method, example or individual action toolbar. View all changes the number of rows only. Neither hover nor focus reveals detail or starts an evidence request. Do not pre-render hidden evidence. Allow the sentence to wrap without dropping its scope qualifier.

Use the same two-field presentation for automatic findings in Coach Briefing. Keep separate document editing actions and explicitly added notes available. Keep existing service identifiers internal. Merge eligible and descriptive rows by identity before presentation. A preliminary result cannot seed the briefing.

### 7.4 Acceptance for a reference score

Accept the score when it helps choose a review target on a traceable sample. Follow a real supported row to its moment, compare two otherwise identical cases with different observed frequencies and confirm that higher frequency leads. Check an unscored fact, a tie, a missing comparison and a focus change. Repeating the same inputs must give the same order. No independent coach panel, agreement percentage, minimum number of reviewed pairs, ranking bootstrap or predictive calibration is required for this descriptive use. Keep numerical correctness, permissions and the original eligibility of stronger claims. A study is still required for a claim of coaching benefit.

**Ready when** — Use one anchored observation, a repeated case, rich evidence and missing inputs. Check meaningful ordering, ties, no fabricated values and exact source links. No study threshold for a reference score.

<a id="step-8"></a>

## 8. Finding detail and linked intelligence · EC-08

**Build** — Build Finding Detail, linked intelligence views, player strip, flat tables, radar and chart renderers. Link supporting and contrary evidence. Restore the list on Back.

**Reuse** — Join existing dashboard, profiles, tracks, scouting and device results to authorized anchors. Extend detail analysis, evidence relationships and drill-down to the required depth.

#### Reconstruction record · REQ-VISION-45-353 · E2E-EC-08-R

| Required field | EC-08 commitment |
|---|---|
| New composition | Use a contextual detail view leading into a player strip, local sticky selector, linked charts, tables and evidence branches. |
| Presentation to replace | Dashboard grids, profile cards, old chart wrappers, intelligence tabs and inline finding expansion. |
| Validated functionality | Team, opponent, player, lineup, utility, Operator and Spike measures, historical comparisons and evidence bindings. |
| Reuse or extend | Use validated dashboard and profile results, ECharts and source links. Extend missing associations within permission. |
| New frontend | Build detail routing, an analytical section controller, new chart renderers, inspection branches and accessible tables. |
| Migration and regression | Compare all visible axes and measures with their producer. Test missing values, counterexamples, invalid jumps, replay and Back. |
| Visual and interaction acceptance | Opening detail never seeks. One replay action restores the selected event. Sticky navigation releases at section end and missing radar axes stay open. |
| Removal after validation | Remove prior pages and chart wrappers when every metric, supported destination and text alternative passes. Keep analytical functions and historical anchors. |

### 8.1 Finding Detail

EC-08 opens scoped details with glass interactions over flat charts and tables, section-bound sticky navigation and the common team and player identities. Preserve selection and evidence return without technical narration.

Click or press Enter on a finding to open a **contextual detail view** in the current workspace. Save the originating list, scroll offset, focus, filters, player selection, paused frame and camera. Use an in-memory reference and a safe destination fragment. Check scope, method, grant and revision before reading detail. Opening the page does not move replay or start analysis.

| Reading order | Contents when supported |
|---|---|
| Finding and reference score | Identify the actual team, player, map, side, phase and period. Explain the score in practical terms, such as frequent observations or limited comparison data. |
| Tactical breakdown | Show occurrences, observed opportunities, rate, supporting rounds and series, timing, position and relevant equipment. Use actual units. Distinguish repeated events from distinct opportunities. |
| Evidence | List supporting moments and eligible counterexamples with map, round, time and actor. Preserve linked sequences and gaps. If no contrary example was observed, do not infer certainty. |
| Actions | View Replay seeks the chosen occurrence. Open Analysis selects the linked module and filters. Add to briefing bookmarks the authorized reference. Return restores the prior view. |

Show all meaningful supported fields for rich evidence. Omit irrelevant blocks for sparse cases. Put material qualifiers in the statement and link to the shared Limitations section for the full reason. Keep technical validation and scoring parameters private. If access changes, clear the affected page and anchors and return to a permitted context.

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

**View Replay** checks the evidence binding, loads one real event and commits the complete frame atomically. **Return** restores the prior finding, tab, filters, expanded rows, players, paused tick, camera, focus and scroll anchor. Never restore invalidated private content. Keep a multi-player selection ordered by role and stable ID, with one active actor. Permit explicit occurrence switching.

Use the same selection in map, density cells, spatial view, timeline, highlights, portraits, sidebar, charts, tables, comparisons, trade and mapped video. A hover or focus outline clears on leave. An inspection temporarily overlays a persistent selection. Escape removes only the top temporary layer. Selection survives a tooltip dismissal. Show contrary examples with a distinct line style and text. Hypothetical edits use a separate patterned layer and override navigation until exit. Revocation always wins. Cancel superseded loads. Use keyboard activation, tap and static highlights under reduced motion. No inferred movement, sight, intention or blame.

### 8.2 Intelligence navigation

Place a horizontal player strip and a shared analytical selector beneath the tactical workspace.

```text
Match Overview    Team Intelligence    Agent Composition
Utility Analysis  Operator Profiler    Economy Analysis
```

Team Intelligence will transition in place to Opponent Intelligence. Operator Profiler will transition to Spike Intelligence.

Use a sliding selection indicator with accessible tab semantics.

Show each player's name below the portrait. In team, opponent or economy views open a compact player radar in the appropriate team context. Point inspection opens its factors and historical benchmark, with More replacing the detail region with full Player Intelligence. Return restores the previous section. In Utility, select the player in that module. In Operator, highlight the current holder. A portrait on the map after death inspection keeps its event-specific meaning.

### 8.3 Analytical modules

| Module | Experience | Implementation |
|---|---|---|
| Match Overview | Score progression, map results, round outcomes, key events | Use validated overview measures and historical outcomes |
| Team Intelligence | Radar, trends, recurring patterns, supported strengths and weaknesses | Reuse team scouting and comparative cohorts |
| Opponent Intelligence | Opponent-specific tendencies and findings | Reuse independent opponent evidence and global ranking |
| Player Intelligence | Connected radar, historical trends, detailed performance factors | Use validated player measures and benchmark eligibility |
| Agent Composition | Ranked picks, dependencies, role distribution, composition changes, non-mirror outcomes | Reuse existing composition analysis |
| Utility Analysis | Sequences, timing, coordination and follow-up associations | Reuse existing ability and matching analysis |
| Operator Profiler | Possession, attributed usage, opening involvement and supported positions | Reuse existing Operator evidence |
| Spike Intelligence | Custody, plants, defuses, post-plant and retake events | Use validated objective event data |
| Economy Analysis | Historical credit curves, inventory changes, efficiency and alternatives | Reuse existing economy and purchasing engine |

Start Team Intelligence with overview and performance trend, then the performance/style switch, supported radar, recurring patterns and their conditions, common agents, recurring deaths and eligible experimental map performance. Style covers tactical distribution and transitions. Expand individual trend points into linked factors. Map picks and non-mirror wins use a ranked single column with portraits and comparable outcomes. Keep composition changes and retained lineups distinct. Default Utility to General with coordinated portraits, then allow player casts, counts, positions and heatmaps. Sections collapse independently. Lead each section with an existing eligible contextual report when useful, including player context in Economy. Opening a section never generates content.

### 8.4 Charts and contextual analysis

Extend the ECharts integration with linked line charts, connected radar polygons, timeline markers, comparative bars, and contextual inspection.

Use a common interaction model for all charts.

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

Below the scoreboard, keep the indicator aligned to the active control. Above the start and past the end, release the selector naturally. Counter-Strategy and Similar Round Retrieval fall outside its sticky range. Preserve selected tab, filters and evidence on reentry. Support arrows, Home, End and activation. When the selector does not fit scroll the tab strip locally to reveal the current label. On category change preserve the content anchor or restore a compatible saved offset. Clamp long-to-short replacements so the first valid content stays visible below both controls. Set scroll padding and target margins from their measured combined height. Avoid document jumps and duplicate scroll controllers.

#### Analytical display contracts

| Section | Required output and boundary |
|---|---|
| Team Intelligence | Distinct performance and style views. Retain existing style axes when verified. For a missing style component, use supported behavior rates and dates with visible units. Require approved axes and normalization before drawing a new polygon. Never relabel team win rates as tactical style. |
| Benchmarks and trends | Show subject, dates, map, side, role and comparable benchmark where useful. Break lines over missing periods. Show meaningful comparison counts on inspection. Keep computation notes private. |
| Map performance | Separate observed results and explicitly qualified estimates. Suppress unsupported comparisons. |
| Player Intelligence | Keep history, trade partners, observed contributions and repeated deaths linked to life and round. Support team and player drill-down. |
| Agent Composition | Compare current and observed historical alternatives by compatible map, patch and lineup. Separate non-mirror results and sample support. Do not infer the effect of swapping one agent. |
| Tactical patterns | Align supported periods, rates and transitions. Keep sparse events as observations. Show positive and eligible opportunities on inspection. |
| Utility | Distinguish confirmed landing, supported estimated landing with uncertainty, caster position only and unknown. A caster coordinate never substitutes for the target. |
| Economy | Support team and player scope. Keep inventory value and verified spending separate. Unknown acquisition history never becomes a purchase. Round totals require valid fields for all relevant players. |

### 8.5 Utility intelligence

Provide General and Player views.

Show verified casts, phase distribution, multi-player sequences, cast intervals, coordination patterns, and existing 3-, 5-, and 10-second follow-up associations.

Separate cast position, attributed interaction, aim direction, and landing evidence.

Suppress unsupported coverage geometry, precise landing, inferred effect and causal conclusions. The current grant admits no inferred landing. Keep any future estimated-landing method inactive pending independent evidence and explicit authorization.

**Ready when** — Verify summary-only rows, explicit navigation, actual rates and counts, partial axes, same-family results, focus restoration and denied links at all four sizes.

<a id="step-9"></a>

## 9. Economy, What-If and similar rounds · EC-09

**Build** — Build a new economy inspector, comparison and contextual editor around validated prices, baskets, retrieval and timing. Replace standalone management with one transient edit, manual unknowns, explicit run, reset and exit. Use the seven controls in §9.2. Nest Economy Simulation under Scenario Comparison. Place Utility Coordination third and link to Settings → Simulation Details.

**Reuse** — Use tactics.search, lab, simulation, purchases.ts and authorized device results. Extend baseline handling, basket analysis and historical retrieval to support the complete edit and comparison workflow. Preserve budget and model restrictions.

#### Reconstruction record · REQ-VISION-45-354 · E2E-EC-09-R

| Required field | EC-09 commitment |
|---|---|
| New composition | Align credit curves with round detail. Replace the inspection column with one transient edit and show alternatives after analysis. |
| Presentation to replace | Standalone Lab editor, purchase cards, existing simulation forms and disconnected comparison pages. |
| Validated functionality | Verified inventory and spending, price and payer checks, past-only search, eligibility, timing and cancellation. |
| Reuse or extend | Reuse economy, purchases, simulation and search methods. Extend the bound baseline, basket or prefix where required. |
| New frontend | Build the linked economy inspector, edit controller, seven ordered controls, scenario comparison, timing and retrieval views. |
| Migration and regression | Compare credits, receipt eligibility, supported timing outputs and retrieval tiers. Exercise invalid charges, stale runs, cancellation, Reset and Exit. |
| Visual and interaction acceptance | No playback timeline while editing. Exit restores the exact paused frame. No navigation initiates computation, billing or generation. |
| Removal after validation | Remove superseded editors once all allowed scenarios and historical read-only links pass. Preserve original records, restrictions and compatible readers. |

### 9.1 Economy intelligence

Make the economy timeline the primary visualization.

Open a round to inspect its equipment and economy.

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

### 9.2 Contextual What-If

EC-09 replaces the shared map inspector with glass editing controls for one historical change. Keep comparison visuals flat and hide unsupported actions. Preserve the original paused identity and all navigation locks.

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

Capture the baseline with its immutable revision, series, map, round, event order, time, selected player, camera and evidence state. Keep one **Experimental** indicator at upper right with a brief explanation on hover, focus or tap that edits are hypothetical and outcomes may differ and a compact **Historical Reference**. On entry offer a local editor anchored to the panel with the eligible fields and a way to supply missing hypothetical inputs. Use the order below whenever an illustration differs. Never reuse its example metrics. Expand details in the desktop panel. Keep controls in this order.

1. **Modified Scenario** shows original → edited values. Offer drag and keyboard position editing on verified geometry. Withhold precise spatial outputs on unverified geometry.
2. **Scenario Comparison** presents eligible differences. Include **Economy Simulation** here for changed balances, legal purchases, equipment value, budget feasibility and supported recommendations. Require the necessary prices, ownership, phase and rules before recommending purchases. Suppress win probability until a model independently qualifies for the domain and every relevant change.
3. **Utility Coordination** shows **Readiness Rate** for the original and edited scenarios and the difference in percentage points. Compare only compatible results for the same baseline, objective, metric and method with valid charges and timing windows. If one side is unknown, show only a supported standalone value and omit the difference. Offer the missing input where useful. Keep timing readiness distinct from round-win probability.
4. **Sensitivity Analysis** shows how eligible outcomes change across an explicit parameter grid using comparable runs.
5. **AI Interpretation** opens an evidence panel from a one-sentence summary. Refresh paid content only through an authorized explicit request. Mark stale interpretations and offer deterministic local explanations where allowed.
6. **Timing Simulator** opens editable time windows, deadlines, charges and delay inputs. Keep the run action here. Link to **Simulation Details** in Settings without adding another panel section.
7. **Reset Changes / Exit What-If** provides two separate actions. Reset restores the captured baseline inside the editor. Exit or the mode toggle discards the edit and returns to the exact paused historical point.

Keep this order in the desktop panel and in the stacked tablet and mobile editor. Omit unavailable results and empty placeholders without reordering the remaining controls. Hide all playback timelines, lock map and round navigation, and keep the historical reference visible throughout editing. Show pending state, cancel and valid recovery actions. Flag invalid fields locally. Keep an essential qualification next to its result when omission could mislead.

#### Simulation Details

Open **Settings → Simulation Details** in context. Preserve the draft, paused anchor, player, camera and focus on return. Opening or closing details never starts a run. Bind results to the authorized session, scope revision, baseline hash, edit revision, method and seed where used. Clear obsolete values on edits, reset, exit, cancellation, failure, expiry or scope change. Ignore late responses. Never offer a previous user's result or a run history.

| Field | Display rule |
|---|---|
| Calculation Method | Show a plain English description of the actual method. Uniform timing evaluates a formula. Paired simulation reuses the same draws across both scenarios. Withhold validation-only results. |
| Simulations | For a successful sampled result show the actual completed draw count once per paired run. Never double the count or substitute a budget, requested count or example. Omit for closed-form timing. |
| Statistical Interval | Label the edited readiness 95% Wilson interval and the baseline interval separately where available and valid under timing.uncertainty. Show percentages. This describes sampling error under the assumptions. Never subtract interval endpoints or label a readiness interval as win probability. Omit absent, invalid or inapplicable intervals. |
| Assumptions | Show only relevant assumptions, including the distribution or sampling rule, timing window, deadline, applicable delays, charge constraints and manually supplied values. Make hypothetical inputs identifiable. |

While a run is pending, show progress and cancellation. Retain inputs for correction or retry on failure. When no eligible result exists, keep the applicable input and recovery controls. Never fill a missing value with zero. Keep technical run history, raw traces and seeds private. Model and validation summaries follow §11.1.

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

Reuse existing bounded simulation jobs for permitted server scenarios. Use the approved device path for restricted historical inputs. Extend local processing and interaction support to cover the required edits. Never upload those inputs.

Timing completion estimates must remain separate from round-win probabilities.

Display Modified Win Probability only after a model is independently qualified for the modified scenario and its complete domain.

Keep legacy management features outside the primary workflow.

- From Scratch creation.
- Saved Scenarios.
- Scenario naming and history management.
- Multiple alternative management.
- Standalone scenario comparison pages.

Retain the underlying historical implementations and compatibility contracts for recovery.

### 9.3 Counter-Strategy and Similar Round Retrieval

Place these sections after the detailed intelligence workspace.

Counter-Strategy will combine supported recurring observations, potential responses, contingencies and evidence links. Collect limitations in §1.3.

Similar Round Retrieval will reuse historical filtering and past-only comparison logic. If needed, adapt the existing search input to accept the active historical reference directly, eliminating the need to manually construct a separate scenario.

Keep strict matches, exploratory alternatives, and incomplete historical references distinguishable.

**Ready when** — Test real eligible economy and past-only retrieval. Compare paired timing, insufficient observations, budget and charge rejection, cancellation races, hidden timelines and exact frame restoration. No win prediction. Verify the seven positions, compatible readiness in percentage points, actual draw counts, separate Wilson intervals and closed-form omissions. Reject stale details after edits or exit.

<a id="step-10"></a>

## 10. Coach Briefing, reports and export · EC-10

**Build** — Compose a new flat document editor and reporting surfaces with reference rows, explicit detail links, outline, notes, bookmarks and approved preview actions.

**Reuse** — Use reports.assemble, reports.brief and printing.print_view, export and download. Extend assembly and projection handling to support the full editing, ordering and authorized export workflow. Keep private drafts in memory.

#### Reconstruction record · REQ-VISION-45-355 · E2E-EC-10-R

| Required field | EC-10 commitment |
|---|---|
| New composition | Compose a continuous briefing document with an outline, editable notes and a footer leading to permitted print review. |
| Presentation to replace | Reports page layout, generated-content cards, legacy briefing controls and export dialogs. |
| Validated functionality | Final scored prefix, stable references, authorized notes, deterministic reports, HTML before PDF and one-use downloads. |
| Reuse or extend | Reuse assembly, printing and permission checks. Extend ordered projections only if needed. |
| New frontend | Build the document editor, session draft controller, outline, accessible reorder controls, flat AI report and print review. |
| Migration and regression | Compare ordering, manual edits, tombstones, duplicate prevention, print parity, expiry and revoked downloads. |
| Visual and interaction acceptance | Preserve focus and reading order across reorder and detail return. Flat report and briefing content with glass editing controls. No private content in print. |
| Removal after validation | Retire old report views only after eligible HTML and PDF paths and all denial cases pass. Keep historical report and receipt readers. |

### 10.1 Editable briefing

EC-10 uses flat readable content with floating glass editing tools and the same dated licensed branding. Recheck print and export rights independently. Retain qualified references without processing metadata.

Use a continuous, flat document with a compact outline, match context and preparation focus. Start each automatic row with only the finding sentence and reference score. Opening a row takes the reader to Finding Detail and returns them to the same draft position. Notes, bookmarks, counter-strategy and explicitly selected supporting material belong to the document. Gather applicable limitations once at the end.

Initialize exactly **automaticFindingCount = min(5, eligibleFindingCount)** once from the same final ranking revision as the scored results in Key Tactical Findings. Counts 0, 1, 2, 3, 4, 5, 10 and 100 produce 0, 1, 2, 3, 4, 5, 5 and 5. Do not initialize from preliminary rankings. At least three eligible items guarantee the identical first three IDs. Include scored single-match findings on the same basis. Add unscored observations or notes manually.

**Editing actions**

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

Drafts remain isolated within the active authenticated session in memory. A removed automatic item is tombstoned by stable identity until explicitly re-added. A duplicate bookmark promotes the existing item without moving it. On focus or ranking change preserve the working order and show a refresh action. Preview the diff, keep manual edits and tombstones, replace only untouched automatic slots on confirmation and never silently fill a removal. If a finding loses eligibility but a fact remains authorized, offer to keep it as an observation without a rank. Invalidate stale jumps. Purge revoked evidence and dependent notes immediately. On scope change confirm a new draft or cancel the change before leaving a valid draft. Never carry references across scopes or sign-ins.

### 10.2 Reporting and export

Bind the following options to the existing reporting and printing pipeline.

- Ordered user-selected sections.
- Authorized coaching notes.
- Explicitly included tactical context and authorized references.
- Focus-specific report organization.
- Matching HTML and PDF projection.
- A4 and Letter formats.
- A concise confirmation of which approved content will print. Keep exclusion lists private.

Generate print-ready HTML before PDF.

Maintain deterministic report generation when external AI is unavailable. Recheck authorization during assembly, rendering, and download.

Place Print Preview and Export PDF at the document footer. Opening export allows a final reorder, removal and note edit before explicit confirmation. Rebuild and bind the digest after any change. A canceled review leaves the draft intact. Never copy action labels into the document. Restricted GRID evidence, dependent notes, private study, hypothetical edits and prohibited derivatives stay off the server and out of print. Historical export and external generation remain denied under the current grants. Render eligible ordered HTML first. Offer PDF only for the same authorized sections. With no permitted projection, keep the screen-only briefing usable.

### 10.3 Draft and report continuity

Warn before destructive reload with unsaved changes. Restore only valid durable job state on reconnect. The editable draft, permitted projection and transient What-If edit have separate lifetimes. A refresh never reconstructs a prior user's draft. Test changing focus during edits, removal followed by refresh, stale notes, duplicate bookmark and shared code in two sessions.

**Ready when** — Test 0–5 and larger initial sets, real match screen-only bookmarks and denied export. Compare permitted guide HTML/PDF at A4 and Letter. Revoke during assembly and download. Verify compact desktop editing and focus.

<a id="step-11"></a>

## 11. Settings, notifications and administration · EC-11

**Build** — Design independent administration and participant views using the existing authorized feed. Rebuild settings, scoped deletion, source notices, job recovery, toast history and the content allowlist. Include initial role and text guards in EC-02 and EC-04. Integrate Simulation Details and a separate read-only Administrator Diagnostics view for model internals, logs, performance and validation records.

**Reuse** — Use auth, resources, updates and AI settings with existing grants and holds. Project only permitted redacted management summaries. Recheck permissions on cached reads.

#### Reconstruction record · REQ-VISION-45-356 · E2E-EC-11-R

| Required field | EC-11 commitment |
|---|---|
| New composition | Group settings by task, with a notification history, scoped resource views and an independently authorized administration area. |
| Presentation to replace | Old settings forms, notification popovers, Data Center layout, admin screens and diagnostic panels. |
| Validated functionality | Unread receipts, job history, budget holds, scoped deletion, AI policies, separate administrator access and sign-out. |
| Reuse or extend | Use existing auth, updates, resources and AI controls. Extend only authorized, redacted projections. |
| New frontend | Build settings navigation, notification center, confirmation dialogs, activity history and isolated management routes. |
| Migration and regression | Test cross-code and role denials, cached reads, receipt counts, revocation, deletion scope and restoration of an active edit. |
| Visual and interaction acceptance | One notice per committed event. Alerts never move focus. No administrator data in participant DOM, accessible text, history or exports. |
| Removal after validation | Retire previous settings and admin views after every permitted control, denial, recovery and unread-state comparison passes. |

### 11.1 Settings

EC-11 extends the existing floating controls and common dismissible panels. Include Sign Out and motion. Preserve notification history, authorization, role isolation and safe management confirmation. Keep the internal metadata exception queue and maintenance status in authorized administration. Settings → Data manages sources and Analysis Manager manages work. Never expose private mappings or add credential editing.

Use a compact settings navigation and a continuous content area with aligned controls.

| Destination | Responsibilities |
|---|---|
| Appearance | Dark, Light, System, motion preferences |
| AI Intelligence & Reports | Authorized interpretation controls and usage information |
| Analysis Manager | Device processing, server jobs, cancellation, recovery and retries |
| Data | Sources, coverage, permissions, quality, synchronization, cache and resources |
| Simulation Details | Current inputs, readiness and recovery, calculation method, actual simulation count, statistical intervals when applicable and necessary assumptions under §9.2 |
| Research History | Compatible read-only legacy material only when permitted and present |
| Legal & Data Usage | Provider attribution, permitted purposes, retention and restrictions |
| Administrator Management | Access codes, integrations, model policies, budgets and shutdown controls |
| Administrator Diagnostics | Administrator Management → Administrator Diagnostics, restricted to separately authenticated administrators |

Use a compact settings list. Group model policy, spend and usage controls under Administrator Management → AI Intelligence & Reports. Put resource usage, source purpose and permissions by device or server under Settings → Data. Separate device and server activity with eligible recovery in Analysis Manager. Sign Out is last. Offer a scoped cache deletion action followed by a controlled workspace refresh.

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

### 11.2 Notifications

Reuse the existing consolidated job-update feed, unread tracking, acknowledgement logic, and polling intervals.

Use short-lived corner notifications and persistent history through the fixed upper-right glass notification control.

Notifications must preserve job identity, recovery actions, and permission checks without exposing private configuration.

### 11.3 AI capability boundaries

Build the new AI presentation components around the existing controlled generation pipeline.

Support contextual interpretations, concise summaries, expandable evidence, deterministic alternatives, and clearly labeled generated content.

Keep ordinary evaluation useful with cached or deterministic content. Retain cost reservations, deduplication, anomaly monitoring, per-code and global caps and emergency shutdown. The proposals for perpetual retention, unlimited ordinary requests, higher Production budgets and third-party processing of historical GRID derivatives remain inactive pending independent permissions and evidence. A product role never grants those rights. Preserve the 47 prediction holds and the separate protection of combat and terminal results.

Legal & Data Usage explains project-only use, ownership, existing attribution, no redistribution or training rights transferred to an AI service and the applicable cutoff. For any future approved processing require documented provider controls, opt out of training and retention where available, and recheck the license, destination and approved fields. No third-party artwork, Discord material or external report distribution without a verified right.

No automatic paid generation may occur through navigation, replay, appearance changes, report assembly, or export.

**Ready when** — Exercise actual authorized job recovery, paused and partial states, cross-code denials, role separation, scoped purge, legal notices and sign-out. Check English and absence of debug strings in DOM, accessibility tree and output. Test all four diagnostic areas, direct and cached Participant denials, stale admin sessions, redaction and isolation from exports. Verify Settings returns to the same paused edit.

<a id="step-12"></a>

## 12. Integrated acceptance and recovery · EC-12

**Build** — Reconcile C8 and all twelve package records. Verify the final integrated build, reusing compatible evidence and covering changed paths, new features, permissions and recovery. EC-12 cannot absorb unresolved correction work.

**Reuse** — Compare the retained API, Worker and any approved additions. Check schema 017 readers, jobs, budgets, eviction and numerical parity on compatible inputs.

#### Reconstruction record · REQ-VISION-45-357 · E2E-EC-12-R

| Required field | EC-12 commitment |
|---|---|
| New composition | Review every reconstructed workspace and its transitions against the EC-01 compositions as one product. |
| Presentation to replace | Residual dashboard mounts, obsolete routes, style imports, tokens, duplicated wrappers and unused frontend packages. |
| Validated functionality | All inventoried capabilities, compatible clients, evidence lineage, access denials, recovery and rollback. |
| Reuse or extend | Use retained test fixtures and independent comparisons. Extend regression coverage for changed contracts and cross-workspace journeys. |
| New frontend | Complete the reconstructed entry and shared controllers. Inspect active and lazy render trees, loaded assets and production build manifests. |
| Migration and regression | Reconcile all twelve records, run the full §12.6 review, exercise rollback and repeat affected checks after cleanup. |
| Visual and interaction acceptance | All required review dimensions pass with evidence. Zero unresolved composition deviations, lost capabilities or obsolete presentation imports. |
| Removal after validation | Require verified replacements, no remaining consumers, a working rollback and post-removal regression evidence. Keep required adapters and protected records. |

### 12.1 Integration cases

Include the twelve E2E-EC-xx-R migration and interaction checks from the package records. Apply all seven shared strategy requirements to each check.

| Test | Fixture or action | Required outcome |
|---|---|---|
| E2E-EC-00-A | All four §0.4 checks pass. No historical Production merge evidence exists. | EC-01 is eligible immediately. No release action is requested. |
| E2E-EC-00-B | In turn, omit each required check, mismatch the Preview SHA, expose a protected URL or allow a cross-environment read. | EC-00 cannot pass. Record the specific failure and preserve Production. |
| E2E-EC-04-A | Compare a retained result on the current and new views. | Same permission, identities, units, values and anchors. No duplicate processing, writes or polling. |
| E2E-EC-04-B | Use an existing heatmap summary with player-time share but no round frequency. Test both available and missing round-level evidence. | Keep share unchanged. With observable rounds, verify distinct counts, denominator, rate and links in the branch. Without coverage, retain measured facts and withhold the rate. A summary-only result fails when the required evidence is available. |
| E2E-EC-07-A | Toggle depth and select the same player and raw cell across zoom, fullscreen, theme and fallback. | Stable coordinates within one CSS pixel and identical values. Limitations appear together. |
| E2E-EC-07-B | Inspect seven confirmed entries across four of ten observable rounds, then remove denominator coverage. | Display 4/10 (40%) separately from seven entries. With unknown denominator retain supported facts and omit the rate. |
| E2E-EC-05-A | Compare one event, one match with known opportunities, several families and a missing comparison. | Preserve unscored facts. Admit the reference score when supported. Only qualified patterns claim recurrence. View all covers every supported family. |
| E2E-EC-08-A | Inspect collapsed rows, View all, keyboard focus, Finding Detail, View Replay and Back. | Only sentence and score before activation. Detail contains supported evidence and rates. One deliberate seek, then restore exact context. |
| E2E-EC-09-A | Open a fully eligible edit at the four target sizes. Enter Settings and return. | One instance of each §9.2 item in order. Economy inside item 2. Coordination at 3. No timeline, round change, implicit run or loss of draft. Reset and Exit remain distinct. |
| E2E-EC-09-B | Uniform window 3–10 s with deadline 7 s. Then run a synthetic paired fixture with 100 completed pairs, 60 baseline successes and 80 edited successes. | Uniform shows 57.1% with its assumption and no draws or interval. Paired shows 60% → 80%, +20 pp. Details show 100 simulations, baseline 50.2–69.1% and edited 71.1–86.7% at 95% Wilson confidence. No win claim. |
| E2E-EC-09-C | Remove baseline bounds, invalidate charges, change the edit, cancel and deliver a late result. | No invented interval, stale count or incompatible comparison. Preserve inputs for a valid retry. |
| E2E-EC-11-A | Open all four diagnostics areas as an authorized administrator. Then try navigation, direct retrieval and cached reads as Participant and after revocation. | Only authorized redacted summaries render. Denied requests return no content from those records. No leakage through DOM, assistive text, logs, exports or notifications. |
| E2E-EC-12-A | Inspect the map, tables, radar, heatmap, AI report and briefing in real browsers across representative layouts and themes. Open associated controls and overlays. | All six content surfaces stay flat. Interactive layers show recognizable frost or justified accessible fallback. No lost data, clipping or inaccessible actions. |
| VERIFY-RELEASE | Inspect only after the owner's actual merge. | Match the resulting main SHA, environment, live domain and protection. Record failed checks and owner recovery separately from EC-00. |

### Multi-series acceptance

Use 1, 5, 10, 11, 25 and 50 authorized series when available. Exercise 100/101 and 500/501 at the contract boundary. Verify preliminary versus final state and repeated A → B → C → A evidence switching across three selected findings, overlapping selections, identical requests, grant loss mid-switch, partial revocation, corrupt cache, retention cutoff, budget exhaustion, reload, worker restart and interrupted replacement. Force a candidate outside all per-series top lists to rank globally. Require exact ordered IDs, contributions and membership against independent full-batch output, zero stale or mixed frames, no duplicate in-flight transfer, no authorization overrun, zero valid events lost to pagination and no page over 524,288 UTF-8 bytes including its envelope. Check the boundary exactly and one byte over. Shrink a page at record boundaries and issue a bound cursor. Reject an oversized single record or load its bounded detail. Never truncate evidence.

Measure cold and warm analysis, switch latency, hit rate, restored and re-downloaded bytes, peak worker and device memory, storage, request counts, UI response and recovery outcomes per device. Apply §12 interaction budgets to cached work, including ≤100 ms first local feedback during cold retrieval. Use the strictest limits in Evidence-and-Storage.md. Require all recoverable test cases to restore their verified target or retain the authorized prior state with the specified recovery. Record uncached p95 independently, set the release budget from the authorized device baseline before accepting that workload and withhold unmeasured claims.

### 12.2 Walkthrough and layout checks

Use the EDG/BLG defense-preparation example only as a task description. Select the opponent, optionally the own team, choose Defensive Patterns and inspect compatible rounds on a chosen map such as Ascent. Derive opening distribution, first-death locations, equipment, Operator intervals, verified unoccupied zones and linked utility sequences only from permitted data. If a supported position tendency exists, open the holder, compare zones and inspect the relevant heatmap. Check both supporting and contrary examples. Switch focus without re-extraction. Return to the exact original frame, bookmark a fact and review the brief without action prompts in the printed text. Repeat with a single series, zero scored items and no map alignment. Never attribute a tactic or score to the example teams without evidence. Use eligible alternatives for integration tests and record actual identities privately.

Review the following decision points in each composition.

| Workspace | First impression and main action | Progressive state and return |
|---|---|---|
| Sign-in and selection | Quiet identity, code entry or isolated administration, then two team targets around VS | Consent appears only when required. Region filtering stays directly below team search. A chosen series exposes maps, optional filters and one start action. |
| Replay | Active real participants, centered map and clear playback target | Expand into the full rail and contextual panel. Match non-spatial fallback height to the usable information. Keep the first finding accessible without a scroll gesture. |
| Event investigation | Triggering portrait, participants, outcome and measured change | Close to a paused event. Trace one response, select a contribution, open a contrary example and return without losing the original death. |
| Detailed Analysis | Linked player strip and single local selector | Open Finding Detail without seeking. Open Analysis moves deliberately. Keep the surrounding page stable. |
| Single edit | Original moment, modified values and primary run action | Only justified differences appear. A failed edit retains inputs. Reset stays in place. Exit drops the edit and restores the paused frame. |
| Briefing | A readable document, outline and meaningful observations | Edit without losing order. Show only eligible footer actions. Omit controls, audit fields and workflow prompts from the final document. |
| Settings and administration | Reach the relevant source, work item or policy directly | Keep irreversible actions scoped, confirmed and recoverable where feasible. Check the current Simulation Details and the isolated Administrator Diagnostics view. Deny Participant access to diagnostics. |

### 12.3 Visual acceptance

Apply the C8 browser, interaction, data and recovery criteria once after C6 and C7 integrate. At EC-12 verify the integrated product including subsequent features. Carry forward matching results and exercise changes and their consumers. Rendered quality and actual motion require browser observation.

Assess these three dimensions together in the same representative browser journeys.

1. **Composition review** — Assess hierarchy, information density, alignment, whitespace, and page-specific layouts.
2. **Interaction review** — Inspect motion, contextual expansion, map continuity, selection behavior, and loading stability.
3. **Final product review** — Verify brand consistency, responsive behavior, accessibility, and removal of unnecessary visual elements.

Cover the four §1.1 sizes and widths 360, 768, 1024, 1280, 1440 and 1920 CSS px efficiently with automated layout and interaction checks. Sample desktop, laptop, tablet and phone, including orientation changes. Distribute Light, Dark, System, reduced motion, keyboard, touch, sign-in, selection, replay, dense events, analysis, reporting, settings and exceptional states across applicable cases. Check clipping, focus, controls and unintended seeks. No exhaustive manual cross-product.

Retain a small set of meaningful, sanitized private screenshots and only relevant, permitted IDE evidence from normal work. Reuse prior evidence. No capture campaigns or runs solely to gather evidence.

#### Mandatory Browser-Based Design Review

Do not consider successful compilation, passing unit tests, or functional implementation sufficient evidence of design quality.

Inspect the actual application in a browser. Prioritize changed surfaces, risky transitions and representative workflows.

Use automation to cover additional sizes and states. Expand the sample when a regression or material variation warrants it.

Evaluate the following across the sample.

- Overall composition.
- Visual hierarchy.
- Information density.
- Typography.
- Alignment.
- Spacing.
- Recognizable interactive frost and distinct flat analytical content.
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

Observe important intermediate states during normal interaction.

Inspect scrolling transitions, expanded workspaces, opened modal dialogs, selected events, active analysis categories, floating details, collapsed states, and loading states.

Use actual browser interactions and performance inspection to evaluate animation smoothness.

Static screenshots alone are not sufficient to validate motion quality.

#### Independent Design Evaluation

Conduct a dedicated visual and interaction design review separately from code review and functional testing.

**Review criteria**

- Looks intentionally designed for tactical intelligence.
- Avoids generic AI-generated dashboard aesthetics.
- Communicates clear visual priorities.
- Maintains consistent but non-template-based layouts.
- Keeps six analytical content surfaces flat with readable glass interactions.
- Preserves spatial continuity.
- Provides meaningful micro-interactions.
- Feels responsive and fluid.
- Avoids unnecessary visual complexity.
- Supports efficient analytical workflows.

Identify weaknesses in composition, interaction, motion, visual consistency, and usability.

Do not dismiss design problems merely because the implementation is technically correct.

#### Iterative Visual Optimization

Fix observed design and interaction defects. Recheck affected states and downstream behavior, including motion and layout stability. Stop when criteria are met. No minimum number of passes or captures.

Do not treat the absence of errors as evidence of good design.

### 12.4 Functional and analytical acceptance

| Area | Required verification |
|---|---|
| Selection | Opponent-only analysis, independent histories, direct meetings, incomplete matches and sample preservation |
| Reference score | Supported order and example arithmetic, missing data, ties, deduplication, same-category results, a useful sparse case and full eligible coverage. Apply §7.4. |
| Replay | Event ordering, seeking, buffering, death, revival, pauses and missing observations |
| 2.5D | Recognizable image depth, stable actors and cells, inverse picking, permission checks and 2D recovery. Geometry checks apply only to features using verified geometry. |
| Heatmap | Sampling normalization, duration denominators, boundary clipping, missing windows and comparative scaling |
| Intelligence | Player and team calculations, evidence links, contradictory examples and unavailable metrics |
| What-If | Baseline isolation, seven-section order, conditional Simulation Details, validation, reset, cancellation, recovery and unsupported prediction suppression |
| Briefing | Automatic Top 5, deduplication, removal, ordering, annotations, draft isolation and export parity |
| Security | Cross-code denial, session isolation, expiry, revocation, private-device boundaries and stale evidence |
| English | Static source scan, runtime text inspection, accessibility strings, generated responses and extracted PDF text |
| Performance | Frame timing, interaction latency, browser memory, network calls, worker usage and layout stability |

Use the approved Python 3.12.8 interpreter, the existing pytest, Vitest and Playwright infrastructure, and independent real-data analytical comparisons where authorized.

Maintain regression coverage for the original backend and analytical implementations. Add new end-to-end journeys for EchoCore without rewriting archived acceptance results.

### 12.5 Performance and release gates

Reuse measured benchmarks where execution path, workload, device profile and assumptions still match. Measure changed rendering and interactions in the browser, separating cold and warm results. Sample typical replay, multi-series switching and dense events as relevant. Record browser, viewport, hardware, power, workload, duration, sample count and limits when known. Prefer standard and lower-power devices when available. Otherwise use representative browser profiles and controlled throttling where useful. Label emulation and unmeasured physical behavior. Missing additional hardware alone does not block C8 or unrelated work. Preserve budgets below and investigate regressions.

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

Use §0 routing and owner-controlled pushes. Verify changed schema and Storage paths proportionately under Evidence-and-Storage.md. Reuse matching migration and access evidence. Verify the protected Preview application when an owner-triggered build is available. Keep the compatible frontend, schema journal and checkpoint reader. Check rollback, stale projections and mixed readers on affected paths. Record Production release verification only after the owner release under §0.5.

### 12.6 Final completion criteria

#### Comprehensive frontend reconstruction review

EC-12 owns the final decision. Require 12/12 package records with the eight fields in strategy §7, linked evidence and a cleanup disposition. Record a separate outcome and evidence location for every dimension below. A missing required check, failed comparison or unresolved defect blocks acceptance. Verify integration, function and rollback before removal. Repeat affected reviews against the cleaned build. Preserve all existing analytical, security, resource and independent release gates.

| Dimension | Pass condition |
|---|---|
| Visual consistency | Check both roles and all three appearance modes against §1.2. Require flat analytical content and recognizable glass interaction surfaces, including overlays. |
| Composition and architecture | Compare every workspace and transition with its EC-01 design and route, component and state boundaries. Record zero unresolved deviations and zero embedded dashboard views. |
| Functional completeness | Reconcile 100% of inventoried capabilities to tested destinations or explicit plan citations for retirement. Require zero unexplained losses. Verify every new requirement against its own acceptance criteria. Zero scope reductions justified by legacy limitations or reuse convenience. |
| Analytical accuracy and evidence integrity | Compare equivalent authorized inputs with validated results and independent references. Enforce registered tolerances, exact discrete values and reachable authorized anchors. Zero stale or mixed frames. |
| Interaction quality | Complete primary and secondary flows, branch inspection, deliberate seeks and return. Zero unexpected navigation, seeks, generation, billing or lost drafts. |
| Responsive behavior | Support §1.1 layouts. Verify controls, reflow, orientation and state continuity through representative browser and automated coverage under §12.3. |
| Accessibility | Complete each workflow by keyboard. Verify focus, contrast, labels, text alternatives, zoom and reduced motion. Zero unreachable required actions. |
| Performance | Meet applicable §12.5 budgets with matching benchmarks or measured browser results. Record device limitations. No extra analysis or downloads from theme changes. |
| Security and authorization | Test both roles, cross-code access, expiry, revocation and restricted projections, including cache hits. Zero unauthorized reads, writes, exports or disclosures. |
| Regression and recovery | Require passing evidence for all required package tests, consumer checks, previous-client compatibility and rollback. Repeat affected checks after removal. |
| Obsolete presentation removal | Check source imports, routes, CSS, tokens, dependency inventory and active and lazy bundles. Zero obsolete presentation consumers or redundant compatibility layers. Record every required retained adapter and its consumer. |

#### Product completion

Require all applicable checks before marking implementation complete.

- The new frontend independently supports the complete intended workflow.
- Legacy presentation components are absent from the active application bundle.
- Every visible feature is connected to a real implementation.
- The reference score meets §7.4. Every displayed observation has a permitted source.
- Image-based 2.5D meets §6.1. Historical registration and optional geometry remain separate decisions.
- Analytical selections remain synchronized across replay, findings, intelligence, and briefing.
- Unsupported claims and unavailable data remain accurately represented.
- Every maintained project surface consistently uses professional English.
- Previous functionality and recovery capabilities remain protected through compatibility testing.
- Visual review and iterative refinement are complete.

Implementation acceptance remains separate from Production release authorization. Preserve all existing grants, 47 predictive holds, no historical external AI or export and no paid testing. Independent access (ISSUE-008, VERIFY-037, E2E-67) remains unverified. Before an authorized final release verify a fresh Participant code in a clean browser with the workstation offline, no platform login or bypass, no local worker or special setup, and both cold and cached journeys through renewal and reporting. A protected Preview cannot prove this. Monitor the authorized journey through judging. No Phase 9 action follows from this plan.

### Handoff and progress

Keep Delivery-Graph.json and Progress.md together. Log VERIFY-RELEASE separately after the owner release. Its absence cannot block implementation. Continue from HANDOFF-EC-C8-001. Track the Post-C8 corrections separately. Complete them and obtain owner resumption before EC-05. Establish exact baseline and dependency evidence before a transition. Record PLANNED → IN_PROGRESS → IN_REVIEW → COMPLETED, preserving BLOCKED and FAILED attempts with trigger, owner and affected claims. A retest appends a dated result. One completed package earns one count over twelve. Track EC-00 separately. Stage completion requires every assigned package and its integration evidence. Historical Completion, current health, available real data, model validation and release authorization are independent. Keep the earlier 72/78 denominator unchanged.

At interruption save the bounded checkpoint, outstanding holds, generation, next unprocessed step and versioned references privately. Record a sanitized handoff in English with start/stop time, branch, code digest, changed and untracked inputs, API, migration, policy, test commands, results, visuals, limitations, recovery path and next executable step. Review all six existing management files for impact and retain historical bytes. Record decisions in this revision's change ledger and update EchoCore progress last. On resume compare pins, grants and unfinished work before continuing. Repeat only affected checks and mandatory acceptance boundaries. At each phase end include manual push readiness and verification outstanding after an owner action.

**Ready when** — Pass every §12.6 reconstruction dimension, applicable §12 budgets, permitted journeys, rollback and denials. Keep Preview and owner release evidence separate.
