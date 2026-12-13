# Multi-source AI esports intelligence platform

Revision 4.2 | Reviewed 2026-12-12T18:40:09-08:00 | HANDOFF-0E-001 | 3/58 | Last completed 0C

## Document control and requirement history

Owner instructions govern the active scope. Revision 4.2 controls sequence and management, 4.1 supplies details, and 4.0 constrains resources. The original files are historical references. Planning status and estimates in the incorporated specifications describe their baseline only. The register below and [progress](PROGRESS.md) carry current status. See [instructions](AGENTS.md), [decisions](DECISIONS.md), [issues](KNOWN_ISSUES.md) and [measurements](BENCHMARKS.md).

## Locked requirements

2026-12-12 owner amendment, REQ-CORE-001 through REQ-CORE-003 and REQ-TEST-001. Work continuously through 0A–0E only, preserving tested handoffs. Use the existing PyCharm interpreter for every Python dependency, npm in frontend only, standalone tools preferably on D:, all database data and application caches on D:. Leave other environments untouched. Resolve failures, finish independent work before requesting external configuration. No paid services or production deployment.

## Requirement traceability and verification

Each row covers the named requirement under its detailed acceptance clauses below. Shared requirements stay partial until all applicable gates pass. The check marks in the original baseline denote coverage of the plan only.

