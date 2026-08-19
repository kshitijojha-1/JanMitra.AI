import os
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from .services.classifier import classify

app = FastAPI(title="JanMitra API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=[x.strip() for x in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")], allow_credentials=False, allow_methods=["*"], allow_headers=["*"])

class ComplaintRequest(BaseModel):
    text: str = Field(min_length=5, max_length=5000)
    language: str = "English"
    latitude: float | None = None
    longitude: float | None = None

@app.get("/api/health")
def health(): return {"status": "ok"}

@app.post("/api/complaints")
def create_complaint(data: ComplaintRequest):
    ai = classify(data.text.strip())
    return {"id": f"JM-{datetime.now(timezone.utc):%Y%m%d}-{uuid4().hex[:6].upper()}", "status": "filed", "created_at": datetime.now(timezone.utc).isoformat(), "language": data.language, "original_text": data.text.strip(), **ai}

@app.post("/api/analyze-image")
async def analyze_image(image: UploadFile = File(...)):
    if image.content_type not in {"image/jpeg", "image/png", "image/webp"}: raise HTTPException(415, "Upload a JPG, PNG, or WebP image.")
    if not os.getenv("GEMINI_API_KEY"): raise HTTPException(503, "Image analysis is not configured on this deployment.")
    from .services.image_analyzer import analyze_image as analyze
    return {"filename": image.filename or "image", "analysis": analyze(await image.read(), image.content_type)}
