# Simulate Workflow 2 → Workflow 1 → Django production chain
param(
    [string]$BaseUrl = ""
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot

if (-not $BaseUrl) {
    $tunnelFile = Join-Path $Root "tunnel-url.txt"
    if (Test-Path $tunnelFile) {
        $BaseUrl = (Get-Content $tunnelFile -Raw).Trim()
    } else {
        $BaseUrl = "http://127.0.0.1:8000"
    }
}

$ts = Get-Date -Format "HHmmss"

Write-Host "=== Step 1: Workflow 2 output (email + AI + sheets) ===" -ForegroundColor Cyan
$workflow2Payload = @{
    lead_name = "Production Auto $ts"
    email = "production.auto.$ts@example.com"
    company = "Auto Industries"
    subject = "Enterprise pricing for 45 seats this quarter"
    snippet = "We are interested in scaling outreach and need pricing for our sales team"
    lead_score = 88
    intent = "Positive Inquiry"
    confidence = 92
    status = "New Lead"
    follow_up_sent = $false
    workflow = "Workflow 2"
    interest_level = "High"
} | ConvertTo-Json

Write-Host "POST $BaseUrl/api/webhooks/n8n/ (Workflow 2 sync)"
$step1 = Invoke-RestMethod -Uri "$BaseUrl/api/webhooks/n8n/" -Method Post -Body $workflow2Payload -ContentType "application/json"
Write-Host "  event=$($step1.event) handled=$($step1.handled)"

Write-Host ""
Write-Host "=== Step 2: Workflow 1 output (follow-up + Django + sheet update) ===" -ForegroundColor Cyan
$workflow1Payload = @{
    lead_name = "Production Auto $ts"
    email = "production.auto.$ts@example.com"
    company = "Auto Industries"
    subject = "Enterprise pricing for 45 seats this quarter"
    snippet = "Follow-up sent after AI qualification"
    lead_score = 88
    intent = "Positive Inquiry"
    confidence = 92
    status = "Follow-up"
    follow_up_sent = $true
    workflow = "Workflow 1"
} | ConvertTo-Json

Write-Host "POST $BaseUrl/api/webhooks/n8n/ (Workflow 1 sync)"
$step2 = Invoke-RestMethod -Uri "$BaseUrl/api/webhooks/n8n/" -Method Post -Body $workflow1Payload -ContentType "application/json"
Write-Host "  event=$($step2.event) handled=$($step2.handled)"

Start-Sleep -Seconds 1

Write-Host ""
Write-Host "=== Step 3: Verify Django + React data sources ===" -ForegroundColor Cyan
$leads = Invoke-RestMethod "$BaseUrl/api/leads"
$emails = Invoke-RestMethod "$BaseUrl/api/emails"
$lead = $leads | Where-Object { $_.email -eq "production.auto.$ts@example.com" }
$email = $emails | Where-Object { $_.senderEmail -eq "production.auto.$ts@example.com" }

if (-not $lead) { Write-Host "FAIL: Lead not found"; exit 1 }
if (-not $email) { Write-Host "FAIL: Inbox email not found"; exit 1 }

Write-Host "Lead CRM  | score=$($lead.leadScore) interest=$($lead.interestLevel) status=$($lead.status) followUps=$($lead.followUpSent)"
Write-Host "Inbox     | score=$($email.aiAnalysis.leadScore) intent=$($email.aiAnalysis.intent) confidence=$($email.aiAnalysis.confidence)"
Write-Host "Workflow  | stored via webhook pipeline"

if ($lead.leadScore -gt 0 -and $email.aiAnalysis.leadScore -gt 0) {
    Write-Host ""
    Write-Host "PRODUCTION_CHAIN_OK" -ForegroundColor Green
    Write-Host "Open http://localhost:5173/admin/inbox and http://localhost:5173/admin/leads"
} else {
    Write-Host "PRODUCTION_CHAIN_FAIL: AI score still zero" -ForegroundColor Red
    exit 1
}
