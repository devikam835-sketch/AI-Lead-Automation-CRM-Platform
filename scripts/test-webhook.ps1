# Test n8n webhook with a realistic Gmail-shaped payload (not placeholder CRM data)
param(
    [string]$BaseUrl = "http://127.0.0.1:8000"
)

$ts = Get-Date -Format "HHmmss"
$payload = @{
    from = "Sarah Jenkins <sarah.jenkins.$ts@google.com>"
    lead_name = "Sarah Jenkins"
    email = "sarah.jenkins.$ts@google.com"
    company = "Google"
    subject = "Enterprise pricing inquiry"
    snippet = "Interested in 45 seats for our sales team this quarter"
    body = "Hi team, we are interested in enterprise pricing for 45 seats this quarter."
    lead_score = 91
    intent = "Positive Inquiry"
    confidence = 94
    status = "New Lead"
    workflow = "Workflow 2"
} | ConvertTo-Json -Depth 5

Write-Host "GET  $BaseUrl/api/health/" -ForegroundColor Cyan
try {
    $health = Invoke-RestMethod -Uri "$BaseUrl/api/health/" -Method Get
    $health | ConvertTo-Json
} catch {
    Write-Host "Health check failed: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "POST $BaseUrl/api/webhooks/n8n/" -ForegroundColor Cyan
$response = Invoke-RestMethod -Uri "$BaseUrl/api/webhooks/n8n/" -Method Post -Body $payload -ContentType "application/json"
$response | ConvertTo-Json -Depth 5
Write-Host "Webhook test OK" -ForegroundColor Green
Write-Host "Cleanup test rows: python manage.py purge_sample_leads" -ForegroundColor Yellow
