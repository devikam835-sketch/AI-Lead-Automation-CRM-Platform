# Expose local Django (port 8000) via Cloudflare quick tunnel.
# KEEP THIS WINDOW OPEN — closing it stops the tunnel (Cloudflare Error 1033).

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$TunnelUrlFile = Join-Path $ProjectRoot "tunnel-url.txt"
$LogFile = Join-Path $ProjectRoot "tunnel.log"

function Resolve-Cloudflared {
    $cmd = Get-Command cloudflared -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }

    $candidates = @(
        "C:\Program Files\cloudflared\cloudflared.exe",
        "C:\Program Files (x86)\cloudflared\cloudflared.exe",
        "$env:LOCALAPPDATA\cloudflared\cloudflared.exe"
    )
    foreach ($path in $candidates) {
        if (Test-Path $path) { return $path }
    }
    return $null
}

Write-Host "=== Cloudflare Tunnel for Django ===" -ForegroundColor Cyan
Write-Host "Target: http://127.0.0.1:8000" -ForegroundColor Gray
Write-Host "Start Django first: scripts\start-backend.ps1" -ForegroundColor Yellow
Write-Host ""

$cloudflaredPath = Resolve-Cloudflared
if (-not $cloudflaredPath) {
    Write-Host "cloudflared not found. Install it (run PowerShell as Administrator):" -ForegroundColor Red
    Write-Host "  winget install --id Cloudflare.cloudflared -e" -ForegroundColor White
    Write-Host ""
    Write-Host "Or download from:" -ForegroundColor Gray
    Write-Host "  https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/" -ForegroundColor Gray
    exit 1
}

# Verify Django is reachable before starting tunnel
try {
    $null = Invoke-WebRequest -Uri "http://127.0.0.1:8000/api/health/" -UseBasicParsing -TimeoutSec 5
    Write-Host "Django health check OK" -ForegroundColor Green
} catch {
    Write-Host "WARNING: Django not reachable at http://127.0.0.1:8000" -ForegroundColor Red
    Write-Host "Start backend first, then re-run this script." -ForegroundColor Yellow
    exit 1
}

Remove-Item $TunnelUrlFile -ErrorAction SilentlyContinue
Remove-Item $LogFile -ErrorAction SilentlyContinue

Write-Host "Starting tunnel (keep this window open)..." -ForegroundColor Cyan
Write-Host ""

# cloudflared logs to stderr; do not treat that as a terminating error
$prevEap = $ErrorActionPreference
$ErrorActionPreference = 'Continue'

# Run cloudflared in foreground; parse URL from stderr/stdout
& $cloudflaredPath tunnel --url http://127.0.0.1:8000 --logfile $LogFile --loglevel info 2>&1 | ForEach-Object {
    $line = $_
    Write-Host $line
    if ($line -match '(https://[a-z0-9-]+\.trycloudflare\.com)') {
        $url = $Matches[1]
        if (-not (Test-Path $TunnelUrlFile)) {
            $url | Set-Content $TunnelUrlFile
            Write-Host ""
            Write-Host "========================================" -ForegroundColor Green
            Write-Host "Tunnel URL:  $url" -ForegroundColor Green
            Write-Host "Health:      $url/api/health/" -ForegroundColor Green
            Write-Host "Webhook:     $url/api/webhooks/n8n/" -ForegroundColor Green
            Write-Host "========================================" -ForegroundColor Green
            Write-Host ""
            Write-Host "Set in backend/.env: PUBLIC_BASE_URL=$url" -ForegroundColor Yellow
            Write-Host "Use webhook URL in n8n Cloud HTTP Request node." -ForegroundColor Yellow
        }
    }
}

$ErrorActionPreference = $prevEap
