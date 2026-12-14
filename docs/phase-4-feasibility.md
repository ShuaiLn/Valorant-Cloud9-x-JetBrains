# Predictive Data Feasibility Report

**Current T5 permission decision · Phase 5 amendment**  
[Organizer confirmation relayed by the owner](phase-5-authorization.json) supersedes the original permission hold for the pinned GRID historical datasets, including their historical ability supplements. Authorized judges may directly retrieve and process them on their devices for evaluation. Project-only local predictive training and its independent validation are authorized at the designated stages. This decision does not cover other sources, hosting models or restricted records, external AI, redistribution, public access, commercial use or use past the grant. Revoke on earlier termination. The [original 4I assessment](phase-4-snapshots/phase-4-feasibility.md) and sample counts are preserved.

**4I · December 13, 2026 Pacific · field-masks-3 · cache-latest-three-v3.** This is a data assessment. No model was fitted. Source permission comes from the owner update above. Release and inference remain gated. Figures below describe the measured sample only. This internal engineering record is excluded from Preview. Retain source notices and apply [source controls](../MASTER_PLAN.md#sources) to any further use.

## Selection, evidence and recovery

The pinned Starter revision af2355877299e99b27e247951415e6fb5a40fc82 enumerates 857 series and 856 supplements. 817 series have eligible maps. At inspection 36 eligible series had complete compressed inputs in the private cache. Read only verified cached files with a transport that refuses network requests. For each of four historical teams take its three latest cached series ordered by scheduled UTC start then series ID descending. Selection is deterministic, with no RNG or seed. This deliberately enriched sample has no population weights. It is separate from the product's Latest Actual mode.

| Independent team scope | Enumerated | Cached | Selected | Maps | Rounds |
|---|---:|---:|---:|---:|---:|
| Cloud9 | 19 | 10 | 3 | 8 | 177 |
| Sentinels | 27 | 10 | 3 | 9 | 196 |
| Cloud9 GC | 9 | 9 | 3 | 8 | 171 |
| SEN Otters | 23 | 10 | 3 | 7 | 171 |
| Distinct union inspected | | | 10 | 26 | 581 |

Two shared memberships were counted once in the union. Dates range from August 22, 2025 through September 2, 2026. Five series per year. The comparison uses a separate VCT Reference fa192307 projection of 12 series and 736 ordered round records. The two sources are never summed as independent training clusters.

Use the checked SDK and run python -B -m benchmarks.feasibility. Gates include the Starter grant, D: cache, zero downloads, at most 12 memberships, 96 MiB additional writes, 120 CPU seconds and 300 elapsed seconds per invocation. Each committed partition records its input version, roles and field masks, group counts, exclusions and cursor under the existing private processed-cache budget. Shared extraction checkpoints after 40 seconds with a 38-second campaign deadline. The campaign stopped deliberately at 2/10 using main(2), resumed at 3/10 and committed through 10/10. No whole archive download, new provider probes or long-lived uncompressed data. Rotation or expiry requires refreshing or withholding dependent evidence. On invalidation discard the affected derived partitions under the existing purge policy. Do not copy them into a recovery ZIP.

- Private campaign key 505a0d373c5a8ee3679c2595ad57f0268223c66baef812125a7e36905d41f0c9. Resolve under D:/ValorantIntelligenceData/processed with suffix .pack. SHA-256 of canonical report including original timing values aee377788554f6f4554dcb7b8466482f9e1999efb537834809c5c4aeecb10897. A cold rerun may have different performance fields.
- One shared typed event pass and one supplement pass per series plus a separate raw JSON audit. Both calculations agreed on valid event-bound positions, health, player-row totals, cast counts and elimination counts per series. The supplement-only counts also agreed. Verified round scores are required. There were zero duplicate event IDs in these partitions. A repeated clock is a different concept.
- A first audit counted negative health values as valid integers. The first series contained 5,229 integer values and 4,875 nonnegative readings. The corrected counter preserves presence and excludes negative readings. A preliminary p95 of 7,220 ms used event adjacency without continuous evidence of life. The final calculation below censors unknown and eliminated intervals.

## Native coverage

One row is a player block on an eligible in-round event. Field counts use 507,860 rows on 50,786 events. Partial updates need not repeat unchanged fields. These are measured payload frequencies, not estimates of continuous state validity. Every inspected map and all 5,810 player-round lanes have at least one raw position. Life count across revivals remains undetermined until the life reducer is verified. There are zero verified calibrated maps, participant lives or calibrated target pairs at this gate. No transform or simulation rule was assumed.

| Field or category | Present | Accepted at this grain | Interpretation |
|---|---:|---:|---|
| Finite XY | 507,860 | 507,860 | Source coordinates. Floor, map alignment and refresh cadence unresolved |
| Current health | 50,909 | 47,416 | 3,493 invalid readings excluded |
| Current armor | 32,056 | 32,056 | Direct nonnegative readings only |
| Alive | 32,081 | 32,081 | Boolean updates. Missing fields do not imply death or survival |
| Credits | 507,860 | 507,860 | No price reconstruction |
| Loadout value | 507,860 | 507,850 | 10 excluded |
| Inventory | 29,599 | 29,599 | List observed, including empty lists |
| Equipped flag | 19,618 | 0 verified booleans | Integer representation observed on inspection. No provider-verified switch or active interval |
| Ability list, charge and ready fields | 47,538 each | 47,538 each | At least one qualifying entry for each nested field. No cooldown duration inferred |
| Status list | 27,910 | 27,910 | List presence does not establish an affected subject |
| Main player orientation | 0 | 0 | No verified heading in this projection |
| Supplement prior-frame view vector and time offset | 21,158 each | 21,158 structural candidates | Separate frame clock, no alignment or angle semantics certified |

Observed 19,628 distinct candidate ability uses with actor, historical agent, ability and event time across 5,810 player-agent rounds. 19,602 matched a unique supplement key and had a prior point. The 26 unmatched casts remain separate. Of 21,158 supplement rows, 1,516 were marked outside GRID. The difference between other supplement rows and matched keys is unresolved. No external recall denominator. Verified origin, final landing, trajectory, activation, geometry, expiry and direct contact evidence are unavailable. The patch-specific landing denominator is unknown. Prior-frame position cannot close it. The number of eligible interaction labels is zero.

Observed 18,828 damage-category events, of which 18,666 have a positive integer target game damage delta. No direct attribution for the remaining 162 was inferred. There were 4,146 elimination events and 1,537 objective actions whose event type contains Bomb. These include different actions and are not unique plants. Current attribution, survival windows, assists, custody and objective progress remain unqualified pending 4J and 4K. Recall of any event family beyond these records is unknown.

## Sampling and synchronized evidence

All inspected in-round events carried three fractional decimal places. This is nominal millisecond precision. No independent sub-frame accuracy or periodic position feed was established. Repeated state at an event can be stale. Within a player and round, clear the previous point at known death, unknown life or a clock/sequence break. Count adjacent positive differences while life has affirmative support. There were 325,069 distinct lane ticks, 61,433 repeats and 68 discontinuities. Across 318,850 positive intervals the median was 534 ms, p90 4,938 ms, p95 7,506 ms and maximum 835,638 ms. 55,821 exceeded three seconds (17.51%). The pooled event-bound rate was 0.4882 intervals per covered second. Long gaps can include pauses or other unmodeled downtime.

Use one-second anchors from freeze end up to but excluding observed round victory. Exclude ambiguous intervals, missing boundaries, unsupported lineups and breaks. 67 rounds were excluded. Eligibility requires positive life evidence for each slot. For the bounded variant each point must precede or coincide with the anchor by at most 250 ms. Maximum accepted offset was 250 ms in each group. No interpolation. Side groups use distinct historical teams. Counts are pooled across the two sides and the per-team samples stay separate.

| Group | All anchors | All living | Exact | Within 250 ms | Known life loss |
|---|---:|---:|---:|---:|---:|
| One player | 407,110 | 318,939 | 5,380 | 44,174 | 88,171 |
| Five teammates | 81,422 | 41,602 | 1,056 | 5,786 | 39,820 |
| All ten | 40,711 | 16,267 | 524 | 2,257 | 24,444 |

No unknown-life anchors remained in the included rounds. Exact raw five-player coverage is 2.54% of eligible anchors. Bounded coverage is 13.91%. Raw point pairs below require the same participant set, life identifiers and round at both anchors. Overlapping windows are correlated and cannot be counted as independent series.

| Horizon | Individual exact / bounded | Five exact / bounded | Ten exact / bounded |
|---|---:|---:|---:|
| 1 s | 10 / 9,520 | 2 / 1,187 | 1 / 451 |
| 3 s | 0 / 7,039 | 0 / 796 | 0 / 263 |
| 5 s | 0 / 5,977 | 0 / 622 | 0 / 200 |
| 10 s | 0 / 4,469 | 0 / 444 | 0 / 136 |

## Strata and map evidence

Private strata retain source-qualified player, team, game, round, agent, starting side, regulation switch, historical lineup digest, patch, event and per-lane interval distributions. There were 11 teams (215–980 player-rounds each), 53 players (43–232), 25 agents (21–829), ten distinct ten-participant lineup sets and three event labels (5, 3 and 2 series). Side counts were 2,825 attack, 2,825 defense and 160 unknown overtime player-rounds. ID-level tables remain private.

| Source map | Instances | Rounds | Player rows | Casts | Bounded / eligible five | p95 ms |
|---|---:|---:|---:|---:|---:|---:|
| Abyss | 1 | 21 | 15,630 | 674 | 204 / 1,250 | 7,128 |
| Ascent | 2 | 45 | 40,230 | 1,414 | 489 / 3,042 | 7,460 |
| Bind | 1 | 21 | 20,500 | 713 | 165 / 949 | 7,330 |
| Corrode | 3 | 59 | 47,730 | 2,027 | 567 / 4,485 | 8,657 |
| Haven | 4 | 102 | 92,570 | 3,486 | 972 / 6,801 | 7,000 |
| Icebox | 3 | 72 | 61,080 | 2,088 | 676 / 5,922 | 8,311 |
| Lotus | 5 | 107 | 94,640 | 3,689 | 1,146 / 8,120 | 7,584 |
| Pearl | 2 | 43 | 46,380 | 1,641 | 414 / 2,415 | 5,709 |
| Split | 1 | 20 | 16,300 | 557 | 227 / 1,544 | 8,353 |
| Summit | 1 | 22 | 16,280 | 681 | 213 / 1,700 | 7,818 |
| Sunset | 3 | 69 | 56,520 | 2,658 | 713 / 5,374 | 7,828 |

| Patch | Instances | Rounds | Player rows | Casts | Bounded / eligible five | p95 ms |
|---|---:|---:|---:|---:|---:|---:|
| 11.00 | 14 | 305 | 267,920 | 10,667 | 3,034 / 23,614 | 7,883 |
| 12.09 | 4 | 105 | 102,010 | 3,553 | 1,073 / 6,431 | 6,710 |
| 13.02 | 3 | 66 | 52,470 | 2,000 | 687 / 5,049 | 7,983 |
| 13.04 | 2 | 43 | 32,080 | 1,432 | 398 / 2,729 | 7,216 |
| 13.05 | 3 | 62 | 53,380 | 1,976 | 594 / 3,779 | 6,949 |

Lotus is the leading candidate for 4A on inspected volume, followed by Haven. Across the 36 available series the metadata covers 19 Lotus and 17 Haven maps. A final selection requires versioned reference assets, independent landmarks, orientation, scale, inverse error and floor verification. No walkable regions, legal barriers, nodes, edges, choke points, elevations, site boundaries or movement mechanics are established by these rows. 7J must verify each separately. Keep historical tables available across maps.

## Task inventory and use gates

The permission blocker is cleared. For **each** task below, up to ten inspected historical series are now in scope for screening. Qualified series have a lower bound of zero and an upper bound of ten. The lower bound for qualified examples is zero. The raw upper bounds and missing labels vary by task. Train, validation and locked test counts are unmeasured until 7A defines deduplicated, point-in-time examples and independent chronological partitions. No split or model fit has occurred. The sample remains infeasible for probability publication. At least 190 additional qualifying series are needed even if all ten qualify, plus at least 419 additional examples for a one-per-round task capped at 581. Retain the full 200-series and 1,000-example gates, coverage, leakage controls, independent benchmarks, calibration, uncertainty, subgroup and performance requirements. No conditional domain, team, player or lineup adaptation inherits a parent pass. The four named candidate histories are individually below 200 even before filtering. For a broader professional population the lower bound is zero, upper bounds are undetermined, and no extrapolation is permitted. Reserve the final clustered temporal partition, independent test and calibration for 7A and V1.

| Task and unit | Raw support or bound in sample | Feasibility and next check |
|---|---|---|
| Historical retrieval, round prefix | ≤581 round starts | Conditional descriptive retrieval. Verify point-in-time masks, grant and similarity strata at 5I and 7G |
| Tactical labels and classification, one round | ≤581 rounds, no adjudicated labels | No classifier validation. Require independent labels, agreement and definitions at 5I and 7H |
| Tactical probability, site or sequence by round | ≤581 one-per-round targets | Infeasible in scope. Use descriptive counts only until an eligible frequency baseline exists |
| Individual and coordinated movement | Exact and bounded raw pair caps above at 1, 3, 5 and 10 s. Zero calibrated pairs | Infeasible in scope. Verify clocks, life, regions and map rules before any persistence baseline |
| Cast timing and order, event or sequence | ≤19,628 observed first-stage candidate uses, full recall unknown | Timing descriptions conditional. Check sequence order and exposure at 4C and 5I. Prediction infeasible in scope |
| Placement and interactions | No directly validated labels, applicable totals unknown | Withhold spatial effects. Verify final links and contacts at 4C and 4L independently |
| Conditional encounter, 5 s | ≤18,828 candidate damage records for damage-triggered starts. Unique comparable follow-up unknown | Infeasible. Verify competing outcomes, censoring and non-overlap at 4K and 7P |
| Historical 7B outcome | ≤581 independent round-start observations before clustering | Infeasible. Check temporal holdout and score baseline separately |
| Terminal simulation outcome | Zero qualified terminal simulations | Blocked. Cannot substitute historical 7B or a partial combat model |
| Constrained simulation and What-If, ≤20 s | Zero validated paths or counterfactual ground truth | Blocked by navigation, rules, conditional task support and censoring. No simulated win rates |

### Permission inventory

This is the conservative project decision under [S and S1](../MASTER_PLAN.md#sources), read with [the existing verification report](providers.md). Unknown means disabled. Apply the most restrictive parent to derived data, validation sets, embeddings and weights. Status is purpose-specific. No rights are inferred from a provider returning data.

| Source and coverage | Processing, cache and retention | Training and validation | Hosting, inference and judge-facing display | External AI and export |
|---|---|---|---|---|
| Starter, pinned historical events | Eligible project processing and direct judge evaluation. Private local cache or bounded encrypted device cache | Allowed locally for the project, including independent validation. Retain private derivatives only within the grant | Full historical replay and tactical analysis on authorized devices. No hosted raw data, reconstructable derivatives or model grant. Inference remains gated | Denied for restricted records |
| Ability supplements, same term | Same historical grant including previous frames | Same project-only local training and validation | Same restrictions. The current browser decoder uses the main historical stream. No unverified deployment or effect | Denied |
| Open Access, tested metadata and state only | Short private operational use under existing caps | Unknown | No hosted replay, inference or wider presentation grant | Unknown |
| File Download | No entitlement, HTTP 403. No use or cache | Disabled | Disabled | Disabled |
| Valorant-API catalog 13.11.00.6022148 | Daily or patch cache, verify attribution and version | Unknown | Only approved catalog facts. Art redistribution and model hosting unresolved | Unknown |
| VCT Reference fa192307 | Approved 12-series projection. Seven-day cache, early invalidation and existing 16 KiB sync cap | Unknown | Authorized comparison statistics, source links and round masks for authenticated audience. No new hosted player fields, model hosting or inference approval | Unknown |
| Chiro exports | Bounded local attributed verification only. Shared VLR lineage with VCT | Unknown | Unknown | Unknown |
| Cito summaries | Short private cache. Existing on-demand 350 local and 31 Preview monthly ceilings and five/minute | Unknown | Scoped noncommercial statistics only. No additional hosted archive or inference | Unknown |
| RIB.GG, THESPIKE.GG, vods.space | Contract or index conditional. No presumed cache | Unknown | No new presentation approval | Unknown |
| YouTube | Metadata refresh or removal under existing limits. No media cache | Denied | Eligible links or embeds only. No extraction or inference | No media transfer |
| OpenAI | Prior synthetic allowance spent. No new use | No telemetry training | No numerical inference or new generation | Disabled |

Stop Starter and supplement use immediately on termination or by February 3, 2027 at 15:00 Pacific, whichever is earlier. Require rechecking every other grant on policy or revision change. The 4I report must be refreshed before 7A and after any relevant change to decoding, qualification, asset versions or rights.
