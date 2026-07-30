# Start React frontend (Vite dev server)
$ErrorActionPreference = "Stop"
$Frontend = Join-Path (Split-Path -Parent $PSScriptRoot) "frontend\ai-lead-automation"
Set-Location $Frontend

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing npm dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host "Starting frontend at http://127.0.0.1:5173" -ForegroundColor Green
npm run dev
