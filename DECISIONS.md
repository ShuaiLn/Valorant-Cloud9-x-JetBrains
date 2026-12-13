# Architecture decisions

Revision 4.2 | Reviewed 2026-12-12T18:40:09-08:00 | HANDOFF-0E-001 | 3/58 | Last completed 0C

## Register

### ADR-001 — React, TypeScript and Vite frontend

2026-12-12 · Accepted · 0A · REQ-CORE-001 · Supersedes none

The local project foundation gate requires this choice. Considered static pages. Typed reusable components. Local build required. Verify against the 0A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-002 — Python FastAPI backend

2026-12-12 · Accepted · 0A · REQ-CORE-001 · Supersedes none

The local project foundation gate requires this choice. Considered separate language runtime. Reuse Python validation. Measure worker cost. Verify against the 0A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-003 — Shared local and hosted Python analytics engine

2026-12-12 · Accepted · 0C · REQ-DATA-011 · Supersedes none

The shared analytical processing gate requires this choice. Considered separate engines. Comparable results. Adapter boundaries. Verify against the 0C acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-004 — PostgreSQL as the primary application database

2026-12-12 · Accepted · 0A · REQ-CORE-001 · Supersedes none

The local project foundation gate requires this choice. Considered embedded database. Durable transactions. Native server required. Verify against the 0A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-005 — Vercel Hobby and Supabase Free infrastructure

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered paid hosting. Owner limits. Verify actual quotas. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-006 — Automatic selective GRID acquisition

2026-12-12 · Accepted · 0B · REQ-DATA-001 · Supersedes none

The automatic acquisition gate requires this choice. Considered mirror. Minimize transfer. Handle partial downloads. Verify against the 0B acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-007 — Separate compressed and processed local caches

2026-12-12 · Accepted · 0B · REQ-DATA-001 · Supersedes none

The automatic acquisition gate requires this choice. Considered one bucket. Separate budgets. Two eviction policies. Verify against the 0B acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-008 — Shared streaming decompression

2026-12-12 · Accepted · 0C · REQ-DATA-011 · Supersedes none

The shared analytical processing gate requires this choice. Considered per-module streams. Lower CPU. Compare independent passes. Verify against the 0C acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-009 — Compact eligible cloud analytical-result caching

2026-12-12 · Accepted · 1D · REQ-CACHE-003 · Supersedes none

The processing dependencies and cache hardening gate requires this choice. Considered raw telemetry. Minimize storage. Eligibility checks. Verify against the 1D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-010 — Automatic incremental result synchronization

2026-12-12 · Accepted · 1E · REQ-CACHE-004 · Supersedes none

The automatic local-to-cloud synchronization gate requires this choice. Considered manual export. Automatic refresh. Retry outbox. Verify against the 1E acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-011 — PostgreSQL durable background queue

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered browser task. Durability. Lease fencing. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-012 — Supabase Cron and `pg_net` recovery

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered external scheduler. Independent recovery. Requires extensions. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-013 — Monthly CPU-aware resource scheduling

2026-12-12 · Accepted · 0E · REQ-RESOURCE-002 · Supersedes none

The capacity validation gate requires this choice. Considered fixed cap. Adapt to observed usage. Account reconciliation. Verify against the 0E acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-014 — Initial authenticated polling

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered push. Simple authorization. Measure request cost. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-015 — Optional secure Realtime enhancement

2026-12-12 · Accepted · 7F · REQ-JOB-010 · Supersedes none

The optional secure realtime enhancement gate requires this choice. Considered polling alone. Optional latency reduction. Requires isolation tests. Verify against the 7F acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-016 — Independent team and module match samples

2026-12-12 · Accepted · 0B · REQ-DATA-001 · Supersedes none

The automatic acquisition gate requires this choice. Considered forced intersection. Maintain coverage. Report sample sizes. Verify against the 0B acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-017 — Immutable advanced-analysis scopes

2026-12-12 · Accepted · 2C · REQ-JOB-009 · Supersedes none

