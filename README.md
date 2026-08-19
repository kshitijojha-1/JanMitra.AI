# JanMitra

JanMitra is a bilingual civic-complaint portal. The React frontend collects a report; the FastAPI backend classifies it, assigns an authority and returns a tracking ID. Supplied ML artifacts are included in `backend/models` and are used when compatible with the installed scikit-learn version; keyword classification is the safe fallback.

## Repository layout

- `frontend/` — Vite + React application
- `backend/` — FastAPI API and ML model artifacts
- `docker-compose.yml` — local container launch

## Run locally

Install Node.js 20+ and Python 3.11+, then in two terminals:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

```powershell
cd backend
Copy-Item .env.example .env
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Open `http://localhost:5173`. Use the **Write it out** tab and enter a description to submit a live complaint.

## Docker

Copy `backend/.env.example` to `backend/.env`, then run:

```powershell
docker compose up --build
```

Frontend: `http://localhost:5173` · API health: `http://localhost:8000/api/health`

## Deploy

Deploy `frontend` to Vercel or Netlify and set `VITE_API_URL` to the public backend URL. Deploy `backend` to Render, Railway, Fly.io, or a Docker service. Set `ALLOWED_ORIGINS` to the exact frontend URL (comma-separated if needed), then redeploy the backend. Never commit `.env` or API keys.
