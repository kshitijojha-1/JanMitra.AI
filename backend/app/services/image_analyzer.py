import os

from google import genai
from google.genai import types


def analyze_image(image_bytes: bytes, mime_type: str) -> str:
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured.")

    client = genai.Client(api_key=api_key)

    prompt = """
Identify the civic problem in this image.

Respond in exactly this format:

Category: <category>
Problem: <short description>
Severity: <Low/Medium/High>
Recommendation: <recommended action>

Possible categories:
Road, Water, Electricity, Garbage, Pollution, Drainage,
Crime, Health, Transport, Other.
"""

    response = client.models.generate_content(
        model=os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
        contents=[
            types.Part.from_bytes(
                data=image_bytes,
                mime_type=mime_type,
            ),
            prompt,
        ],
    )

    return response.text or "No analysis was returned."