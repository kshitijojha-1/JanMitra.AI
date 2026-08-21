import os
from datetime import datetime, timezone
from uuid import uuid4

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .auth import router as auth_router
from .services.classifier import classify
from .services.image_analyzer import analyze_image
from .services.speech_to_text import SpeechUnavailable, transcribe_audio_bytes

load_dotenv()

app = FastAPI(title="JanMitra API", version="1.1.0")
app.include_router(auth_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
        if origin.strip()
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

complaints: dict[str, dict] = {}

ALLOWED_IMAGES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_AUDIO = {
    "audio/webm",
    "audio/wav",
    "audio/x-wav",
    "audio/mpeg",
    "audio/mp4",
    "audio/ogg",
}


class ComplaintRequest(BaseModel):
    text: str = Field(min_length=5, max_length=5000)
    language: str = "English"
    latitude: float | None = None
    longitude: float | None = None
    source: str = "text"


def _new_id() -> str:
    return f"JM-{datetime.now(timezone.utc):%Y%m%d}-{uuid4().hex[:6].upper()}"


def _store_complaint(
    text: str,
    language: str,
    source: str,
    latitude: float | None = None,
    longitude: float | None = None,
    extra: dict | None = None,
) -> dict:
    ai = classify(text)
    record = {
        "id": _new_id(),
        "status": "filed",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "language": language,
        "original_text": text,
        "source": source,
        "latitude": latitude,
        "longitude": longitude,
        **ai,
        **(extra or {}),
    }
    complaints[record["id"]] = record
    return record


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "image_ai": bool(os.getenv("GEMINI_API_KEY")),
        "complaints": len(complaints),
    }


@app.post("/api/complaints")
def create_complaint(data: ComplaintRequest):
    return _store_complaint(
        text=data.text.strip(),
        language=data.language,
        source=data.source,
        latitude=data.latitude,
        longitude=data.longitude,
    )


@app.get("/api/complaints/{complaint_id}")
def get_complaint(complaint_id: str):
    record = complaints.get(complaint_id.strip().upper())
    if not record:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    return record


@app.post("/api/complaints/image")
async def analyze_complaint_image(file: UploadFile = File(...)):
    content_type = (file.content_type or "").split(";")[0].strip().lower()
    if content_type not in ALLOWED_IMAGES:
        raise HTTPException(status_code=400, detail="Please upload a JPG, PNG, or WebP image.")

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Image is empty.")
    if not os.getenv("GEMINI_API_KEY"):
        raise HTTPException(
            status_code=503,
            detail="Image analysis is not configured. Set GEMINI_API_KEY on the backend.",
        )

    try:
        analysis = analyze_image(image_bytes, content_type)
    except Exception as exc:
        print("IMAGE ANALYSIS ERROR:", repr(exc))
        raise HTTPException(status_code=500, detail="Could not analyze the image.") from exc

    return {"success": True, "filename": file.filename or "image", "analysis": analysis}


@app.post("/api/complaints/voice")
async def analyze_complaint_voice(
    file: UploadFile = File(...),
    latitude: float | None = Form(None),
    longitude: float | None = Form(None),
):
    content_type = (file.content_type or "audio/webm").split(";")[0].strip().lower()
    if content_type not in ALLOWED_AUDIO:
        raise HTTPException(status_code=400, detail=f"Unsupported audio type: {file.content_type}")

    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Audio file is empty.")

    try:
        text = transcribe_audio_bytes(audio_bytes, content_type)
    except SpeechUnavailable as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        print("VOICE ANALYSIS ERROR:", repr(exc))
        raise HTTPException(status_code=500, detail="Could not process the voice recording.") from exc

    if not text:
        raise HTTPException(status_code=400, detail="Could not understand the audio.")

    return _store_complaint(
        text=text,
        language="English",
        source="voice",
        latitude=latitude,
        longitude=longitude,
        extra={"transcript": text},
    )
