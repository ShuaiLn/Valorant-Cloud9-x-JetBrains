# EchoCore | Analytical metric registry · Revision 3.3

## Presentation contract · Revision 3.3

Keep all 46 analytical definitions, method versions, gates and wire null reasons. Use §§1.3–1.4 and 4.2 of the plan for every consumer. Preserve measured zeros and valid denominators. Omit absent fields, scores, controls and empty sections. Internal reasons never become routine placeholder text. Keep material uncertainty adjacent and consolidate relevant limits. Order map participants by the event record and preserve team-score pairs. Team branding never changes analytical joins.

Replay interpolation, decorative relief, automatic approximate registration, clipping, smoothing and hover are display operations only. Test equality of raw support, units, distinct observable rounds, exclusions, rates, links and ranking across styles and modes. No inferred distances, physical paths, floor, occupancy, trade, landing or causality from visual proximity. A progress percentage measures committed work under Endpoint-Matrix.md. It has no analytical interpretation.

Revision 3.3 is a compatibility registry. Reuse the producer named in plan §3 for every matching method. A catalog row supplies a definition and a test, never an instruction to implement the method again. A distinct proposed variant is conditional on a documented gap. Apply §1.3 to user projections and §9.2 to the separate Simulation Details view. Private audit fields remain internal.

**Shared rules inherited by every row**

- Version analytics independently of the HTTP schema. A change to inputs, units, thresholds, tie-breaks, exclusions, denominator, uncertainty, features, seed or training cutoff creates a new method revision. Canonical identity includes source, series, map instance, round, participant identity where applicable, and method revision. Return eligible and excluded counts by reason and the actual supporting anchors.
- Validate identity, scope, permissions, units, monotone clocks, side, map revision and method support before aggregation. Distinct IDs count once per opportunity. Unknown, unavailable, invalid, withheld and insufficient values are null with separate reason codes. Never treat a missing field as a negative observation. Preserve independently observed zero. A zero denominator yields null. Unless stricter gates apply, one complete opportunity supports a descriptive value only.
- Preserve provider ticks as exact integer nanoseconds internally, serialized as decimal strings when needed. Compare tick differences before converting to milliseconds. Order ties by source sequence, ordinal and stable ID. Unresolved simultaneous causality stays unknown. Time spans are [start,end) except explicitly inclusive response windows. Do not join across round, life, pause, session, feed or identity boundaries. Never feed display interpolation to analytics.
- Aggregate binary rates as 100 × true / known. No averaging of percentages across unequal denominators. Show counts. Descriptive rates have no inferential claim. For uncertainty on clustered rates use the registered series bootstrap when eligible. Only a recurrence claim requires three distinct qualifying occurrences in at least two independent series plus its original method gates. A single observation can enter the list. Apply finding.impact separately. Label signed differences in percentage points.
- Preserve exact integers and rational contributions through ordering. For new cross-runtime score inputs supplied as decimals, serialize decimal ratios canonically before comparison. Use float64 for continuous transforms. Round half-even only at display, one decimal for percentages, two for distances. Reject NaN and infinity. Numeric equality requires absolute error ≤ absTol + relTol × max(abs(reference), abs(actual)). Exact discrete fields include masks, occurrence IDs, tiers, order, chosen events and exclusions. Compare matrix shape and every cell.
- New paired reference runs use a shared frozen draw-index stream. Generate from an unsigned nonzero 32-bit seed using xorshift32 shifts left 13, right 17, left 5, XOR and mask to 32 bits after each step. Use logical right shift. Reject words above the largest multiple of n in the nonzero generator range, index (word−1) mod n. Iterate in stable series and connection ID order. Reuse indices in both arms. Preserve existing versioned RNGs for previously computed results. Other rows use no randomness unless they inherit a sampled result.
- Model qualification is per artifact, domain and output. Require its digest, feature names and units, transformations, training cut, calibration, test split, label direction and inference precision. No surrogate weights, silent fills or fallback predictions. Block release for unverifiable model bindings.

## Reading the reference score

