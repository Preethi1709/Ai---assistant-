# HCP CRM – AI-First Log Interaction Module

A full-stack AI-powered CRM system for pharmaceutical field representatives to log and manage interactions with Healthcare Professionals (HCPs). Built with React, FastAPI, LangGraph, and MongoDB Atlas.

---

## What This App Does

- **Log Interaction** via a structured form (manual entry)
- **Log Interaction** via AI chat (describe in natural language — AI extracts and fills the form)
- **Edit / Delete** logged interactions
- **View HCP profiles** and interaction history
- **Dashboard** with stats, sentiment breakdown, and follow-up tracking
- **LangGraph AI Agent** powered by Groq (gemma2-9b-it) with 5 tools

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Redux Toolkit, React Router, Vite |
| Backend | Python, FastAPI |
| AI Agent | LangGraph (ReAct), LangChain |
| LLM | Groq – gemma2-9b-it |
| Database | MongoDB Atlas (cloud) |
| Font | Google Inter |

---

## Project Structure

```
hcp-crm/
├── backend/
│   ├── app/
│   │   ├── agent/
│   │   │   ├── graph.py          # LangGraph ReAct agent
│   │   │   └── tools.py          # 5 LangGraph tools
│   │   ├── routers/
│   │   │   ├── chat.py           # POST /api/v1/chat
│   │   │   ├── hcps.py           # HCP CRUD endpoints
│   │   │   └── interactions.py   # Interaction CRUD endpoints
│   │   ├── config.py             # Settings from .env
│   │   ├── database.py           # MongoDB Atlas connection
│   │   ├── main.py               # FastAPI app entry point
│   │   └── models.py             # Pydantic models
│   ├── seed.py                   # Load sample data
│   ├── .env                      # Your credentials (never commit this)
│   ├── .env.example              # Template for credentials
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout/           # Sidebar navigation
    │   │   └── LogInteraction/
    │   │       ├── InteractionForm.jsx   # Structured form
    │   │       └── ChatPanel.jsx         # AI chat interface
    │   ├── pages/
    │   │   ├── DashboardPage.jsx
    │   │   ├── HCPListPage.jsx
    │   │   ├── InteractionsListPage.jsx
    │   │   └── LogInteractionPage.jsx    # Main feature page
    │   ├── store/                # Redux slices
    │   │   ├── store.js
    │   │   ├── interactionSlice.js
    │   │   ├── hcpSlice.js
    │   │   └── chatSlice.js
    │   └── api/axios.js          # Axios API client
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## LangGraph Agent – 5 Tools

| # | Tool | Description |
|---|------|-------------|
| 1 | `log_interaction` | Captures interaction data from chat, uses LLM for entity extraction and summarization, saves to MongoDB |
| 2 | `edit_interaction` | Modifies an existing logged interaction — only updates fields that are provided |
| 3 | `get_hcp_profile` | Retrieves full HCP profile and their last 5 interactions |
| 4 | `schedule_follow_up` | Sets a follow-up date and notes on an existing interaction |
| 5 | `get_interaction_summary` | Fetches recent interaction history for an HCP for AI briefing/talking points |

---

## Prerequisites – Install These First

Before running this project, make sure you have:

| Tool | Version | Download |
|------|---------|----------|
| Python | 3.10 or higher | https://python.org/downloads |
| Node.js | 18 or higher | https://nodejs.org |
| pip | comes with Python | — |
| npm | comes with Node.js | — |

---

## Setup Instructions

### Step 1 – Clone or Download the Project

Place the project folder somewhere on your computer, e.g.:
```
C:\Projects\hcp-crm\
```

### Step 2 – Get Required API Keys

**A) Groq API Key (Free)**
1. Go to https://console.groq.com
2. Sign up for a free account
3. Click **API Keys** → **Create API Key**
4. Copy the key (starts with `gsk_...`)

**B) MongoDB Atlas (Free)**
1. Go to https://cloud.mongodb.com
2. Create a free account → create a free M0 cluster
3. Go to **Database Access** → create a database user and set a password
4. Go to **Network Access** → Add IP Address → Allow Access from Anywhere (`0.0.0.0/0`)
5. Go to **Database** → **Connect** → **Drivers** → copy the connection string

### Step 3 – Configure Environment Variables

Copy the example file:
```
backend/.env.example  →  backend/.env
```

Edit `backend/.env` and fill in your values:

```env
GROQ_API_KEY=gsk_your_actual_groq_key_here
MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/?appName=Cluster0&tls=true
MONGODB_DB=hcp_crm
ALLOWED_ORIGINS=http://localhost:3000
```

> ⚠️ If your password contains special characters like `@` or `#`, encode them:
> - `@`  →  `%40`
> - `#`  →  `%23`
> - `!`  →  `%21`
>
> Example: password `Hello@#123` becomes `Hello%40%23123` in the URI