The durable job queue and dependency execution gate requires this choice. Considered live filters. Reproducibility. Freeze on submission. Verify against the 2C acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-018 — Paginated time-window replay

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered entire replay. Bound payload. Stable cursors. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-019 — Verified spatial observations and dashed trajectories

2026-12-12 · Accepted · 4B · REQ-MAP-003 · Supersedes none

The heatmaps and movement trajectories gate requires this choice. Considered interpolation. Preserve uncertainty. Show gaps. Verify against the 4B acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-020 — Deterministic backend numerical analytics

2026-12-12 · Accepted · 0C · REQ-DATA-011 · Supersedes none

The shared analytical processing gate requires this choice. Considered generated statistics. Reproducibility. Explicit denominators. Verify against the 0C acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-021 — Owner-managed OpenAI integration

2026-12-12 · Accepted · 6A · REQ-AI-004 · Supersedes none

The openai provider and administrator controls gate requires this choice. Considered visitor keys. Owner spending control. Disable by default. Verify against the 6A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-022 — All third-party credentials managed through server environments

2026-12-12 · Accepted · 0A · REQ-CORE-001 · Supersedes none

The local project foundation gate requires this choice. Considered persisted keys. Prevent disclosure. Backend configuration. Verify against the 0A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-023 — Access-code authentication and separate administrator sessions

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered registration. Limit access. Revocable sessions. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-024 — Independent VOD discovery and playback

2026-12-12 · Accepted · 3E · REQ-VOD-001 · Supersedes none

The independent vod retrieval and playback gate requires this choice. Considered coupled video. Avoid dependence. Separate evidence. Verify against the 3E acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-025 — Structured-data-based analysis without video recognition

2026-12-12 · Accepted · 0C · REQ-DATA-011 · Supersedes none

The shared analytical processing gate requires this choice. Considered video recognition. Structured evidence. Incomplete data visible. Verify against the 0C acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-026 — Full local and hosted analytical feature support

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered local features only. Equal interfaces. Check permissions per source. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-027 — Six-file continuous development management

2026-12-12 · Accepted · 0A · REQ-CORE-001 · Supersedes none

The local project foundation gate requires this choice. Considered chat history. Durable recovery. Validate handoffs. Verify against the 0A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-028 — Independent monthly capacity acceptance for all four workload sizes

2026-12-12 · Accepted · 0E · REQ-RESOURCE-002 · Supersedes none

The capacity validation gate requires this choice. Considered blended workloads. Detect scaling failure. Separate projections. Verify against the 0E acceptance tests in [the plan](MASTER_PLAN.md).

## Review log

0A opened with 28 accepted baseline decisions.

HANDOFF-0A-001 · 0A · ADR-001, ADR-002, ADR-004, ADR-022, ADR-027. Used a project-only PostgreSQL cluster on D: with SCRAM, limited runtime role and a separate migration connection. No new architectural decisions. Evidence BM-0A-001.

HANDOFF-0B-001 · 0B · ADR-006, ADR-007, ADR-016. No new architectural decisions. Cache dependency versions use file identities. A changed source cannot resolve the old result. Evidence BM-0B-001.

HANDOFF-0C-001 · 0C · ADR-003, ADR-008, ADR-020. The typed JSON projection preserves omitted fields and bypasses unused nested data. Shared analytical semantics unchanged. Evidence BM-0C-001.

HANDOFF-0D-001 · 0D · ADR-011, ADR-012, ADR-014, ADR-018, ADR-023. Use a bounded pool locally after measured latency, retaining stateless preview connections. Project VCT series starts separately from GRID observations. Source roles remain separate. Evidence BM-0D-001.

HANDOFF-0E-001 · 0E · ADR-008, ADR-013, ADR-014, ADR-016, ADR-028. Preserve the initial three runs including slow samples, then add three repetitions after acquisition. Use the arithmetic mean of all six local CPU measurements for each size. Keep the partial historical workload separate. No change to the architecture. Evidence BM-0E-001.
