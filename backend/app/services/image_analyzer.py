import os

def analyze_image(image_bytes: bytes, mime_type: str) -> str:
    """Analyze a civic-issue image using Gemini when the key is configured."""
    from google import genai
    from google.genai import types
    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    prompt = """Identify any civic problem in this image. Respond concisely in this format:
Category: <category>\nProblem: <description>\nSeverity: <Low/Medium/High>\nRecommendation: <action>"""
    response = client.models.generate_content(
        model=os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
        contents=[types.Part.from_bytes(data=image_bytes, mime_type=mime_type), prompt],
    )
    return response.text or "No analysis was returned."