Use the five component records and weights in plan §7.2. No new impact comparison, predictive model, relabelling or coach study is needed for a reference score. Reuse the qualifying matched effect if available. Keep earlier method versions and their claims separate. The bootstrap row is a comparison diagnostic only where the original method requires it.

For reference-v2, record each unavailable component as null with a reason. Use L = Σ(weight × value / 100) over available components. The internal upper bound U = L + missing weight in percentage points is an audit value. For eligible records set rankingScore to L. Display the rounded total only. For ineligible records both rankingScore and rank are null. One qualifying observation can appear without any score.

Compute global order over the complete eligible scope. Compare unrounded L descending, then completeness, effective support, presence and value of frequency descending, then stable ASCII identity ascending. A confirmed zero outranks missing frequency at that tie stage. Use exact rational comparisons for ranking contributions or equivalent checked fixed-point arithmetic. Never re-sort rounded display labels. Focus changes update only relevance and rank.

## Opportunity table

Keep the established unit and producer whenever they already describe the observation. The following alternatives are specifications for distinct claims only. Do not implement additional detectors to populate the list. In particular, a per-life opportunity cannot silently replace the historical first-death-per-round rule.

| Family | Opportunity and pattern identity | Start and end |
|---|---|---|
| Recurring deaths | One opposing death per life. Group by subject, side, map revision, phase, verified zone when required, and documented trade or isolation status. Do not equate missing position with isolation. | Death tick is the anchor. Use the supported preceding 10 s and trade follow-up of at most 5 s within the continuous segment. |
| Utility coordination | One team-round with complete windows per tested sequence. Match ordered ability IDs, participant roles, timing band, side, phase and map. For player-specific analysis include actor IDs. Require distinct actors. | First eligible cast starts a candidate. Each accepted next cast must be within 3 s of its predecessor and within 10 s total. Keep the 3/5/10 s outcome windows separate. Resolve overlap for identical motifs by earliest end then stable event order. |
| Holds and rotations | One team-round per rule. Use registered zones or labeled raw source cells in separate namespaces. Preserve the observed hold, three-cell rotation proxy and convergence methods. | First observed qualifying entry through last supported observation. Require 2 s for holds. Convergence requires two teammates entering one cell within 2 s. Never bridge discontinuities. |
| Opening, attack, defense, objective | One eligible team-round per side and phase. A recorded crossing, plant or defuse provides its own anchor. Require distinct evidence for retake, split or save. | Use freeze end, registered event boundaries and round end. Keep elapsed phases separate from concurrent tactical tags. Mark unresolved ends as censored. |
| Operator, economy, lineup | One eligible holder-life, one team-round at an agreed economy snapshot, or one team-map for a full composition. Preserve each method's own denominator. | Recorded possession through loss, freeze-end snapshot, or verified lineup interval. Exclude incomplete identities and unsupported transactions. |
| Unoccupied area | One registered zone and team-window with complete synchronized observations of every relevant living actor. | Only the covered window. Any unresolved position excludes that opportunity. |

Define identity as a canonical tuple of rule family and version, subject, compatible scope, map layout, side, phase, semantic predicate and normalized sequence or zone. Sort unordered sets and preserve ordered events. Merge identical keys and union event IDs. Keep source multiplicity in provenance. Identical evidence from aliases contributes once. A shared timestamp alone never deduplicates events. Collapse exact evidence duplicates with the same predicate and subject. Keep materially different findings from the same category. Review near duplicates separately.

## Replay and event inspection

### event.order · 1.0-proposed

**Inputs** — tickNs, sequence, ordinal, ID  
**Calculation** — Sort exact tick then source order and ID. Emit ordered IDs.  
**Eligibility** — Deduplicate stable source identity. Flag conflicts.  
**Acceptance** — Tied events survive pagination exactly once.  
**Absolute / relative tolerance** — 0 / 0

### event.state · 1.0-proposed

**Inputs** — ordered lanes, event anchor  
**Calculation** — Last strictly earlier valid observation and first supported post-event state, with offsets in ms.  
**Eligibility** — Per-field source freshness. Preserve missing actors.  
**Acceptance** — No stale HP or equipment treated as exact.  
**Absolute / relative tolerance** — 0 / 0

