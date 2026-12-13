# Development instructions

Revision 4.2 | Reviewed 2026-12-12T18:40:09-08:00 | HANDOFF-0E-001 | 3/58 | Last completed 0C

## 4.2 Mandatory session-start procedure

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

## 4.3 Permanent development instructions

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


## Local verification

Read [progress](PROGRESS.md), [master plan](MASTER_PLAN.md), [decisions](DECISIONS.md), [issues](KNOWN_ISSUES.md) and [benchmarks](BENCHMARKS.md) in order. Use D:\envs\env\Scripts\python.exe only after checking PyCharm's SDK. Run python -m scripts.validate with that interpreter. Never install globally. Keep PostgreSQL and caches on D: and npm dependencies in frontend. Use the README for command details. The current authorization ends with Phase 0. Preserve earlier evidence when reopening work.

## Review log

0A opened. No exceptions.

HANDOFF-0A-001 · 0A reviewed. Run scripts.startup with both local ports free. Include Windows launcher children in resource measurements. See [decisions](DECISIONS.md) ADR-001, ADR-002, ADR-004, ADR-022, ADR-027 and [issues](KNOWN_ISSUES.md) VERIFY-001, VERIFY-020.

HANDOFF-0B-001 · 0B reviewed. Use content-pinned files and locks. Keep all GRID outputs outside the project. Separate integrity decoding on download from measured analytical passes. See [decisions](DECISIONS.md) ADR-006, ADR-007, ADR-016 and [issues](KNOWN_ISSUES.md) VERIFY-003, VERIFY-004.

HANDOFF-0C-001 · 0C reviewed. Keep independent extraction and original-decoder parity tests. Never publish ineligible sessions or inferred placement. See [decisions](DECISIONS.md) ADR-003, ADR-008, ADR-020 and [issues](KNOWN_ISSUES.md) VERIFY-003, VERIFY-004.

HANDOFF-0D-001 · 0D reviewed. Run the preview procedures only against identified free development resources. Use the local D: code privately. Never label SQL stand-ins or input ZIP size as hosted results. See [decisions](DECISIONS.md) ADR-011, ADR-012, ADR-014, ADR-018, ADR-023 and [issues](KNOWN_ISSUES.md) ISSUE-001, VERIFY-009, VERIFY-011.

HANDOFF-0E-001 · 0E reviewed. Reuse the archived measurements and run the preview suite only on identified development resources. Record missing data and usage separately. A local CPU projection cannot close either hosted gate. See [decisions](DECISIONS.md) ADR-008, ADR-013, ADR-014, ADR-016, ADR-028 and [issues](KNOWN_ISSUES.md) ISSUE-001, ISSUE-002, VERIFY-009, VERIFY-010, VERIFY-011.