| ID | Requirement | Assigned | Verification |
|---|---|---|---|
| REQ-DATA-001 | Automatic GRID repository discovery | 0B | COMPLETED |
| REQ-CACHE-001 | Cache lookup before every download | 0B, 1D | PARTIALLY_COMPLETED |
| REQ-REPLAY-001 | Complete interactive 2D replay | 4E | PLANNED |
| REQ-KILL-001 | Ten-player kill inspection | 4F | PLANNED |
| REQ-CRED-001 | Server-only provider credentials | 0A, 2B, 8B | PARTIALLY_COMPLETED |
| REQ-MGMT-001 | Update and validate all six files per handoff | 0A–9F | PARTIALLY_COMPLETED |
| REQ-CORE-001 | Use the verified PyCharm virtual environment exclusively and reuse compatible tools | 0A | COMPLETED |
| REQ-CORE-002 | Use local npm packages and keep PostgreSQL and caches on D: | 0A | COMPLETED |
| REQ-CORE-003 | Stop at Phase 0, no purchases or production release | 0A–0E | PARTIALLY_COMPLETED |
| REQ-TEST-001 | Real GRID evidence, separate preview measurements, no fabricated results | 0A–0E | PARTIALLY_COMPLETED |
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
| REQ-TEST-003 | Early serverless compatibility test | 0D | PARTIALLY_COMPLETED |
| REQ-DEPLOY-002 | Prepare a minimal secure Vercel preview. | 0D | IMPLEMENTED |
| REQ-DEPLOY-003 | Configure an isolated Supabase Free database. | 0D | PLANNED |
| REQ-HACK-002 | Apply baseline private-schema migrations. | 0D | PARTIALLY_COMPLETED |
| REQ-DATA-016 | Configure server-side database connectivity. | 0D | PARTIALLY_COMPLETED |
| REQ-SEC-002 | Implement initial access-code authentication. | 0D | IMPLEMENTED |
| REQ-JOB-003 | Implement PostgreSQL job insertion. | 0D | IMPLEMENTED |
| REQ-JOB-004 | Implement immediate database dispatch. | 0D | IMPLEMENTED |
| REQ-JOB-005 | Configure independent one-minute Cron recovery. | 0D | IMPLEMENTED |
| REQ-SEC-003 | Implement authenticated FastAPI dispatch. | 0D | IMPLEMENTED |
| REQ-JOB-006 | Implement transactional step claiming. | 0D | IMPLEMENTED |
| REQ-JOB-007 | Persist compact checkpoints and results. | 0D | IMPLEMENTED |
| REQ-SEC-004 | Implement authenticated polling. | 0D | IMPLEMENTED |
| REQ-REPLAY-002 | Retrieve a bounded replay window. | 0D | PARTIALLY_COMPLETED |
| REQ-TEST-004 | Test concurrent requests. | 0D | IMPLEMENTED |
| REQ-DEPLOY-004 | Measure deployment package size. | 0D | PARTIALLY_COMPLETED |
| REQ-DATA-017 | Exercise real cloud-compatible historical and ordinary API responses. | 0D | IMPLEMENTED |
| REQ-RESOURCE-002 | Capacity validation | 0E | PARTIALLY_COMPLETED |
| REQ-DATA-018 | Cold analysis. | 0E | IMPLEMENTED |
| REQ-DATA-019 | Warm analysis. | 0E | IMPLEMENTED |
| REQ-DATA-020 | Incremental expansion from 1 to 3 matches. | 0E | IMPLEMENTED |
| REQ-DATA-021 | Incremental expansion from 3 to 5 matches. | 0E | IMPLEMENTED |
| REQ-DATA-022 | Incremental expansion from 5 to 10 matches. | 0E | IMPLEMENTED |
| REQ-FILTER-003 | Filter-only recalculation. | 0E | IMPLEMENTED |
| REQ-SEC-005 | Shared results across multiple access codes. | 0E | IMPLEMENTED |
| REQ-DATA-023 | Concurrent duplicate requests. | 0E | IMPLEMENTED |
| REQ-DATA-024 | Interrupted processing and recovery. | 0E | IMPLEMENTED |
| REQ-DATA-025 | Repeated decompression. | 0E | IMPLEMENTED |
| REQ-UI-005 | Replay navigation. | 0E | IMPLEMENTED |
| REQ-JOB-008 | Polling. | 0E | IMPLEMENTED |
| REQ-AI-003 | OpenAI generation when configured. | 0E | PLANNED |
| REQ-DEPLOY-005 | Deployment package size. | 0E | PARTIALLY_COMPLETED |
| REQ-RESOURCE-003 | Monthly resource projections. | 0E | PARTIALLY_COMPLETED |
| REQ-DATA-026 | Production-ready automatic indexing | 1A | PLANNED |
| REQ-DATA-027 | Current and supplementary source integrations | 1B | PLANNED |
| REQ-DATA-028 | Identity resolution, fusion and provenance | 1C | PLANNED |
| REQ-CACHE-003 | Processing dependencies and cache hardening | 1D | PLANNED |
| REQ-CACHE-004 | Automatic local-to-cloud synchronization | 1E | PLANNED |
| REQ-FILTER-004 | Coverage engine and sample resolution | 1F | PLANNED |
| REQ-SEC-006 | Access-code and administrator authentication | 2A | PLANNED |
| REQ-SEC-007 | Credential isolation and database security | 2B | PLANNED |
| REQ-JOB-009 | Durable job queue and dependency execution | 2C | PLANNED |
| REQ-SEC-008 | Supabase Cron and authenticated dispatch | 2D | PLANNED |
| REQ-RESOURCE-004 | Resource Budget Manager | 2E | PLANNED |
| REQ-SEC-009 | Authenticated polling and notifications | 2F | PLANNED |
| REQ-UI-006 | Application shell and navigation | 3A | PLANNED |
| REQ-FILTER-005 | Team Explorer and global selection | 3B | PLANNED |
| REQ-UI-007 | Basic dashboard and dual-team comparison | 3C | PLANNED |
| REQ-DATA-029 | Data Center and Analysis Manager | 3D | PLANNED |
| REQ-VOD-001 | Independent VOD retrieval and playback | 3E | PLANNED |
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
| REQ-DATA-033 | Automatic official repository discovery | 0B, 1A | PARTIALLY_COMPLETED |
| REQ-AI-009 | All available historical match and supplement indexing | 0B, 1A | PARTIALLY_COMPLETED |
| REQ-UI-008 | No full dataset acquisition | 0B, 1A | PARTIALLY_COMPLETED |
| REQ-DATA-034 | Automatic selected-file downloads | 0B | COMPLETED |
| REQ-CACHE-005 | Cache lookup before download | 0B, 1D | PARTIALLY_COMPLETED |
| REQ-DATA-035 | Streaming decompression | 0C | COMPLETED |
| REQ-DATA-036 | Shared analytical extraction pass | 0C, 1D | PARTIALLY_COMPLETED |
| REQ-DATA-037 | Incremental download and processing | 0B, 1D | PARTIALLY_COMPLETED |
| REQ-DATA-038 | Resumable downloads | 0B | COMPLETED |
| REQ-TEST-006 | Integrity verification | 0B | COMPLETED |
| REQ-CACHE-006 | Configurable storage and automatic eviction | 0B, 1D | PARTIALLY_COMPLETED |
| REQ-CACHE-007 | Local and cloud cache separation | 1D | PLANNED |
| REQ-CACHE-008 | Automatic eligible synchronization | 1E | PLANNED |
| REQ-DATA-039 | Current GRID Open Access integration | 1B | PLANNED |
| REQ-DATA-040 | Valorant-API integration | 1B | PLANNED |
| REQ-DATA-041 | Chiro and VCT Reference integration | 1B, 7A | PLANNED |
| REQ-DATA-042 | Cito and supplementary provider integrations | 1B, 7A | PLANNED |
| REQ-DATA-043 | Identity resolution and source conflicts | 1C | PLANNED |
| REQ-RESOURCE-007 | API timeouts, retries, quotas and refresh | 1B | PLANNED |
| REQ-DATA-044 | Source provenance and retention | 1C, 1E, 8E | PLANNED |
| REQ-TEAM-003 | Team Explorer and historical rosters | 3B | PLANNED |
| REQ-FILTER-006 | Independent own-team and opponent samples | 1F, 3B | PLANNED |
| REQ-DATA-045 | Single-match and multi-match analysis | 1F, 3B | PLANNED |
| REQ-FILTER-007 | Latest 1, 3, 5, 10 and custom N | 1F, 3B | PLANNED |
| REQ-FILTER-008 | Latest Actual | 1F | PLANNED |
| REQ-FILTER-009 | Latest Complete | 1F | PLANNED |
| REQ-DATA-046 | Module-specific automatic eligibility | 1F | PLANNED |
| REQ-FILTER-010 | Shared Feature Presets | 1F | PLANNED |
| REQ-FILTER-011 | All applicable global filters | 3B | PLANNED |
| REQ-FILTER-012 | Bounded discovery and Expand Search | 0B, 1F | PARTIALLY_COMPLETED |
| REQ-UI-009 | Basic-first dashboard | 3C | PLANNED |
| REQ-DATA-047 | Explicit advanced analysis | 3D | PLANNED |
| REQ-UTILITY-005 | Independent availability and processing statuses | 1F, 3D | PLANNED |
| REQ-DATA-048 | Data Center | 3D | PLANNED |
| REQ-DATA-049 | Analysis Manager | 3D | PLANNED |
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
| REQ-VOD-003 | Independent automatic VOD discovery | 3E | PLANNED |
| REQ-VOD-004 | Official YouTube integration | 3E | PLANNED |
| REQ-DATA-059 | Embedded playback | 3E | PLANNED |
| REQ-DATA-060 | Verified match association | 3E | PLANNED |
| REQ-KILL-008 | Existing round and kill timestamps | 3E | PLANNED |
| REQ-DATA-061 | Highlight collections | 3E, 7E | PLANNED |
| REQ-VOD-005 | Optional corrective video link | 3E | PLANNED |
| REQ-VOD-006 | Missing video does not block structured analysis | 3E | PLANNED |
| REQ-CACHE-010 | No video recognition or fabricated synchronization | 3E, 8D | PLANNED |
| REQ-DEPLOY-007 | Shared local and serverless engine | 0C, 2C | PARTIALLY_COMPLETED |
| REQ-JOB-012 | PostgreSQL job queue | 0D, 2C | PARTIALLY_COMPLETED |
| REQ-DATA-062 | Independent resumable processing steps | 2C | PLANNED |
| REQ-JOB-013 | Transactional claiming | 2C | PLANNED |
| REQ-JOB-014 | Checkpoints and expiring leases | 2C | PLANNED |
| REQ-DATA-063 | Idempotent writes | 2C | PLANNED |
| REQ-DATA-064 | Cancellation and automatic recovery | 2C–2D | PLANNED |
| REQ-RESOURCE-010 | Per-code and global concurrency | 2C | PLANNED |
| REQ-JOB-015 | Immediate dispatch | 0D, 2D | PARTIALLY_COMPLETED |
| REQ-JOB-016 | Supabase Cron every minute | 2D | PLANNED |
| REQ-SEC-013 | `pg_net` authenticated dispatch | 2D | PLANNED |
| REQ-DEPLOY-008 | No unnecessary idle Vercel invocation | 2D | PLANNED |
| REQ-DATA-065 | Browser-independent completion | 2C–2F | PLANNED |
| REQ-DATA-066 | Partial completion | 2C | PLANNED |
| REQ-FILTER-014 | Locked analysis scope | 1F, 2C | PLANNED |
| REQ-SEC-014 | Authenticated polling | 2F | PLANNED |
| REQ-DATA-067 | Completion popup and persistent history | 2F | PLANNED |
| REQ-JOB-017 | Optional secure Realtime | 7F | PLANNED |
| REQ-RESOURCE-011 | Monthly Active CPU accounting | 0E, 2E | PARTIALLY_COMPLETED |
| REQ-DATA-068 | Resource reservation and reconciliation | 2E | PLANNED |
| REQ-TEST-008 | Early hosted benchmark | 0D–0E | PLANNED |
| REQ-TEST-009 | Final full application benchmark | 8C | PLANNED |
| REQ-DATA-069 | Independent 1/3/5/10 workload acceptance | 0E, 8C | PARTIALLY_COMPLETED |
| REQ-DATA-070 | 100 mandatory, 500 optimization and 1,000 stretch | 0E, 8C | PARTIALLY_COMPLETED |
| REQ-CRED-005 | Owner-managed Vercel third-party credentials | 0A, 2B | PARTIALLY_COMPLETED |
| REQ-CRED-006 | Private local environment support | 0A | COMPLETED |
| REQ-CRED-007 | `.env.example` | 0A, 9A | PARTIALLY_COMPLETED |
| REQ-CRED-008 | No API key input fields | 2B, 6A | PLANNED |
| REQ-CRED-009 | No credential-management page | 2B, 6A | PLANNED |
| REQ-CRED-010 | No BYOK | 2B, 6A | PLANNED |
| REQ-SEC-015 | Backend-only authenticated provider requests | 1B, 2B | PLANNED |
| REQ-CRED-011 | No credentials exposed through browser, database or logs | 2B, 8B | PLANNED |
| REQ-DATA-071 | Graceful missing-key behavior | 1B, 2B, 8B | PLANNED |
| REQ-SEC-016 | Access-code-only judge experience | 2A, 9C | PLANNED |
| REQ-SEC-017 | Separate administrator authentication | 2A | PLANNED |
| REQ-SEC-018 | PostgreSQL RLS | 2B | PLANNED |
| REQ-JOB-018 | Internal dispatch protection | 2D | PLANNED |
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