---

## Running the Project

You need **two terminals open at the same time**.

### Terminal 1 – Backend (FastAPI)

```cmd
cd path\to\hcp-crm\backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

**Expected output:**
```
✅  MongoDB Atlas connected successfully.
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Started reloader process using WatchFiles
```

### Terminal 2 – Frontend (React)

```cmd
cd path\to\hcp-crm\frontend
npm install
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in 300ms
  ➜  Local:   http://localhost:3000/
```

### Optional – Load Sample Data

```cmd
cd path\to\hcp-crm\backend
python seed.py
```

This loads 5 sample HCPs and 2 interactions into your database.

---

## Access the App

| URL | Description |
|-----|-------------|
| http://localhost:3000 | React frontend (main app) |
| http://localhost:8000/docs | FastAPI Swagger API documentation |
| http://localhost:8000/health | Backend health check |

---

## Pages

| Page | URL | Description |
|------|-----|-------------|
| Dashboard | `/dashboard` | Stats, recent interactions, sentiment chart |
| HCPs | `/hcps` | View and add Healthcare Professionals |
| Interactions | `/interactions` | List, edit, delete all interactions |
| Log Interaction | `/log-interaction` | **Main feature** — form + AI chat split panel |

---

## Using the AI Chat Feature

On the **Log Interaction** page, the right panel is an AI assistant.

**Example prompts you can type:**

- *"I visited Dr. Sarah Mitchell at St. Mary's today and discussed CardioMax 10mg. She was very positive."*
- *"Log a phone call with Dr. James Patel about OncoPro dosing. No follow-up needed."*
- *"I met with Dr. Linda Chen on 2026-07-14. She asked for samples. Follow up next week."*
- *"Update the last interaction — the sentiment should be Neutral not Positive."*
- *"Schedule a follow-up with Dr. Kim for 2026-07-30."*

The AI will extract all structured fields and auto-fill the form on the left. Review the fields then click **Log Interaction** to save.

---

## Common Errors and Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `uvicorn not recognized` | Packages not installed | Run `pip install -r requirements.txt` first |
| `MongoDB Atlas ping failed` | Wrong password or IP not whitelisted | Check `.env` password and Atlas Network Access |
| `numpy build error` | Old requirements on Python 3.14 | Use the updated `requirements.txt` provided |
| `Expected "]" but found "s"` | Apostrophe in single-quoted JS string | Already fixed in `ChatPanel.jsx` |
| `This site can't be reached` | Backend not running | Start Terminal 1 with uvicorn command |
| `npm run dev` fails | Node modules missing | Run `npm install` first |

---

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `GROQ_API_KEY` | Groq API key for LLM | `gsk_abc123...` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster...` |
| `MONGODB_DB` | Database name | `hcp_crm` |
| `ALLOWED_ORIGINS` | Frontend URL for CORS | `http://localhost:3000` |

---

## Security Notes

- Never commit `.env` to version control — it contains secrets
- The `.env` file is listed in `.gitignore`
- Use `.env.example` as a template for others to fill in their own values
- Rotate your Groq API key if accidentally shared publicly

---

## Built With

- [FastAPI](https://fastapi.tiangolo.com/) — Python web framework
- [LangGraph](https://langchain-ai.github.io/langgraph/) — AI agent orchestration
- [LangChain](https://python.langchain.com/) — LLM framework
- [Groq](https://console.groq.com/) — Ultra-fast LLM inference
- [Motor](https://motor.readthedocs.io/) — Async MongoDB driver
- [React](https://react.dev/) — UI framework
- [Redux Toolkit](https://redux-toolkit.js.org/) — State management
- [Vite](https://vitejs.dev/) — Frontend build tool
- [MongoDB Atlas](https://www.mongodb.com/atlas) — Cloud database
