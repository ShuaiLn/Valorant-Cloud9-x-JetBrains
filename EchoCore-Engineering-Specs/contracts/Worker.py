# Generated shape declarations. Validate all constraints against the matching JSON Schema.

from typing import Literal, TypedDict, NotRequired

from typing import Union

Anchor = TypedDict('Anchor', { 'seriesId': str, 'mapInstanceId': str, 'mapId': Union[str, None], 'patch': Union[str, None], 'round': int, 'timeMs': int, 'eventId': str, 'ordinal': int, 'sourceRevision': str, 'tickNs': str, 'map': 'MapIdentity' })

Asset = TypedDict('Asset', { 'assetId': str, 'digest': str, 'revision': str, 'expiresAt': str, 'widthPx': int, 'heightPx': int, 'variant': Literal['light', 'dark', 'neutral'] })

Basket = TypedDict('Basket', { 'items': list['Buy'], 'budgetCredits': NotRequired[int], 'priceRevision': str })

Binding = TypedDict('Binding', { 'workspaceId': str, 'scopeRevision': str, 'sampleRevisions': list[str], 'rankingRevision': str, 'versions': 'Versions' })

Buy = TypedDict('Buy', { 'payerId': str, 'recipientId': str, 'itemId': str, 'quantity': int, 'slot': str })

Capability = TypedDict('Capability', { 'feature': str, 'status': Literal['complete', 'partial', 'insufficient', 'unsupported', 'unresolved'], 'usable': int, 'total': int, 'reason': NotRequired[str] })

Cohort = TypedDict('Cohort', { 'cohortId': str, 'sampleId': str, 'sampleRevision': str, 'teamId': str, 'criteria': 'Sample', 'mode': Literal['opponent', 'independent', 'direct'], 'counts': 'SampleCounts', 'versions': 'Versions', 'coverage': list['Coverage'] })

CompareInput = TypedDict('CompareInput', { 'anchor': 'Anchor', 'scopeRevision': str, 'original': 'Basket', 'modified': 'Basket', 'binding': 'Binding' })

Comparison = TypedDict('Comparison', { 'original': 'Cost', 'modified': 'Cost', 'scopeRevision': str })

ConfidenceInterval = TypedDict('ConfidenceInterval', { 'quantity': str, 'unit': Literal['count', 'ratio', 'percent', 'pp', 'ms', 'seconds', 'metres', 'credits', 'points', 'effective_series'], 'low': float, 'high': float, 'levelPct': float, 'method': str, 'cluster': Literal['series'], 'methodVersion': str })

Cost = TypedDict('Cost', { 'valid': bool, 'spendCredits': Union[int, None], 'remainingCredits': Union[int, None], 'loadoutCredits': Union[int, None], 'reasons': list[str] })