### timeline.importance · 1.0-proposed

**Inputs** — Selected anchor, type, source order, viewport  
**Calculation** — Selected and linked response, objective, elimination, contextual, minor. Within tier order by tick, ordinal then ID.  
**Eligibility** — Display grouping only, one default lane.  
**Acceptance** — Tied times remain individually accessible with unchanged ticks.  
**Absolute / relative tolerance** — 0 / 0

### trade.outcome · 1.0-proposed

**Inputs** — opposing death, actor, victim team, later stream  
**Calculation** — First later teammate elimination of original killer in (0,5000] ms. Return category and delay in ms.  
**Eligibility** — Split gaps over 3000 ms and breaks. Unresolved ties or incomplete follow-up without conversion stay unknown. Damage alone is an attempt.  
**Acceptance** — Test unrelated target and 4999/5000/5001 ms with continuous feed.  
**Absolute / relative tolerance** — 0 / 0

### trade.rate · 1.0-proposed

**Inputs** — resolved opposing deaths  
**Calculation** — 100 × actual trades / classifiable opposing deaths, percent.  
**Eligibility** — Exclude unknown and non-opposing deaths.  
**Acceptance** — Two trades among four classifiable deaths yield 50%.   
**Absolute / relative tolerance** — 1e-09 / 1e-09

### death.firstRound · 1.0-proposed

**Inputs** — Player, series, map instance, round, ordered deaths  
**Calculation** — First death for a player per round. Preserve historical first-death-1 grouping.  
**Eligibility** — Existing observation, side, agent and winner gates.  
**Acceptance** — Revival changes only the new per-life method.  
**Absolute / relative tolerance** — 0 / 0

### video.mapping · 1.0-proposed

**Inputs** — Publisher segment and associated source event  
**Calculation** — Use publisher time in ms. Resolve only in a verified half-open segment.  
**Eligibility** — Current publisher offset and event identity required.  
**Acceptance** — Outside segment no historical seek.  
**Absolute / relative tolerance** — 0 / 0

### prediction.round · 1.0-proposed

**Inputs** — signed prior margin, living and loadout differences, update flag and validated artifact  
**Calculation** — Use artifact transform and signed slot-one logistic output 100/(1+exp(−linear predictor)). Paired swing is post%−pre% in pp.  
**Eligibility** — Exact paired event, valid clock, nonterminal, qualified domain only. Edited predictions require independent qualification. No placeholder coefficients.  
**Acceptance** — Historical output matches frozen artifact within tolerance. Missing artifact or unsupported edits suppress output.  
**Absolute / relative tolerance** — 1e-07 / 1e-06

## Spatial views

### geometry.transform · 1.0-proposed

**Inputs** — source x,y and affine coefficients  
**Calculation** — u=ax+by+c, v=dx+ey+f. Invert the 2×2 linear part after subtracting translation. Output registered coordinates.  
**Eligibility** — Require approved frame, floor and nonsingular transform.  
**Acceptance** — Identity and rotated round trip meet numerical tolerance.  
**Absolute / relative tolerance** — 1e-06 / 1e-08

### geometry.error · 1.0-proposed

**Inputs** — independent holdout pairs in metres  
**Calculation** — Euclidean residuals, median and maximum as % of diagonal and in metres.  
**Eligibility** — No fit anchors in holdouts. Apply the optional registration checks in Evidence-and-Storage.md.  
**Acceptance** — Any wrong-side or wrong-floor probe blocks acceptance.  
**Absolute / relative tolerance** — 1e-06 / 1e-08

### motion.display · 1.0-proposed

**Inputs** — positions, verified error m, speed m/s, elapsed ms  
**Calculation** — Linear p(t)=p0+(p1−p0)×(t−t0)/(t1−t0) for accepted segments.  
**Eligibility** — Apply the optional movement rules in Evidence-and-Storage.md including gap, speed, swept clearance, state and floor predicates. Visual only.  
**Acceptance** — 500 ms may pass. 501 ms fails. Never changes counts.  
**Absolute / relative tolerance** — 1e-06 / 1e-08