## Review log

HANDOFF-0E-001 · 0E PARTIALLY_COMPLETED. REQ-RESOURCE-002, REQ-DATA-018 through REQ-DATA-025, REQ-FILTER-003, REQ-SEC-005, REQ-UI-005, REQ-JOB-008, REQ-AI-003, REQ-DEPLOY-005 and REQ-RESOURCE-003. ADR-008, ADR-013, ADR-014, ADR-016, ADR-028, ISSUE-001, ISSUE-002, VERIFY-009, VERIFY-010, VERIFY-011, BM-0E-001. Pending evidence includes actual preview execution, Cron recovery, eligible replay evidence, deployed size, remaining quotas and a measured comparison for each supported workload. Owner scope unchanged.

HANDOFF-0D-001 · 0D PARTIALLY_COMPLETED. REQ-TEST-003, REQ-JOB-003, REQ-REPLAY-002. ADR-011, ADR-012, ADR-014, ADR-018, ADR-023, ISSUE-001, VERIFY-009, VERIFY-011, BM-0D-001. a verified isolated preview, actual Cron recovery, hosted window, function and provider usage evidence. Owner scope unchanged.

HANDOFF-0C-001 · 0C COMPLETED. REQ-DATA-011, REQ-KILL-002, REQ-UI-004, REQ-JOB-002. ADR-003, ADR-008, ADR-020, VERIFY-003, VERIFY-004, BM-0C-001. actual Vercel job, Cron recovery, replay and package measurements for 0D. Owner scope unchanged.

HANDOFF-0B-001 · 0B COMPLETED. REQ-DATA-001, REQ-DATA-005, REQ-DATA-008, REQ-FILTER-001, REQ-CACHE-002. ADR-006, ADR-007, ADR-016, VERIFY-003, VERIFY-004, BM-0B-001. one shared pass with independent parity, recovery and ten-player evidence. Owner scope unchanged.

HANDOFF-0A-001 · 0A COMPLETED. REQ-CORE-001, REQ-CORE-002, REQ-DATA-002, REQ-MGMT-001. ADR-001, ADR-002, ADR-004, ADR-022, ADR-027, VERIFY-001, VERIFY-020, BM-0A-001. selective acquisition and resumption on real matches. Owner scope unchanged.

0A opened. Verification pending.

# 1. Revision 4.2 — Continuous Development Management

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

This requirement applies to all existing 58 sub-phases, subsequent bug fixes, significant optimizations, architectural changes and post-hackathon migration work.

The original Phase 0A–0E structure and all Phase 1–9 functionality remain preserved.

---

# 2. Persistent Project Knowledge Architecture

## 2.1 Repository structure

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

## 2.2 Source-of-truth responsibilities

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

# 3. MASTER_PLAN.md

## 3.1 Purpose

Maintain the complete, current and authoritative project specification.

This file must preserve the full project requirements even when individual implementation sessions focus on a small component.

## 3.2 Required contents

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
| Implementation roadmap | All 58 sub-phases |
| Acceptance criteria | Per-sub-phase and per-phase completion gates |
| Testing | Automated tests, real-data testing and deployment validation |
| Submission | Hackathon requirements and delivery procedures |
| Migration | Post-hackathon transition |
| Requirement traceability | Requirement-to-sub-phase mapping |
| Coverage checklist | Implementation and verification status |

## 3.3 Requirement identifiers

Each independent requirement receives a stable identifier.

| Prefix | Domain |
|---|---|
| `EXAMPLE-CORE` | Project-wide requirements |
| `EXAMPLE-DATA` | Sources, acquisition and indexing |
| `EXAMPLE-CACHE` | Caching and synchronization |
| `EXAMPLE-SEC` | Authentication and security |
| `EXAMPLE-CRED` | Owner-managed credentials |
| `EXAMPLE-JOB` | Background processing |
| `EXAMPLE-RESOURCE` | CPU and infrastructure management |
| `EXAMPLE-UI` | Frontend and navigation |
| `EXAMPLE-FILTER` | Match selection and filters |
| `EXAMPLE-MAP` | Tactical visualization |
| `EXAMPLE-UTILITY` | Utility Analysis |
| `EXAMPLE-OPERATOR` | Operator Profiler |
| `EXAMPLE-REPLAY` | Interactive replay |
| `EXAMPLE-KILL` | Kill Moment Analysis |
| `EXAMPLE-DEATH` | Death Analysis |
| `EXAMPLE-ECON` | Economy Analysis |
| `EXAMPLE-PLAYER` | Player Intelligence |
| `EXAMPLE-TEAM` | Team Intelligence |
| `EXAMPLE-OPPONENT` | Opponent Intelligence |
| `EXAMPLE-COMP` | Agent Composition |
| `EXAMPLE-VOD` | Video discovery and playback |
| `EXAMPLE-AI` | OpenAI and AI reports |
| `EXAMPLE-ML` | Statistical models |
| `EXAMPLE-TEST` | Verification and quality assurance |
| `EXAMPLE-DEPLOY` | Deployment |
| `EXAMPLE-HACK` | Hackathon submission |
| `EXAMPLE-MGMT` | Continuous development management |

Example traceability records:

| Requirement ID | Requirement | Assigned to | Initial status |
|---|---|---|---|
| EXAMPLE-DATA-001 | Automatic GRID repository discovery | 0B | Planned |
| EXAMPLE-CACHE-001 | Cache lookup before every download | 0B, 1D | Planned |
| EXAMPLE-REPLAY-001 | Complete interactive 2D replay | 4E | Planned |
| EXAMPLE-KILL-001 | Ten-player kill inspection | 4F | Planned |
| EXAMPLE-CRED-001 | Server-only provider credentials | 0A, 2B, 8B | Planned |
| EXAMPLE-MGMT-001 | Update all six management files after every completed sub-phase | 0A–9F | Planned |

Identifiers must remain stable even when their implementation moves between sub-phases.

## 3.4 Mandatory update after each sub-phase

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

