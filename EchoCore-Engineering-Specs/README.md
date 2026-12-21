# EchoCore | Engineering specifications · Revision 3.2

Start with [the controlling plan](../UIUX%20plan.md) or the [identical 3.2 copy](EchoCore-Implementation-Plan-Revision-3.2.md). [EchoCore-Implementation-Plan.md](EchoCore-Implementation-Plan.md) is the compatibility copy. Keep the three byte-identical. The 3 and 3.1 plans and their change reports are historical references.

## Controlling frontend strategy

**Reuse prevents duplicate development. The full Revision 3.2 specification determines the required depth of every feature.**

**Complete Frontend Reconstruction + Backend Evolution + Validated Functionality Preservation.** Read the [mandatory strategy](../UIUX%20plan.md) before the package sequence. EC-01 establishes complete compositions, responsive behavior and architectural direction before individual feature implementation. Every package carries an eight-field reconstruction record. EC-12 reconciles these records against eleven acceptance dimensions, including safe cleanup. Reuse instructions always concern validated capabilities. Old UI files are migration references.

## Follow the feature sequence

| Stage | Functional sequence | Exit condition |
|---|---|---|
| 0 | EC-00 | The four development checks pass. Production verification remains separate. |
| 1 | EC-01 → EC-02 → EC-04 | Approve complete compositions and frontend architecture before feature work. Then verify entry, grants and a typed result. |
| 2 | EC-03 → EC-06 | Select a real match, inspect an event and return to the same frame. |
| 3 | EC-07 → EC-05 → EC-08 → EC-09 | Inspect a cell, open a finding, follow evidence and test a single change. |
| 4 | EC-10 | Edit the briefing and preview permitted sections. |
| 5 | EC-11 → EC-12 | Verify management, all responsive layouts, reconstruction, cleanup, recovery and regression. |

| File | Purpose |
|---|---|
| [Delivery](Delivery-and-Acceptance.md) · [Graph](Delivery-Graph.json) · [Progress](Progress.md) | Same dependency order, stable package IDs, readiness and recovery. |
| [Endpoint matrix](Endpoint-Matrix.md) | Read the existing service or device result first. Build only missing bindings. |
| [Storage and evidence](Evidence-and-Storage.md) | Schema 017, residency, retention, conditional migrations and separate spatial qualification. |
| [Metrics](Metric-Registry.md) · [JSON](metrics.json) | 46 method definitions including reference-v2 and selected-cell frequency. Existing methods remain the first choice. |
| [OpenAPI](EchoCore.openapi.json) · [Service schema](EchoCore.schema.json) · [Worker schema](Worker.schema.json) | Conditional adapter definitions. Shape declarations in contracts/ are generated independently of the live service. |
| [Trace](EchoCore-Requirements-Traceability.md) · [Change report](EchoCore-Revision-3.2-Change-Report.md) | 124 trace items including seven shared reconstruction requirements and twelve package commitments. |
| [Verification](Verification.txt) · [Manifest](SHA256SUMS.txt) | Specification checks and SHA-256 inventory excluding the manifest itself. |

## Verification

From the repository root, use the approved Python 3.12.8 interpreter. The first check needs only the standard library. The second uses Node with TypeScript stripping and the isolated validator dependencies pinned in checks/spec-ci.yml. Use the matching versioned verifier for each archive.

```powershell
& D:/envs/env/Scripts/python.exe -B EchoCore-Engineering-Specs/verify_revision32.py
& D:/envs/env/Scripts/python.exe -B EchoCore-Engineering-Specs/checks/verify.py
```

Run the versioned 3.1 checker only on the original 3.1 bundle. The checks read specification files and synthetic cases only. EC-00 is pending. Production, Preview, protected data, applications and live providers are outside this review.