### heatmap.exposure · 1.0-proposed

**Inputs** — validated observed position-duration contributions in ms per cell  
**Calculation** — 100 × eligible player-ms in cell / all eligible player-ms in frame. Preserve source denominator including separately tracked overflow.  
**Eligibility** — No unsupported gaps. Default sample interval 500 ms, trim final intervals. Respect life boundaries.  
**Acceptance** — Cells plus overflow sum to 100% for positive exposure.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### heatmap.events · 1.0-proposed

**Inputs** — distinct attributed events and source cells  
**Calculation** — Count by cell, preserve off-image events separately and use a common comparison maximum.  
**Eligibility** — Use event location type, no casting-to-landing substitution.  
**Acceptance** — Zero events with complete coverage remains zero.  
**Absolute / relative tolerance** — 0 / 0

### heatmap.roundFrequency · 1.0-proposed

**Inputs** — Filtered raw cell, distinct series/map instance/round units, observable windows and qualifying appearances.  
**Calculation** — 100 × distinct qualifying observable rounds / distinct comparable observable rounds. Return numerator, denominator and percent. Use counts before pagination. Repeated visits by selected teammates in one round count once.  
**Eligibility** — Use existing equivalent measurements first. Require complete opportunity evidence for each included unit. Missing denominator or no observable round gives null. Keep event count and player-time share separate.  
**Acceptance** — Seven entries across four of ten observable rounds give 4/10 and 40%. Adding an unobservable round leaves that rate unchanged. Zero of ten gives 0%.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### heatmap.masked · 1.0-proposed

**Inputs** — raw cell matrix, connected mask, bandwidth in cell units  
**Calculation** — Proposed display kernel exp(−d²/(2h²)) within 3h using supported walkable distance. Normalize weights per source cell then accumulate. Preserve raw matrix separately.  
**Eligibility** — h>0, same floor, verified geometry. Otherwise withhold this measurement and follow the §6.1 artwork priority independently.

**Acceptance** — No mass through walls. Sum preserved. Raw evidence remains unchanged.  
**Absolute / relative tolerance** — 1e-06 / 1e-08

### route.edge · 1.0-proposed

**Inputs** — source x,y, segment, tick  
**Calculation** — Cell=(floor(x/1000),floor(y/1000)). Emit adjacent distinct directed cells and observed entry time differences in ms.  
**Eligibility** — Continuous valid source frame only. No path completion.  
**Acceptance** — A→A→B yields one A→B. Negative coordinates use floor.  
**Absolute / relative tolerance** — 0 / 0

### formation.spacing · 1.0-proposed

**Inputs** — synchronous valid ground-plane points in m  
**Calculation** — Centroid is coordinate mean. Mean spacing is sum of unordered pair distances ×2/[n(n−1)] in m.  
**Eligibility** — At least two supported actors on one floor. Label subsets and omit incomplete full-team metrics.  
**Acceptance** — Points (0,0),(3,4) yield 5 m.  
**Absolute / relative tolerance** — 1e-06 / 1e-08

## Findings and evidence

### death.recurring · 1.0-proposed

**Inputs** — life ID, death, side, phase, rule, zone if needed  
**Calculation** — Group canonical keys in the opportunity table. Count distinct opposing deaths and series.  
**Eligibility** — One opposing death per supported life. Preserve legacy first-death-per-round separately. Three occurrences across two series. Exclude unknown defining fields.  
**Acceptance** — Duplicating an event leaves totals unchanged.  
**Absolute / relative tolerance** — 0 / 0

### tactic.intervals · 1.0-proposed

**Inputs** — time-stamped cells, roles, plant and end  
**Calculation** — Hold requires ≥2000 ms in cell. Rotation proxy requires three successive distinct entries. Convergence requires two teammates entering same cell ≤2000 ms apart. Plant is recorded.  
**Eligibility** — Separate tag intervals. Gaps censor open tags. Need qualifying observations.  
**Acceptance** — Overlapping tags survive. Unverified intent never becomes a tag.  
**Absolute / relative tolerance** — 0 / 0