# 4. AGENTS.md

## 4.1 Purpose

Provide durable instructions that future Codex development sessions can discover immediately.

`AGENTS.md` will contain concise operational rules and links to detailed specifications.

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

## 4.4 Mandatory update after each sub-phase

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

# 5. PROGRESS.md

## 5.1 Purpose

Serve as the primary development dashboard and the first recovery point after any interruption.

## 5.2 Required top-level summary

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

## 5.3 Status definitions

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

## 5.4 Complete progress tracker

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
\frac{\text{Completed Sub-phases}}{58}\times100
\]

The percentage represents completion of scheduled work packages. It does not estimate remaining development hours.

## 5.5 Required sub-phase completion record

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

## 5.6 Session handoff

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

# 6. DECISIONS.md

## 6.1 Purpose

Prevent future sessions from repeatedly reconsidering established architectural choices without new evidence.

Every significant technical decision receives a permanent Architecture Decision Record.

## 6.2 Decision record format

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

## 6.3 Initial decision register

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

## 6.4 Mandatory update after each sub-phase

Codex must:

- Add any significant new decisions.
- Link decisions to relevant requirements.
- Record changed decisions without deleting prior reasoning.
- Document evidence-based architectural changes.
- Record the sub-phase review.

If no new architectural decision occurred, record **No new architectural decisions** in the review section.

Routine implementation details do not require artificial decision records.

---

# 7. KNOWN_ISSUES.md

## 7.1 Purpose

Maintain a transparent register of technical problems, unresolved questions, provider limitations, incomplete testing and development blockers.

## 7.2 Issue classification

| Severity | Meaning |
|---|---|
| Critical | Security exposure, data corruption or application-wide failure |
| High | Major functionality, analytical correctness or release blocker |
| Medium | Partial feature failure, performance degradation or significant limitation |
| Low | Minor defect, usability issue or documentation inconsistency |

Issue severity is separate from feature development priority.

## 7.3 Issue status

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

## 7.4 Required issue fields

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

## 7.5 Initial verification register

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

## 7.6 Mandatory update after each sub-phase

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

# 8. BENCHMARKS.md

## 8.1 Purpose

Maintain reproducible evidence of actual performance and resource consumption throughout development.

Benchmark history will establish whether improvements or regressions occur as additional functionality is introduced.

## 8.2 Benchmark categories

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

## 8.3 Required benchmark record

Each benchmark receives a stable identifier such as `BM-example`.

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

## 8.4 Measurement classifications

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

## 8.5 Mandatory benchmark checkpoints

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

## 8.6 Mandatory update after each sub-phase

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

# 9. Mandatory Sub-Phase Completion Workflow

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

## 9.1 Mandatory Definition of Done

A sub-phase may be marked `COMPLETED` only after the applicable conditions are satisfied.

### Implementation

- [ ] Assigned functionality implemented.
- [ ] Required interfaces available.
- [ ] Required database changes implemented.
- [ ] Required configuration documented.
- [ ] Existing functionality preserved.
- [ ] English-only requirements satisfied.

### Verification

- [ ] Relevant unit tests pass.
- [ ] Relevant integration tests pass.
- [ ] Required end-to-end scenarios pass.
- [ ] Required real-data tests completed.
- [ ] Applicable security checks pass.
- [ ] Required benchmarks recorded.
- [ ] Sub-phase acceptance criteria satisfied.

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

# 10. Automatic Documentation Consistency Checks

## 10.1 Implementation responsibility

Phase 0A will establish a lightweight automated project-management validator.

The validator will operate locally and be reusable in automated repository checks.

It will verify:

- Existence of all six management files.
- Required document sections.
- Unique requirement identifiers.
- Unique decision, issue and benchmark identifiers.
- Valid phase and sub-phase identifiers.
- All 58 sub-phases represented.
- Correct completion totals.
- Valid status transitions.
- Valid cross-document references.
- Matching latest handoff identifiers.
- Required completion evidence.
- Required benchmark references.
- Missing or unresolved blockers.
- Accidental credential exposure.

## 10.2 Handoff identifiers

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

## 10.3 Failure recovery

If development is interrupted during documentation updates:

1. Preserve the last successfully implemented changes.
2. Identify inconsistent management records.
3. Verify the actual implementation state.
4. Complete outstanding tests or checks.
5. Reconcile all six files.
6. Restore the correct completion state.
7. Continue from the recorded next task.

The validator must never overwrite actual implementation or silently mark incomplete functionality as finished.

## 10.4 Requirement changes

When the owner introduces a new requirement:

1. Assign a stable requirement identifier.
2. Record the change in `MASTER_PLAN.md`.
3. Identify affected sub-phases.
4. Review applicable architectural decisions.
5. Update affected acceptance criteria.
6. Reopen previously completed work when the change invalidates its verification.
7. Update the other management files.
8. Preserve previously completed unaffected work.

This workflow requires no additional approval process for ordinary implementation decisions.

---

# 11. Locked Product Architecture

The following architecture remains required throughout development.

## 11.1 Technology stack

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

## 11.2 Data integrations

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

## 11.3 Credential architecture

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

## 11.4 Automatic acquisition and caching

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

## 11.5 Source reliability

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

# 12. Resource and Background Processing Requirements

## 12.1 Monthly resource allocation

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

## 12.2 Capacity acceptance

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

## 12.3 Durable execution requirements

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

## 12.4 Notifications

| Application state | Polling interval |
|---|---:|
| Visible active job | 5 seconds |
| Long-running job | 15 seconds |
| Background browser tab | 60 seconds |
| No active job | Navigation, focus or notification access |
| Browser closed | No polling |

Persistent notifications and per-match updates remain available after reopening the application.

---

# 13. Functional and Analytical Requirements

## 13.1 Global match selection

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

## 13.2 Analytical methodology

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

## 13.3 Tactical analysis and replay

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

## 13.4 Economy and performance intelligence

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

## 13.5 AI interpretation and prediction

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

## 13.6 Statistical models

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

# 14. Database, API and Frontend Contracts

## 14.1 Database domains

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

## 14.2 API contracts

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

## 14.3 Frontend navigation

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

---

# 15. Complete 58-Sub-Phase Implementation Roadmap

Every sub-phase below inherits the mandatory six-file update workflow and Definition of Done.

The implementation remains organized into ten phases.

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

## Phase 0 — Feasibility and Vertical Slice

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

## Phase 1 — Data Infrastructure

