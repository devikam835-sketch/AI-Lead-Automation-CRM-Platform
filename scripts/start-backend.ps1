# Start Django backend on port 8000 (Python 3.12 venv)
$ErrorActionPreference = "Stop"
$Backend = Join-Path (Split-Path -Parent $PSScriptRoot) "backend"
Set-Location $Backend

$python = Join-Path $Backend "venv\Scripts\python.exe"
if (-not (Test-Path $python)) {
    Write-Host "Creating venv with Python 3.12..." -ForegroundColor Yellow
    py -3.12 -m venv venv
    & $python -m pip install -r requirements.txt
}

Write-Host "Running migrations..." -ForegroundColor Gray
& $python manage.py migrate --noinput

Write-Host "Starting Django at http://127.0.0.1:8000" -ForegroundColor Green
& $python manage.py runserver 127.0.0.1:8000
