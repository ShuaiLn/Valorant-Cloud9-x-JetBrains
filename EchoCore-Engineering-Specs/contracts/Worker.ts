// Generated shape declarations. Validate all constraints against the matching JSON Schema.

export type Anchor = { "seriesId": string, "mapInstanceId": string, "mapId": string | null, "patch": string | null, "round": number, "timeMs": number, "eventId": string, "ordinal": number, "sourceRevision": string, "tickNs": string, "map": MapIdentity }

export type Asset = { "assetId": string, "digest": string, "revision": string, "expiresAt": string, "widthPx": number, "heightPx": number, "variant": "light" | "dark" | "neutral" }

export type Basket = { "items": Array<Buy>, "budgetCredits"?: number, "priceRevision": string }

export type Binding = { "workspaceId": string, "scopeRevision": string, "sampleRevisions": Array<string>, "rankingRevision": string, "versions": Versions }

export type Buy = { "payerId": string, "recipientId": string, "itemId": string, "quantity": number, "slot": string }

export type Capability = { "feature": string, "status": "complete" | "partial" | "insufficient" | "unsupported" | "unresolved", "usable": number, "total": number, "reason"?: string }

export type Cohort = { "cohortId": string, "sampleId": string, "sampleRevision": string, "teamId": string, "criteria": Sample, "mode": "opponent" | "independent" | "direct", "counts": SampleCounts, "versions": Versions, "coverage": Array<Coverage> }

export type CompareInput = { "anchor": Anchor, "scopeRevision": string, "original": Basket, "modified": Basket, "binding": Binding }

export type Comparison = { "original": Cost, "modified": Cost, "scopeRevision": string }

export type ConfidenceInterval = { "quantity": string, "unit": "count" | "ratio" | "percent" | "pp" | "ms" | "seconds" | "metres" | "credits" | "points" | "effective_series", "low": number, "high": number, "levelPct": number, "method": string, "cluster": "series", "methodVersion": string }

export type Cost = { "valid": boolean, "spendCredits": number | null, "remainingCredits": number | null, "loadoutCredits": number | null, "reasons": Array<string> }

export type Coverage = { "requirement": string, "observed": number | null, "expected": number | null, "requiredPct": number | null, "measuredPct": number | null, "reason"?: "unknown" | "unavailable" | "unsupported" | "absent" | "insufficient" | "invalid" | "excluded" | "not_applicable" | "withheld" | "partial" | "conflict" | "expired" | "denied" | "untested" }

export type Destination = { "mappingVersion": string, "primary": "match" | "team" | "opponent" | "player" | "agents" | "utility" | "operator" | "spike" | "economy", "related": Array<string>, "teamId": string, "playerIds": Array<string>, "filters": Array<{ "field": string, "value": string }>, "metric": string | null, "chart": string | null, "startMs": number | null, "endMs": number | null }

export type Detail = { "finding": Finding, "evidence": Array<EvidenceRef>, "nextCursor": string | null, "binding": Binding }

export type Dimension = { "name": "impact" | "evidence" | "frequency" | "relevance" | "quality", "rawName": string, "raw": MetricValue, "value": number | null, "weightPct": number, "normalization": string, "contribution": number | null, "missingReason": "unknown" | "unavailable" | "unsupported" | "absent" | "insufficient" | "invalid" | "excluded" | "not_applicable" | "withheld" | "partial" | "conflict" | "expired" | "denied" | "untested" | null, "opportunity": Opportunity, "support": Support, "coverage": Array<Coverage>, "exclusions": Exclusions, "interval": ConfidenceInterval | null, "intervalReason": "unknown" | "unavailable" | "unsupported" | "absent" | "insufficient" | "invalid" | "excluded" | "not_applicable" | "withheld" | "partial" | "conflict" | "expired" | "denied" | "untested" | null, "methodVersion": string, "calculationVersion": string }

export type DirectoryPage = { "teams": Array<Team>, "maps": Array<Map>, "nextCursor": string | null }

export type Edit = { "playerId": string, "alive"?: boolean, "position"?: Point, "credits"?: number, "equipment"?: Array<string>, "charges"?: Array<{ "abilityId": string, "remaining": number }> }

export type Episode = { "anchor": Anchor, "similarity": number, "support": number, "tier": "strict" | "exploratory" | "incomplete", "seriesEnd": string }

