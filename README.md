# Multi-Agent Research Assistant

A full-stack research assistant that turns a question into a reviewed Markdown report. The Python backend coordinates five specialized AI agents with LangGraph; the Next.js frontend provides a chat-like workspace and keeps completed sessions in the browser.

## What it does

Given a research question, the system:

1. **Plans** the work by breaking the question into focused research tasks.
2. **Searches** every task through the configured Perplexity model (with a configurable concurrency limit).
3. **Synthesizes** the returned evidence into validated structured knowledge.
4. **Writes** a Markdown research report from that knowledge only.
5. **Reviews** the draft for clarity, structure, duplication, and unsupported claims.

The final response includes the plan, individual task results, structured knowledge with a confidence score, and the reviewed report.

## Architecture and workflow

```text
Browser (Next.js :3000)
        |
        | POST /research-v2  { "query": "..." }
        v
FastAPI backend (:8000)
        |
        v
LangGraph workflow
  Planner -> Search (per task) -> Researcher -> Writer -> Reviewer
        |             |               |            |         |
        |             v               v            v         v
        |       Perplexity API   Knowledge JSON   Draft     Final Markdown
        v
JSON response displayed and saved to browser localStorage
```

The LangGraph workflow is linear and is defined in `app/graph/graph.py`. Search tasks are executed concurrently, bounded by `MAX_CONCURRENT_SEARCHES`. Every agent receives the original user query as the scope of record. The researcher validates its LLM output against the `Knowledge` Pydantic model before it reaches the writer.

## Requirements

- Python 3.11 or later
- Node.js 20 or later and npm (for the frontend)
- A Perplexity API key

Python dependencies are listed in [requirements.txt](requirements.txt). Frontend dependencies are pinned in `frontend/package-lock.json` and installed from `frontend/package.json`.

## Setup

### 1. Configure the backend

Create and activate a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Copy the environment template and add your API key:

```powershell
Copy-Item .env.example .env
```

```dotenv
LLM_PROVIDER=perplexity
MODEL_NAME=sonar-pro
PERPLEXITY_API_KEY=your_perplexity_api_key
REQUEST_TIMEOUT_SECONDS=60
MAX_RESEARCH_TASKS=6
MAX_CONCURRENT_SEARCHES=3
ALLOWED_ORIGINS=http://localhost:3000
```

`LLM_PROVIDER` currently supports `perplexity` only. Keep `.env` private; it is excluded from version control.

Start the API from the repository root:

```powershell
uvicorn main:app --reload --port 8000
```

Confirm it is available at `http://127.0.0.1:8000/health`.

### 2. Configure the frontend

In a second terminal:

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open `http://localhost:3000`. The UI is currently configured to call `http://127.0.0.1:8000` in `frontend/services/api.ts`, so keep the backend running on port 8000 unless that value is changed too.

## API

All POST endpoints accept the same request body. `query` is required, trimmed, and must be 3–2,000 characters.

```json
{ "query": "How is AI changing software engineering?" }
```

| Endpoint | Purpose |
| --- | --- |
| `GET /` | Basic backend status message. |
| `GET /health` | Health check. |
| `POST /plan` | Runs only the planner and returns `{ topic, tasks }`. |
| `POST /research-v1` | Runs the manual sequential orchestrator. |
| `POST /research-v2` | Runs the LangGraph workflow used by the frontend. |
| `POST /research-stream` | Runs the graph and sends Server-Sent Events for each completed stage, followed by a `final` event. |

Example request:

```powershell
Invoke-RestMethod -Method Post `
  -Uri http://127.0.0.1:8000/research-v2 `
  -ContentType 'application/json' `
  -Body '{"query":"How is AI changing software engineering?"}'
```

`/research-v2` returns this shape:

```json
{
  "plan": { "topic": "...", "tasks": ["..."] },
  "results": [{ "task": "...", "content": "..." }],
  "knowledge": {
    "summary": "...",
    "key_findings": ["..."],
    "statistics": ["..."],
    "expert_opinions": ["..."],
    "conflicting_views": ["..."],
    "sources": ["..."],
    "confidence_score": 0.0
  },
  "report": { "title": "...", "content": "..." }
}
```

Error responses use `503` for missing or invalid configuration, `502` for upstream provider/model-output failures, and `500` for unexpected errors.

## Project layout

```text
app/
  agents/       Planner, Search, Researcher, Writer, and Reviewer agents
  api/          FastAPI routes
  graph/        LangGraph state machine and nodes
  models/       Pydantic request, response, state, and knowledge models
  prompts/      Agent system prompts
  services/llm/ Perplexity client and provider factory
  workflows/    Manual V1 orchestrator
frontend/       Next.js chat interface
docs/           Architecture and system-design notes
main.py         FastAPI application entry point
test_graph.py   Graph workflow test with mocked agents
```

## Verification

Run the backend workflow test without calling the external LLM service:

```powershell
python -m unittest test_graph.py -v
```

For a production deployment, set `ALLOWED_ORIGINS` to the exact frontend origin(s), run the frontend build with `npm run build`, and serve the API behind an HTTPS-capable reverse proxy.
