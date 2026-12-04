$ErrorActionPreference = 'Stop'

$root = Join-Path $env:LOCALAPPDATA 'EcommersMySQL'
$config = Join-Path $root 'my.ini'
$server = 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe'

if (-not (Test-Path -LiteralPath $config)) {
  throw "Local MySQL configuration not found: $config"
}
if (-not (Test-Path -LiteralPath $server)) {
  throw "MySQL server executable not found: $server"
}

$listener = Get-NetTCPConnection -State Listen -LocalPort 3307 -ErrorAction SilentlyContinue
if ($listener) {
  Write-Output 'Local MySQL is already listening on port 3307.'
  exit 0
}

& $server "--defaults-file=$config" --console
if ($LASTEXITCODE -ne 0) {
  throw "Local MySQL exited with code $LASTEXITCODE"
}
