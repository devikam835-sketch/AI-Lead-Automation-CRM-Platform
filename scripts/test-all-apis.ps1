# Test all Django API endpoints (local + optional tunnel)
param(
    [string]$BaseUrl = "http://127.0.0.1:8000"
)

$ErrorActionPreference = "Stop"
$passed = 0
$failed = 0

function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Path,
        [object]$Body = $null,
        [int[]]$ExpectedStatus = @(200)
    )
    $uri = "$BaseUrl$Path"
    try {
        if ($Method -eq "GET") {
            $resp = Invoke-WebRequest -Uri $uri -Method Get -UseBasicParsing -TimeoutSec 15
        } else {
            $json = $Body | ConvertTo-Json -Depth 6 -Compress
            $resp = Invoke-WebRequest -Uri $uri -Method Post -Body $json -ContentType "application/json" -UseBasicParsing -TimeoutSec 15
        }
        if ($ExpectedStatus -contains $resp.StatusCode) {
            Write-Host "[PASS] $Name ($($resp.StatusCode))" -ForegroundColor Green
            $script:passed++
            return $true
        }
        Write-Host "[FAIL] $Name expected $($ExpectedStatus -join ',') got $($resp.StatusCode)" -ForegroundColor Red
        $script:failed++
        return $false
    } catch {
        Write-Host "[FAIL] $Name - $_" -ForegroundColor Red
        $script:failed++
        return $false
    }
}

Write-Host "=== API Tests: $BaseUrl ===" -ForegroundColor Cyan

Test-Endpoint "Root" "GET" "/"
Test-Endpoint "Health" "GET" "/api/health/"
Test-Endpoint "Dashboard" "GET" "/api/dashboard"
Test-Endpoint "Leads" "GET" "/api/leads"
Test-Endpoint "Emails (Inbox)" "GET" "/api/emails"
Test-Endpoint "Analytics" "GET" "/api/analytics"
Test-Endpoint "Start Workflow" "POST" "/api/start-workflow" @{ trigger = "api_test" } @(202, 200)
Test-Endpoint "n8n Webhook" "POST" "/api/webhooks/n8n/" @{
    event = "step_update"
    workflow_id = "wf-api-test"
    step_id = "step-health-check"
    status = "completed"
}

Write-Host ""
Write-Host "Results: $passed passed, $failed failed" -ForegroundColor $(if ($failed -eq 0) { "Green" } else { "Red" })
if ($failed -gt 0) { exit 1 }
