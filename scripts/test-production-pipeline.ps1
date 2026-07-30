# End-to-end production pipeline verification (Gmail-shaped payload + outbound sync)
param(
    [string]$BaseUrl = "http://127.0.0.1:8000"
)

$ErrorActionPreference = "Stop"
$ts = Get-Date -Format "HHmmss"
$email = "pipeline.test.$ts@google.com"
$threadId = "thread-$ts"
$messageId = "msg-$ts"

Write-Host "=== Step 1: Workflow 2 inbound (customer reply) ===" -ForegroundColor Cyan
$inbound = @{
    from = "Sarah Jenkins <$email>"
    lead_name = "Sarah Jenkins"
    email = $email
    company = "Google"
    subject = "Enterprise pricing for 45 seats"
    snippet = "We need pricing this quarter for our sales team"
    body = "Hi team, we are interested in enterprise pricing for 45 seats this quarter."
    customer_reply = "Hi team, we are interested in enterprise pricing for 45 seats this quarter."
    outbound_email = ""
    thread_id = $threadId
    message_id = $messageId
    lead_score = 88
    intent = "Pricing Request"
    confidence = 92
    ai_research = "Intent: Pricing Request | Score: 88/100"
    pipeline_stage = "Pricing Request"
    meeting_status = "None"
    status = "New Lead"
    workflow = "Workflow 2"
} | ConvertTo-Json

Invoke-RestMethod -Uri "$BaseUrl/api/webhooks/n8n/" -Method Post -Body $inbound -ContentType "application/json" | Out-Null

Write-Host "=== Step 2: Workflow 1 outbound (AI follow-up) ===" -ForegroundColor Cyan
$outbound = @{
    lead_name = "Sarah Jenkins"
    email = $email
    company = "Google"
    subject = "Re: Enterprise pricing for 45 seats"
    customer_reply = "Hi team, we are interested in enterprise pricing for 45 seats this quarter."
    outbound_email = "Hi Sarah, thanks for reaching out. Here is our enterprise pricing overview for 45 seats."
    thread_id = $threadId
    message_id = "msg-out-$ts"
    lead_score = 88
    intent = "Pricing Request"
    confidence = 92
    ai_research = "Intent: Pricing Request | Score: 88/100"
    pipeline_stage = "Pricing Request"
    meeting_status = "None"
    status = "Follow-up"
    follow_up_sent = $true
    workflow = "Workflow 1"
} | ConvertTo-Json

Invoke-RestMethod -Uri "$BaseUrl/api/webhooks/n8n/" -Method Post -Body $outbound -ContentType "application/json" | Out-Null

Start-Sleep -Seconds 1

Write-Host "=== Step 3: Verify Django API ===" -ForegroundColor Cyan
$leads = Invoke-RestMethod "$BaseUrl/api/leads"
$matched = @($leads | Where-Object { $_.email -eq $email })

if ($matched.Count -ne 1) {
    Write-Host "FAIL: expected 1 lead, found $($matched.Count)" -ForegroundColor Red
    exit 1
}
$lead = $matched[0]

Write-Host "Lead: $($lead.name) | Pipeline: $($lead.pipelineStage) | Thread: $($lead.threadId)"
Write-Host "Outbound length: $($lead.outboundEmail.Length) | Customer reply length: $($lead.customerReply.Length)"
Write-Host "Conversation messages: $($lead.conversation.Count) | Activities: $($lead.activities.Count)"

$checks = @(
    ($lead.threadId -eq $threadId),
    ($lead.outboundEmail -like "*enterprise pricing overview*"),
    ($lead.customerReply -like "*interested in enterprise pricing*"),
    ($lead.outboundEmail -ne $lead.customerReply),
    ($lead.conversation.Count -ge 2)
)

if ($checks -contains $false) {
    Write-Host "PRODUCTION_PIPELINE_FAIL" -ForegroundColor Red
    exit 1
}

Write-Host "PRODUCTION_PIPELINE_OK" -ForegroundColor Green