**Priority:** P0, with P1/P2 provider foundations

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **1A — Complete automatic indexing** | 0B–0C, GitHub | Harden metadata indexes, source revisions, aliases, roster history and supplement associations | Test changed, removed and added records. Every discoverable series receives stable indexing | None. Handle repository schema changes |
| **1B — Current and supplementary integrations** | 0D, 1A, all planned providers | Implement GRID Open Access, Valorant-API, Chiro, VCT Reference, Cito and available supplementary adapters, refresh policies and provider health | Test live requests when configured, missing keys, rate limits, timeouts and schema changes | Supply ordinary keys. Record unavailable provider capabilities |
| **1C — Identity, fusion and provenance** | 1A–1B | Implement canonical IDs, aliases, match associations, conflict resolution, deduplication and evidence records | Verify ambiguous identities remain separate and conflicts cannot silently alter metrics | None. Avoid false identity matches |
| **1D — Dependency and cache management** | 0C, 1C | Implement reusable components, cache dependencies, processing coalescing, invalidation and capacity controls | Three-to-five expansion reuses prior work. Algorithm changes invalidate only dependent outputs | None. Prevent stale cache reuse |
| **1E — Automatic synchronization** | 0D, 1C–1D, Supabase | Implement authenticated outbox, compact payload schemas, hashing, transactional upserts, retries and expiration | Verify offline recovery, duplicate suppression, interrupted transfers and rejected invalid payloads | Configure internal synchronization value once. Control database growth |
| **1F — Coverage and sample resolution** | 1A–1E | Implement Latest Actual, Latest Complete, feature presets, independent samples, frozen scopes and bounded expansion | Verify missing features, unavailable supplements, historical dates and incomplete ten-match coverage | None. Prevent excessive candidate processing |

**Phase completion gate:** Automatic historical and current discovery, dependency-aware caching, source attribution, independent analytical coverage and synchronization operate without manual historical preparation.

---

## Phase 2 — Security and Durable Background Jobs

**Priority:** P0

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **2A — Authentication** | 0A, 0D, PostgreSQL | Implement random access codes, keyed hashes, separate administrators, secure sessions, expiration, revocation, rate limits and CSRF protection | Verify revoked codes, session expiry and cross-code isolation. Visitors require only their access codes | Configure administrator authentication. Protect session confidentiality |
| **2B — Credential isolation** | 0A, 2A, server environments | Centralize provider clients, environment loading, log redaction, private schemas and RLS | Inspect browser, bundle, source maps, database, responses and logs. Zero provider credential exposure | Supply keys exclusively through approved environments |
| **2C — Durable job execution** | 1D, 1F, 2A | Implement frozen scopes, transactional claims, logical checkpoints, retries, cancellation, leases, fencing and partial results | Terminate workers and submit duplicates. Committed results remain consistent | None. Guard stale workers and duplicate processing |
| **2D — Cron and dispatch** | 0D, 2B–2C | Implement signed dispatch, immediate execution, one-minute recovery, distinct dispatch identifiers and bounded continuation | Reject replayed requests. Idle queues create no unnecessary Vercel invocation | Maintain internal signing configuration. Handle secret mismatch |
| **2E — Resource Budget Manager** | 0E, 2C–2D | Implement usage estimates, reservations, reconciliation, monthly budgets, rollover and protection levels | Concurrent reservations cannot allocate the same remaining capacity | None. Reconcile application and provider measurements |
| **2F — Polling and notifications** | 2A, 2C–2E | Implement change cursors, adaptive polling, completion popups, history and targeted refresh | Verify browser closure, reconnection, multiple tabs and per-match completion | None. Monitor invocation overhead |

Initial visitor sessions use 30-minute idle and eight-hour absolute expiration. Administrator sessions use 15-minute idle and one-hour absolute expiration.

Access codes use at least 128 bits of cryptographic randomness.

**Phase completion gate:** Secure access-code-only operation, server-side provider credentials, durable processing, independent recovery and authenticated notifications.

---

## Phase 3 — Dashboard and Filters

**Priority:** P0

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **3A — Application shell** | 2A, 2F | Build navigation, responsive layouts, component library, loading states and accessible controls | Verify routes, keyboard navigation, smaller screens and session expiry | None. Avoid overcrowding |
| **3B — Global selection** | 1F, 3A | Build Team Explorer, independent samples, every global filter, coverage presets and search expansion | Verify frozen jobs survive filter changes and samples remain visible | None. Prevent hidden scope changes |
| **3C — Basic dashboard** | 0C, 1C–1F, 3B | Implement weighted statistics, map and side outcomes, player summaries, radar foundations, head-to-head results and comparison cards | Verify single and multi-match calculations. Coaches can understand useful differences within the first minute | None. Preserve efficient initial loading |
| **3D — Data Center and Analysis Manager** | 1F, 2C–2F, 3A | Display coverage, progress, cache reuse, synchronization, search exclusions, retries and advanced-analysis controls | Verify cancellation, partial completion and progressive updates without page reload | None. Keep availability and processing statuses separate |
| **3E — Independent VOD playback** | 1B–1C, 3B, YouTube APIs | Implement automatic official video discovery, verification, embedded playback, existing time indexes, optional link correction and initial highlights | Verify missing videos, incorrect associations, unavailable timestamps and missing keys | Supply YouTube key. Handle embedding and quota limits |

**Phase completion gate:** Coaches can select two teams, inspect their historical samples, view basic analytics, launch advanced analysis and independently play available VODs.

---

## Phase 4 — Tactical Replay and Death Intelligence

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

**Phase completion gate:** Complete structured tactical visualization, interactive replay, kill inspection, individual death findings and recurring cross-match analysis.

---

## Phase 5 — Economy and Performance Intelligence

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

**Phase completion gate:** Independent player and team intelligence, economy timelines, feasible in-game recommendations, comparison dashboards and composition analysis.

---

## Phase 6 — Owner-Managed OpenAI Integration

**Priority:** P0

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **6A — OpenAI service and Settings** | 2A–2B, 3A, OpenAI API | Implement backend client, model discovery, manual Model ID, connection testing and emergency shutdown | Test missing key, unavailable model and unsupported capabilities. No API credential fields | Supply OpenAI key through server environments |
| **6B — Spending control** | 2E, 6A | Implement atomic spending reservations, token limits, request limits, daily budgets, reconciliation and deduplication | Verify concurrent requests, exhausted budgets and ambiguous provider timeouts | Configure monetary spending limits. Avoid duplicate billing |
| **6C — Evidence-based reports** | 5E–5G, 6A–6B | Build structured evidence packages, validated citations, team reports, player reports, style summaries and cached findings | Reject unsupported values and invalid evidence identifiers | None. Limit unnecessary token usage |
| **6D — Counter-strategy and death explanations** | 4G, 5C–5G, 6C | Generate matchup recommendations, opponent vulnerabilities, own-team strengths, map and side strategies, economic conclusions and risks | Verify every conclusion links to evidence and ordinary navigation produces zero paid requests | None. Preserve uncertainty |

**Phase completion gate:** Users can explicitly generate and revisit evidence-based reports through the owner-managed account without entering credentials.

---

## Phase 7 — Advanced Analytics and Statistical Models

