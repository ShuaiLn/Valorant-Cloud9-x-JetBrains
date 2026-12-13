# Multi-Source AI Esports Intelligence Platform
## Revision 4.0 — Resource-Aware Serverless Architecture and Phase 0 Execution Plan

**Target:** Cloud9 × JetBrains Sky's The Limit Hackathon 2026  
**Deadline:** January 12, 2027, at 11 AM Pacific Time  
**Infrastructure:** Vercel Hobby and Supabase Free  
**Language:** English exclusively

This revision retains the complete analytical functionality, security requirements, authorized integrations and delivery requirements established in Revision 3.0.

The principal changes are monthly CPU budgeting, shared streaming analysis, automatic permitted-result synchronization, incremental replay loading and early serverless benchmarking.

---

# 1. Critical Architecture Updates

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

## 1.1 System architecture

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

---

# 2. Phase 0 — Preliminary Real-Data Findings

## 2.1 Verified repository availability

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

## 2.2 Historical benchmark sample availability

The match index was checked using stable team identifiers and valid completed game records.

| Team | Candidate historical series | Latest available month |
|---|---:|---|
| Cloud9 | 19 | August 2025 |
| Sentinels | 27 | August 2025 |
| Cloud9 GC | 9 | September 2026 |
| SEN Otters | 23 | August 2026 |

The Cloud9 GC ten-match benchmark must report **9/10 available** for this historical dataset.

The system must preserve historical team aliases while resolving stable team identities.

## 2.3 Two-team workload estimates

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

# 3. Monthly Active CPU and Resource Management

## 3.1 Free-tier limits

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

## 3.2 Initial CPU allocation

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

## 3.3 Resource-aware scheduling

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

# 4. Local and Cloud Cache Separation

## 4.1 Local file cache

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

## 4.2 Cloud analytical-result cache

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

## 4.3 Shared caching across access codes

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

# 5. Shared Streaming Analysis Engine

## 5.1 Single-pass extraction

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

## 5.2 Compatible processing groups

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

## 5.3 Checkpoint recovery

Preserve logical checkpoints at safe session, map, round or event-batch boundaries.

If a compressed stream must be reopened, stream forward to the committed boundary and skip previously committed processing.

Record the cost of repeated decompression explicitly during interruption benchmarks.

Persist compact reusable checkpoints only when their storage is permitted.

---

# 6. Automatic Local-to-Supabase Synchronization

## 6.1 Permission configuration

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

## 6.2 Automatic synchronization workflow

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

## 6.3 Synchronization requirements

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

# 7. Match Discovery and Automatic Search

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

# 8. Serverless Durable Background Processing

## 8.1 Processing architecture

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

## 8.2 Execution policy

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

## 8.3 Job states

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

# 9. Paginated Replay and Kill Moment Loading

## 9.1 Progressive loading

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

## 9.2 Replay windows

Default selected kill window:

\[
[t_{\text{kill}}-10s,\ t_{\text{kill}}+10s]
\]

Support adjustable windows and incremental five-second extensions.

Cap individual replay responses at a target of 512 KiB. Split dense windows into additional pages.

Maintain a bounded browser memory cache for recently viewed windows.

Cancel obsolete frontend requests when users switch matches or seek elsewhere.

## 9.3 Visualization requirements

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

---

# 10. Authenticated Polling and Notifications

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

Secure Supabase Realtime remains an optional P1 enhancement after authorization and resource benchmarks demonstrate sufficient benefit.

---

# 11. Retained Analytical Functionality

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

# 12. OpenAI and Security Architecture

Retain the owner-managed OpenAI account and secure access-code system.

## Authentication

- Cryptographically generated access codes stored as keyed hashes.
- Independent administrator authentication.
- Expiring `HttpOnly`, `Secure`, `SameSite=Strict` sessions.
- Immediate access revocation.
- Server-side permission checks.
- Login rate limiting and CSRF protection.
- Private database schemas and PostgreSQL Row Level Security.
- No Supabase Auth or account registration.

## OpenAI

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

# 13. Database and API Updates

## 13.1 Database domains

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

## 13.2 API additions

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

# 14. Phase 0 — Implementation and Early Testing

Phase 0 includes a working vertical slice that establishes whether the proposed architecture is feasible.

## 14.1 Phase 0A — Local project foundation

- Initialize the frontend and Python project structure.
- Configure isolated dependencies.
- Prepare native PostgreSQL setup.
- Create configuration templates.
- Establish Git exclusions for source data and credentials.
- Implement source permission configuration.
- Establish structured, sanitized logging.
- Implement benchmark instrumentation.

**Completion condition:** The development environment starts locally and records resource measurements without requiring paid infrastructure.

## 14.2 Phase 0B — Automatic acquisition

- Implement repository revision discovery.
- Retrieve required metadata automatically.
- Implement stable identity resolution.
- Implement selective compressed-file downloads.
- Verify resumable downloads and integrity.
- Implement configurable cache eviction.
- Implement bounded search and persisted continuation.
- Implement initial source coverage checks.

**Completion condition:** Real historical matches can be discovered and retrieved automatically without full dataset acquisition.

## 14.3 Phase 0C — Shared analytical processing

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

## 14.4 Phase 0D — Early serverless compatibility test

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

## 14.5 Phase 0E — Capacity validation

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

# 15. Implementation Roadmap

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

---

# 16. Required Deliverables

Provide the complete English implementation, including:

- Frontend and backend source code.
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

No additional hosting provider, special GRID application, service purchase or production deployment will occur without the required authorizatiaon.
a
---

# 17. Current Execution Status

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