Coverage = TypedDict('Coverage', { 'requirement': str, 'observed': Union[int, None], 'expected': Union[int, None], 'requiredPct': Union[float, None], 'measuredPct': Union[float, None], 'reason': NotRequired[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested']] })

Nested1 = TypedDict('Nested1', { 'field': str, 'value': str })

Destination = TypedDict('Destination', { 'mappingVersion': str, 'primary': Literal['match', 'team', 'opponent', 'player', 'agents', 'utility', 'operator', 'spike', 'economy'], 'related': list[str], 'teamId': str, 'playerIds': list[str], 'filters': list[Nested1], 'metric': Union[str, None], 'chart': Union[str, None], 'startMs': Union[int, None], 'endMs': Union[int, None] })

Detail = TypedDict('Detail', { 'finding': 'Finding', 'evidence': list['EvidenceRef'], 'nextCursor': Union[str, None], 'binding': 'Binding' })

Dimension = TypedDict('Dimension', { 'name': Literal['impact', 'evidence', 'frequency', 'relevance', 'quality'], 'rawName': str, 'raw': 'MetricValue', 'value': Union[float, None], 'weightPct': float, 'normalization': str, 'contribution': Union[float, None], 'missingReason': Union[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested'], None], 'opportunity': 'Opportunity', 'support': 'Support', 'coverage': list['Coverage'], 'exclusions': 'Exclusions', 'interval': Union['ConfidenceInterval', None], 'intervalReason': Union[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested'], None], 'methodVersion': str, 'calculationVersion': str })

DirectoryPage = TypedDict('DirectoryPage', { 'teams': list['Team'], 'maps': list['Map'], 'nextCursor': Union[str, None] })

Nested2 = TypedDict('Nested2', { 'abilityId': str, 'remaining': int })

Edit = TypedDict('Edit', { 'playerId': str, 'alive': NotRequired[bool], 'position': NotRequired['Point'], 'credits': NotRequired[int], 'equipment': NotRequired[list[str]], 'charges': NotRequired[list[Nested2]] })

Episode = TypedDict('Episode', { 'anchor': 'Anchor', 'similarity': float, 'support': float, 'tier': Literal['strict', 'exploratory', 'incomplete'], 'seriesEnd': str })

EvidenceRef = TypedDict('EvidenceRef', { 'evidenceId': str, 'findingId': str, 'binding': 'Binding', 'anchor': 'Anchor', 'playerIds': list[str], 'kind': Literal['support', 'counterexample', 'observation'], 'source': str, 'summary': Union[str, None], 'alignmentRequired': bool, 'availability': Literal['ready', 'compact', 'reload', 'missing', 'expired', 'denied'], 'expiresAt': str })

Nested3 = TypedDict('Nested3', { 'code': str, 'count': int })

Exclusions = TypedDict('Exclusions', { 'total': int, 'overlap': Literal['disjoint', 'overlapping'], 'reasons': list[Nested3] })

Failure = TypedDict('Failure', { 'command': Literal['failure'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'Problem' })

Finding = TypedDict('Finding', { 'findingId': str, 'binding': 'Binding', 'category': str, 'kind': Literal['single', 'recurring', 'observation'], 'title': str, 'summary': str, 'teamId': str, 'recurring': bool, 'occurrences': int, 'metric': 'MetricValue', 'normalized': Union[float, None], 'impactPp': Union[float, None], 'sufficiency': Literal['eligible', 'descriptive', 'insufficient', 'partial'], 'score': Union['FindingScore', None], 'rankingEligible': bool, 'exclusionReasons': list[str], 'destination': 'Destination', 'primary': 'EvidenceRef', 'provenance': 'Provenance', 'opportunity': 'Opportunity', 'support': 'Support', 'coverage': list['Coverage'], 'exclusions': 'Exclusions', 'interval': Union['ConfidenceInterval', None], 'intervalReason': Union[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested'], None], 'methodVersion': str, 'calculationVersion': str })

Nested4 = TypedDict('Nested4', { 'mask': str, 'rank': Union[int, None] })

FindingScore = TypedDict('FindingScore', { 'findingId': str, 'methodVersion': str, 'rankingRevision': str, 'dimensions': list['Dimension'], 'available': list[Literal['impact', 'evidence', 'frequency', 'relevance', 'quality']], 'missing': list[Literal['impact', 'evidence', 'frequency', 'relevance', 'quality']], 'availableWeightPct': float, 'missingWeightPct': float, 'lower': float, 'upper': float, 'rankingScore': Union[float, None], 'completeness': int, 'eligible': bool, 'exclusionReasons': list[str], 'effectiveSupport': Union[float, None], 'coverage': list['Coverage'], 'uncertainty': Union['ConfidenceInterval', None], 'sensitivity': Union[list[Nested4], None], 'rank': Union[int, None] })

Geometry = TypedDict('Geometry', { 'mapId': str, 'layoutId': str, 'patch': str, 'floorId': str, 'basis': Literal['source_xy', 'metres'], 'status': Literal['verified', 'approximate', 'raw'], 'affine': Union[list[float], None], 'walkable': list['Polygon'], 'walls': list['Polygon'], 'registrationRevision': str, 'maxErrorM': Union[float, None], 'mapDefinitionId': str, 'mapVersionId': Union[str, None] })

Highlight = TypedDict('Highlight', { 'anchor': 'Anchor', 'kind': str, 'endMs': NotRequired[int], 'source': Literal['observed', 'derived', 'estimated'], 'importance': Literal['selected', 'objective', 'elimination', 'contextual', 'minor'], 'eventId': str })

HighlightsPage = TypedDict('HighlightsPage', { 'items': list['Highlight'], 'nextCursor': Union[str, None], 'scopeRevision': str, 'videoItems': list['VideoHighlight'] })

Map = TypedDict('Map', { 'mapId': str, 'patch': str, 'layoutId': str, 'thumbnail': Union['Asset', None], 'fallbackReason': NotRequired[str], 'mapDefinitionId': str, 'mapVersionId': Union[str, None], 'mapName': str })

MapIdentity = TypedDict('MapIdentity', { 'seriesId': str, 'mapDefinitionId': Union[str, None], 'mapVersionId': Union[str, None], 'mapInstanceId': str, 'mapName': Union[str, None], 'patchVersion': Union[str, None], 'spatialAlignmentStatus': Literal['verified', 'approximate', 'raw', 'unknown'], 'missingReason': NotRequired[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested']] })

Matches = TypedDict('Matches', { 'items': list['Episode'], 'excluded': int, 'scopeRevision': str })

Member = TypedDict('Member', { 'cohortId': str, 'sampleId': str, 'sampleRevision': str, 'seriesId': str, 'map': Union['MapIdentity', None], 'order': int, 'startedAt': str, 'included': bool, 'processing': Literal['pending', 'processed', 'failed', 'excluded'], 'eligible': Union[bool, None], 'reasons': list[str], 'versions': 'Versions', 'coverage': list['Coverage'] })

MetricValue = TypedDict('MetricValue', { 'value': Union[float, None], 'unit': Literal['count', 'ratio', 'percent', 'pp', 'ms', 'seconds', 'metres', 'credits', 'points', 'effective_series'], 'missingReason': Union[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested'], None] })

Opportunity = TypedDict('Opportunity', { 'definition': str, 'unit': Literal['player_round', 'team_round', 'series', 'map', 'team_map', 'holder_life', 'life', 'event', 'window', 'connection'], 'count': Union[int, None], 'denominator': Union[int, None], 'reason': NotRequired[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested']] })

Point = TypedDict('Point', { 'x': float, 'y': float, 'floorId': str })

Polygon = TypedDict('Polygon', { 'outer': list['Point'], 'holes': list[list['Point']] })

Preview = TypedDict('Preview', { 'capabilities': list['Capability'], 'eligibleSeries': int, 'warnings': list[str], 'selectionRevision': str, 'counts': list['SampleCounts'] })

Problem = TypedDict('Problem', { 'code': Literal['INVALID_REQUEST', 'SESSION_REQUIRED', 'DENIED', 'NOT_FOUND', 'REVISION_CONFLICT', 'EXPIRED', 'INVALID_INPUT', 'RATE_LIMIT', 'INTERNAL', 'TEMPORARY'], 'correlationId': str, 'message': str, 'retryable': bool, 'field': NotRequired[str], 'retryAfterMs': NotRequired[int], 'limitation': NotRequired[Literal['unsupported', 'insufficient', 'invalid', 'denied', 'budget', 'temporary', 'missing', 'stale', 'expired']] })

Provenance = TypedDict('Provenance', { 'origin': Literal['authorized_device'], 'asOf': str, 'revision': str, 'methodVersion': str, 'policyRevision': str, 'schemaVersion': str, 'expiresAt': str, 'correlationId': str })

Range = TypedDict('Range', { 'low': float, 'high': float })

RankingPage = TypedDict('RankingPage', { 'items': list['Finding'], 'nextCursor': Union[str, None], 'rankingRevision': str, 'lane': Literal['priorities', 'single', 'recurring', 'observations'], 'binding': 'Binding', 'final': bool, 'eligibleCount': int })

Nested5 = TypedDict('Nested5', { 'command': Literal['getDirectory'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'DirectoryPage' })

Nested6 = TypedDict('Nested6', { 'command': Literal['previewSelection'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'Preview' })

Nested7 = TypedDict('Nested7', { 'command': Literal['resolveWorkspace'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'Workspace' })

Nested8 = TypedDict('Nested8', { 'command': Literal['restoreWorkspace'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'Workspace' })

Nested9 = TypedDict('Nested9', { 'command': Literal['rankFindings'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'RankingPage' })

Nested10 = TypedDict('Nested10', { 'command': Literal['inspectFinding'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'Detail' })

Nested11 = TypedDict('Nested11', { 'command': Literal['getHighlights'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'HighlightsPage' })

Nested12 = TypedDict('Nested12', { 'command': Literal['getGeometry'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'Geometry' })

Nested13 = TypedDict('Nested13', { 'command': Literal['findSimilar'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'Matches' })

Nested14 = TypedDict('Nested14', { 'command': Literal['compareEconomy'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'Comparison' })

Nested15 = TypedDict('Nested15', { 'command': Literal['runWhatIf'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': 'Simulation' })

Nested16 = TypedDict('Nested16', { 'anchor': 'Anchor', 'frameHandle': str, 'expiresAt': str })

Nested17 = TypedDict('Nested17', { 'command': Literal['restoreEvidence'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested16 })

Nested18 = TypedDict('Nested18', { 'acknowledged': bool })

Nested19 = TypedDict('Nested19', { 'command': Literal['cancelRun'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested18 })

Nested20 = TypedDict('Nested20', { 'purged': bool })

Nested21 = TypedDict('Nested21', { 'command': Literal['invalidate'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested20 })

Reply = Union[Nested5, Nested6, Nested7, Nested8, Nested9, Nested10, Nested11, Nested12, Nested13, Nested14, Nested15, Nested17, Nested19, Nested21]

Nested22 = TypedDict('Nested22', { 'q': NotRequired[str], 'region': NotRequired[str], 'patch': NotRequired[str], 'limit': NotRequired[int], 'cursor': NotRequired[str] })

Nested23 = TypedDict('Nested23', { 'command': Literal['getDirectory'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested22 })

Nested24 = TypedDict('Nested24', { 'body': 'Selection' })

Nested25 = TypedDict('Nested25', { 'command': Literal['previewSelection'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested24 })

Nested26 = TypedDict('Nested26', { 'body': 'Selection' })

Nested27 = TypedDict('Nested27', { 'command': Literal['resolveWorkspace'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested26 })

Nested28 = TypedDict('Nested28', { 'id': str, 'revision': str, 'cohortId': NotRequired[str], 'limit': NotRequired[int], 'cursor': NotRequired[str] })

Nested29 = TypedDict('Nested29', { 'command': Literal['restoreWorkspace'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested28 })

Nested30 = TypedDict('Nested30', { 'id': str, 'focus': Literal['general', 'attack', 'defense', 'operator', 'utility', 'economy', 'composition'], 'revision': str, 'lane': NotRequired[Literal['priorities', 'single', 'recurring', 'observations']], 'limit': NotRequired[int], 'cursor': NotRequired[str] })

Nested31 = TypedDict('Nested31', { 'command': Literal['rankFindings'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested30 })

Nested32 = TypedDict('Nested32', { 'id': str, 'findingId': str, 'revision': str, 'focus': Literal['general', 'attack', 'defense', 'operator', 'utility', 'economy', 'composition'], 'rankingRevision': str, 'limit': NotRequired[int], 'cursor': NotRequired[str] })

Nested33 = TypedDict('Nested33', { 'command': Literal['inspectFinding'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested32 })

Nested34 = TypedDict('Nested34', { 'id': str, 'mapInstanceId': str, 'round': int, 'startMs': int, 'endMs': int, 'revision': str, 'limit': NotRequired[int], 'cursor': NotRequired[str], 'videoId': NotRequired[str], 'kind': NotRequired[str] })

Nested35 = TypedDict('Nested35', { 'command': Literal['getHighlights'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested34 })

Nested36 = TypedDict('Nested36', { 'id': str, 'patch': str, 'layoutId': str, 'floorId': str })

Nested37 = TypedDict('Nested37', { 'command': Literal['getGeometry'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested36 })

Nested38 = TypedDict('Nested38', { 'id': str, 'body': 'SearchInput' })

Nested39 = TypedDict('Nested39', { 'command': Literal['findSimilar'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested38 })

Nested40 = TypedDict('Nested40', { 'id': str, 'body': 'CompareInput' })

Nested41 = TypedDict('Nested41', { 'command': Literal['compareEconomy'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested40 })

Nested42 = TypedDict('Nested42', { 'id': str, 'body': 'SimulationInput' })

Nested43 = TypedDict('Nested43', { 'command': Literal['runWhatIf'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested42 })

Nested44 = TypedDict('Nested44', { 'binding': 'Binding', 'target': 'EvidenceRef' })

Nested45 = TypedDict('Nested45', { 'command': Literal['restoreEvidence'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested44 })

Nested46 = TypedDict('Nested46', { 'targetRun': str })

Nested47 = TypedDict('Nested47', { 'command': Literal['cancelRun'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested46 })

Nested48 = TypedDict('Nested48', { 'reason': Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested'] })

Nested49 = TypedDict('Nested49', { 'command': Literal['invalidate'], 'runId': str, 'generation': int, 'policyRevision': str, 'scopeRevision': Union[str, None], 'payload': Nested48 })

Request = Union[Nested23, Nested25, Nested27, Nested29, Nested31, Nested33, Nested35, Nested37, Nested39, Nested41, Nested43, Nested45, Nested47, Nested49]

Sample = TypedDict('Sample', { 'teamId': str, 'samplePolicy': Literal['latest_actual', 'latest_complete', 'exact'], 'startAt': NotRequired[str], 'endAt': NotRequired[str], 'scopeTimeZone': NotRequired[str], 'recent': NotRequired[int], 'seriesIds': NotRequired[list[str]], 'mapInstanceIds': NotRequired[list[str]], 'mapDefinitionIds': NotRequired[list[str]], 'mapVersionIds': NotRequired[list[str]], 'moduleIds': NotRequired[list[str]], 'shareRequirements': NotRequired[bool] })

SampleCounts = TypedDict('SampleCounts', { 'requested': int, 'available': Union[int, None], 'authorized': Union[int, None], 'selected': int, 'processed': int, 'eligible': Union[int, None], 'pending': int, 'failed': int, 'excluded': int })

SearchInput = TypedDict('SearchInput', { 'anchor': 'Anchor', 'scopeRevision': str, 'cutoff': str, 'limitPerTier': NotRequired[int], 'binding': 'Binding' })

Selection = TypedDict('Selection', { 'opponent': 'Sample', 'own': NotRequired['Sample'], 'mode': Literal['opponent', 'independent', 'direct'], 'focus': Literal['general', 'attack', 'defense', 'operator', 'utility', 'economy', 'composition'], 'patches': NotRequired[list[str]], 'sides': NotRequired[list[Literal['attack', 'defense']]], 'competitionIds': NotRequired[list[str]], 'playerIds': NotRequired[list[str]], 'agentIds': NotRequired[list[str]], 'equipmentIds': NotRequired[list[str]], 'features': NotRequired[list[str]], 'snapshotRevision': str, 'region': NotRequired[str], 'season': NotRequired[int], 'abilityIds': NotRequired[list[str]], 'rosterIds': NotRequired[list[str]], 'composition': NotRequired[list[str]], 'roles': NotRequired[list[str]] })

Nested50 = TypedDict('Nested50', { 'metricId': str, 'state': Literal['supported', 'withheld', 'unsupported', 'invalid'], 'reason': NotRequired[str] })

Nested51 = TypedDict('Nested51', { 'metricId': str, 'unit': Literal['players', 'credits', 'metres', 'ms', 'percent', 'charges'], 'original': Union[float, None], 'modified': Union[float, None] })

Nested52 = TypedDict('Nested52', { 'deadlineMs': int, 'readinessPct': float })

Simulation = TypedDict('Simulation', { 'anchor': 'Anchor', 'editRevision': str, 'runId': str, 'baselinePct': Union[float, None], 'editedPct': Union[float, None], 'changePp': Union[float, None], 'draws': Union[int, None], 'intervalPct': Union['Range', None], 'unsupported': list[str], 'assumptions': list[str], 'modelVersion': Union[str, None], 'eligibleMetrics': list[str], 'baselineIntervalPct': NotRequired[Union['Range', None]], 'method': Literal['uniform', 'paired', 'validation_only'], 'diagnostics': NotRequired[list[Nested50]], 'effects': NotRequired[list[Nested51]], 'sensitivity': NotRequired[list[Nested52]], 'scopeRevision': str })

SimulationInput = TypedDict('SimulationInput', { 'anchor': 'Anchor', 'scopeRevision': str, 'editRevision': str, 'edits': list['Edit'], 'timing': NotRequired['Timing'], 'remainingMs': NotRequired[int], 'spike': NotRequired[Literal['carried', 'dropped', 'planted', 'defused', 'detonated']], 'sensitivityDeadlinesMs': NotRequired[list[int]], 'binding': 'Binding', 'baselineDigest': str })

Support = TypedDict('Support', { 'eligible': Union[int, None], 'effective': Union[float, None], 'independentSeries': int, 'maps': Union[int, None], 'rounds': Union[int, None], 'reason': NotRequired[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested']] })

Team = TypedDict('Team', { 'teamId': str, 'name': str, 'region': Union[str, None], 'eligibleSeries': int, 'logo': Union['Asset', None], 'fallbackReason': NotRequired[str], 'identity': 'TeamIdentity' })

TeamIdentity = TypedDict('TeamIdentity', { 'canonicalId': str, 'provider': str, 'providerId': str, 'displayName': str, 'linkRevision': Union[str, None] })

Timing = TypedDict('Timing', { 'earliestMs': int, 'latestMs': int, 'deadlineMs': int, 'delayMs': int, 'method': Literal['uniform', 'paired'], 'draws': NotRequired[int], 'seed': NotRequired[int] })

Versions = TypedDict('Versions', { 'data': str, 'processing': str, 'method': str, 'calculation': str, 'policy': str })

Nested53 = TypedDict('Nested53', { 'startMs': int, 'endMs': int, 'origin': 'Anchor', 'mappingRevision': str })

VideoHighlight = TypedDict('VideoHighlight', { 'videoId': str, 'publisherMs': int, 'highlightId': str, 'kind': str, 'anchor': Union['Anchor', None], 'segment': Union[Nested53, None], 'sourceRevision': str })

Nested54 = TypedDict('Nested54', { 'teamId': str, 'seriesCount': int, 'selectedAnchor': Union['Anchor', None] })

Workspace = TypedDict('Workspace', { 'workspaceId': str, 'scopeRevision': str, 'selection': 'Selection', 'firstAnchor': Union['Anchor', None], 'capabilities': list['Capability'], 'seriesCount': int, 'sampleContexts': list[Nested54], 'cohorts': list['Cohort'], 'members': list['Member'], 'nextCursor': Union[str, None] })
