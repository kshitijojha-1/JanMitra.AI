import os
import tempfile
from functools import lru_cache

from google import genai
from google.genai import types


class SpeechUnavailable(RuntimeError):
    """Raised when no speech backend is configured or usable."""


def transcribe_audio_bytes(audio_bytes: bytes, mime_type: str) -> str:
    mime = (mime_type or "audio/webm").split(";")[0].strip().lower()
    if os.getenv("GEMINI_API_KEY"):
        text = _transcribe_gemini(audio_bytes, mime)
        if text:
            return text
    text = _transcribe_whisper(audio_bytes, mime)
    if text:
        return text
    raise SpeechUnavailable(
        "Could not transcribe audio. Set GEMINI_API_KEY, or install faster-whisper and ffmpeg."
    )


def _transcribe_gemini(audio_bytes: bytes, mime_type: str) -> str:
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    prompt = (
        "Transcribe this civic-complaint recording. "
        "Return only the spoken words, in the original language (Hindi or English). "
        "Do not add commentary."
    )
    response = client.models.generate_content(
        model=os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
        contents=[
            types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
            prompt,
        ],
    )
    return (response.text or "").strip()


@lru_cache(maxsize=1)
def _whisper_model():
    from faster_whisper import WhisperModel

    return WhisperModel("base", device="cpu", compute_type="int8")


def _transcribe_whisper(audio_bytes: bytes, mime_type: str) -> str:
    suffix = {
        "audio/webm": ".webm",
        "audio/wav": ".wav",
        "audio/x-wav": ".wav",
        "audio/mpeg": ".mp3",
        "audio/mp4": ".mp4",
        "audio/ogg": ".ogg",
    }.get(mime_type, ".webm")

    temp_path = None
    try:
        model = _whisper_model()
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
            temp_file.write(audio_bytes)
            temp_path = temp_file.name
        segments, _info = model.transcribe(temp_path, beam_size=5)
        return " ".join(segment.text.strip() for segment in segments).strip()
    except ImportError as exc:
        raise SpeechUnavailable(
            "Voice transcription is not installed. Set GEMINI_API_KEY or pip install faster-whisper."
        ) from exc
    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)
