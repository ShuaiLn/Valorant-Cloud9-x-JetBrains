# Generated shape declarations. Validate all constraints against the matching JSON Schema.

from typing import Literal, TypedDict, NotRequired

from typing import Union

Asset = TypedDict('Asset', { 'assetId': str, 'digest': str, 'revision': str, 'expiresAt': str, 'widthPx': int, 'heightPx': int, 'variant': Literal['light', 'dark', 'neutral'] })

Map = TypedDict('Map', { 'mapId': str, 'patch': str, 'layoutId': str, 'thumbnail': Union['Asset', None], 'fallbackReason': NotRequired[str], 'mapDefinitionId': str, 'mapVersionId': Union[str, None], 'mapName': str })

Team = TypedDict('Team', { 'teamId': str, 'name': str, 'region': Union[str, None], 'eligibleSeries': int, 'logo': Union['Asset', None], 'fallbackReason': NotRequired[str], 'identity': 'TeamIdentity' })

Provenance = TypedDict('Provenance', { 'origin': Literal['authorized_server', 'approved_public', 'authorized_projection'], 'asOf': str, 'revision': str, 'methodVersion': str, 'policyRevision': str, 'schemaVersion': str, 'expiresAt': str, 'correlationId': str })

Sample = TypedDict('Sample', { 'teamId': str, 'samplePolicy': Literal['latest_actual', 'latest_complete', 'exact'], 'startAt': NotRequired[str], 'endAt': NotRequired[str], 'scopeTimeZone': NotRequired[str], 'recent': NotRequired[int], 'seriesIds': NotRequired[list[str]], 'mapInstanceIds': NotRequired[list[str]], 'mapDefinitionIds': NotRequired[list[str]], 'mapVersionIds': NotRequired[list[str]], 'moduleIds': NotRequired[list[str]], 'shareRequirements': NotRequired[bool] })

Selection = TypedDict('Selection', { 'opponent': 'Sample', 'own': NotRequired['Sample'], 'mode': Literal['opponent', 'independent', 'direct'], 'focus': Literal['general', 'attack', 'defense', 'operator', 'utility', 'economy', 'composition'], 'patches': NotRequired[list[str]], 'sides': NotRequired[list[Literal['attack', 'defense']]], 'competitionIds': NotRequired[list[str]], 'playerIds': NotRequired[list[str]], 'agentIds': NotRequired[list[str]], 'equipmentIds': NotRequired[list[str]], 'features': NotRequired[list[str]], 'snapshotRevision': str, 'region': NotRequired[str], 'season': NotRequired[int], 'abilityIds': NotRequired[list[str]], 'rosterIds': NotRequired[list[str]], 'composition': NotRequired[list[str]], 'roles': NotRequired[list[str]] })

Capability = TypedDict('Capability', { 'feature': str, 'status': Literal['complete', 'partial', 'insufficient', 'unsupported', 'unresolved'], 'usable': int, 'total': int, 'reason': NotRequired[str] })

Anchor = TypedDict('Anchor', { 'seriesId': str, 'mapInstanceId': str, 'mapId': Union[str, None], 'patch': Union[str, None], 'round': int, 'timeMs': int, 'eventId': str, 'ordinal': int, 'sourceRevision': str, 'tickNs': str, 'map': 'MapIdentity' })

Nested1 = TypedDict('Nested1', { 'teamId': str, 'seriesCount': int, 'selectedAnchor': Union['Anchor', None] })

Workspace = TypedDict('Workspace', { 'workspaceId': str, 'scopeRevision': str, 'selection': 'Selection', 'firstAnchor': Union['Anchor', None], 'capabilities': list['Capability'], 'seriesCount': int, 'sampleContexts': list[Nested1], 'cohorts': list['Cohort'], 'members': list['Member'], 'nextCursor': Union[str, None] })

Point = TypedDict('Point', { 'x': float, 'y': float, 'floorId': str })

Polygon = TypedDict('Polygon', { 'outer': list['Point'], 'holes': list[list['Point']] })

Range = TypedDict('Range', { 'low': float, 'high': float })

