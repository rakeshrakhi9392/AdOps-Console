# AdOps Console

Author: madasu rakesh

AdOps Console — internal tool for submitting and tracking ad campaign requests through a multi-stage approval workflow.

## Architecture

```mermaid
flowchart LR
  Client["React / TypeScript<br/>client/"]
  API["FastAPI<br/>backend/"]
  DB[(MongoDB)]

  Client -->|REST / JWT| API
  API --> DB
```

An earlier Express version of the API remains under `server/` for reference; the primary API is FastAPI in `backend/`.

## Campaign status workflow

Transitions are enforced by `backend/app/core/workflow.py` (anything not shown is rejected).

```mermaid
stateDiagram-v2
  [*] --> draft
  draft --> review
  review --> approved
  review --> draft
  approved --> live
  live --> issue_reported
  issue_reported --> live
  issue_reported --> review
```

| Status | Allowed next statuses |
|--------|------------------------|
| `draft` | `review` |
| `review` | `approved`, `draft` |
| `approved` | `live` |
| `live` | `issue_reported` |
| `issue_reported` | `live`, `review` |

## Setup

### Prerequisites

- Python 3.11+
- Node.js 20+
- MongoDB running locally (or a reachable cluster URI)

### Backend (`backend/`)

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

Required env vars (`backend/.env`):

| Variable | Purpose | Example |
|----------|---------|---------|
| `MONGO_URI` | App database | `mongodb://localhost:27017/supportdesk` |
| `MONGO_URI_TEST` | Isolated DB for pytest | `mongodb://localhost:27017/adops_test` |
| `JWT_SECRET` | Token signing secret | `changeme` |
| `PORT` | Uvicorn listen port | `8000` |

Start the API:

```bash
uvicorn app.main:app --reload --port 8000
```

Interactive docs: [http://localhost:8000/docs](http://localhost:8000/docs)

Run tests:

```bash
# Prefer a real Mongo for CI-parity; mongomock is used if unreachable
TESTING=1 pytest tests -v
```

### Client (`client/`)

```bash
cd client
cp .env.example .env
npm install
npm start
```

Required env vars (`client/.env`):

| Variable | Purpose | Example |
|----------|---------|---------|
| `REACT_APP_API_URL` | FastAPI base URL | `http://localhost:8000` |

Other useful scripts:

```bash
npm run build
npm test -- --watchAll=false
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Language (API) | Python |
| API framework | FastAPI |
| Database | MongoDB |
| UI | React |
| UI language | TypeScript |
| Backend tests | pytest |
| Frontend tests | Jest |
| CI | GitHub Actions |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for branching, PRs, CI expectations, and how we use GitHub Issues / milestones.
