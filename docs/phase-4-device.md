# 4E · Protected on-device replay

December 13, 2026 · [Original blocked handoff](phase-4-replay.md) · [Build and capture hashes](phase-4-device.json) · [PyCharm inspections](jetbrains-evidence/4E-device.json)

## Permission and scope

The owner's amendment permits a hosted interface with local execution. Sections 2, 3, 4 and 6 of the [Cloud9 Starter license](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/af2355877299e99b27e247951415e6fb5a40fc82/LICENSE.md) permit eligible participant project use, direct loading and presentation of project outputs to judges. This is a personal, revocable grant. It gives no general redistribution, hosting, training or independent judge download clearance. Preserve copyright and attribution. Keep credentials server-side. Access-code authentication is separate from the participant's eligibility declaration. It cannot verify enrollment. Restrict access codes to authorized audiences, use a private profile, and stop immediately if rights change. The license cutoff is February 3, 2027 at 23:00 UTC or earlier loss of rights. GRID_DISABLED prevents new grants. Existing device access expires within five minutes. Production and independent judging remain separate gates.

Open Match Center → Match Replay → Open device workspace. Confirm eligibility, load the source directory, filter by event, team or ID and load one series. Manual import accepts the exact compressed source matched to the verified directory. It needs the directory and roster metadata online or cached. First use needs network access. Reopening a cached match needs a valid session. Cancel and reopen to rebuild the index from the verified compressed source. Delete device cache clears this access code's IndexedDB records. Browser site-data deletion remains available after access expires.

## Processing and limits

Anonymous credential-free, no-referrer reads use only the pinned official GitHub tree and raw hosts. Validate file shape, size, Git blob digest, license pin, series, valid session and finished map membership before indexing. No bulk event fetch. A worker runs the locked fzstd 0.1.1 streaming decoder in 16 KiB steps. Edge 159 lacked native Zstandard support. No remote code or external WebAssembly is required. Streaming UTF-8 parsing limits individual lines to 8 MiB and expanded input to 1 GiB. Conflicting or unverified duplicate identifiers fail closed. Feed order controls state. Reversed clocks split state and retain conflicting order. Browser and API reuse Replay, Snapshot, raw point projection and field validity semantics. A round buffer supplies signed offsets, timeline windows, local counts and tactical evidence.

IndexedDB holds encrypted, per-code, per-origin metadata, one compressed source and independently compressed round partitions. AES-GCM authenticates version, record and expiry. Non-provider key material is derived from the authenticated owner and never stored with ciphertext. The manifest is committed last. A new series replaces the previous index. Cache cap 96 MiB, active retention 24 hours or less, expired entries removed on access. Browser quota eviction remains possible. Worker caps of 18 requests and 32 MiB apply per workspace. CPU, browser storage and bandwidth belong to the participant's device. No raw, reconstructable or selected match data is sent to the application during device replay. Ordinary site session checks and job polling continue.

## Real acceptance

Build dpl_AxSJm2MG7qBdCmD5ZSQR7gsvsaqN · 61 files, 535,580 input bytes, ZIP 169,344 bytes, estimated function 38,695,667 bytes. The local and protected Edge 159.0.4402.55 runs used the same pinned source and one three-map series. Each traversed 61 rounds and 78 windows, 5,389 events, 53,890 participant lanes and 841 gaps. Compared a SHA-256 stream of map, round, event, native tick, precision, ordering fields, type, participant identity, life, positions, health, armor and statuses against the independently extracted private Python projection. Both matched. This comparison does not certify every optional field. Six playback cycles, keyboard access, both widths, three appearance modes, malformed file denial, interrupted processing, cache recovery, import, reload and deletion passed. Both network guards observed zero violations. Each made six direct CORS reads including exactly one event download. Total source bodies 7,673,702 bytes. Cache ciphertext 9,633,945 bytes. Peak replay page 283,031 bytes.

| Measurement | Local | Protected Preview |
| --- | ---: | ---: |
| Directory / acquisition and indexing ms | 1,534 / 5,058 | 1,713 / 4,998 |
| Workspace reopen including access ms | 337 | 607 |
| Browser traversal ms | 7,867 | 7,473 |
| Round change median / maximum ms including automation | 59 / 73 | 58 / 103 |
| Sampled JavaScript heap peak bytes | 68,562,638 | 45,334,227 |
| Aggregate browser and harness process RSS peak bytes | 1,180,614,656 | 1,064,570,880 |
| Aggregate sampled process CPU seconds including repeated imports | 43.031 | 44.406 |
| Three access checks median ms | 6.363 | 158.324 |
| Server sampled RSS peak bytes on those checks | 87,486,464 | 83,128,320 |

Summed desktop process memory includes the browser, automation and shared pages. It is distinct from function RSS. The slowest protected round transition exceeded 100 ms end-to-end by 3 ms, including automation and IndexedDB. This is not a pure render measurement. Protected access returned 216 bytes with process CPU 4.459–5.543 ms. Database allocation change zero on both targets. Platform Active CPU unavailable. Use existing 4I reserves. No infrastructure upgrade indicated by access checks. Other browsers, very large inputs and independent non-participant access are unverified. No interpolation, unsupported map overlays or causal claims.

## Reproduction

Use scripts.verify_device on the restored 002 archive. Run benchmarks.device_scope api and protected for authenticated costs, and benchmarks.device local and preview for separate browser runs with the approved SDK and source grant. Local requires both project servers. Keep private captures on D:. Existing source archives and the earlier blocked record are unchanged. The validator retains the original 4H checker bytes and now validates prior blocked transitions separately. PyCharm Code → Inspect Code on the worker, decoder, Device and delivery helper reported zero decoder or worker findings and six control-flow or typing findings across the other files. No manual IDE activity inferred.