**Priority:** P1 and P2

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **7A — Historical benchmark infrastructure** | 1B–1D, 5D, eligible statistical sources | Build source-quality flags, reproducible cohorts, historical snapshots, feature extraction, training manifests and model registry | Verify deduplication, missing observations and chronological separation | Supply ordinary supplementary credentials where required |
| **7B — Round Win Probability** | 7A, 4E, 5A | Train baselines, evaluate eligible stronger models and calculate Round Swing | Verify calibration, chronological holdout and outcome leakage prevention | None. Withhold unvalidated estimates |
| **7C — Economy forecasting** | 5A–5C, 7A | Build conditional frequencies, purchase classification prediction, recovery forecasting and statistical ranking | Verify imbalanced categories, patch changes and sparse purchases | None. Preserve confidence information |
| **7D — Style and outcome modeling** | 5F–5G, 7A | Implement style evolution, previous-season comparison, clustering, match/map forecasts and composition ranking | Test roster changes, cluster stability and unseen teams | None. Prevent historical overfitting |
| **7E — Advanced pattern detection** | 4G, 5E, 7B–7D | Build event significance, clutch and multi-kill collections, trend changes, recurring mistake detection and highlight ranking | Verify unavailable models and missing video timestamps preserve structured navigation | None. Separate significance from causal claims |
| **7F — Optional secure Realtime** | 2F | Evaluate backend-controlled secure notifications and compare with polling | Verify isolation, revocation, reconnect and resource usage. Retain polling fallback | None. Prevent credential exposure |

**Phase completion gate:** Eligible statistical models have reproducible training and evaluation evidence, with unsupported outcomes clearly documented.

---

## Phase 8 — Integration and Optimization

**Priority:** P0

| ID and objective | Dependencies and APIs | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **8A — Functional integration** | Phases 1–7 | Verify complete user journeys, independent samples, evidence navigation and synchronized components | Every planned module is reachable and respects its scope | Supply outstanding ordinary keys for live testing |
| **8B — Security audit** | 2A–2B, 6A–6B, 8A | Inspect credentials, sessions, RLS, frontend, logs, repository history and internal endpoints | Zero provider credential exposure. Removing one key affects only its integration | None. Inspect accidental build-time secret inclusion |
| **8C — Full capacity verification** | 8A–8B | Repeat all real workloads with completed features, replay, economy, AI overhead and concurrency | Independently verify 100 monthly uncached workloads at each size within free-tier limits | None. Optimize and retest measured bottlenecks |
| **8D — Analytical correctness** | 4A–7E | Audit formulas, timestamps, uncertainty, economics, benchmarks, evidence and model outputs | Every reported numerical metric is reproducible from eligible evidence | None. Resolve contradictory definitions |
| **8E — Production source review** | 1B–1E, 6C, 7A | Confirm source handling, audience display, retention, cloud storage, AI processing and repository exclusions | Confirmed restrictions apply to relevant operations. Preserve all implemented features | None. No special GRID requests |
| **8F — Deployment rehearsal** | 8A–8E | Rehearse installation, migration, preview deployment, recovery, rollback and management-document consistency | Reproducible clean deployment and rollback. All six management files match actual release status | None. Preserve compatible migrations |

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

## Phase 9 — Submission and Post-Hackathon Transition

**Priority:** P0

| ID and objective | Dependencies and external configuration | Tasks and deliverables | Testing and acceptance | Owner action and risks |
|---|---|---|---|---|
| **9A — Complete English documentation** | Completed technical phases | Prepare setup, environment, migrations, Cron, Vault, API, methodology, testing, synchronization, troubleshooting and the six management documents | Verify clean installation and comprehensive documentation consistency | None. Prevent documentation drift |
| **9B — JetBrains and methodology records** | 0A onward | Consolidate genuine IDE use, profiling, debugging, sanitized screenshots and methodology | Verify actual work supports the recorded claims and no restricted information appears | Supply owner-held genuine records where applicable |
| **9C — Approved production release** | 8F, 9A–9B | Prepare public original-source repository, appropriate license, production deployment, judge codes and release documentation | Clean clone, hosted smoke tests, artifact review and judge access verification | Explicit production and publication authorization required |
| **9D — Demonstration and submission** | 9A–9C | Produce English video under three minutes, Devpost description, methodology and working links | Demonstrate genuine tactical evidence and validate all links | Complete or expressly authorize publication and submission |
| **9E — Judging operations** | 9C–9D | Maintain judge access, monitor resources, resolve outages and preserve operational records | Verify judge access and background processing throughout judging | Maintain provider configuration and spending limits |
| **9F — Post-hackathon migration** | 9E, applicable data-use expiration | Invalidate expired source dependencies, migrate eligible records, rebuild applicable indexes and models and finalize documentation | Verify continuing operation without expired data and reconcile all 58 completion records | No special GRID application required |