export type EvidenceRef = { "evidenceId": string, "findingId": string, "binding": Binding, "anchor": Anchor, "playerIds": Array<string>, "kind": "support" | "counterexample" | "observation", "source": string, "summary": string | null, "alignmentRequired": boolean, "availability": "ready" | "compact" | "reload" | "missing" | "expired" | "denied", "expiresAt": string }

export type Exclusions = { "total": number, "overlap": "disjoint" | "overlapping", "reasons": Array<{ "code": string, "count": number }> }

export type Failure = { "command": "failure", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": Problem }

export type Finding = { "findingId": string, "binding": Binding, "category": string, "kind": "single" | "recurring" | "observation", "title": string, "summary": string, "teamId": string, "recurring": boolean, "occurrences": number, "metric": MetricValue, "normalized": number | null, "impactPp": number | null, "sufficiency": "eligible" | "descriptive" | "insufficient" | "partial", "score": FindingScore | null, "rankingEligible": boolean, "exclusionReasons": Array<string>, "destination": Destination, "primary": EvidenceRef, "provenance": Provenance, "opportunity": Opportunity, "support": Support, "coverage": Array<Coverage>, "exclusions": Exclusions, "interval": ConfidenceInterval | null, "intervalReason": "unknown" | "unavailable" | "unsupported" | "absent" | "insufficient" | "invalid" | "excluded" | "not_applicable" | "withheld" | "partial" | "conflict" | "expired" | "denied" | "untested" | null, "methodVersion": string, "calculationVersion": string }

export type FindingScore = { "findingId": string, "methodVersion": string, "rankingRevision": string, "dimensions": Array<Dimension>, "available": Array<"impact" | "evidence" | "frequency" | "relevance" | "quality">, "missing": Array<"impact" | "evidence" | "frequency" | "relevance" | "quality">, "availableWeightPct": number, "missingWeightPct": number, "lower": number, "upper": number, "rankingScore": number | null, "completeness": number, "eligible": boolean, "exclusionReasons": Array<string>, "effectiveSupport": number | null, "coverage": Array<Coverage>, "uncertainty": ConfidenceInterval | null, "sensitivity": Array<{ "mask": string, "rank": number | null }> | null, "rank": number | null }

export type Geometry = { "mapId": string, "layoutId": string, "patch": string, "floorId": string, "basis": "source_xy" | "metres", "status": "verified" | "approximate" | "raw", "affine": Array<number> | null, "walkable": Array<Polygon>, "walls": Array<Polygon>, "registrationRevision": string, "maxErrorM": number | null, "mapDefinitionId": string, "mapVersionId": string | null }

export type Highlight = { "anchor": Anchor, "kind": string, "endMs"?: number, "source": "observed" | "derived" | "estimated", "importance": "selected" | "objective" | "elimination" | "contextual" | "minor", "eventId": string }

export type HighlightsPage = { "items": Array<Highlight>, "nextCursor": string | null, "scopeRevision": string, "videoItems": Array<VideoHighlight> }

export type Map = { "mapId": string, "patch": string, "layoutId": string, "thumbnail": Asset | null, "fallbackReason"?: string, "mapDefinitionId": string, "mapVersionId": string | null, "mapName": string }

export type MapIdentity = { "seriesId": string, "mapDefinitionId": string | null, "mapVersionId": string | null, "mapInstanceId": string, "mapName": string | null, "patchVersion": string | null, "spatialAlignmentStatus": "verified" | "approximate" | "raw" | "unknown", "missingReason"?: "unknown" | "unavailable" | "unsupported" | "absent" | "insufficient" | "invalid" | "excluded" | "not_applicable" | "withheld" | "partial" | "conflict" | "expired" | "denied" | "untested" }

export type Matches = { "items": Array<Episode>, "excluded": number, "scopeRevision": string }

export type Member = { "cohortId": string, "sampleId": string, "sampleRevision": string, "seriesId": string, "map": MapIdentity | null, "order": number, "startedAt": string, "included": boolean, "processing": "pending" | "processed" | "failed" | "excluded", "eligible": boolean | null, "reasons": Array<string>, "versions": Versions, "coverage": Array<Coverage> }

export type MetricValue = { "value": number | null, "unit": "count" | "ratio" | "percent" | "pp" | "ms" | "seconds" | "metres" | "credits" | "points" | "effective_series", "missingReason": "unknown" | "unavailable" | "unsupported" | "absent" | "insufficient" | "invalid" | "excluded" | "not_applicable" | "withheld" | "partial" | "conflict" | "expired" | "denied" | "untested" | null }

export type Opportunity = { "definition": string, "unit": "player_round" | "team_round" | "series" | "map" | "team_map" | "holder_life" | "life" | "event" | "window" | "connection", "count": number | null, "denominator": number | null, "reason"?: "unknown" | "unavailable" | "unsupported" | "absent" | "insufficient" | "invalid" | "excluded" | "not_applicable" | "withheld" | "partial" | "conflict" | "expired" | "denied" | "untested" }

export type Point = { "x": number, "y": number, "floorId": string }

export type Polygon = { "outer": Array<Point>, "holes": Array<Array<Point>> }

export type Preview = { "capabilities": Array<Capability>, "eligibleSeries": number, "warnings": Array<string>, "selectionRevision": string, "counts": Array<SampleCounts> }

export type Problem = { "code": "INVALID_REQUEST" | "SESSION_REQUIRED" | "DENIED" | "NOT_FOUND" | "REVISION_CONFLICT" | "EXPIRED" | "INVALID_INPUT" | "RATE_LIMIT" | "INTERNAL" | "TEMPORARY", "correlationId": string, "message": string, "retryable": boolean, "field"?: string, "retryAfterMs"?: number, "limitation"?: "unsupported" | "insufficient" | "invalid" | "denied" | "budget" | "temporary" | "missing" | "stale" | "expired" }

export type Provenance = { "origin": "authorized_device", "asOf": string, "revision": string, "methodVersion": string, "policyRevision": string, "schemaVersion": string, "expiresAt": string, "correlationId": string }

export type Range = { "low": number, "high": number }

export type RankingPage = { "items": Array<Finding>, "nextCursor": string | null, "rankingRevision": string, "lane": "priorities" | "single" | "recurring" | "observations", "binding": Binding, "final": boolean, "eligibleCount": number }

export type Reply = { "command": "getDirectory", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": DirectoryPage } | { "command": "previewSelection", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": Preview } | { "command": "resolveWorkspace", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": Workspace } | { "command": "restoreWorkspace", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": Workspace } | { "command": "rankFindings", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": RankingPage } | { "command": "inspectFinding", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": Detail } | { "command": "getHighlights", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": HighlightsPage } | { "command": "getGeometry", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": Geometry } | { "command": "findSimilar", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": Matches } | { "command": "compareEconomy", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": Comparison } | { "command": "runWhatIf", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": Simulation } | { "command": "restoreEvidence", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "anchor": Anchor, "frameHandle": string, "expiresAt": string } } | { "command": "cancelRun", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "acknowledged": boolean } } | { "command": "invalidate", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "purged": boolean } }

export type Request = { "command": "getDirectory", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "q"?: string, "region"?: string, "patch"?: string, "limit"?: number, "cursor"?: string } } | { "command": "previewSelection", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "body": Selection } } | { "command": "resolveWorkspace", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "body": Selection } } | { "command": "restoreWorkspace", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "id": string, "revision": string, "cohortId"?: string, "limit"?: number, "cursor"?: string } } | { "command": "rankFindings", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "id": string, "focus": "general" | "attack" | "defense" | "operator" | "utility" | "economy" | "composition", "revision": string, "lane"?: "priorities" | "single" | "recurring" | "observations", "limit"?: number, "cursor"?: string } } | { "command": "inspectFinding", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "id": string, "findingId": string, "revision": string, "focus": "general" | "attack" | "defense" | "operator" | "utility" | "economy" | "composition", "rankingRevision": string, "limit"?: number, "cursor"?: string } } | { "command": "getHighlights", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "id": string, "mapInstanceId": string, "round": number, "startMs": number, "endMs": number, "revision": string, "limit"?: number, "cursor"?: string, "videoId"?: string, "kind"?: string } } | { "command": "getGeometry", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "id": string, "patch": string, "layoutId": string, "floorId": string } } | { "command": "findSimilar", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "id": string, "body": SearchInput } } | { "command": "compareEconomy", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "id": string, "body": CompareInput } } | { "command": "runWhatIf", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "id": string, "body": SimulationInput } } | { "command": "restoreEvidence", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "binding": Binding, "target": EvidenceRef } } | { "command": "cancelRun", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "targetRun": string } } | { "command": "invalidate", "runId": string, "generation": number, "policyRevision": string, "scopeRevision": string | null, "payload": { "reason": "unknown" | "unavailable" | "unsupported" | "absent" | "insufficient" | "invalid" | "excluded" | "not_applicable" | "withheld" | "partial" | "conflict" | "expired" | "denied" | "untested" } }

