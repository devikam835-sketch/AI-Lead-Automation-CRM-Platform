# AI-Powered Lead Automation & CRM Platform

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Django](https://img.shields.io/badge/Django-6.0-092E20?logo=django&logoColor=white)](https://www.djangoproject.com/)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![OpenAI](https://img.shields.io/badge/OpenAI-Optional-412991?logo=openai&logoColor=white)](https://openai.com/)
[![n8n](https://img.shields.io/badge/n8n-Workflows-EA4B71?logo=n8n&logoColor=white)](https://n8n.io/)
[![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![REST API](https://img.shields.io/badge/REST-API-02569B?logo=fastapi&logoColor=white)](#api-endpoints)
[![Webhooks](https://img.shields.io/badge/Webhooks-n8n⇄Django-2088FF)](#project-architecture)

An end-to-end lead automation system that ingests Gmail replies via n8n, classifies intent and pipeline stage with AI logic, syncs Google Sheets, persists leads in Django, and surfaces a live React CRM — with outbound and customer replies kept in separate fields throughout.

---

## Project Overview

This platform connects **Gmail**, **n8n**, **Google Sheets**, **Django REST**, and a **React CRM** into one production-style pipeline.

When a customer email arrives:

1. **Workflow 2** reads it over IMAP, parses sender/thread metadata, and classifies intent, score, and pipeline stage.
2. A row is appended to **Google Sheets** with separate **Outbound Email** and **Customer Reply** columns.
3. **Workflow 1** runs automatically — optionally sends an AI follow-up via Gmail, then POSTs a structured payload to Django.
4. Django **upserts** the lead by email or Gmail thread ID (no duplicates), stores conversation history, and updates pipeline status.
5. The React dashboard **polls every 10 seconds** and refreshes Inbox, Leads, CRM, and Analytics.

The result is a working CRM where outbound AI emails and inbound customer replies never share a single column, and every lead has a chronological activity timeline.

---

## Features

- **AI-powered email analysis** — rule-based classifier in n8n and Django (optional OpenAI when `OPENAI_API_KEY` is set)
- **Lead scoring & interest levels** — numeric AI score with High / Medium / Low / Opt-out mapping
- **Customer intent detection** — intents such as Positive Inquiry, Question / Pricing, Meeting Booked, Unsubscribe, Not Interested
- **Pipeline stage automation** — nine stages from Initial Outreach through Closed Won / Closed Lost
- **CRM dashboard** — admin kanban, lead table, inbox, analytics charts, notifications
- **Conversation history** — outgoing emails, incoming replies, and activity timeline per lead
- **Automated follow-ups** — Workflow 1 sends Gmail replies when follow-up criteria are met
- **Gmail integration** — IMAP ingestion + OAuth send from n8n
- **Google Sheets integration** — append on inbound, update after outbound sync
- **Django REST APIs** — dashboard, leads, emails, analytics, workflow start, n8n webhook
- **Webhooks** — CSRF-exempt `/api/webhooks/n8n/` with optional shared secret
- **n8n workflow automation** — Workflow 2 → Execute Workflow 1 (no manual trigger required)
- **SQLite database** — local Django persistence for leads, emails, meetings, conversations
- **Near real-time UI updates** — React polls APIs every 10s and on window focus
- **Lead deduplication** — resolve by sender email or Gmail `thread_id`
- **Cloudflare Tunnel support** — expose local Django to n8n Cloud

---

## Tech Stack

### Frontend
- React 19, React Router 7, Vite 5
- Tailwind CSS, Framer Motion, Lucide icons
- Recharts, Axios, React Hot Toast

### Backend
- Python 3.12, Django 6.0
- Django REST Framework, django-cors-headers
- python-dotenv, requests

### Database
- SQLite (`backend/db.sqlite3`)

### AI
- Built-in keyword / heuristic classifiers (`ai_classifier.py`, `pipeline_classifier.py`, n8n Code nodes)
- Optional OpenAI (`OPENAI_API_KEY`, `OPENAI_MODEL`)

### Automation
- n8n Cloud workflows (IMAP → Sheets → follow-up → Django)
- PowerShell scripts for local stack, tunnel, and pipeline tests

### APIs & Integrations
- Django REST + webhook ingest
- Gmail IMAP / Gmail OAuth
- Google Sheets OAuth
- Cloudflare Tunnel (`trycloudflare.com`)

---

## Project Architecture

```
┌─────────────┐     IMAP      ┌──────────────────────────────┐
│  Gmail Inbox │ ───────────► │  Workflow 2 — Email Ingestion │
└─────────────┘               │  Parse → AI Classify → Sheets │
                              │  → Execute Workflow 1         │
                              └──────────────┬───────────────┘
                                             │
                              ┌──────────────▼───────────────┐
                              │  Workflow 1 — Follow-up Sync  │
                              │  Normalize → Gmail send (opt) │
                              │  → POST Django webhook        │
                              │  → Update Google Sheets       │
                              └──────────────┬───────────────┘
                                             │
                    Cloudflare Tunnel        │
                              ┌──────────────▼───────────────┐
                              │  Django REST Backend          │
                              │  Upsert Lead / Conversation   │
                              │  Pipeline + AI re-classify    │
                              │  SQLite persistence           │
                              └──────────────┬───────────────┘
                                             │  GET /api/* (10s poll)
                              ┌──────────────▼───────────────┐
                              │  React CRM Dashboard          │
                              │  Inbox · Leads · CRM · Charts │
                              └──────────────────────────────┘
```

**Field separation (enforced end-to-end):**

| Column / API field   | Meaning                                      |
|----------------------|----------------------------------------------|
| `outbound_email`     | AI-generated email **sent by your system**   |
| `customer_reply`     | Email **received from the customer**         |
| `thread_id`          | Gmail thread identifier for deduplication    |
| `message_id`         | Gmail message identifier                     |
| `pipeline_stage`     | Current CRM stage (auto-updated)             |

---

## Folder Structure

```
AI Lead Automation/
├── README.md
├── .gitignore
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── config/                 # Django settings, root URLs, ASGI/WSGI
│   └── automation/             # App: models, views, webhooks, AI, tests
│       ├── models.py
│       ├── views.py
│       ├── serializers.py
│       ├── webhook_handlers.py
│       ├── ai_classifier.py
│       ├── pipeline_classifier.py
│       ├── conversation_service.py
│       ├── lead_utils.py
│       ├── migrations/
│       ├── management/commands/
│       └── tests/
├── frontend/
│   └── ai-lead-automation/
│       ├── package.json
│       ├── vite.config.js
│       ├── index.html
│       └── src/
│           ├── pages/          # Landing, Login, Admin, Client
│           ├── components/     # ConversationPanel, Navbar, Sidebar…
│           ├── context/        # AppContext (API polling)
│           ├── services/       # api.js
│           ├── utils/
│           └── routes/
├── n8n/
│   ├── README.md
│   ├── code/                   # Parse, AI classify, normalize JS
│   └── workflows/              # Workflow JSON + prepared/ exports
└── scripts/
    ├── start-backend.ps1
    ├── start-frontend.ps1
    ├── start-tunnel.ps1
    ├── prepare-n8n-workflows.ps1
    ├── test-all-apis.ps1
    ├── test-webhook.ps1
    ├── test-production-pipeline.ps1
    └── test-n8n-production-chain.ps1
```

---

## Installation

### Prerequisites

- Python **3.12**
- Node.js **18+**
- n8n Cloud account (or self-hosted n8n)
- Gmail account with IMAP + App Password / OAuth
- Google Sheets OAuth credentials in n8n
- Optional: [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/) for tunnel

### 1. Clone the repository

```bash
git clone https://github.com/devikam835-sketch/AI-Lead-Automation-CRM-Platform.git
cd AI-Lead-Automation-CRM-Platform
```

### 2. Backend (Django)

```powershell
cd backend
py -3.12 -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Edit .env — see Environment Variables below
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

Or use the helper script from the project root:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-backend.ps1
```

Backend: **http://127.0.0.1:8000**  
Health: **http://127.0.0.1:8000/api/health/**

### 3. Frontend (React)

```powershell
cd frontend/ai-lead-automation
npm install
# Optional: create .env with VITE_API_URL=http://127.0.0.1:8000/api
npm run dev
```

Or:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-frontend.ps1
```

Frontend: **http://localhost:5173**

### 4. Environment variables

Copy `backend/.env.example` → `backend/.env` and fill in values (never commit `.env`).

For the frontend, set:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

### 5. Expose Django to n8n (Cloudflare Tunnel)

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-tunnel.ps1
```

Copy the printed `https://….trycloudflare.com` URL into:

- `PUBLIC_BASE_URL` in `backend/.env`
- n8n variable `DJANGO_WEBHOOK_URL` = `{PUBLIC_BASE_URL}/api/webhooks/n8n/`

### 6. n8n workflows

```powershell
powershell -ExecutionPolicy Bypass -File scripts/prepare-n8n-workflows.ps1
```

Import **in order**:

1. `n8n/workflows/prepared/workflow-1-followup-django.json`
2. `n8n/workflows/prepared/workflow-2-email-ingestion.json`

Configure IMAP, Gmail OAuth, and Google Sheets credentials.  
Activate **Workflow 1**, then **Workflow 2**.

Google Sheet tab **Leads** should use production headers:

`Date | Lead Name | Email | Company | Subject | AI Research | Outbound Email | Customer Reply | Intent | AI Score | Confidence | Lead Status | Meeting Status | Pipeline Stage | Thread ID | Message ID`

Full n8n setup notes: [`n8n/README.md`](n8n/README.md).

### 7. Verify locally (without Gmail)

```powershell
powershell -ExecutionPolicy Bypass -File scripts/test-production-pipeline.ps1
```

Expected: `PRODUCTION_PIPELINE_OK`

---

## API Endpoints

Base URL (local): `http://127.0.0.1:8000`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Service info and route map |
| `GET` | `/api/health/` | Health check for tunnel / n8n connectivity |
| `GET` | `/api/dashboard` | Metrics, emails, meetings, notifications, intent breakdown |
| `GET` | `/api/leads` | Leads with activities, conversation, pipeline fields |
| `GET` | `/api/emails` | Inbound emails (newest first) |
| `GET` | `/api/analytics` | Daily / weekly totals and intent breakdown |
| `POST` | `/api/start-workflow` | Create a workflow run; optionally trigger n8n |
| `POST` | `/api/webhooks/n8n/` | Ingest n8n flat or event payloads (lead upsert) |
| — | `/admin/` | Django admin |

### Lead payload fields (webhook)

Typical flat sync body includes:

`lead_name`, `email`, `company`, `subject`, `customer_reply`, `outbound_email`, `thread_id`, `message_id`, `intent`, `lead_score`, `confidence`, `pipeline_stage`, `meeting_status`, `ai_research`, `status`, `follow_up_sent`, `workflow`

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `DJANGO_SECRET_KEY` | Yes | Django secret key |
| `DJANGO_DEBUG` | No | `True` / `False` (default for local: `True`) |
| `DJANGO_ALLOWED_HOSTS` | Yes | Hosts, e.g. `localhost,127.0.0.1,.trycloudflare.com` |
| `CORS_ALLOWED_ORIGINS` | Yes | Frontend origins, e.g. `http://localhost:5173` |
| `CSRF_TRUSTED_ORIGINS` | No | Trusted origins for CSRF (tunnel HTTPS) |
| `PUBLIC_BASE_URL` | For n8n | Public tunnel base URL |
| `N8N_WEBHOOK_URL` | Optional | Outbound trigger URL for “Start Workflow” |
| `N8N_WEBHOOK_TIMEOUT` | No | Timeout seconds (default `15`) |
| `N8N_WEBHOOK_SECRET` | Optional | Shared secret for webhook auth header |
| `OPENAI_API_KEY` | Optional | Enables OpenAI-assisted classification |
| `OPENAI_MODEL` | Optional | Model name when OpenAI is enabled |

### Frontend

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | No | Defaults to `http://127.0.0.1:8000/api` |

### n8n Cloud

| Variable | Required | Description |
|----------|----------|-------------|
| `DJANGO_WEBHOOK_URL` | Yes | `{PUBLIC_BASE_URL}/api/webhooks/n8n/` |

> Secrets are never committed. Use `.env.example` as the template.

---

## Screenshots

> Add images under `docs/screenshots/` and update the paths below.

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

*Admin dashboard — email volume, qualified leads, meetings, AI accuracy, and notifications.*

### Inbox
![Inbox](docs/screenshots/inbox.png)

*Inbox with AI analysis, pipeline stage, and conversation panel (outbound vs customer reply).*

### Analytics
![Analytics](docs/screenshots/analytics.png)

*Daily / weekly charts and intent breakdown from `/api/analytics`.*

### Workflow
![Workflow](docs/screenshots/workflow.png)

*n8n Workflow 2 → Workflow 1 automation graph (IMAP → Sheets → Gmail → Django).*

---

## Pipeline Stages

Automatic classification updates CRM stage as conversations progress:

1. Initial Outreach  
2. Customer Reply  
3. Meeting Request  
4. Meeting Booked  
5. Pricing Request  
6. Proposal Discussion  
7. Negotiation  
8. Closed Won  
9. Closed Lost  

---

## Future Enhancements

- Real authentication (JWT / session) instead of mock admin/client login
- WebSocket or SSE push instead of 10-second polling
- PostgreSQL for multi-user / production deployments
- Server-generated PDF reports (replace client-side report simulation)
- Template sync API (today templates are localStorage-backed)
- Calendar booking links and meeting confirmation webhooks
- Multi-mailbox / multi-tenant workspace support
- Stronger OpenAI prompt tooling with eval harnesses for intent accuracy

---

## Author

**Devika M**

GitHub: [devikam835-sketch](https://github.com/devikam835-sketch)  
Repository: [AI-Lead-Automation-CRM-Platform](https://github.com/devikam835-sketch/AI-Lead-Automation-CRM-Platform)

---

## License

This project is provided for educational and portfolio use. Add a license file if you intend to distribute it under specific terms.
