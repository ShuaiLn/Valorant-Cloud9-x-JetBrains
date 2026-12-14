# Phase 4 management and recovery

Use the verified PyCharm SDK from the project root. The following commands are local.

    python -B -m scripts.validate --revision 4.2
    python -B -m scripts.validate --revision 5.0
    python -B -m pytest -q tests/test_revision.py tests/test_foundation.py -k "revision or handoff or drift or blocker"
    python -B -m scripts.health 4G preview
    python -B -m scripts.recovery

Revision 4.2 checks the pinned original 3E archive on D:, CRCs, membership, earlier archives, captures and original Preview inputs without loading settings. To compare a restored directory, add --restore followed by that directory. Validate the exact ZIP before extracting to an empty directory. Preserve the separate approved review ZIP and checksums in D:/ValorantIntelligenceData/checkpoints. The legacy checkpoint program remains exclusive to its own original tree and private configuration.

Revision 5.0 checks the frozen projection, contract hashes, I3 route inventory, approved work graph and current status. The immutable [review matrix](revision-5-trace.csv) joins the [implementation overlay](phase-4.json) by package, e.g. WP-4H → 4H. The matrix retains the original line offsets and dispositions. Baseline hashes protect planning records, source texts, migrations and aliases. Active document entries append below Phase 4 operations. Never regenerate baseline hashes to clear an unexpected difference. The private recovery ZIP and sidecar protect live evidence. An independent trusted copy of the digest is needed to detect coordinated replacement.

Use the [health records](phase-4-health.json) for release review. Each package inherits its prerequisite observations. The health command lists unknowns, worst required state and individual findings. Exit 1 with a report means release withheld, including missing observations. Review current build, grant, configuration, dependency versions and expirations before relying on a pass. Append observations with distinct IDs, dated evidence and retest links. A management check alone cannot authorize application release.

After all six files and the overlay agree, validate VERIFYING before promoting, revalidate and run scripts.recovery --create once. This command uses the existing private leak scanner, never prints values and refuses replacement. Compare with scripts.recovery and restore separately from databases, reservations, settings and licensed caches. To resume an interrupted handoff, verify the last coherent archive, compare changes and restore missing members in a separate working directory. Never merge an incomplete transition into an earlier proof.

4H covers REQ-MGMT-001 through 011 for this handoff and REQ-REVIEW-007. E2E-31 reads the real current resume point. E2E-32 through 34 mutate headers, totals and IDs. E2E-35 exercises a mutable reopening. E2E-41 compares both eras and frozen aliases. E2E-64 injects a regression into a disposable graph with 22 frozen results. Later integration scenarios remain assigned to their original packages.
