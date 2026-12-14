# Phase 1 data services

Use the [Windows setup](../README.md), then run `python -m scripts.local up` with the project interpreter before starting the service. The existing authentication and origin rules apply to the entire /api/v1 directory. Run pytest and the browser tests in sequence since both exercise the same worker. Reproduce individual local measurements with `python -m benchmarks.phase1 1A` through the latest recorded stage. The browser scenarios in the revised plans remain assigned to the views that introduce them.

## Source capabilities

| Source | Input and refresh | Boundary |
|---|---|---|
| GRID Starter | Conditional GitHub revision check every 15 minutes on demand. Read /directory, /teams?q=, /teams/{id}/matches, /teams/{id}/roster?series= and /players/{id}/matches | Local only. Match-time names, active participation, real dates, invalid maps and file availability remain distinct. |
| [GRID Open Access](https://grid.gg/riot-open-access/) | [Central Data and Series State](https://grid.helpjuice.com/3673199) via backend GRID_API_KEY. Recent two-week directory followed by finished team and player state. | Authenticated coverage and Loopfeed fields require ordinary account verification. No assumption of event access. |
| [Cito](https://docs.citoapi.com/docs/api/valorant/) | Paginated completed results, match, team and player detail via CITO_API_KEY. Fallback when official discovery is unavailable. | Supplementary status is separate from official status. Verify field access on the configured tier. |
| [Valorant-API](https://valorant-api.com/) | Version, maps, agents, abilities, equipment, icons and gear daily. Versioned by build. | Earlier prices stay unknown without a matching patch. |
| [VCT Reference](https://vct-reference.com/dataset) | Automatic first download of the historical DuckDB snapshot. Read-only, external access disabled. GET /sources/reference?team= and /sources/reference/{id} | Pinned historical reference, separate from fresh discovery. Cloud reads only eligible projections. |
| [Chiro](https://chiro.gg/data/query) | CSV and JSON tabular exports under the private metadata/Chiro directory. Preserve VLR lineage. | No scraping. No live export supplied. |
| RIB.GG and THESPIKE.GG | Authorized CSV or JSON verification rows under metadata/{source}. Require team and event fields or team_id and event_id. | Internal input contract. No undocumented public interface assumed. |

The local scheduler checks configured recent sources every 15 minutes, retains the last successful page with its check time and uses daily detail caching, request locks, conditional validators, request ceilings and a cooling period. Set GRID_REQUESTS_PER_MINUTE, CITO_REQUESTS_PER_MINUTE and VALORANT_REQUESTS_PER_MINUTE no higher than the account permits. Local defaults are protective limits, not provider quota claims. GET /sources/status returns separate English health and availability labels. GET /sources/recent returns a bounded set with freshness. Unconfigured sources stay isolated. No visitor setup or manual historical preparation is required.

## Evidence and identity

GET /api/v1/evidence/{id} accepts local Starter IDs and vct-{id} reference IDs. The restricted service resolves at the original UTC start and compares ordered maps, unambiguous team labels and at least four participating names per side. This conservative threshold can leave genuine matches separate. Aliases from more than one team never establish identity. Historical games preserve their team IDs and roster membership, with a time-indexed participant relation in PostgreSQL. A missing identifier or unresolved source does not substantiate a new observation. Conflicting values are absent from the resolved fields, with their original labels, dates and versions retained. Common upstream sources count once. The hosted service exposes only the permitted VCT projection.

## Reuse and storage

GET /api/v1/cache/status reports compact result counts and payload bytes. The local response also reports used and configured file bytes by tier. A historical overview returns reused and processed component counts, passes and missing component names. The match lock coalesces readers. A map projection uses the series extraction and a derived result includes map, filters, upstream versions, model, policy and audience. Supplement changes refresh cast references using saved event IDs. The existing full extraction remains a compatible seed under its original signature.

Database results are shared only for the approved VCT round summary. Keys and content hashes are checked independently of job ownership. Seven-day expiry, dependency links, database pressure eviction and the optional growth pause apply to this cache. Raw Starter data and local component files stay on D:.

## Automatic synchronization

Only the twelve approved VCT series in private.sample are eligible under this policy. The local job transaction queues completed summary rows. Start the normal local backend to send pending results. The owner-managed D: environment contains SYNC_ENABLED, a separate SYNC_SIGNING_SECRET shared with Preview, and SYNC_PREVIEW_PROTECTION for the fixed protected origin. The last setting is the existing scoped automation header from scripts.preview. Never copy a database administration URL or the dispatch secret to the sender configuration. Disable the sender with SYNC_ENABLED=0. Rotate the sync key on both sides together.

POST /api/v1/internal/sync/results compares hashes before transfer. It accepts only signed, recent, one-use requests containing at most twelve series or 16 KiB. The receiver recomputes each expected aggregate from the approved source before transactional insertion. No arbitrary source fields, filters, slices, owner information or Starter content pass this boundary. A lost response is safe to retry after the lease. Processing and synchronization appear independently in GET /api/v1/sync/status. Read eligible matches through GET /api/v1/sync/results/{id} after signing in. Results expire after seven days and disappear on version or policy mismatch.

The isolated Supabase development database received numbered migrations 004 through 007 after local verification. Use the existing protected Preview origin and the same role and TLS checks as [Phase 0](preview.md). In separate processes, run benchmarks.sync_preview deliver then benchmarks.sync_preview verify. The second process uses the explicit Preview loader and checks every summary hash after the sender exits. Aggregate captures stay in D:/ValorantIntelligenceData/benchmarks/sync-preview.jsonl. Preview input checks now use phase1-preview-inputs.zip and phase1-package.json to preserve the previous files. Roll back the protected alias to the recorded Phase 0 build if necessary. Keep additive schema migrations and data until a reviewed recovery requires otherwise.

## Coverage and frozen samples

Use the authenticated POST origin for your environment and the existing access-code session. GET /api/v1/scopes/teams returns the supported source-specific team IDs and the feature and preset register. Local team IDs or unambiguous aliases select the Starter directory. The VCT projection is available in both environments. Official current records require the ordinary current feed. The newest record carries its actual source and time. Keep current and historical identities separate until corroborated.

POST /api/v1/scopes/resolve accepts a selection such as the following local request.

```json
{
  "teams": ["Cloud9 GC", "SEN Otters"],
  "mode": "Latest Complete",
  "n": 10,
  "modules": ["Default", "Utility Analysis"],
  "shared": false
}
```

- Use Latest Actual to keep the newest completed records even when individual features are missing. Latest Complete finds each module's eligible records independently. Setting shared to true takes the union of feature requirements and returns a common sample. For Custom, supply the custom array of feature names from the register.
- Choose 1, 3, 5, 10 or a custom n up to 100. Use exact for a single series and game for an exact game ID. Historical filters include start and end dates, season year, tournament, map_name, patch, participating player and agent. A filter with no verified evidence cannot select a fabricated match.
- Read the selected dates, missing features, eligibility, exclusions, newestKnown record, candidate count, stop reason and unverified count for each team. Historical score conflicts block affected features. Missing fields stay unknown. Map coverage indicates recorded samples only. A position in every round does not prove continuous movement. Inventory evidence does not establish continuous equipment possession.
- GET /api/v1/matches/{id}/coverage reports availability, processing, VOD and synchronization independently. GET /api/v1/scopes/{id} reads the frozen scope. POST /api/v1/scopes/{id}/expand resumes from its cursor with a new ID. A changed directory requires a fresh resolution. For cancellation, specify a search_id UUID when submitting and POST /api/v1/scopes/{search_id}/cancel during the search.
- Each team and module initially examines at most twice the requested number of uncached records. A continuation receives the same allowance with a 64 MiB download, 128 MiB local file, 180 CPU-second and 600 elapsed-second budget. Cached coverage can be reused across modules. Timing is sampled at processing and transfer boundaries. Database bytes are separate from local file allowances.

Migration 008 contains coverage, owner-scoped snapshots, cursors and cancellation requests. Only inserts and reads are granted for frozen selections. Run benchmarks.scope_preview with the verified SDK to compare permitted scope fields, dates, limitations, evidence links and role protections against the protected Preview. This check excludes runtime-specific counters and scope IDs. It performs no Starter transfer.