Submission materials must satisfy the [official hackathon rules](https://cloud9.devpost.com/rules) and [Category 1 requirements](https://cloud9.devpost.com/details/submission-specifics).

The final demonstration should present genuine Cloud9 scouting evidence, utility analysis, equipment tendencies, interactive replay, economy intelligence and counter-strategy recommendations.

Judging is scheduled for January 27 through February 3, 2027.

The post-hackathon transition must account for the applicable [GRID Starter data license](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/main/LICENSE.md).

**Phase completion gate:** Approved release, required submission materials, maintained judge access and documented continuing-operation migration.

---

# 16. Continuous Verification and Regression Management

## 16.1 Automated test layers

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

## 16.2 Mandatory end-to-end scenarios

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

## 16.3 Regression handling

When a previously completed feature fails:

1. Create a corresponding issue record.
2. Identify affected requirements and sub-phases.
3. Mark affected completed work `REOPENED` when its acceptance criteria are invalidated.
4. Preserve original verification history.
5. Implement the correction.
6. Add a regression test.
7. Repeat applicable benchmarks.
8. Reconcile all six files.
9. Restore completion status after verification.

Historical test results remain preserved alongside corrected results.

---

# 17. Mandatory Development Session Summary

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

# 18. Required Owner Actions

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

# 19. Final Requirements Coverage Checklist

The following checklist represents assigned roadmap coverage. Implementation verification remains pending.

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
| **Mandatory six-file completion workflow** | **All 58 sub-phases** | ✅ |
| **Automated documentation consistency validation** | **0A, 8F** | ✅ |
| **Cross-session development recovery** | **0A–9F** | ✅ |
| **Requirement traceability and regression reopening** | **0A–9F** | ✅ |

---


# Detailed implementation and analytical contracts from 4.1

# 1. Executive Summary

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

# 2. Planning Baseline

## 2.1 Requirement precedence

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

## 2.2 Existing project status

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

## 2.3 Preliminary real-data findings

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

# 3. Feature Priority and Delivery Strategy

## 3.1 Priority definitions

| Priority | Meaning |
|---|---|
| **P0** | Essential product functionality, infrastructure, security and hackathon delivery |
| **P1** | Advanced analytical capability, professional benchmarks and deeper automation |
| **P2** | Additional coverage, optimization, supplementary integrations and advanced modeling |

All three priority levels remain in the implementation roadmap. Priority determines sequencing and dependency management.

## 3.2 Feature allocation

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

# 4. Target Architecture

## 4.1 Application architecture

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

## 4.2 Technology stack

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

## 4.3 Local and hosted feature parity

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
| Persistent compressed source cache | Yes | No |
| Eligible analytical-result cache | Yes | Yes |
| Durable background jobs | Local PostgreSQL scheduler | Supabase Cron and Vercel |
| Automatic result synchronization | Sender | Receiver |

The hosted application must implement the complete analytical and replay interfaces. Availability of an individual match's observations depends on its actual fields and permitted processing route.

A missing field affects only the dependent calculation or visualization. It does not remove the implementation of the broader feature.

---

# 5. Owner-Managed Credentials and Security Architecture

## 5.1 Mandatory credential policy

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

## 5.2 Planned environment inventory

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

## 5.3 Administrator Settings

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

## 5.4 Missing-credential behavior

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

# 6. Data Acquisition, Processing and Analytical Contracts

These contracts apply across every implementation phase.

## 6.1 Source integration matrix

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

## 6.2 Automatic Data Indexer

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

## 6.3 Source conflict resolution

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

## 6.4 API reliability and refresh policy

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

## 6.5 Local cache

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

## 6.6 Cloud analytical-result cache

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

## 6.7 Shared streaming processing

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

## 6.8 Automatic synchronization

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

# 7. Match Selection and Data Coverage

## 7.1 Global filters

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

## 7.2 Selection modes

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

## 7.3 Bounded automatic search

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

## 7.4 Independent status dimensions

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

# 8. Serverless Resource and Background Processing Contracts

## 8.1 Free-tier planning limits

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

## 8.2 Monthly CPU budget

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

## 8.3 Resource protection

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

## 8.4 Durable job execution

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

## 8.5 Job states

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

## 8.6 Notifications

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

# 9. Database and API Architecture

## 9.1 Database domains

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

## 9.2 API conventions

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

# 10. Statistical and Analytical Methodology

## 10.1 Deterministic metric definitions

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

## 10.2 Evidence structure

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

## 10.3 Spatial uncertainty

| Observation difference | Display policy |
|---|---|
| Exact timestamp | Verified event-time observation |
| Up to 1 second | Nearby verified observation with signed difference |
| Above 1 and up to 3 seconds | Faded observation with uncertainty warning |
| Above 3 seconds | Unknown event-time position |

Both earlier and later observations may be inspected.

A later observation must never be presented as a verified pre-event state.

Dashed lines connect verified samples from the same uninterrupted life and round. Gaps, deaths, discontinuities and invalid coordinate transitions break the connection.

## 10.4 Trade and recurring-pattern conventions

- A qualifying actual trade requires a verified elimination of the original killer by a teammate within five seconds of the death.
- The trade must belong to the same round and valid event sequence.
- Potential trade opportunities are evaluated separately using available position, timing and participant evidence.
- Isolation requires sufficient coverage of living teammates and the applicable distance calculation.
- The initial isolation threshold is 15 in-game meters.
- Potential multiple-opponent exposure requires supporting structured observations.
- Three qualifying occurrences across at least two distinct series establish the initial recurring-pattern threshold.
- Repetitions within one series remain eligible for match-specific findings.

Unverified visibility, line of sight, player intent and definitive causes must never be asserted.

## 10.5 Economy classifications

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

## 10.6 Player radar and professional benchmarks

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

# 11. Implementation Schedule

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

---

# 12. Phase 0 — Feasibility and Vertical Slice

**Priority:** P0  
**Target:** December 12–17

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

# 13. Phase 1 — Data Infrastructure

**Priority:** P0, with P1/P2 integration foundations  
**Target:** December 17–19

## Phase 1A — Production-ready automatic indexing

- **Objective:** Complete automatic historical discovery.
- **Dependencies:** 0B–0C.
- **APIs and configuration:** GitHub REST, GRID Starter metadata, local cache.
- **Tasks:** Harden revision discovery, metadata parsing, incremental manifest updates, event and supplement association, historical roster resolution and searchable indexes.
- **Deliverables:** Complete automatic indexer, incremental refresh service and searchable match directory.
- **Testing:** Added, replaced and removed files, renamed teams, duplicate identifiers, missing maps and interrupted index updates.
- **Acceptance:** Every discoverable series receives a stable identity and file-availability record without initial event-stream analysis.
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
- **Your action:** None.
- **Risks:** Excessive candidate processing. Enforce persisted cursors and bounded acquisition.

### Phase 1 completion gate

A user can select any supported team and automatically obtain the newest available records, historical coverage, eligible match samples and existing analytical results without manually preparing historical data.

---

# 14. Phase 2 — Security and Durable Background Jobs

**Priority:** P0  
**Target:** December 19–22

## Phase 2A — Access-code and administrator authentication

- **Objective:** Secure all application access.
- **Dependencies:** 0A, 0D.
- **APIs and configuration:** PostgreSQL, session configuration, administrator authentication hash.
- **Tasks:** Generate cryptographically random codes with at least 128 bits of entropy, store keyed hashes, implement expiration, revocation, secure cookies, separate administrator sessions, CSRF protection and login rate limiting.
- **Deliverables:** Access-code login, administrator login, session service and access-code management.
- **Testing:** Invalid codes, expired codes, revoked active sessions, session fixation, cross-code access and repeated failed login attempts.
- **Acceptance:** Visitors and judges require only their access code. Revocation takes effect immediately. Administrators authenticate separately.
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
- **Your action:** None.
- **Risks:** Excessive polling invocations. Apply adaptive intervals and stop polling when unnecessary.

### Phase 2 completion gate

An authenticated visitor can submit advanced analysis, close the browser and return later to completed or partially completed results with preserved notifications.

Provider credentials remain entirely server-managed.

---

# 15. Phase 3 — Dashboard and Global Filters

**Priority:** P0  
**Target:** December 22–25

## 15.1 Frontend navigation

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
- **Your action:** Configure the owner-managed YouTube API key.
- **Risks:** Incorrect video matching and unavailable embedded playback. Show verification status and allow an optional corrective video link without requiring historical data preparation.

No video recognition, OCR, video downloading or fabricated synchronization is introduced.

### Phase 3 completion gate

The application provides a working dual-team scouting dashboard with search, global filters, basic analytics, evidence navigation, advanced-processing controls and independent VOD playback.

---

# 16. Phase 4 — Tactical Maps, Replay and Death Intelligence

**Priority:** P0  
**Target:** December 25–29

## Phase 4A — Coordinate calibration and tactical map rendering

- **Objective:** Establish reliable map visualization.
- **Dependencies:** 1B–1C, 3A.
- **APIs and configuration:** Valorant-API map metadata and structured source coordinates.
- **Tasks:** Implement patch-specific map assets, coordinate transforms, origin and scale verification, orientation checks, map-region mapping, zoom, pan and layer management.
- **Deliverables:** Reusable Canvas tactical map and coordinate calibration registry.
- **Testing:** Known reference points, map versions, coordinate boundaries, invalid positions and source-specific transforms.
- **Acceptance:** Verified coordinates appear consistently on the correct map version. Uncalibrated sources cannot create misleading overlays.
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

# 17. Phase 5 — Economy and Performance Intelligence

**Priority:** P0 and P1  
**Target:** December 29–31

## Phase 5A — Round-by-round economy reconstruction

- **Objective:** Reconstruct team and individual economic history.
- **Dependencies:** 0C, 1C, 4D.
- **APIs and configuration:** Economic events, inventory observations and patch-specific prices.
- **Tasks:** Capture credits, equipment values, purchases, armor, abilities, transfers, spending, retained items and round outcomes. Separate explicit transactions from inventory changes.
- **Deliverables:** Team and player economy timelines and purchasing-history panels.
- **Testing:** Partial transaction history, saved equipment, pickups, transfers, historical prices and missing credit observations.
- **Acceptance:** Economic values identify their supporting observations. Unexplained credit differences remain unclassified.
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
- **Your action:** None.
- **Risks:** Sparse composition combinations. Avoid unsupported composition win rates.

### Phase 5 completion gate

Both selected teams and every eligible player have independent evidence-based performance, economy, purchasing, strengths, weaknesses and comparison interfaces.

---

# 18. Phase 6 — Owner-Managed OpenAI Integration

**Priority:** P0  
**Target:** January 1–4

## Phase 6A — OpenAI provider and administrator controls

- **Objective:** Integrate the owner-managed OpenAI account securely.
- **Dependencies:** 2A–2B, 3A.
- **APIs and configuration:** `OPENAI_API_KEY`, OpenAI model discovery and response-generation APIs.
- **Tasks:** Implement backend-only client initialization, dynamic available-model discovery, capability filtering, manual Model ID selection, connection testing, usage visibility and emergency shutdown.
- **Deliverables:** OpenAI service and administrator Settings interface.
- **Testing:** Missing key, invalid key, unknown model, unsupported model, provider outage and disabled generation.
- **Acceptance:** An administrator can manage model selection and test connectivity without viewing or editing the API key.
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

# 19. Phase 7 — Advanced Analytics and Statistical Models

**Priority:** P1 and P2  
**Target:** January 4–6

## Phase 7A — Historical benchmark and training infrastructure

- **Objective:** Prepare reproducible professional reference cohorts and model datasets.
- **Dependencies:** 1B–1D, 5D.
- **APIs and configuration:** Eligible Chiro exports, VCT Reference, Cito and other authorized historical statistical records.
- **Tasks:** Implement automatic eligible dataset acquisition, source-quality flags, missing-value handling, feature extraction, historical snapshots, cohort definition, training manifests and model versioning.
- **Deliverables:** Historical analysis pipeline, professional comparison cohorts and model registry.
- **Testing:** Duplicate matches, correlated upstream sources, missing regional economics, chronology violations and source-version changes.
- **Acceptance:** Training data can be reproduced from documented eligible sources without future information leakage.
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
- **Your action:** None.
- **Risks:** Browser credential exposure and unnecessary realtime resource usage. Retain backend-controlled access and the existing polling implementation.

## 19.1 Model validation standards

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

# 20. Phase 8 — Integration, Optimization and Release Verification

**Priority:** P0  
**Target:** January 6–9

## Phase 8A — Complete functional integration

- **Objective:** Verify all modules operate as one coherent application.
- **Dependencies:** Phases 1–7.
- **APIs and configuration:** All configured application and provider APIs.
- **Tasks:** Exercise complete user journeys, validate independent samples, verify evidence links, synchronize charts and replay states and test progressive analytical updates.
- **Deliverables:** End-to-end test suite and cross-module verification report.
- **Testing:** Two-team selection, advanced job submission, browser closure, replay, death inspection, economy comparison, AI report generation and evidence navigation.
- **Acceptance:** Every retained feature is reachable through normal navigation and respects the selected scope.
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
- **Your action:** None for rehearsal.
- **Risks:** Database incompatibility during rollback. Use incremental backward-compatible migrations.

### Phase 8 completion gate

The full application passes functional, security, analytical, deployment and resource verification.

Outstanding live provider coverage and any failed measurement remain explicitly documented.

---

# 21. Phase 9 — Submission, Deployment and Post-Hackathon Transition

**Priority:** P0  
**Target:** January 9–11, followed by judging and migration

## Phase 9A — Complete English documentation

- **Objective:** Make the project understandable, reproducible and judge-accessible.
- **Dependencies:** All completed technical phases.
- **APIs and configuration:** Documentation examples with placeholder credentials only.
- **Tasks:** Complete README, Windows installation, environment setup, database migrations, Cron configuration, Vault setup, local processing, testing, synchronization, API reference, metric definitions, model documentation and troubleshooting.
- **Deliverables:** Complete English documentation package.
- **Testing:** Follow setup instructions in a clean environment and cross-reference every required variable and migration.
- **Acceptance:** A developer can reproduce the environment without receiving private credentials or manually preparing historical matches.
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
- **Your action:** No special GRID application is required.
- **Risks:** Hidden dependencies on historical data. Maintain complete source-to-result lineage and automated invalidation from Phase 1.

### Phase 9 completion gate

The initial delivery gate requires an approved working deployment, complete English documentation, public source repository, genuine JetBrains record and valid hackathon submission materials.

The operational gate additionally requires continued judge access and the documented post-hackathon transition.

---

# 22. Automated Testing Strategy

## 22.1 Test layers

| Layer | Coverage |
|---|---|
| Unit tests | Formulas, classifications, uncertainty and validation |
| Parser tests | Real structured source schemas and controlled malformed records |
| Contract tests | Third-party provider interfaces |
| Database tests | Migrations, transactions, RLS, constraints and concurrency |
| Integration tests | Acquisition, processing, caching and synchronization |
| API tests | Authentication, filtering, pagination and error isolation |
| Frontend tests | Components, navigation, tooltips and chart behavior |
| End-to-end tests | Complete browser workflows |
| Security tests | Credential isolation, session protection and authorization |
| Performance tests | CPU, memory, bandwidth, latency and package size |
| Recovery tests | Interrupted downloads, worker failure and lease expiry |
| Statistical tests | Reference calculations, cohort validity and model calibration |
| AI tests | Evidence validation, spending limits and unsupported claims |
| Deployment tests | Clean installation, preview execution and rollback |

Controlled synthetic fixtures may be used for automated edge-case tests. Production analytics and reported real-data benchmark results require genuine source evidence.

## 22.2 Mandatory end-to-end scenarios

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

---

# 23. Missing Specifications and Verification Register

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

# 24. Manual Actions Required from the Owner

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

# 25. Required Final Deliverables

## 25.1 Application

- Complete English React frontend.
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

## 25.2 Infrastructure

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

## 25.3 Verification

- Unit tests.
- Integration tests.
- Frontend tests.
- End-to-end tests.
- Real-data benchmark suite.
- Security audit.
- Credential exposure audit.
- Analytics correctness report.
- Model validation reports.
- Monthly capacity projections.
- Deployment package measurements.

## 25.4 Documentation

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
- JetBrains development record.
- Post-hackathon migration guide.

## 25.5 Hackathon submission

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


# Architecture and resource constraints from 4.0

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

No additional hosting provider, special GRID application, service purchase or production deployment will occur without the required authorization.

---
