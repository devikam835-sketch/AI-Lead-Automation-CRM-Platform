# Production n8n Automation Setup

## Architecture (fully automatic)

```
Gmail inbox
   ↓
Workflow 2 — Email Trigger (IMAP)     [NO Manual Trigger]
   ↓ Parse Email
   ↓ AI Classifier (Code node)
   ↓ Google Sheets append
   ↓ Execute Workflow node
Workflow 1 — Execute Workflow Trigger [NO Manual Trigger]
   ↓ Normalize payload
   ↓ IF follow-up needed → Gmail send
   ↓ POST Django webhook
   ↓ Google Sheets update
React Dashboard (auto-refresh from Django APIs)
```

## One-time setup in n8n Cloud

### 1. Import workflows (order matters)

1. Import `n8n/workflows/workflow-1-followup-django.json` **first**
2. Import `n8n/workflows/workflow-2-email-ingestion.json` **second**

Or run:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/prepare-n8n-workflows.ps1
```

Then import the prepared files from `n8n/workflows/prepared/`.

### 2. Remove Manual Trigger from Workflow 1

If your existing Workflow 1 still has **"When clicking Execute Workflow"**:

1. Open Workflow 1 in n8n
2. Delete the **Manual Trigger** node
3. Add **Execute Workflow Trigger** (search: "When Executed by Another Workflow")
4. Connect it to your first processing node
5. Save

The imported JSON already uses Execute Workflow Trigger only.

### 3. Configure credentials

| Node | Credential |
|------|------------|
| Email Trigger (IMAP) | Gmail IMAP (app password) |
| Append / Update Google Sheet | Google Sheets OAuth |
| Send Follow-up Email | Gmail OAuth |
| POST Django Webhook | none (uses tunnel URL) |

### 4. Set Django webhook URL

In n8n Cloud → **Settings → Variables**, add:

```
DJANGO_WEBHOOK_URL = https://YOUR-TUNNEL.trycloudflare.com/api/webhooks/n8n/
```

Or edit the **POST Django Webhook** node URL directly.

Get current tunnel URL from `tunnel-url.txt` after running:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-tunnel.ps1
```

### 5. Link Workflow 2 → Workflow 1

Open Workflow 2 → **Run Workflow 1 Automatically** node:

- Workflow: `Workflow 1 - Follow-up & Django Sync`
- Pass all fields (already mapped in JSON):
  - lead_name, email, company, subject, snippet, body
  - customer_reply, outbound_email (empty on inbound)
  - thread_id, message_id, ai_research
  - lead_score, intent, confidence, pipeline_stage, meeting_status
  - status, workflow, follow_up_sent
- Enable **Wait for Sub-Workflow**

### 6. Activate both workflows

1. Activate **Workflow 1** first
2. Activate **Workflow 2** second

Both must be **Active** (toggle ON). No manual Execute needed.

## Google Sheet columns (production)

Create a sheet tab named **Leads** with these headers (exact order):

| Date | Lead Name | Email | Company | Subject | AI Research | Outbound Email | Customer Reply | Intent | AI Score | Confidence | Lead Status | Meeting Status | Pipeline Stage | Thread ID | Message ID |

**Important:** Never mix outbound and inbound content in one column.

- **Outbound Email** = AI-generated email your system sends to the customer
- **Customer Reply** = email received FROM the customer

### Field mapping rules

| Field | Source |
|-------|--------|
| Lead Name | Gmail sender display name |
| Email | Gmail sender email address |
| Company | Infer from email domain; use `Unknown` for personal domains (gmail.com, etc.) |
| Customer Reply | Inbound email body on Workflow 2 |
| Outbound Email | AI follow-up body on Workflow 1 (empty until sent) |
| Thread ID / Message ID | Gmail headers from parse node |

Do **not** use placeholder values such as `API Test Lead`, `Test Co`, or generic `Unknown` for names.

## Django webhook payload (Workflow 1 → Django)

```json
{
  "lead_name": "Sarah Jenkins",
  "email": "sarah@google.com",
  "company": "Google",
  "subject": "Re: Enterprise pricing inquiry",
  "customer_reply": "Hi team, we are interested in enterprise pricing for 45 seats.",
  "outbound_email": "Hi Sarah, thanks for reaching out. Here is our pricing overview.",
  "thread_id": "thread-abc123",
  "message_id": "msg-out-abc123",
  "lead_score": 91,
  "intent": "Pricing Request",
  "confidence": 94,
  "pipeline_stage": "Pricing Request",
  "meeting_status": "None",
  "status": "Follow-up",
  "follow_up_sent": true,
  "workflow": "Workflow 1"
}
```

Django upserts by **email** or **thread_id** — replies update the same lead, never duplicate.

## Pipeline stages (auto-detected)

1. Initial Outreach
2. Customer Reply
3. Meeting Request
4. Meeting Booked
5. Pricing Request
6. Proposal Discussion
7. Negotiation
8. Closed Won
9. Closed Lost

## Test locally (without Gmail)

```powershell
powershell -ExecutionPolicy Bypass -File scripts/test-production-pipeline.ps1
```

## Verify React dashboard

- Inbox: http://localhost:5173/admin/inbox
- Leads CRM: http://localhost:5173/admin/leads
- CRM pipeline: http://localhost:5173/admin/crm

Each lead detail shows **Conversation panel**: outgoing emails, incoming replies, and activity timeline.

Data refreshes every 10 seconds automatically.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Workflow 1 never runs | Workflow 1 must be Active; Execute Workflow node must reference correct workflow name |
| Manual trigger still required | Delete Manual Trigger; use Execute Workflow Trigger only |
| Django 404 | Start backend + tunnel; update DJANGO_WEBHOOK_URL |
| AI score 0 | Ensure Workflow 2 AI Classifier Code node is pasted; Django also auto-classifies |
| Empty Inbox | Check POST Django Webhook returns HTTP 200 |
| Duplicate leads | Ensure thread_id and email are passed from parse node; re-import prepared workflows |
| Sheet columns wrong | Update headers to production list above; re-import workflows |