export type Sample = { "teamId": string, "samplePolicy": "latest_actual" | "latest_complete" | "exact", "startAt"?: string, "endAt"?: string, "scopeTimeZone"?: string, "recent"?: number, "seriesIds"?: Array<string>, "mapInstanceIds"?: Array<string>, "mapDefinitionIds"?: Array<string>, "mapVersionIds"?: Array<string>, "moduleIds"?: Array<string>, "shareRequirements"?: boolean }

export type SampleCounts = { "requested": number, "available": number | null, "authorized": number | null, "selected": number, "processed": number, "eligible": number | null, "pending": number, "failed": number, "excluded": number }

export type SearchInput = { "anchor": Anchor, "scopeRevision": string, "cutoff": string, "limitPerTier"?: number, "binding": Binding }

export type Selection = { "opponent": Sample, "own"?: Sample, "mode": "opponent" | "independent" | "direct", "focus": "general" | "attack" | "defense" | "operator" | "utility" | "economy" | "composition", "patches"?: Array<string>, "sides"?: Array<"attack" | "defense">, "competitionIds"?: Array<string>, "playerIds"?: Array<string>, "agentIds"?: Array<string>, "equipmentIds"?: Array<string>, "features"?: Array<string>, "snapshotRevision": string, "region"?: string, "season"?: number, "abilityIds"?: Array<string>, "rosterIds"?: Array<string>, "composition"?: Array<string>, "roles"?: Array<string> }

