# EchoCore | Engineering specifications · Revision 3.3

Start with [the controlling plan](../UIUX%20plan.md) or the [identical 3.3 copy](EchoCore-Implementation-Plan-Revision-3.3.md). [EchoCore-Implementation-Plan.md](EchoCore-Implementation-Plan.md) is the compatibility copy. Keep the three byte-identical. The 3, 3.1 and [3.2](EchoCore-Implementation-Plan-Revision-3.2.md) plans and their change reports are historical references.

## Current decision

Read the [correction plan](EchoCore-Pre-EC-05-Correction-Plan.md) and [ledger](Progress.md) first. The [implementation history](../docs/echocore/3.2/Progress.md) ends at EC-07. EC-00 passed separately, six of twelve packages are complete and zero of nine corrections are accepted. Stop for owner review. C8 blocks EC-05. The historical 72/78 and release holds remain separate.

## Controlling frontend strategy

**Reuse prevents duplicate development. The full Revision 3.3 specification determines the required depth of every feature.**

**Complete Frontend Reconstruction + Backend Evolution + Validated Functionality Preservation.** Read the [mandatory strategy](../UIUX%20plan.md) before the package sequence. EC-01 establishes complete compositions, responsive behavior and architectural direction before individual feature implementation. Every package carries an eight-field reconstruction record. EC-12 reconciles these records against eleven acceptance dimensions, including safe cleanup. Reuse instructions always concern validated capabilities. Old UI files are migration references.

## Follow the feature sequence

| Stage | Functional sequence | Exit condition |
|---|---|---|
| 0 | EC-00 | The four development checks pass. Production verification remains separate. |
| 1 | EC-01 → EC-02 → EC-04 | Approve complete compositions and frontend architecture before feature work. Then verify entry, grants and a typed result. |
| 2 | EC-03 → EC-06 | Select a real match, inspect an event and return to the same frame. |
| 3 | EC-07 → C0–C8 → EC-05 → EC-08 → EC-09 | Inspect a cell, open a finding, follow evidence and test a single change. |
| 4 | EC-10 | Edit the briefing and preview permitted sections. |
| 5 | EC-11 → EC-12 | Verify management, all responsive layouts, reconstruction, cleanup, recovery and regression. |

| File | Purpose |
|---|---|
| [Delivery](Delivery-and-Acceptance.md) · [Graph](Delivery-Graph.json) · [Progress](Progress.md) | Same dependency order, stable package IDs, readiness and recovery. |
| [Endpoint matrix](Endpoint-Matrix.md) | Read the existing service or device result first. Build only missing bindings. |
| [Storage and evidence](Evidence-and-Storage.md) | 017 baseline, additive team metadata, Supabase Storage, publication, residency and independent spatial qualification. |
| [Metrics](Metric-Registry.md) · [JSON](metrics.json) | 46 method definitions including reference-v2 and selected-cell frequency. Existing methods remain the first choice. |
| [OpenAPI](EchoCore.openapi.json) · [Service schema](EchoCore.schema.json) · [Worker schema](Worker.schema.json) | Conditional adapter definitions. Shape declarations in contracts/ are generated independently of the live service. |
| [Trace](EchoCore-Requirements-Traceability.md) · [Change report](EchoCore-Revision-3.3-Change-Report.md) | 167 trace items including seven shared reconstruction requirements and twelve package commitments. |
| [Verification](Verification.txt) · [Manifest](SHA256SUMS.txt) | Specification checks and SHA-256 inventory excluding the manifest itself. |

## Verification and compatibility

Use [the 3.3 review record](Verification.txt) and SHA256SUMS.txt. The two versioned Python verifiers, historical spec CI and checkpoint pins belong to the matching earlier images. Keep the 3.2.0 wire catalog and 46 metric definitions stable. A 3.3 execution reader and revised browser assertions are subsequent C0 and C8 work. Do not run older verifiers against revised files or change archived evidence to obtain a pass.