### tactic.transition · 1.0-proposed

**Inputs** — completed ordered intervals per team-round  
**Calculation** — 100 × count of adjacent A→B / known eligible successors of A. Collapse repeated A before counting.  
**Eligibility** — Omit unresolved simultaneous, overlapping or censored transitions and terminal A without successor.  
**Acceptance** — Only one A→B plus one A→C yields 50% each.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### finding.impact · 1.0-proposed

**Inputs** — matched disjoint binary cohorts  
**Calculation** — Signed pp=100 × (rateA−rateB) with rates as fractions. Score magnitude is absolute pp.  
**Eligibility** — 20 opportunities and five series per arm, ≥80% coverage, match balance and registered stability controls.  
**Acceptance** — 60% vs 40% yields +20 pp, reversed yields −20 pp and same score.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### finding.evidence · 1.0-proposed

**Inputs** — positive distinct series counts n  
**Calculation** — Neff=(sum n)²/sum(n²). E=100×Neff/(Neff+5).  
**Eligibility** — Deduplicate overlaps first. No positive support means unavailable.  
**Acceptance** — Five equal series yield 50.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### finding.frequency · 1.0-proposed

**Inputs** — eligible opportunity IDs and positive subset  
**Calculation** — 100 × distinct positives / distinct eligible opportunities.  
**Eligibility** — Pre-register unit from the opportunity table. Empty denominator gives null.  
**Acceptance** — Repeated casts within one opportunity count once.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### finding.relevance · 1.0-proposed

**Inputs** — focus, verified tag set and relation table  
**Calculation** — General=50. Otherwise maximum supported relation 100 direct, 50 contextual, 0 confirmed unrelated.  
**Eligibility** — Unresolved classification or missing matrix row yields null.  
**Acceptance** — Changing focus preserves evidence digest.  
**Absolute / relative tolerance** — 0 / 0

### finding.quality · 1.0-proposed

**Inputs** — required validated coverage fractions  
**Calculation** — Q=100 × minimum applicable fraction.  
**Eligibility** — Missing quantitative coverage leaves Quality null. Never waive a defining field, eligibility condition or evidence check. Omit inapplicable measures.  
**Acceptance** — 0.8 and 1 yield 80. Unknown required coverage blocks entry.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### finding.rank · reference-v2

**Inputs** — I,E,F,R,Q on 0–100 and gates  
**Calculation** — Fixed assigned weights 30/20/20/15/15 percent. L = sum(assigned weight × normalized score / 100) over present dimensions. U = L + missing weight in points. Rank on exact L, completeness, effective support, frequency presence/value, then ASCII ID. Never redistribute.  
**Eligibility** — One permitted, anchored finding with known positive support. Require Evidence and either Frequency with known comparable opportunities or qualified Impact. Relevance and measured Quality may be missing. Keep all five records. Recurrence and independent coach ratings are unnecessary. Otherwise retain the fact with null score and rank.  
**Acceptance** — Full score 65 and missing Impact total 59. Evidence 50 and Frequency 40 alone yield 18. Equal inputs give equal order. A known rate increase raises the score with other components fixed.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### finding.finalize · reference-v2

**Inputs** — All cohort-bound contributions and method revisions  
**Calculation** — Deduplicate by opportunity within membership, merge all candidates, normalize once then sort before pagination.  
**Eligibility** — Use the entire permitted scope for final order. Keep single-series observations, sort scored findings first and merge unscored records by stable identity in chronological order.  
**Acceptance** — Batch and incremental order equal including a candidate outside every local top three.  
**Absolute / relative tolerance** — 0 / 0

### finding.bootstrap · 1.0-proposed

**Inputs** — series-grouped matched contrasts  
**Calculation** — Proposed diagnostic uses 2000 whole-series resamples with replacement within each arm. Recompute contrast. Use nearest-rank 2.5th and 97.5th percentiles.  
**Eligibility** — Preserve matching strata. Where pairing requires it resample matched clusters together. Suppress invalid runs and withhold unstable Impact under existing gates.  
**Acceptance** — Seed and index stream reproduce the same candidate IDs and bounds.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