Dimension = TypedDict('Dimension', { 'name': Literal['impact', 'evidence', 'frequency', 'relevance', 'quality'], 'rawName': str, 'raw': 'MetricValue', 'value': Union[float, None], 'weightPct': float, 'normalization': str, 'contribution': Union[float, None], 'missingReason': Union[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested'], None], 'opportunity': 'Opportunity', 'support': 'Support', 'coverage': list['Coverage'], 'exclusions': 'Exclusions', 'interval': Union['ConfidenceInterval', None], 'intervalReason': Union[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested'], None], 'methodVersion': str, 'calculationVersion': str })

Finding = TypedDict('Finding', { 'findingId': str, 'binding': 'Binding', 'category': str, 'kind': Literal['single', 'recurring', 'observation'], 'title': str, 'summary': str, 'teamId': str, 'recurring': bool, 'occurrences': int, 'metric': 'MetricValue', 'normalized': Union[float, None], 'impactPp': Union[float, None], 'sufficiency': Literal['eligible', 'descriptive', 'insufficient', 'partial'], 'score': Union['FindingScore', None], 'rankingEligible': bool, 'exclusionReasons': list[str], 'destination': 'Destination', 'primary': 'EvidenceRef', 'provenance': 'Provenance', 'opportunity': 'Opportunity', 'support': 'Support', 'coverage': list['Coverage'], 'exclusions': 'Exclusions', 'interval': Union['ConfidenceInterval', None], 'intervalReason': Union[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested'], None], 'methodVersion': str, 'calculationVersion': str })

Highlight = TypedDict('Highlight', { 'anchor': 'Anchor', 'kind': str, 'endMs': NotRequired[int], 'source': Literal['observed', 'derived', 'estimated'], 'importance': Literal['selected', 'objective', 'elimination', 'contextual', 'minor'], 'eventId': str })

Episode = TypedDict('Episode', { 'anchor': 'Anchor', 'similarity': float, 'support': float, 'tier': Literal['strict', 'exploratory', 'incomplete'], 'seriesEnd': str })

Buy = TypedDict('Buy', { 'payerId': str, 'recipientId': str, 'itemId': str, 'quantity': int, 'slot': str })

Basket = TypedDict('Basket', { 'items': list['Buy'], 'budgetCredits': NotRequired[int], 'priceRevision': str })

Cost = TypedDict('Cost', { 'valid': bool, 'spendCredits': Union[int, None], 'remainingCredits': Union[int, None], 'loadoutCredits': Union[int, None], 'reasons': list[str] })

Nested2 = TypedDict('Nested2', { 'abilityId': str, 'remaining': int })

Edit = TypedDict('Edit', { 'playerId': str, 'alive': NotRequired[bool], 'position': NotRequired['Point'], 'credits': NotRequired[int], 'equipment': NotRequired[list[str]], 'charges': NotRequired[list[Nested2]] })

Timing = TypedDict('Timing', { 'earliestMs': int, 'latestMs': int, 'deadlineMs': int, 'delayMs': int, 'method': Literal['uniform', 'paired'], 'draws': NotRequired[int], 'seed': NotRequired[int] })

Nested3 = TypedDict('Nested3', { 'metricId': str, 'state': Literal['supported', 'withheld', 'unsupported', 'invalid'], 'reason': NotRequired[str] })

Nested4 = TypedDict('Nested4', { 'metricId': str, 'unit': Literal['players', 'credits', 'metres', 'ms', 'percent', 'charges'], 'original': Union[float, None], 'modified': Union[float, None] })

Nested5 = TypedDict('Nested5', { 'deadlineMs': int, 'readinessPct': float })

Simulation = TypedDict('Simulation', { 'anchor': 'Anchor', 'editRevision': str, 'runId': str, 'baselinePct': Union[float, None], 'editedPct': Union[float, None], 'changePp': Union[float, None], 'draws': Union[int, None], 'intervalPct': Union['Range', None], 'unsupported': list[str], 'assumptions': list[str], 'modelVersion': Union[str, None], 'eligibleMetrics': list[str], 'baselineIntervalPct': NotRequired[Union['Range', None]], 'method': Literal['uniform', 'paired', 'validation_only'], 'diagnostics': NotRequired[list[Nested3]], 'effects': NotRequired[list[Nested4]], 'sensitivity': NotRequired[list[Nested5]], 'scopeRevision': str })

Section = TypedDict('Section', { 'sectionId': str, 'findingId': NotRequired[str], 'note': NotRequired[str], 'evidenceId': NotRequired[str], 'sourceBinding': NotRequired['Binding'] })

Ticket = TypedDict('Ticket', { 'jobId': str, 'status': 'JobState', 'revision': str, 'pollAfterMs': int, 'operation': Literal['findSimilar', 'compareEconomy', 'runWhatIf', 'exportBriefing'], 'scopeRevision': str })

Problem = TypedDict('Problem', { 'code': Literal['INVALID_REQUEST', 'SESSION_REQUIRED', 'DENIED', 'NOT_FOUND', 'REVISION_CONFLICT', 'EXPIRED', 'INVALID_INPUT', 'RATE_LIMIT', 'INTERNAL', 'TEMPORARY'], 'correlationId': str, 'message': str, 'retryable': bool, 'field': NotRequired[str], 'retryAfterMs': NotRequired[int], 'limitation': NotRequired[Literal['unsupported', 'insufficient', 'invalid', 'denied', 'budget', 'temporary', 'missing', 'stale', 'expired']] })

DirectoryPage = TypedDict('DirectoryPage', { 'teams': list['Team'], 'maps': list['Map'], 'nextCursor': Union[str, None] })

Preview = TypedDict('Preview', { 'capabilities': list['Capability'], 'eligibleSeries': int, 'warnings': list[str], 'selectionRevision': str, 'counts': list['SampleCounts'] })

RankingPage = TypedDict('RankingPage', { 'items': list['Finding'], 'nextCursor': Union[str, None], 'rankingRevision': str, 'lane': Literal['priorities', 'single', 'recurring', 'observations'], 'binding': 'Binding', 'final': bool, 'eligibleCount': int })

Detail = TypedDict('Detail', { 'finding': 'Finding', 'evidence': list['EvidenceRef'], 'nextCursor': Union[str, None], 'binding': 'Binding' })

HighlightsPage = TypedDict('HighlightsPage', { 'items': list['Highlight'], 'nextCursor': Union[str, None], 'scopeRevision': str, 'videoItems': list['VideoHighlight'] })

Geometry = TypedDict('Geometry', { 'mapId': str, 'layoutId': str, 'patch': str, 'floorId': str, 'basis': Literal['source_xy', 'metres'], 'status': Literal['verified', 'approximate', 'raw'], 'affine': Union[list[float], None], 'walkable': list['Polygon'], 'walls': list['Polygon'], 'registrationRevision': str, 'maxErrorM': Union[float, None], 'mapDefinitionId': str, 'mapVersionId': Union[str, None] })

Matches = TypedDict('Matches', { 'items': list['Episode'], 'excluded': int, 'scopeRevision': str })

Comparison = TypedDict('Comparison', { 'original': 'Cost', 'modified': 'Cost', 'scopeRevision': str })

Nested6 = TypedDict('Nested6', { 'sectionId': str, 'reason': str })

Projection = TypedDict('Projection', { 'projectionId': str, 'digest': str, 'accepted': list[str], 'omissions': list[Nested6], 'expiresAt': str, 'binding': 'Binding' })

Export = TypedDict('Export', { 'downloadId': str, 'digest': str, 'expiresAt': str })

SearchInput = TypedDict('SearchInput', { 'anchor': 'Anchor', 'scopeRevision': str, 'cutoff': str, 'limitPerTier': NotRequired[int], 'binding': 'Binding' })

CompareInput = TypedDict('CompareInput', { 'anchor': 'Anchor', 'scopeRevision': str, 'original': 'Basket', 'modified': 'Basket', 'binding': 'Binding' })

SimulationInput = TypedDict('SimulationInput', { 'anchor': 'Anchor', 'scopeRevision': str, 'editRevision': str, 'edits': list['Edit'], 'timing': NotRequired['Timing'], 'remainingMs': NotRequired[int], 'spike': NotRequired[Literal['carried', 'dropped', 'planted', 'defused', 'detonated']], 'sensitivityDeadlinesMs': NotRequired[list[int]], 'binding': 'Binding', 'baselineDigest': str })

PreviewInput = TypedDict('PreviewInput', { 'workspaceId': str, 'scopeRevision': str, 'sections': list['Section'], 'paper': Literal['A4', 'Letter'], 'rankingRevision': str, 'sampleRevisions': list[str], 'versions': 'Versions' })

ExportInput = TypedDict('ExportInput', { 'projectionId': str, 'digest': str, 'format': Literal['html', 'pdf'] })

Role = Literal['Administrator', 'Participant']

TeamIdentity = TypedDict('TeamIdentity', { 'canonicalId': str, 'provider': str, 'providerId': str, 'displayName': str, 'linkRevision': Union[str, None] })

MapIdentity = TypedDict('MapIdentity', { 'seriesId': str, 'mapDefinitionId': Union[str, None], 'mapVersionId': Union[str, None], 'mapInstanceId': str, 'mapName': Union[str, None], 'patchVersion': Union[str, None], 'spatialAlignmentStatus': Literal['verified', 'approximate', 'raw', 'unknown'], 'missingReason': NotRequired[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested']] })

Versions = TypedDict('Versions', { 'data': str, 'processing': str, 'method': str, 'calculation': str, 'policy': str })

Binding = TypedDict('Binding', { 'workspaceId': str, 'scopeRevision': str, 'sampleRevisions': list[str], 'rankingRevision': str, 'versions': 'Versions' })

MetricValue = TypedDict('MetricValue', { 'value': Union[float, None], 'unit': Literal['count', 'ratio', 'percent', 'pp', 'ms', 'seconds', 'metres', 'credits', 'points', 'effective_series'], 'missingReason': Union[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested'], None] })

Opportunity = TypedDict('Opportunity', { 'definition': str, 'unit': Literal['player_round', 'team_round', 'series', 'map', 'team_map', 'holder_life', 'life', 'event', 'window', 'connection'], 'count': Union[int, None], 'denominator': Union[int, None], 'reason': NotRequired[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested']] })

Support = TypedDict('Support', { 'eligible': Union[int, None], 'effective': Union[float, None], 'independentSeries': int, 'maps': Union[int, None], 'rounds': Union[int, None], 'reason': NotRequired[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested']] })

Coverage = TypedDict('Coverage', { 'requirement': str, 'observed': Union[int, None], 'expected': Union[int, None], 'requiredPct': Union[float, None], 'measuredPct': Union[float, None], 'reason': NotRequired[Literal['unknown', 'unavailable', 'unsupported', 'absent', 'insufficient', 'invalid', 'excluded', 'not_applicable', 'withheld', 'partial', 'conflict', 'expired', 'denied', 'untested']] })

Nested7 = TypedDict('Nested7', { 'code': str, 'count': int })

Exclusions = TypedDict('Exclusions', { 'total': int, 'overlap': Literal['disjoint', 'overlapping'], 'reasons': list[Nested7] })

ConfidenceInterval = TypedDict('ConfidenceInterval', { 'quantity': str, 'unit': Literal['count', 'ratio', 'percent', 'pp', 'ms', 'seconds', 'metres', 'credits', 'points', 'effective_series'], 'low': float, 'high': float, 'levelPct': float, 'method': str, 'cluster': Literal['series'], 'methodVersion': str })

Nested8 = TypedDict('Nested8', { 'mask': str, 'rank': Union[int, None] })

FindingScore = TypedDict('FindingScore', { 'findingId': str, 'methodVersion': str, 'rankingRevision': str, 'dimensions': list['Dimension'], 'available': list[Literal['impact', 'evidence', 'frequency', 'relevance', 'quality']], 'missing': list[Literal['impact', 'evidence', 'frequency', 'relevance', 'quality']], 'availableWeightPct': float, 'missingWeightPct': float, 'lower': float, 'upper': float, 'rankingScore': Union[float, None], 'completeness': int, 'eligible': bool, 'exclusionReasons': list[str], 'effectiveSupport': Union[float, None], 'coverage': list['Coverage'], 'uncertainty': Union['ConfidenceInterval', None], 'sensitivity': Union[list[Nested8], None], 'rank': Union[int, None] })

EvidenceRef = TypedDict('EvidenceRef', { 'evidenceId': str, 'findingId': str, 'binding': 'Binding', 'anchor': 'Anchor', 'playerIds': list[str], 'kind': Literal['support', 'counterexample', 'observation'], 'source': str, 'summary': Union[str, None], 'alignmentRequired': bool, 'availability': Literal['ready', 'compact', 'reload', 'missing', 'expired', 'denied'], 'expiresAt': str })

Nested9 = TypedDict('Nested9', { 'field': str, 'value': str })

Destination = TypedDict('Destination', { 'mappingVersion': str, 'primary': Literal['match', 'team', 'opponent', 'player', 'agents', 'utility', 'operator', 'spike', 'economy'], 'related': list[str], 'teamId': str, 'playerIds': list[str], 'filters': list[Nested9], 'metric': Union[str, None], 'chart': Union[str, None], 'startMs': Union[int, None], 'endMs': Union[int, None] })

SampleCounts = TypedDict('SampleCounts', { 'requested': int, 'available': Union[int, None], 'authorized': Union[int, None], 'selected': int, 'processed': int, 'eligible': Union[int, None], 'pending': int, 'failed': int, 'excluded': int })

Cohort = TypedDict('Cohort', { 'cohortId': str, 'sampleId': str, 'sampleRevision': str, 'teamId': str, 'criteria': 'Sample', 'mode': Literal['opponent', 'independent', 'direct'], 'counts': 'SampleCounts', 'versions': 'Versions', 'coverage': list['Coverage'] })

Member = TypedDict('Member', { 'cohortId': str, 'sampleId': str, 'sampleRevision': str, 'seriesId': str, 'map': Union['MapIdentity', None], 'order': int, 'startedAt': str, 'included': bool, 'processing': Literal['pending', 'processed', 'failed', 'excluded'], 'eligible': Union[bool, None], 'reasons': list[str], 'versions': 'Versions', 'coverage': list['Coverage'] })

Nested10 = TypedDict('Nested10', { 'startMs': int, 'endMs': int, 'origin': 'Anchor', 'mappingRevision': str })

VideoHighlight = TypedDict('VideoHighlight', { 'videoId': str, 'publisherMs': int, 'highlightId': str, 'kind': str, 'anchor': Union['Anchor', None], 'segment': Union[Nested10, None], 'sourceRevision': str })

Nested11 = TypedDict('Nested11', { 'operation': Literal['findSimilar'], 'result': 'Matches' })

Nested12 = TypedDict('Nested12', { 'operation': Literal['compareEconomy'], 'result': 'Comparison' })

Nested13 = TypedDict('Nested13', { 'operation': Literal['runWhatIf'], 'result': 'Simulation' })

Nested14 = TypedDict('Nested14', { 'operation': Literal['exportBriefing'], 'result': 'Export' })

JobPayload = Union[Nested11, Nested12, Nested13, Nested14]

JobState = Literal['QUEUED', 'FETCHING', 'VERIFYING', 'PROCESSING', 'ANALYZING', 'WAITING_RETRY', 'PAUSED_BUDGET', 'COMPLETED', 'PARTIALLY_COMPLETED', 'CANCELLED', 'FAILED']

Nested15 = TypedDict('Nested15', { 'resultId': str, 'step': int, 'payload': 'JobPayload' })

JobResult = TypedDict('JobResult', { 'jobId': str, 'operation': Literal['findSimilar', 'compareEconomy', 'runWhatIf', 'exportBriefing'], 'scopeRevision': str, 'workspaceId': str, 'resultRevision': str, 'state': 'JobState', 'phase': str, 'reason': Union[str, None], 'completed': int, 'pending': Union[int, None], 'total': Union[int, None], 'partialAvailable': bool, 'completeEvidence': bool, 'retryable': bool, 'retryAt': Union[str, None], 'canCancel': bool, 'action': Literal['wait', 'retry', 'cancel', 'renew', 'review', 'none'], 'budget': Literal['reserved', 'paused', 'released', 'reconciled', 'unknown'], 'items': list[Nested15], 'nextCursor': Union[str, None] })
