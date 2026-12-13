# Match Room

Phase 0 feasibility project for historical VALORANT scouting. [Resume development](PROGRESS.md) or review the [plan](MASTER_PLAN.md), [verification gaps](KNOWN_ISSUES.md) and [measurements](BENCHMARKS.md). The original planning documents are preserved. Read the [Phase 0 checkpoint report](docs/phase-0.md), [workload results](docs/capacity.md) and [network and storage results](docs/resources.md).

## Local Windows setup

Use PowerShell from this folder. PyCharm project and module SDKs must agree. Inspect the interpreter before installation. Keep the existing isolated Python 3.12 SDK. For an already configured checkout, skip installation and start the database with `scripts.local setup`. Reuse installed Node 22.12 or 24, npm, Git, uv and Edge. No provider key is needed for the local workflow.

```powershell
$py = 'D:\envs\env\Scripts\python.exe'
Get-Content .idea\misc.xml, .idea\*.iml
& $py -B -c "import sys; print(sys.executable); assert sys.prefix != sys.base_prefix and sys.version_info[:2] == (3,12)"
if ($LASTEXITCODE) { throw 'Verify the SDK before continuing' }
$env:PYTHONDONTWRITEBYTECODE='1'
$env:PYTHONUTF8='1'
$env:UV_CACHE_DIR='D:\ValorantIntelligenceData\cache\uv'
$env:npm_config_cache='D:\ValorantIntelligenceData\cache\npm'
$env:TEMP='D:\ValorantIntelligenceData\temporary'
New-Item -ItemType Directory -Force -Path $env:TEMP | Out-Null
$env:TMP=$env:TEMP
$env:PLAYWRIGHT_BROWSERS_PATH='D:\ValorantIntelligenceData\cache\playwright'
.\scripts\install-postgres.ps1
uv pip install --python $py -r requirements-dev.txt
uv pip check --python $py
npm.cmd --prefix frontend ci
& $py -B -m scripts.local setup
& $py -B -m scripts.local check
& $py -B -m scripts.reference
if (!(Test-Path 'D:\ValorantIntelligenceData\developer.private')) { & $py -B -m scripts.code }
if (!(Test-Path 'D:\ValorantIntelligenceData\browser.private')) { & $py -B -m scripts.code browser }
& $py -B -m scripts.validate
& $py -B -m pytest -q
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run build
& $py -B -m scripts.startup
npm.cmd --prefix frontend run e2e
```

The installer uses the [EDB Windows archive](https://www.enterprisedb.com/download-postgresql-binaries) and checks its SHA-256. Setup creates private credentials and a dedicated PostgreSQL 17.12 cluster on 127.0.0.1 port 55439. Only use this data directory for Match Room. Retain the generated private D:/ValorantIntelligenceData/.env and use .env.example solely for names and optional values. The application connects with the limited match_app role. Configuration failures stop startup. Keep third-party keys out of Vite.

Run `& $py -B main.py` and `npm.cmd --prefix frontend run dev` in separate terminals with the settings above. Open http://127.0.0.1:5173 in Edge. Sign in privately using the seven-day code in `D:\ValorantIntelligenceData\developer.private`. Keep the contents out of chat, console logs and the repository. If expired, issue a fresh code with `& $py -B -m scripts.code newlabel`. The Vite proxy forwards /api/v1/health to FastAPI on 8042. Stop each terminal with Ctrl+C and run `& $py -B -m scripts.local stop`. The setup command restarts the database. Use `scripts.local up` to apply pending migrations. `scripts.local down` removes the latest migration and its data, so use an empty test database or back up the dedicated cluster first.

Only eligible participants may use the [GRID Starter source](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/main/LICENSE.md) for this project during the hackathon. Keep it on D: and disable use immediately on loss of eligibility with GRID_DISABLED=1. The default stop time is the scheduled judging end. Keep all derived data private. This repository does not ship source records. No external AI calls or production deployments are enabled.

## What to test

Choose a team and match. Each map appears only after its round wins agree with the valid GRID metadata. Change the map, select a round, click an elimination and switch between the earlier and later recorded states. Scrub measured position samples in the observation window. No intermediate movement is generated. Numbers use the source coordinates, and a missing location stays unknown. Use the reference job to check browser-independent processing and a separate VCT Reference series window. See the [preview and rollback runbook](docs/preview.md).

## Reproduce measurements

Start with the setup above. Stop the application processes before tests so the integration suite owns its local listeners and queue. Keep the dedicated PostgreSQL cluster running. The first source requests need outbound GitHub access. The reference tests use public VCT Reference and Valorant-API data. GitHub authentication is optional. The test-only browser code can be recreated with a fresh label and the matching Playwright path after expiration.

```powershell
& $py -B -m benchmarks.acquisition
& $py -B -m benchmarks.resume
& $py -B -m benchmarks.correctness
& $py -B -m benchmarks.runtime
& $py -B -m scripts.package --download
& $py -B -m benchmarks.transfer
& $py -B -m benchmarks.capacity --resume --repeats 6
& $py -B -m benchmarks.navigation
& $py -B -m benchmarks.report
& $py -B -m benchmarks.resources
& $py -B -m scripts.artifacts
& $py -B -m scripts.validate
```

The resource report reads a completed two-step reference job from the browser test. The artifact check compares the local build and current preview input ZIP with the configured exclusions. The capacity harness saves each verified cold/warm pair and each full incremental sequence. Omit `--resume` for a fresh run with an archived previous result. Run transfers before capacity to isolate network measurements. The local report covers six representative modules, including preprocessing and serialization. The chart-free time windows in this slice expose the actual observation rows. Full calibrated tactical visualization remains later work.

All detailed measurements, including result digests and private source objects, remain in D:/ValorantIntelligenceData. Never put the whole working directory in a deployment. The local package check uses only the positive entries in .vercelignore. Provider-reported CPU, hosted package size and Supabase traffic require [preview validation](docs/preview.md).
