"""Complaint routing with ML artifacts when they can be loaded safely."""
from pathlib import Path
from typing import Any

import joblib

MODELS_DIR = Path(__file__).resolve().parents[2] / "models"
AUTHORITY_BY_CATEGORY = {
    "Road": "Municipal Corporation / Public Works Department", "Water": "Water Supply Department",
    "Electricity": "Electricity Department", "Garbage": "Municipal Corporation / Sanitation Department",
    "Pollution": "Pollution Control Department", "Drainage": "Municipal Corporation / Drainage Department",
    "Crime": "Police Department", "Health": "Health Department", "Transport": "Transport Department",
}
KEYWORDS = {
    "Water": ("water", "paani", "पानी", "जल", "leak"), "Road": ("road", "sadak", "सड़क", "गड्ढा", "pothole"),
    "Electricity": ("electricity", "bijli", "बिजली", "power", "streetlight"), "Garbage": ("garbage", "kachra", "कचरा", "waste"),
    "Drainage": ("drain", "naali", "नाली", "sewage"), "Pollution": ("pollution", "प्रदूषण", "smoke", "धुआं"),
    "Health": ("hospital", "health", "अस्पताल", "doctor"), "Transport": ("bus", "transport", "traffic"),
    "Crime": ("crime", "theft", "चोरी", "police", "harassment"),
}

def _load(name: str) -> Any | None:
    try:
        path = MODELS_DIR / name
        return joblib.load(path) if path.exists() else None
    except Exception:
        return None

category_model = _load("janmitra_category_model.pkl")
issue_model = _load("janmitra_issue_model.pkl")

def _keyword_category(text: str) -> str:
    lower = text.lower()
    return next((category for category, words in KEYWORDS.items() if any(word in lower for word in words)), "Other")

def classify(text: str) -> dict[str, str | int]:
    category, issue, confidence = _keyword_category(text), "", 75
    if category_model is not None:
        try:
            category, confidence = str(category_model.predict([text])[0]), 90
        except Exception:
            pass
    if issue_model is not None:
        try: issue = str(issue_model.predict([text])[0])
        except Exception: pass
    issue = issue or category
    normal = next((key for key in AUTHORITY_BY_CATEGORY if key.lower() in category.lower()), "Other")
    priority = "High" if any(word in text.lower() for word in ("danger", "accident", "fire", "hospital", "no water", "power cut")) else "Medium"
    return {"category": category, "issue": issue, "priority": "Low" if normal == "Other" else priority,
            "authority": AUTHORITY_BY_CATEGORY.get(normal, "Municipal Control Room"), "confidence": confidence}
