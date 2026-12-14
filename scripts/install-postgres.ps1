New-Item -ItemType Directory -Path D:\ValorantIntelligenceData\cache -Force | Out-Null
$ErrorActionPreference='Stop'
$root='D:\ValorantIntelligenceData'
$zip="$root\cache\postgresql-17.12-4-windows-x64-binaries.zip"
if (!(Test-Path "$root\pgsql\bin\postgres.exe")) {
curl.exe -fSLs --retry 2 --max-time 480 -o $zip https://get.enterprisedb.com/postgresql/postgresql-17.12-4-windows-x64-binaries.zip
if ($LASTEXITCODE -or (Get-FileHash -Algorithm SHA256 -LiteralPath $zip).Hash -ne 'a8cc32b7b87f849fe02f53a07a08f5f3fea1941bd607d347f1454e0502806a08') {throw 'PostgreSQL download or SHA256 mismatch'}
tar.exe -xf $zip -C $root pgsql/bin pgsql/share pgsql/lib
if ($LASTEXITCODE) {throw 'Archive extraction failed'}
}
& "$root\pgsql\bin\postgres.exe" --version
