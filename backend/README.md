# AdOps Console — FastAPI backend

Python/FastAPI equivalent of the Express `server/` API (post Step-1 rename).
Uses the same MongoDB database and JWT secret so existing user hashes and tokens stay compatible.

## Setup

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env — set MONGO_URI and JWT_SECRET to match your Express server
```

## Run

From the `backend/` directory:

```bash
uvicorn app.main:app --reload --port 8000
```

Or with the `PORT` from `.env`:

```bash
uvicorn app.main:app --reload --port %PORT%
```

API docs: http://localhost:8000/docs

## Endpoints

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/users` | Public |
| POST | `/api/users/login` | Public |
| GET | `/api/users/me` | Bearer |
| GET/POST | `/api/campaign-requests` | Bearer |
| GET/PUT/DELETE | `/api/campaign-requests/{id}` | Bearer |
| GET/POST | `/api/campaign-requests/{id}/notes` | Bearer |

The Express app under `server/` remains available for reference (typically port 5000).