export type Simulation = { "anchor": Anchor, "editRevision": string, "runId": string, "baselinePct": number | null, "editedPct": number | null, "changePp": number | null, "draws": number | null, "intervalPct": Range | null, "unsupported": Array<string>, "assumptions": Array<string>, "modelVersion": string | null, "eligibleMetrics": Array<string>, "baselineIntervalPct"?: Range | null, "method": "uniform" | "paired" | "validation_only", "diagnostics"?: Array<{ "metricId": string, "state": "supported" | "withheld" | "unsupported" | "invalid", "reason"?: string }>, "effects"?: Array<{ "metricId": string, "unit": "players" | "credits" | "metres" | "ms" | "percent" | "charges", "original": number | null, "modified": number | null }>, "sensitivity"?: Array<{ "deadlineMs": number, "readinessPct": number }>, "scopeRevision": string }

export type SimulationInput = { "anchor": Anchor, "scopeRevision": string, "editRevision": string, "edits": Array<Edit>, "timing"?: Timing, "remainingMs"?: number, "spike"?: "carried" | "dropped" | "planted" | "defused" | "detonated", "sensitivityDeadlinesMs"?: Array<number>, "binding": Binding, "baselineDigest": string }

export type Support = { "eligible": number | null, "effective": number | null, "independentSeries": number, "maps": number | null, "rounds": number | null, "reason"?: "unknown" | "unavailable" | "unsupported" | "absent" | "insufficient" | "invalid" | "excluded" | "not_applicable" | "withheld" | "partial" | "conflict" | "expired" | "denied" | "untested" }

export type Team = { "teamId": string, "name": string, "region": string | null, "eligibleSeries": number, "logo": Asset | null, "fallbackReason"?: string, "identity": TeamIdentity }

export type TeamIdentity = { "canonicalId": string, "provider": string, "providerId": string, "displayName": string, "linkRevision": string | null }

export type Timing = { "earliestMs": number, "latestMs": number, "deadlineMs": number, "delayMs": number, "method": "uniform" | "paired", "draws"?: number, "seed"?: number }

export type Versions = { "data": string, "processing": string, "method": string, "calculation": string, "policy": string }

export type VideoHighlight = { "videoId": string, "publisherMs": number, "highlightId": string, "kind": string, "anchor": Anchor | null, "segment": { "startMs": number, "endMs": number, "origin": Anchor, "mappingRevision": string } | null, "sourceRevision": string }

export type Workspace = { "workspaceId": string, "scopeRevision": string, "selection": Selection, "firstAnchor": Anchor | null, "capabilities": Array<Capability>, "seriesCount": number, "sampleContexts": Array<{ "teamId": string, "seriesCount": number, "selectedAnchor": Anchor | null }>, "cohorts": Array<Cohort>, "members": Array<Member>, "nextCursor": string | null }
