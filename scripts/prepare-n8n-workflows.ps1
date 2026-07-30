# Embed Code node JavaScript into n8n workflow JSON exports
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$OutDir = Join-Path $Root "n8n\workflows\prepared"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$wf1Code = Get-Content (Join-Path $Root "n8n\code\workflow-1-normalize.js") -Raw
$wf2Code = Get-Content (Join-Path $Root "n8n\code\workflow-2-ai-classifier.js") -Raw
$parseCode = Get-Content (Join-Path $Root "n8n\code\workflow-2-parse-email.js") -Raw

$tunnelUrl = ""
$tunnelFile = Join-Path $Root "tunnel-url.txt"
if (Test-Path $tunnelFile) {
    $tunnelUrl = (Get-Content $tunnelFile -Raw).Trim()
}
if (-not $tunnelUrl) {
    $tunnelUrl = "https://YOUR-TUNNEL.trycloudflare.com"
}
$djangoWebhook = "$tunnelUrl/api/webhooks/n8n/"

function Embed-Code {
    param([string]$Json, [string]$Code)
    $escaped = $Code.Replace('\', '\\').Replace('"', '\"').Replace("`r`n", '\n').Replace("`n", '\n')
    return $Json.Replace($args[2], $escaped)
}

$workflowFiles = @{
    "workflow-1-followup-django.json" = @(
        @{ placeholder = "PLACEHOLDER: paste n8n/code/workflow-1-normalize.js"; code = $wf1Code }
    )
    "workflow-2-email-ingestion.json" = @(
        @{ placeholder = "PLACEHOLDER: paste n8n/code/workflow-2-parse-email.js"; code = $parseCode },
        @{ placeholder = "PLACEHOLDER: paste n8n/code/workflow-2-ai-classifier.js"; code = $wf2Code }
    )
}

foreach ($name in $workflowFiles.Keys) {
    $srcPath = Join-Path $Root "n8n\workflows\$name"
    $destPath = Join-Path $OutDir $name
    $json = Get-Content $srcPath -Raw
    foreach ($entry in $workflowFiles[$name]) {
        $escaped = $entry.code.Replace('\', '\\').Replace('"', '\"').Replace("`r`n", '\n').Replace("`n", '\n')
        $json = $json.Replace($entry.placeholder, $escaped)
    }
    $json = $json.Replace("https://YOUR-TUNNEL.trycloudflare.com/api/webhooks/n8n/", $djangoWebhook)
    $json | Set-Content $destPath -Encoding UTF8
    $json | Set-Content $srcPath -Encoding UTF8
    Write-Host "Prepared: $destPath" -ForegroundColor Green
}

Write-Host ""
Write-Host "Import order:" -ForegroundColor Cyan
Write-Host "  1. n8n/workflows/prepared/workflow-1-followup-django.json"
Write-Host "  2. n8n/workflows/prepared/workflow-2-email-ingestion.json"
Write-Host ""
Write-Host "Django webhook URL embedded: $djangoWebhook" -ForegroundColor Yellow
