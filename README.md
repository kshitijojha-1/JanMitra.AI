# JanMitra

Bilingual civic-complaint portal. Citizens file a report by photo, voice, or text. The FastAPI backend classifies it, assigns a department, and returns a tracking ID.

## Folder layout

```
JanMitra/
  frontend/                 Vite + React citizen/officer UI
    src/App.jsx             App screens
    src/main.jsx            Entry
    .env.example            VITE_API_URL
  backend/
    app/main.py             API: complaints, image, voice, health
    app/auth.py             Mobile OTP login
    app/services/           Classifier, Gemini image/voice
    models/                 Optional scikit-learn artifacts
    .env.example            CORS, Gemini, JANMITRA_DEV
  docker-compose.yml
```

## Run locally

Install Node.js 20+ and Python 3.11+.

### 1. Backend

```powershell
cd backend
Copy-Item .env.example .env
# Put your Gemini key in .env as GEMINI_API_KEY=...
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Health check: `http://localhost:8000/api/health`

### 2. Frontend

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

Citizen login uses a 10-digit mobile number. With `JANMITRA_DEV=1` the OTP is shown on the login screen. Then use **Report an issue** (photo / voice / text). Location uses the browser GPS, not a fake city.

Image and voice AI need `GEMINI_API_KEY`. Without it, typed complaints still classify with the local model/keyword fallback.

## Docker

```powershell
Copy-Item backend\.env.example backend\.env
docker compose up --build
```

Frontend: `http://localhost:5173` · API: `http://localhost:8000/api/health`

## Deploy

Deploy `frontend` to Vercel or Netlify and set `VITE_API_URL` to the public backend URL. Deploy `backend` to Render, Railway, Fly.io, or Docker. Set `ALLOWED_ORIGINS` to the exact frontend origin and `JANMITRA_DEV=0`. Never commit `.env` or API keys.