## Linked intelligence

### team.style · 1.0-proposed

**Inputs** — clean cast counts per team-round  
**Calculation** — p is the distribution of zero, one and multiple casts. Diversity = −sum(p ln p)/ln(3), top share=max(p), unit fractions. Ignore zero terms.  
**Eligibility** — Clean known counts, positive denominator.  
**Acceptance** — Equal bins yield diversity 1, a single bin gives 0.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### team.firstCast · 1.0-proposed

**Inputs** — first observed cast ms  
**Calculation** — Median known first cast time /1000 in seconds. For even n average the central pair.  
**Eligibility** — One timed cast minimum. Preserve timed-round denominator.  
**Acceptance** — 1000 and 3000 ms yield 2 s.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### team.winRate · 1.0-proposed

**Inputs** — known round outcomes or complete map outcomes  
**Calculation** — Binary rate grouped by team, patch, side and selected unit. Keep map and round denominators separate.  
**Eligibility** — Comparable cohort only. Show counts per time bin.  
**Acceptance** — Splitting by side reconciles to eligible totals where side is known.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### player.percentile · 1.0-proposed

**Inputs** — role, map, patch, person-level comparable value  
**Calculation** — 100 × (strictly worse + 0.5 × tied) / eligible peers. Orient per metric.  
**Eligibility** — Proposed floor 30 unique comparable peers or stricter existing policy. Exclude subject.  
**Acceptance** — All tied peers yield 50. Insufficient group stays unranked.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### composition.alternative · 1.0-proposed

**Inputs** — complete unordered lineup, roster, map, patch, outcome  
**Calculation** — Canonicalize sorted multiset. Report team-map count and binary win rate per alternative.  
**Eligibility** — Separate mirrors and unknown rosters. No substitution claims.  
**Acceptance** — A permuted lineup has one identity.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### utility.sequence · 1.0-proposed

**Inputs** — sorted clean casts with actor, phase, ID and ms  
**Calculation** — New motif key uses ordered abilities, roles and gap bands (0,1000], (1000,3000] ms. At least two actors. Total ≤10000 ms.  
**Eligibility** — Same phase and continuous segment. Ambiguous ties excluded. Preserve older descriptive sequence methods separately.  
**Acceptance** — Gaps of 3001 ms split motifs. Actor-specific keys remain distinct.  
**Absolute / relative tolerance** — 0 / 0

### utility.followup · 1.0-proposed

**Inputs** — eligible casts and linked outcomes  
**Calculation** — Count casts followed by the specified event in (0,w] divided by complete cast windows ×100 for w=3,5,10 seconds.  
**Eligibility** — Complete window and defined event type. No causal interpretation.  
**Acceptance** — A 4 s response counts only at 5 and 10 s.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### utility.location · 1.0-proposed

**Inputs** — source event, explicit point, attributed activation and uncertainty  
**Calculation** — Prefer explicit landing, then independently validated estimate plus region, then cast-only, then unknown.  
**Eligibility** — Only explicitly authorized validated evidence. No inferred landing under current grants. Caster coordinates cannot establish a target.  
**Acceptance** — Caster-only fixture produces no target.  
**Absolute / relative tolerance** — 0 / 0

## Economy, What-If and alternatives

### economy.value · 1.0-proposed

**Inputs** — inventory at fixed tick, verified versioned table  
**Calculation** — Sum unit reference credits × quantity across known slots. Compare both sides at same snapshot.  
**Eligibility** — Mark incomplete inventory. Keep inferred and reconstructed amounts distinct.  
**Acceptance** — A pickup changes inventory and leaves verified spending unchanged.  
**Absolute / relative tolerance** — 0 / 0

### economy.spend · 1.0-proposed

**Inputs** — verified payer transactions, refunds  
**Calculation** — Sum actual debits less confirmed linked refunds in credits per payer and eligible round.  
**Eligibility** — Require complete payment history. No imputation from balance deltas.  
**Acceptance** — Unknown receipts produce null. Confirmed zero spending stays zero.  
**Absolute / relative tolerance** — 0 / 0

### economy.efficiency · 1.0-proposed

**Inputs** — verified spend or eligible loadout value, attributed kills  
**Calculation** — Two distinct ratios. Sum spend / summed kills in credits per kill. 1000 × summed kills / summed loadout value in kills per 1000 credits.  
**Eligibility** — Use common eligible paired rows within each metric. Exclude zero denominators.  
**Acceptance** — Pickup alters loadout ratio only. No infinity.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### economy.basket · 1.0-proposed

**Inputs** — retained slots, balances, patch prices, payer, recipient  
**Calculation** — Subtract item price × quantity from payer and apply legal inventory to recipient. Validate team cap and every payer. Return eligibility and credits.  
**Eligibility** — Verified rules and buy phase for actual recommendations. In-round changes hypothetical only.  
**Acceptance** — Team surplus cannot mask one payer deficit.  
**Absolute / relative tolerance** — 0 / 0

### timing.uniform · 1.0-proposed

**Inputs** — earliest a, latest b, deadline d in ms  
**Calculation** — 100 × clamp((d−a)/(b−a),0,1). If a=b use 100 × indicator(d≥a).  
**Eligibility** — a≤b. Uniform hypothetical assumption only. No draws.  
**Acceptance** — 3000,10000,7000 yields 400/7 percent.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### timing.paired · 1.0-proposed

**Inputs** — interval lists per connection, cue, manual delay ms, seed, N  
**Calculation** — Proposed readiness uses max connection arrival ≤ cue. Apply delay to edited arrival using same draws. Synchrony also requires max−min ≤1000 ms. Return success percentages and paired difference pp.  
**Eligibility** — At least two eligible intervals per connection, valid charges, N=1…256 for local paired exercise. Keep legacy engines separate.  
**Acceptance** — Identical scenarios yield zero paired change. No fabricated sample count.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### timing.uncertainty · 1.0-proposed

**Inputs** — success count k, actual draws n  
**Calculation** — For each independent Bernoulli arm let p=k/n, z=1.95996398454. Wilson bounds in % =100×(p+z²/(2n) ± z×sqrt(p(1−p)/n+z²/(4n²)))/(1+z²/n).  
**Eligibility** — Positive n and independent draws within arm. Never subtract marginal intervals for a paired contrast. Sampling uncertainty only.  
**Acceptance** — At k=0 lower bound is zero within tolerance. At k=n upper is 100.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### timing.sensitivity · 1.0-proposed

**Inputs** — explicit sorted delays and deadlines ms  
**Calculation** — Evaluate the versioned timing function on each point with identical supported draws. Output ordered grid of percentages.  
**Eligibility** — Only compare compatible baselines. No extrapolation.  
**Acceptance** — Increasing a deadline alone cannot reduce readiness with fixed draws.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

### finding.similarity · 1.0-proposed

**Inputs** — map, patch, margin, alive delta, value delta, first roster, agents  
**Calculation** — Sum weights 20/15/15/20/15/10/5 × similarities. Categorical equality, continuous max(0,1−absolute difference/cap) with caps 13/8/30000, multiset Jaccard for identities.  
**Eligibility** — Same map, earlier completed series, exclude query series, observed weight ≥70. Missing blocks add no points. Preserve earlier first-elimination prefix domain.  
**Acceptance** — No self or future records. Two per series and five per tier maximum. Unsupported anchor withheld.  
**Absolute / relative tolerance** — 1e-09 / 1e-09

## Briefing

### briefing.initial · reference-v2

**Inputs** — Final ranking revision, eligible ordered IDs  
**Calculation** — Take the first min(5, eligible scored count) from the final revision once. The scored prefix matches the Key Tactical Findings list. Unscored additions are manual.  
**Eligibility** — No automatic items from a preliminary ranking.  
**Acceptance** — 0,1,2,3,4,5,10,100 map to 0,1,2,3,4,5,5,5.  
**Absolute / relative tolerance** — 0 / 0
